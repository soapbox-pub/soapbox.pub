/**
 * A small Markdown-to-HTML converter for untrusted content, such as Nostr
 * events. Raw HTML in the source is escaped so it shows as text, and links and
 * images are only emitted for safe URLs.
 */

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escape text for use in HTML content or a quoted attribute. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

function unescapeHtml(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

/** Whether text contains whitespace or control characters. */
function hasSpaceOrControl(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code <= 0x20 || code === 0x7f) return true;
  }
  return false;
}

/** Whether a URL is safe to use as a link: http(s), mailto, or relative. */
export function isSafeHref(url: string): boolean {
  // Browsers ignore whitespace and control characters inside a scheme
  // ("java\tscript:"), so reject them outright.
  if (!url || hasSpaceOrControl(url)) return false;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url);
  if (!scheme) return true;
  return ['http', 'https', 'mailto'].includes(scheme[1].toLowerCase());
}

/** Whether a URL is safe to use as an image source: http(s) only. */
export function isSafeImageSrc(url: string): boolean {
  return !hasSpaceOrControl(url) && /^https?:\/\//i.test(url);
}

/** Convert Markdown to HTML, escaping any raw HTML in the source. */
export function markdownToSafeHtml(source: string): string {
  // Generated HTML is stashed behind placeholders (private-use characters,
  // stripped from the source) so later passes can't rewrite inside it.
  const tokens: string[] = [];
  const stash = (html: string) => `${tokens.push(html) - 1}`;
  const restore = (text: string): string =>
    text.replace(/\uE000(\d+)\uE001/g, (_, i: string) => restore(tokens[Number(i)]));

  const inline = (text: string) =>
    text
      .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold">$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em class="italic">$1</em>');

  const html = escapeHtml(source.replace(/[\uE000\uE001]/g, ''))
    // Code blocks (simple)
    .replace(/```([^`]+)```/g, (_, code: string) =>
      stash(`<pre class="bg-gray-100 p-4 rounded-lg my-4 overflow-x-auto"><code>${code}</code></pre>`))
    .replace(/`([^`]+)`/g, (_, code: string) =>
      stash(`<code class="bg-gray-100 px-2 py-1 rounded text-sm">${code}</code>`))

    // Images
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt: string, url: string) =>
      isSafeImageSrc(unescapeHtml(url))
        ? stash(`<img src="${url}" alt="${alt}" class="rounded-lg my-6 max-w-full h-auto" />`)
        : alt)

    // Links
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label: string, url: string) =>
      isSafeHref(unescapeHtml(url))
        ? stash(`<a href="${url}" class="text-primary hover:underline font-medium">${inline(label)}</a>`)
        : label)

    // Headers
    .replace(/^### (.+)$/gm, '<h3 class="text-2xl font-semibold mt-8 mb-4">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-3xl font-semibold mt-10 mb-6">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-4xl font-bold mt-12 mb-8">$1</h1>');

  return restore(
    inline(html)
      // Paragraphs
      .replace(/\n\n/g, '</p><p class="mb-4">')
      .replace(/^/, '<p class="mb-4">')
      .replace(/$/, '</p>')

      // Clean up empty paragraphs
      .replace(/<p class="mb-4"><\/p>/g, '')
      .replace(/<p class="mb-4">(\s*<h[1-6])/g, '$1')
      .replace(/(<\/h[1-6]>)\s*<\/p>/g, '$1'),
  );
}
