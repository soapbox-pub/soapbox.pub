import { Link } from 'react-router-dom';
import { formatDate, authorNameToSlug } from '@/lib/blog/utils';
import type { BlogPostMeta } from '@/lib/blog/types';

interface BlogCardProps {
  post: BlogPostMeta;
}

export function BlogCard({ post }: BlogCardProps) {
  return (
    <article className="group relative">
      {post.coverImage && (
        <div className="overflow-hidden rounded-[1.75rem] border-[8px] border-soap-mist bg-soap-mist transition-colors group-hover:border-soap-yellow">
          <img src={post.coverImage} alt="" loading="lazy" className="aspect-[16/9] w-full rounded-[1.1rem] object-cover" />
        </div>
      )}
      <h3 className="mt-5 text-balance font-display text-2xl font-bold leading-tight">
        <Link to={`/blog/${post.slug}`} className="outline-none after:absolute after:inset-0 after:rounded-[1.75rem] focus-visible:after:ring-4 focus-visible:after:ring-soap-yellow group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4">
          <span dangerouslySetInnerHTML={{ __html: post.title }} />
        </Link>
      </h3>
      <p className="mt-2 line-clamp-3 text-lg leading-relaxed">{post.excerpt}</p>
      <p className="mt-3 text-soap-ink/75">
        {post.author.name && (
          <>
            <Link to={`/blog/author/${authorNameToSlug(post.author.name)}`} className="relative z-10 font-bold text-soap-ink underline-offset-4 hover:underline">
              {post.author.name}
            </Link>
            {', '}
          </>
        )}
        <time dateTime={post.date}>{formatDate(post.date)}</time>
      </p>
    </article>
  );
}
