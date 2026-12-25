import { Skeleton } from '@/components/ui/skeleton';

export function PostInteractionsSkeleton() {
  return (
    <div className="flex items-center justify-between pt-3 border-t border-border">
      <div className="flex items-center space-x-6">
        {/* Like Button Skeleton */}
        <div className="flex items-center space-x-2">
          <Skeleton className="h-4 w-4 rounded-lg" />
          <Skeleton className="h-4 w-4 rounded-lg" />
        </div>
        
        {/* Comment Button Skeleton */}
        <div className="flex items-center space-x-2">
          <Skeleton className="h-4 w-4 rounded-lg" />
          <Skeleton className="h-4 w-4 rounded-lg" />
        </div>
        
        {/* Repost Button Skeleton */}
        <div className="flex items-center space-x-2">
          <Skeleton className="h-4 w-4 rounded-lg" />
          <Skeleton className="h-4 w-4 rounded-lg" />
        </div>
        
        {/* Zap Button Skeleton */}
        <div className="flex items-center space-x-2">
          <Skeleton className="h-4 w-4 rounded-lg" />
          <Skeleton className="h-4 w-4 rounded-lg" />
        </div>
      </div>
    </div>
  );
}