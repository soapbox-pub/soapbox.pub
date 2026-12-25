import { ArrowUpRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthor } from "@/hooks/useAuthor";
import { useDeveloperStats } from "@/hooks/useDeveloperStats";
import { genUserName } from "@/lib/genUserName";
import { nip19 } from "nostr-tools";

interface DeveloperProfileProps {
  npub: string;
}

function DeveloperProfile({ npub }: DeveloperProfileProps) {
  const pubkey = (() => {
    try {
      const decoded = nip19.decode(npub);
      if (decoded.type === 'npub') {
        return decoded.data;
      }
      return npub;
    } catch {
      return npub;
    }
  })();

  const { data: author, isLoading: authorLoading } = useAuthor(pubkey);
  const { data: stats, isLoading: statsLoading } = useDeveloperStats(pubkey);

  const metadata = author?.metadata;
  const displayName = metadata?.display_name || metadata?.name || genUserName(pubkey);
  const about = metadata?.about;

  if (authorLoading || statsLoading) {
    return (
      <li className="flex items-start gap-5 sm:gap-7">
        <Skeleton className="h-24 w-24 shrink-0 rounded-full bg-white sm:h-36 sm:w-36" />
        <div className="flex-1 space-y-3 pt-3">
          <Skeleton className="h-7 w-40 bg-white" />
          <Skeleton className="h-5 w-full bg-white" />
          <Skeleton className="h-5 w-2/3 bg-white" />
        </div>
      </li>
    );
  }

  const counts = [
    { n: stats?.customNips || 0, one: "custom NIP", many: "custom NIPs" },
    { n: stats?.apps || 0, one: "app", many: "apps" },
    { n: stats?.repos || 0, one: "repo", many: "repos" },
  ];

  return (
    <li>
      <a href={`https://nostrhub.io/${npub}`} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-5 outline-none sm:gap-7">
        <Avatar className="h-24 w-24 shrink-0 border-[7px] border-white transition-transform group-hover:scale-105 group-focus-visible:scale-105 sm:h-36 sm:w-36 sm:border-[10px]">
          <AvatarImage src={metadata?.picture} alt="" className="object-cover" />
          <AvatarFallback className="bg-soap-yellow font-display text-3xl font-extrabold text-soap-ink">
            {displayName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span className="min-w-0 pt-1 sm:pt-3">
          <span className="flex items-center gap-1.5 font-display text-2xl font-extrabold leading-tight decoration-[3px] underline-offset-4 group-hover:underline group-focus-visible:underline sm:text-3xl">
            <span className="min-w-0 break-words">{displayName}</span>
            <ArrowUpRight className="h-6 w-6 shrink-0" aria-hidden="true" />
          </span>
          {about && <span className="mt-1.5 line-clamp-2 break-words text-lg leading-snug">{about}</span>}
          <span className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-lg">
            {counts.map((c) => (
              <span key={c.many} className="whitespace-nowrap"><b className="font-display font-extrabold">{c.n}</b> {c.n === 1 ? c.one : c.many}</span>
            ))}
          </span>
        </span>
      </a>
    </li>
  );
}

export function FeaturedDevelopers() {
  const featuredNpubs = [
    "npub1q3sle0kvfsehgsuexttt3ugjd8xdklxfwwkh559wxckmzddywnws6cd26p",
    "npub18ams6ewn5aj2n3wt2qawzglx9mr4nzksxhvrdc4gzrecw7n5tvjqctp424",
    "npub1gcxzte5zlkncx26j68ez60fzkvtkm9e0vrwdcvsjakxf9mu9qewqlfnj5z",
    "npub1ye5ptcxfyyxl5vjvdjar2ua3f0hynkjzpx552mu5snj3qmx5pzjscpknpr"
  ];

  return (
    <div>
      <h3 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Featured developers</h3>
      <ul className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-10 lg:grid-cols-2 [&>li]:min-w-0">
        {featuredNpubs.map((npub) => (
          <DeveloperProfile key={npub} npub={npub} />
        ))}
      </ul>
    </div>
  );
}
