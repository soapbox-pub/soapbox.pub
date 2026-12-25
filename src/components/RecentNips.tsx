import { ArrowUpRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Pill } from "@/components/site";
import { useCustomNips } from "@/hooks/useCustomNips";
import { useAuthor } from "@/hooks/useAuthor";
import { genUserName } from "@/lib/genUserName";
import { nip19 } from "nostr-tools";

import type { NostrEvent } from "@nostrify/nostrify";

interface NipItemProps {
  nip: {
    id: string;
    pubkey: string;
    title: string;
    summary?: string;
    identifier: string;
    publishedAt?: number;
    createdAt: number;
    tags: string[];
    event: NostrEvent;
    kinds: string[];
  };
}

function NipItem({ nip }: NipItemProps) {
  const author = useAuthor(nip.pubkey);
  const authorName = author.data?.metadata?.name ?? genUserName(nip.pubkey);

  const naddr = nip19.naddrEncode({
    identifier: nip.identifier,
    pubkey: nip.pubkey,
    kind: 30817,
  });

  return (
    <li className="border-b-[6px] border-soap-lime">
      <a href={`https://nostrhub.io/${naddr}`} target="_blank" rel="noopener noreferrer" className="group grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 py-6 outline-none">
        <span className="min-w-0">
          <span className="line-clamp-2 break-words font-display text-2xl font-extrabold leading-tight decoration-[3px] underline-offset-4 group-hover:underline group-focus-visible:underline sm:text-3xl">{nip.title}</span>
          {nip.summary && <span className="mt-1.5 line-clamp-2 break-words text-lg leading-snug">{nip.summary}</span>}
          <span className="mt-2 block break-words text-base font-bold">
            {authorName}, {new Date(nip.createdAt * 1000).toLocaleDateString()}
            {nip.kinds.length > 0 && (
              <>
                {nip.kinds.length === 1 ? ", kind " : ", kinds "}
                {nip.kinds.slice(0, 3).join(", ")}
                {nip.kinds.length > 3 && ` and ${nip.kinds.length - 3} more`}
              </>
            )}
          </span>
        </span>
        <ArrowUpRight className="mt-1 h-7 w-7 shrink-0" aria-hidden="true" />
      </a>
    </li>
  );
}

function NipSkeleton() {
  return (
    <li className="space-y-3 border-b-[6px] border-soap-lime py-6">
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-4 w-1/2" />
    </li>
  );
}

export function RecentNips() {
  const { data: nips, isLoading, error } = useCustomNips(3);

  return (
    <div className="min-w-0">
      {error ? (
        <p className="text-lg font-medium">The custom NIPs could not be loaded. Try switching to a different relay.</p>
      ) : !isLoading && (!nips || nips.length === 0) ? (
        <p className="text-lg font-medium">No custom NIPs found. Yours could be the first.</p>
      ) : (
        <ul className="border-t-[6px] border-soap-lime">
          {isLoading
            ? Array.from({ length: 3 }, (_, i) => <NipSkeleton key={i} />)
            : nips?.map((nip) => <NipItem key={nip.id} nip={nip} />)}
        </ul>
      )}
      <Pill to="https://nostrhub.io/nips" className="mt-8">
        Browse all NIPs <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
      </Pill>
    </div>
  );
}
