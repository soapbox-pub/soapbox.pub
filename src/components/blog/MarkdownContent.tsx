import { useMemo } from 'react';

import { markdownToSafeHtml } from '@/lib/markdown';

interface MarkdownContentProps {
  /** Markdown source. Raw HTML in it is escaped, so it may be untrusted. */
  content: string;
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  const html = useMemo(() => markdownToSafeHtml(content), [content]);

  return (
    <div
      className="prose prose-lg max-w-none prose-headings:font-display prose-a:text-primary"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
