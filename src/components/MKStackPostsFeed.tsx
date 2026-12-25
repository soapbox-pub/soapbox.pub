import { useMKStackPosts } from '@/hooks/useMKStackPosts';
import { Skeleton } from '@/components/ui/skeleton';
import { NostrPost } from '@/components/NostrPost';
import { RelaySelector } from '@/components/RelaySelector';
import { Panel } from '@/components/site';

function MKStackPostsSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-label="Loading posts">
      {Array.from({ length: 6 }).map((_, i) => (
        <Panel key={i} tone="white" className="space-y-5">
          <div className="flex items-center gap-4">
            <Skeleton className="h-14 w-14 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        </Panel>
      ))}
    </div>
  );
}

export function MKStackPostsFeed() {
  const { data: posts, isLoading, error } = useMKStackPosts();

  if (isLoading) {
    return <MKStackPostsSkeleton />;
  }

  if (error || !posts || posts.length === 0) {
    return (
      <Panel tone="white" className="max-w-xl">
        <p className="text-lg font-medium">
          {error ? 'The posts could not be loaded.' : 'This relay has no posts about MKStack.'} Try another relay?
        </p>
        <RelaySelector className="mt-5 min-h-[44px] w-full" />
      </Panel>
    );
  }

  return (
    <div className="gap-6 md:columns-2 lg:columns-3">
      {posts.map((post) => (
        <div key={post.id} className="mb-6 break-inside-avoid">
          <NostrPost event={post} showBadge={false} />
        </div>
      ))}
    </div>
  );
}
