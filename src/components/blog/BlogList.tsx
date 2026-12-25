import { BlogCard } from './BlogCard';
import type { BlogPostMeta } from '@/lib/blog/types';

interface BlogListProps {
  posts: BlogPostMeta[];
}

export function BlogList({ posts }: BlogListProps) {
  if (posts.length === 0) {
    return (
      <p className="py-10 text-2xl font-semibold">No posts match that. Try another word.</p>
    );
  }

  return (
    <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <BlogCard key={post.slug} post={post} />
      ))}
    </div>
  );
}