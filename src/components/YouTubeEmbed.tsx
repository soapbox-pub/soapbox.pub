import { cn } from '@/lib/utils';

interface YouTubeEmbedProps {
  src: string;
  title: string;
  className?: string;
}

export function YouTubeEmbed({ src, title, className }: YouTubeEmbedProps) {
  return (
    <div className={cn('relative mb-8 aspect-video w-full overflow-hidden rounded-[1.25rem] bg-soap-ink sm:rounded-[1.75rem]', className)}>
      <iframe
        src={src}
        title={title}
        loading="lazy"
        // In blog posts, .prose gives iframes margins of their own.
        className="absolute inset-0 !m-0 h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
