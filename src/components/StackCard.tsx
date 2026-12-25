import { ArrowUpRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Pill } from "@/components/site";
import { useAuthor } from "@/hooks/useAuthor";
import { genUserName } from "@/lib/genUserName";
import { cn } from "@/lib/utils";
import type { StackEvent } from "@/hooks/useStacks";
import { nip19 } from 'nostr-tools';

interface StackCardProps {
  stack: StackEvent;
  /** Gives the row a yellow dot and larger title. */
  featured?: boolean;
  /** The line stops at the last row. */
  last?: boolean;
}

/** One published template, as a dot on the list's line with its author inside. */
export function StackCard({ stack, featured = false, last = false }: StackCardProps) {
  const author = useAuthor(stack.pubkey);
  const metadata = author.data?.metadata;

  const d = stack.tags.find(([name]) => name === 'd')?.[1] || '';
  const title = stack.tags.find(([name]) => name === 'title')?.[1] || 'Untitled Stack';
  const description = stack.tags.find(([name]) => name === 'description')?.[1] ||
                     stack.content || 'No description available';
  const version = stack.tags.find(([name]) => name === 'version')?.[1] || 'v1.0.0';
  const tags = stack.tags.filter(([name]) => name === 't').map(([, tag]) => tag);

  const naddr = nip19.naddrEncode({
    identifier: d,
    pubkey: stack.pubkey,
    kind: 30717,
  });

  const displayName = metadata?.name ?? genUserName(stack.pubkey);
  const authorInitials = displayName.slice(0, 2).toUpperCase();

  return (
    <li className="relative grid grid-cols-[56px_minmax(0,1fr)] gap-x-5 pb-12 last:pb-0 sm:grid-cols-[80px_minmax(0,1fr)] sm:gap-x-8">
      {!last && <span aria-hidden="true" className="absolute bottom-0 left-[23px] top-4 w-[10px] bg-soap-blue sm:left-[33px] sm:w-[14px]" />}
      <Avatar className="relative h-14 w-14 border-[5px] border-soap-blue sm:h-20 sm:w-20 sm:border-[7px]">
        <AvatarImage src={metadata?.picture} alt="" className="object-cover" />
        <AvatarFallback className={cn("font-display text-lg font-extrabold text-soap-ink", featured ? "bg-soap-yellow" : "bg-white")}>
          {authorInitials}
        </AvatarFallback>
      </Avatar>
      <div className="grid min-w-0 gap-x-10 gap-y-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="min-w-0">
          <h3 className={cn("break-words font-display font-extrabold leading-tight", featured ? "text-4xl sm:text-5xl" : "text-3xl")}>{title}</h3>
          <p className="mt-1 text-lg">by @{displayName}, {version}</p>
          <p className="mt-2 line-clamp-3 max-w-3xl break-words text-lg leading-relaxed">{description}</p>
          {tags.length > 0 && (
            <p className="mt-2 break-words text-base font-bold">
              {tags.slice(0, 4).map((tag) => `#${tag}`).join('  ')}
              {tags.length > 4 && ` and ${tags.length - 4} more`}
            </p>
          )}
        </div>
        <Pill to={`https://getstacks.dev/stack/${naddr}`} look={featured ? "ink" : "line"} size="sm" className="justify-self-start">
          Use this stack <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Pill>
      </div>
    </li>
  );
}
