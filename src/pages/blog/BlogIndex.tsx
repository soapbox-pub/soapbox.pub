import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Band, TextLink } from "@/components/site";
import { ProductDot } from "@/components/network/Connections";
import { BlogList } from "@/components/blog/BlogList";
import { getAllPosts, formatDate, getFeaturedPost } from "@/lib/blog/utils";
import { getProduct, type ProductId } from "@/lib/ecosystem";
import { useSEO } from "@/hooks/useSEO";
import { cn } from "@/lib/utils";

/** Posts can be narrowed to one project. Tags on older posts vary, so titles count too. */
const topics: Array<{ id: ProductId; match: RegExp }> = [
  { id: "ditto", match: /\bditto\b/i },
  { id: "agora", match: /\bagora\b/i },
  { id: "armada", match: /\barmada\b/i },
  { id: "shakespeare", match: /\bshakespeare\b/i },
  { id: "mostr", match: /\bmostr\b/i },
  { id: "mkstack", match: /\bmkstack\b/i },
];

const PAGE = 24;

export default function BlogIndex() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState("");
  const [shown, setShown] = useState(PAGE);
  const allPosts = getAllPosts();
  const featuredPost = getFeaturedPost();
  const tagFilter = searchParams.get("tag");
  const topic = topics.find((t) => t.id === searchParams.get("about"));

  useSEO({
    title: tagFilter ? `${tagFilter} - Soapbox Blog` : 'Soapbox Blog - Insights on Decentralized Social Media',
    description: tagFilter
      ? `Read all posts tagged with "${tagFilter}" from the Soapbox team.`
      : featuredPost
        ? `Latest: ${featuredPost.title}. ${featuredPost.excerpt.slice(0, 100)}...`
        : 'Read the latest updates from the Soapbox team about decentralized social media, open source development, and community building.',
    type: 'website',
    image: '/assets/og/blog.jpg',
    keywords: `soapbox blog, decentralized social media news, open source updates, nostr insights${featuredPost ? `, ${featuredPost.title}` : ''}${tagFilter ? `, ${tagFilter}` : ''}`,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Blog",
      "name": "Soapbox Blog",
      "description": "Insights on decentralized social media, open source development, and community building",
      "url": "https://soapbox.pub/blog",
      "publisher": {
        "@type": "Organization",
        "name": "Soapbox",
        "url": "https://soapbox.pub",
        "logo": {
          "@type": "ImageObject",
          "url": "https://soapbox.pub/assets/logo.svg"
        }
      },
      "blogPost": allPosts.slice(0, 5).map(post => ({
        "@type": "BlogPosting",
        "headline": post.title,
        "description": post.excerpt,
        "url": `https://soapbox.pub/blog/${post.slug}`,
        "datePublished": post.date + 'T00:00:00Z',
        "author": {
          "@type": "Person",
          "name": post.author.name || "Soapbox Team"
        },
        "image": post.ogImage?.url || post.coverImage ? "https://soapbox.pub" + (post.ogImage?.url || post.coverImage) : undefined
      }))
    }
  });

  const posts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return allPosts.filter((post) => {
      if (term && !`${post.title} ${post.excerpt}`.toLowerCase().includes(term)) return false;
      if (tagFilter && !post.tags?.includes(tagFilter)) return false;
      if (topic && !topic.match.test(`${post.title} ${(post.tags ?? []).join(" ")}`)) return false;
      return true;
    });
  }, [allPosts, searchTerm, tagFilter, topic]);

  const front = !tagFilter && !topic && !searchTerm.trim();
  const list = front ? posts.filter((p) => p.slug !== featuredPost?.slug) : posts;

  const choose = (id: ProductId) => {
    setShown(PAGE);
    setSearchParams(topic?.id === id ? {} : { about: id });
  };

  return (
    <Layout>
      <Band tone="blue" className="pb-14 pt-14 sm:pb-16 sm:pt-20">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div>
            <h1 className="font-display text-[clamp(3.5rem,14vw,8rem)] font-extrabold leading-[0.92] tracking-tight">{tagFilter ?? "Blog"}</h1>
            <p className="mt-8 max-w-xl text-2xl font-semibold leading-snug">
              {tagFilter ? <TextLink to="/blog">See all posts</TextLink> : "What we've built, how it works, and what we think about the web."}
            </p>
          </div>
          <label className="flex h-[60px] items-center gap-3 rounded-full bg-white px-6 text-soap-ink focus-within:ring-4 focus-within:ring-soap-yellow">
            <Search className="h-5 w-5 shrink-0" strokeWidth={3} aria-hidden="true" />
            <span className="sr-only">Search posts</span>
            <input
              type="text"
              placeholder="Search posts"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setShown(PAGE); }}
              className="h-full w-full min-w-0 bg-transparent text-lg font-medium outline-none placeholder:text-soap-ink/60"
            />
          </label>
        </div>

        {!tagFilter && (
          <div role="group" aria-label="Posts about one project" className="mt-12 flex flex-wrap gap-x-5 gap-y-4">
            {topics.map((t) => {
              const p = getProduct(t.id);
              const on = topic?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => choose(t.id)}
                  className={cn("flex items-center gap-3 rounded-full p-1.5 pr-5 text-soap-ink outline-none transition-colors hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-yellow", on ? "bg-soap-yellow" : "bg-white")}
                >
                  <ProductDot product={p} size={44} />
                  <span className="font-display text-lg font-bold">{p.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </Band>

      {front && featuredPost && (
        <section className="bg-soap-yellow px-5 py-14 sm:px-8 sm:py-20">
          <Link to={`/blog/${featuredPost.slug}`} className="group mx-auto grid max-w-7xl items-center gap-8 outline-none lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-12">
            {featuredPost.coverImage && (
              <span className="block overflow-hidden rounded-[2rem] border-[10px] border-white bg-white transition-colors group-hover:border-soap-ink group-focus-visible:border-soap-ink">
                <img src={featuredPost.coverImage} alt="" className="aspect-[16/9] w-full rounded-[1.3rem] object-cover" />
              </span>
            )}
            <span className="block">
              <h2 className="text-balance font-display text-4xl font-extrabold leading-[1.02] tracking-tight group-hover:underline group-hover:decoration-[4px] group-hover:underline-offset-8 sm:text-5xl" dangerouslySetInnerHTML={{ __html: featuredPost.title }} />
              <span className="mt-5 block text-xl leading-relaxed">{featuredPost.excerpt}</span>
              <span className="mt-5 block text-lg font-bold">
                {featuredPost.author.name && `${featuredPost.author.name}, `}<time dateTime={featuredPost.date}>{formatDate(featuredPost.date)}</time>
              </span>
            </span>
          </Link>
        </section>
      )}

      <Band className="py-14 sm:py-20">
        <h2 className="sr-only">Posts</h2>
        <BlogList posts={list.slice(0, shown)} />
        {list.length > shown && (
          <div className="mt-14 flex flex-wrap items-center gap-5">
            <button type="button" onClick={() => setShown((n) => n + PAGE)} className="min-h-[52px] rounded-full bg-soap-ink px-7 font-display text-lg font-bold text-white transition-colors hover:bg-soap-yellow hover:text-soap-ink">
              Show more
            </button>
            <p className="text-lg">{list.length - shown} older posts</p>
          </div>
        )}
      </Band>
    </Layout>
  );
}
