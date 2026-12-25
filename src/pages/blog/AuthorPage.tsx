import { useParams } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Band, TextLink } from '@/components/site';
import { BlogList } from '@/components/blog/BlogList';
import { getAuthorBySlug, getPostsByAuthorSlug } from '@/lib/blog/utils';
import { useSEO } from '@/hooks/useSEO';
import NotFound from '../NotFound';

export default function AuthorPage() {
  const { slug } = useParams<{ slug: string }>();

  const author = slug ? getAuthorBySlug(slug) : null;
  const posts = slug ? getPostsByAuthorSlug(slug) : [];

  useSEO(author ? {
    title: `${author.name} - Soapbox Blog`,
    description: `Read all ${posts.length} articles by ${author.name} on the Soapbox blog.`,
    type: 'website',
    image: author.picture || '/assets/og/home.jpg',
    keywords: `${author.name}, soapbox blog, author, decentralized social media, nostr`,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "mainEntity": {
        "@type": "Person",
        "name": author.name,
        ...(author.picture && {
          "image": {
            "@type": "ImageObject",
            "url": "https://soapbox.pub" + author.picture,
          },
        }),
      },
    },
  } : {
    title: 'Author Not Found - Soapbox Blog',
    description: 'The requested author could not be found.',
    type: 'website',
  });

  if (!author) {
    return <NotFound />;
  }

  return (
    <Layout>
      <Band tone="yellow" className="py-14 sm:py-20">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-12">
          {author.picture && (
            <img src={author.picture} alt="" className="h-40 w-40 shrink-0 rounded-full border-[12px] border-white bg-white object-cover sm:h-56 sm:w-56" />
          )}
          <div>
            <TextLink to="/blog" className="text-lg">All posts</TextLink>
            <h1 className="mt-3 font-display text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-7xl">{author.name}</h1>
            <p className="mt-4 text-2xl font-semibold">{posts.length} {posts.length === 1 ? 'post' : 'posts'} on the blog</p>
          </div>
        </div>
      </Band>
      <Band className="py-14 sm:py-20">
        <BlogList posts={posts} />
      </Band>
    </Layout>
  );
}
