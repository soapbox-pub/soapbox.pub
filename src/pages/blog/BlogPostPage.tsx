import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Band, Pill, TextLink } from '@/components/site';
import { Skeleton } from '@/components/ui/skeleton';
import { Layout } from '@/components/Layout';
import { SupportCard } from '@/components/SupportCard';
import { ShakespeareMailchimpForm } from '@/components/ShakespeareMailchimpForm';
import { BlogList } from '@/components/blog/BlogList';
import { NewsletterSignup, NextStep } from '@/components/blog/PostEnd';
import { ConnectionList, ProductDot } from '@/components/network/Connections';
import { getProduct, type ProductId } from '@/lib/ecosystem';
import { getPostBySlug, getAllPosts, formatDate, extractSEOData, authorNameToSlug } from '@/lib/blog/utils';
import { wrapVideoEmbeds } from '@/lib/blog/videoUtils';
import { BlogPost } from '@/lib/blog/types';
import { useSEO } from '@/hooks/useSEO';
import NotFound from '../NotFound';

/** Which project a post is about, so the end of the post can show what it's tied to. */
const projects: ProductId[] = ['ditto', 'agora', 'armada', 'shakespeare', 'mostr', 'mkstack', 'nostrify', 'nostrhub', 'nostrbook', 'stacks', 'npanel'];

function projectOf(post: BlogPost): ProductId | undefined {
  const inTitle = projects.find((id) => new RegExp(`\\b${id}\\b`, 'i').test(post.title));
  return inTitle ?? projects.find((id) => post.tags?.some((tag) => tag.toLowerCase() === id));
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) {
      setPost(null);
      setLoading(false);
      return;
    }

    getPostBySlug(slug)
      .then(setPost)
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [slug]);

  // Set dynamic SEO for blog post with rich metadata extraction
  useSEO(post ? {
    ...extractSEOData(post),
    twitterCard: 'summary_large_image'
  } : {
    title: 'Loading... - Soapbox Blog',
    description: 'Read the latest updates from the Soapbox team about decentralized social media, open source development, and community building.',
    type: 'article' as const,
    image: '/assets/og/home.jpg',
    keywords: 'soapbox blog'
  });

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen bg-soap-mist px-5 py-16 sm:px-8" aria-busy="true">
          <div className="mx-auto max-w-4xl space-y-5">
            <Skeleton className="h-16 w-full rounded-full bg-white" />
            <Skeleton className="h-16 w-3/4 rounded-full bg-white" />
            <Skeleton className="mt-10 h-80 w-full rounded-[2rem] bg-white" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!post) {
    return <NotFound />;
  }

  const project = projectOf(post);
  const related = getAllPosts()
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, shared: (p.tags ?? []).filter((t) => post.tags?.includes(t)).length }))
    .sort((a, b) => b.shared - a.shared || b.p.date.localeCompare(a.p.date))
    .slice(0, 3)
    .map(({ p }) => p);

  if (post.wide && post.Component) {
    return (
      <Layout>
        <article><post.Component /></article>
        <Band className="py-16 sm:py-24">
          <NewsletterSignup className="mb-16" />
          <h2 className="mb-10 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Read next</h2>
          <BlogList posts={related} />
        </Band>
      </Layout>
    );
  }

  return (
    <Layout>
      <article>
        <header className="bg-soap-mist px-5 pb-28 pt-10 sm:px-8 sm:pb-44 sm:pt-14" data-print-hide>
          <div className="mx-auto max-w-5xl">
            <TextLink to="/blog" className="text-lg">All posts</TextLink>
            <h1
              className="mt-6 text-balance font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl"
              dangerouslySetInnerHTML={{ __html: post.title }}
            />
            {post.excerpt && <p className="mt-6 max-w-3xl text-xl font-medium leading-relaxed sm:text-2xl sm:leading-relaxed">{post.excerpt}</p>}
            <p className="mt-6 text-lg">
              {post.author.name && (
                <>
                  <TextLink to={`/blog/author/${authorNameToSlug(post.author.name)}`}>{post.author.name}</TextLink>
                  <span aria-hidden="true">, </span>
                </>
              )}
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              {post.updated && <>, updated <time dateTime={post.updated}>{formatDate(post.updated)}</time></>}
            </p>
          </div>
        </header>

        {post.coverImage && (
          <div className="-mt-20 px-5 sm:-mt-32 sm:px-8" data-print-hide>
            <img
              src={post.coverImage}
              alt=""
              className="mx-auto aspect-[16/9] w-full max-w-5xl rounded-[1.75rem] border-[8px] border-white bg-white object-cover sm:rounded-[2.25rem] sm:border-[12px]"
            />
          </div>
        )}

        <div className="px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
          <div className="mx-auto max-w-3xl">
            <div className="post prose prose-lg max-w-none">
              {post.Component ? (
                <post.Component />
              ) : (
                <div dangerouslySetInnerHTML={{ __html: wrapVideoEmbeds(post.content || '') }} />
              )}
            </div>

            <div data-print-hide>
              {post.nextStep && <NextStep step={post.nextStep} slug={post.slug} />}
              {post.tags?.includes('shakespeare-resource')
                ? <ShakespeareMailchimpForm className="mt-16" />
                : <NewsletterSignup className={post.nextStep ? 'mt-6' : 'mt-14'} />}
              <SupportCard />
            </div>
          </div>
        </div>
      </article>

      {project && (
        <Band tone="ink" className="py-16 sm:py-24" >
          <div className="flex flex-wrap items-center gap-5" data-print-hide>
            <ProductDot product={getProduct(project)} size={104} rim="#ffd234" />
            <h2 className="max-w-2xl text-balance font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl">{getProduct(project).name} integrations</h2>
          </div>
          <ConnectionList id={project} line="#ffd234" className="mt-12" />
          <Pill to="/ecosystem" look="yellow" className="mt-4">Open the ecosystem map</Pill>
        </Band>
      )}

      <Band className="py-16 sm:py-24">
        <h2 className="mb-10 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Read next</h2>
        <BlogList posts={related} />
      </Band>
    </Layout>
  );
}
