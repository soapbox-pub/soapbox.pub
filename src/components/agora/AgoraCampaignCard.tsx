import { useAuthor } from '@/hooks/useAuthor';
import { type AgoraFeaturedCampaign } from '@/hooks/useAgoraFeaturedCampaigns';
import { genUserName } from '@/lib/genUserName';
import { cn } from '@/lib/utils';

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });

function countryName(code: string | undefined): string | undefined {
  if (!code) return undefined;
  // Agora's own name for the place
  if (code === 'PS') return 'Palestine';
  if (code === 'CD') return 'DR Congo';
  try {
    return countryNames.of(code);
  } catch {
    return undefined;
  }
}

const dollars = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

/** A live campaign. Opens on agora.spot. The first one in the grid is `lead`: wide, with its photo beside the story. */
export function AgoraCampaignCard({ campaign, lead = false }: { campaign: AgoraFeaturedCampaign; lead?: boolean }) {
  const { data: author } = useAuthor(campaign.pubkey);
  const organizer = author?.metadata?.name || author?.metadata?.display_name || genUserName(campaign.pubkey);
  const picture = author?.metadata?.picture;
  const country = countryName(campaign.countryCode);
  const { raisedUsd, goalUsd, giftCount } = campaign;
  const progress = raisedUsd && goalUsd ? Math.min(100, (raisedUsd / goalUsd) * 100) : 0;

  return (
    <a
      href={`https://agora.spot/${campaign.naddr}`}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'group flex h-full min-w-0 flex-col overflow-hidden rounded-[2rem] border-[6px] border-soap-mist bg-soap-mist outline-none transition-colors hover:border-soap-orange focus-visible:border-soap-orange',
        lead && 'lg:col-span-2 lg:flex-row',
      )}
    >
      <span className={cn('relative block aspect-[16/10] shrink-0 overflow-hidden rounded-[1.6rem] bg-soap-orange', lead && 'lg:aspect-auto lg:w-[62%]')}>
        {campaign.banner && <img src={campaign.banner} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
        {country && <span className="absolute bottom-3 left-3 rounded-full bg-white px-4 py-1 font-display text-lg font-bold text-soap-ink">{country}</span>}
      </span>

      <span className={cn('flex min-w-0 flex-1 flex-col p-5 sm:p-6', lead && 'lg:p-8')}>
        <span className={cn('line-clamp-3 break-words font-display text-2xl font-bold leading-tight group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4', lead && 'lg:text-4xl')}>{campaign.title}</span>
        {campaign.summary && <span className={cn('mt-2 line-clamp-3 break-words text-lg leading-snug', lead && 'lg:mt-4 lg:line-clamp-4')}>{campaign.summary}</span>}

        <span className="mt-4 flex min-w-0 items-center gap-3">
          {picture ? (
            <img src={picture} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-full bg-white object-cover" />
          ) : (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-soap-yellow font-display font-bold">{organizer.charAt(0).toUpperCase()}</span>
          )}
          <span className="min-w-0 truncate text-lg font-bold">{organizer}</span>
        </span>

        <span className="mt-auto block pt-5">
          {raisedUsd !== undefined && raisedUsd > 0 && (
            <>
              <span className="block font-display text-3xl font-extrabold tabular-nums leading-none text-[#c93d10]">{dollars(raisedUsd)} raised</span>
              {progress > 0 && (
                <span className="mt-3 block h-4 overflow-hidden rounded-full bg-white">
                  <span className="block h-full min-w-4 rounded-full bg-soap-orange" style={{ width: `${progress}%` }} />
                </span>
              )}
            </>
          )}
          <span className="mt-2 block text-lg leading-snug">
            {[giftCount ? `${giftCount} ${giftCount === 1 ? 'gift' : 'gifts'}` : '', goalUsd ? `${dollars(goalUsd)} goal` : ''].filter(Boolean).join(', ')}
          </span>
        </span>
      </span>
    </a>
  );
}

/** Holds the space while campaigns load. */
export function AgoraCampaignCardSkeleton({ lead = false }: { lead?: boolean }) {
  return (
    <div className={cn('flex h-full min-h-[440px] flex-col rounded-[2rem] border-[6px] border-soap-mist bg-soap-mist motion-safe:animate-pulse', lead && 'lg:col-span-2 lg:flex-row')} aria-hidden="true">
      <div className={cn('aspect-[16/10] shrink-0 rounded-[1.6rem] bg-white', lead && 'lg:aspect-auto lg:w-[62%]')} />
      <div className="flex-1 space-y-4 p-6">
        <div className="h-7 w-full rounded-full bg-white" />
        <div className="h-7 w-2/3 rounded-full bg-white" />
        <div className="h-10 w-10 rounded-full bg-white" />
      </div>
    </div>
  );
}
