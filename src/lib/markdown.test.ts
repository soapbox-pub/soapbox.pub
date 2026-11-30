import { describe, expect, it } from 'vitest';

import { isSafeHref, isSafeImageSrc, markdownToSafeHtml } from './markdown';

function render(markdown: string): HTMLElement {
  const div = document.createElement('div');
  div.innerHTML = markdownToSafeHtml(markdown);
  return div;
}

describe('markdownToSafeHtml', () => {
  it('renders basic markdown', () => {
    const html = markdownToSafeHtml('# Title\n\nSome **bold** and *italic* and `code`.\n\n[link](https://example.com/?a=1&b=2)');
    expect(html).toContain('<h1 class="text-4xl font-bold mt-12 mb-8">Title</h1>');
    expect(html).toContain('<strong class="font-semibold">bold</strong>');
    expect(html).toContain('<em class="italic">italic</em>');
    expect(html).toContain('<code class="bg-gray-100 px-2 py-1 rounded text-sm">code</code>');
    expect(html).toContain('<a href="https://example.com/?a=1&amp;b=2"');
    expect(render('[link](https://example.com/?a=1&b=2)').querySelector('a')?.getAttribute('href'))
      .toBe('https://example.com/?a=1&b=2');
  });

  it('shows raw HTML as text', () => {
    const div = render('<form action="https://evil.example"><input name="nsec"></form>\n\n<iframe src="https://evil.example"></iframe><meta http-equiv="refresh" content="0;url=https://evil.example"><img src=x onerror=alert(1)>');
    expect(div.querySelector('form, input, iframe, meta, img')).toBeNull();
    expect(div.textContent).toContain('<form action="https://evil.example">');
  });

  it('drops links with unsafe schemes', () => {
    for (const url of ['javascript:alert(1)', 'JavaScript:alert(1)', 'data:text/html,<b>x</b>', 'java\tscript:alert(1)', 'vbscript:x']) {
      const div = render(`[click](${url})`);
      expect(div.querySelector('a')).toBeNull();
      expect(div.textContent).toMatch(/^click/);
    }
  });

  it('keeps safe links', () => {
    for (const url of ['https://example.com', 'http://example.com', 'mailto:a@example.com', '/nip/abc', '#section', 'page.html']) {
      expect(render(`[x](${url})`).querySelector('a')?.getAttribute('href')).toBe(url);
    }
  });

  it('only allows http(s) images', () => {
    expect(render('![alt](https://example.com/a.png)').querySelector('img')?.getAttribute('src')).toBe('https://example.com/a.png');
    expect(render('![alt](javascript:alert(1))').querySelector('img')).toBeNull();
    expect(render('![alt](data:image/svg+xml,x)').querySelector('img')).toBeNull();
  });

  it('cannot break out of attributes', () => {
    const div = render('[x](https://a.example/" onmouseover="alert(1))\n\n[y](https://b.example/*a*b*)\n\n![z" onerror="alert(1)](https://c.example/x.png)');
    for (const el of div.querySelectorAll('*')) {
      for (const attr of el.getAttributeNames()) {
        expect(attr).toMatch(/^(href|src|alt|class)$/);
      }
    }
    expect(div.querySelector('a[href^="https://b"]')?.getAttribute('href')).toBe('https://b.example/*a*b*');
  });

  it('ignores placeholder characters in the source', () => {
    expect(markdownToSafeHtml('`x` 0')).toBe('<p class="mb-4"><code class="bg-gray-100 px-2 py-1 rounded text-sm">x</code> 0</p>');
  });

  it('does not format inside code', () => {
    expect(markdownToSafeHtml('`**x** [a](https://e.com)`')).toContain('<code class="bg-gray-100 px-2 py-1 rounded text-sm">**x** [a](https://e.com)</code>');
  });
});

describe('URL checks', () => {
  it('isSafeHref', () => {
    expect(isSafeHref('https://x')).toBe(true);
    expect(isSafeHref(' javascript:x')).toBe(false);
    expect(isSafeHref('javascript:x')).toBe(false);
  });

  it('isSafeImageSrc', () => {
    expect(isSafeImageSrc('https://x/y.png')).toBe(true);
    expect(isSafeImageSrc('/local.png')).toBe(false);
  });
});
