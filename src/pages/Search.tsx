import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';

import { Band } from '@/components/site';
import { Layout } from '@/components/Layout';
import { useSEO } from '@/hooks/useSEO';
import { useSearchIndex, type SiteSearchResult } from '@/hooks/useSearchIndex';

const TYPE_LABEL = { blog: 'Blog post', tool: 'Tool', page: 'Page' } as const;

/**
 * Build a short snippet of the page content centered on the first matched
 * term, with the matched terms emphasized.
 */
function buildSnippet(result: SiteSearchResult): React.ReactNode {
  const text = result.content || result.description;
  if (!text) return null;

  const lowerText = text.toLowerCase();
  let matchIndex = -1;
  for (const term of result.terms) {
    const idx = lowerText.indexOf(term.toLowerCase());
    if (idx !== -1 && (matchIndex === -1 || idx < matchIndex)) {
      matchIndex = idx;
    }
  }

  const radius = 120;
  let start = 0;
  let snippet = text;
  if (matchIndex > radius) {
    start = matchIndex - radius;
    snippet = '…' + text.slice(start);
  }
  if (snippet.length > 300) {
    snippet = snippet.slice(0, 300) + '…';
  }

  // Highlight matched terms.
  if (result.terms.length === 0) return snippet;
  const lowerTerms = new Set(result.terms.map((t) => t.toLowerCase()));
  const pattern = new RegExp(
    `(${result.terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
    'gi',
  );
  const parts = snippet.split(pattern);
  return parts.map((part, i) =>
    lowerTerms.has(part.toLowerCase()) ? (
      <mark key={i} className="rounded bg-soap-yellow px-0.5 text-soap-ink">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const { search, isLoading } = useSearchIndex();

  useSEO({
    title: query ? `Search: ${query} - Soapbox` : 'Search - Soapbox',
    description: 'Search blog posts, tools, and pages across the Soapbox website.',
    type: 'website',
  });

  const results = useMemo(() => search(query, 100), [search, query]);

  const setQuery = (value: string) => {
    if (value) {
      setSearchParams({ q: value });
    } else {
      setSearchParams({});
    }
  };

  return (
    <Layout>
      <Band tone="blue" className="pb-14 pt-14 sm:pb-16 sm:pt-20">
        <h1 className="font-display text-6xl font-extrabold leading-none tracking-tight sm:text-8xl">Search</h1>
        <label className="mt-8 flex h-[64px] max-w-3xl items-center gap-3 rounded-full bg-white px-6 text-soap-ink focus-within:ring-4 focus-within:ring-soap-yellow">
          <SearchIcon className="h-6 w-6 shrink-0" strokeWidth={3} aria-hidden="true" />
          <span className="sr-only">Search the site</span>
          <input
            type="text"
            autoFocus
            placeholder="Posts, tools, and pages"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-full w-full min-w-0 bg-transparent text-xl font-medium outline-none placeholder:text-soap-ink/60"
          />
        </label>
      </Band>

      <Band className="min-h-[50vh] py-14 sm:py-16">
        {query.trim() === '' ? (
          <p className="text-2xl font-semibold">What are you looking for?</p>
        ) : isLoading ? (
          <p className="text-2xl font-semibold">Searching…</p>
        ) : results.length === 0 ? (
          <p className="text-2xl font-semibold">Nothing matches "{query}". Try another word.</p>
        ) : (
          <>
            <p className="text-lg font-bold">{results.length} result{results.length === 1 ? '' : 's'} for "{query}"</p>
            <ol className="mt-8 max-w-4xl space-y-9">
              {results.map((result) => (
                <li key={result.id}>
                  <Link to={result.path} className="group block outline-none">
                    <h2 className="font-display text-2xl font-bold leading-tight group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4 group-focus-visible:underline">{result.title}</h2>
                    <p className="mt-1 break-all font-bold text-soap-line">{TYPE_LABEL[result.type]}, soapbox.pub{result.path}</p>
                    <p className="mt-2 text-lg leading-relaxed">{buildSnippet(result)}</p>
                  </Link>
                </li>
              ))}
            </ol>
          </>
        )}
      </Band>
    </Layout>
  );
}
