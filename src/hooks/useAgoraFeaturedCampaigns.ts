/**
 * Live campaigns for the /agora page, chosen and totaled the way Agora's home page does
 * (useHomeVerifiedCampaigns and useCampaignDonations in Agora 2.12):
 *
 *  1. A campaign qualifies when a member of the World Liberty Congress or Team Soapbox follow packs,
 *     or the Stringer Foundation, has published an `agora.verified` label for it. A verifier takes a
 *     label back with a deletion, and campaigns a moderator has hidden are dropped.
 *  2. Soapbox's "featured-campaigns" list comes first, in its own order. The rest follow, newest first.
 *     At most two come from one country, so the row shows more of the world.
 *  3. The total is everything the campaign's public Bitcoin address has received, read from a block
 *     explorer, plus card payments reported by the campaign's `pay` page. Nostr receipts miss
 *     donations from outside wallets, so they aren't used.
 */

import { useQuery } from '@tanstack/react-query';
import type { NostrEvent, NostrFilter } from '@nostrify/nostrify';
import { useNostr } from '@/hooks/useNostr';

const LABEL_KIND = 1985;
const CAMPAIGN_KIND = 33863;
const FOLLOW_PACK_KIND = 39089;
const LIST_KIND = 30003;
const VERIFIED = 'agora.verified';
const MODERATION = 'agora.moderation';

/** Publishes the follow packs and the featured list. */
const CURATOR = '932614571afcbad4d17a191ee281e39eebbb41b93fac8fd87829622aeb112f4d';
const TEAM_PACK = 'k4p5w0n22suf';
const WLC_PACK = 'gllbeu7itctq';
const STRINGER = '387b42db332d6c62b341c7f43e428eb35cdd37a0f4eceab15391e1e99fe91f3f';
/** The account that runs Agora's shared funds. Their gifts pass through Agora, so the page leaves them out. */
const AGORA_PUBKEY = '2fb42317a9835e0fabb405aebbea6c61b6b2d384be7febe8125840b3516685fc';
/** Fundraisers for Soapbox's own work. */
const OURS = ['team-soapbox'];
/** Sami's campaign has a section of its own on the page. */
const FEATURED_ELSEWHERE = ['your-support-keeps-us-alive'];

const AGORA_RELAYS = ['wss://relay.ditto.pub/', 'wss://relay.dreamith.to/', 'wss://relay.primal.net/'];
const EXPLORERS = ['https://mempool.space/api', 'https://blockstream.info/api'];

export const MAX_FEATURED_CAMPAIGNS = 5;
const PER_COUNTRY = 2;

export interface AgoraFeaturedCampaign {
  /** Addressable coordinate `33863:<pubkey>:<d>`. */
  aTag: string;
  pubkey: string;
  identifier: string;
  title: string;
  summary: string;
  /** HTTPS banner URL, if the campaign has one. */
  banner?: string;
  /** ISO 3166-1 alpha-2 country code, if tagged. */
  countryCode?: string;
  goalUsd?: number;
  /** Dollars received, at today's Bitcoin price. Missing when the totals couldn't be loaded, or can't be known. */
  raisedUsd?: number;
  /** Payments to the public address. */
  giftCount?: number;
  /** The campaign's page on agora.spot. */
  naddr: string;
}

const tag = (event: NostrEvent, name: string) => event.tags.find(([n]) => n === name)?.[1];
const pubkeys = (event?: NostrEvent) => (event ? event.tags.filter(([n, v]) => n === 'p' && /^[0-9a-f]{64}$/.test(v ?? '')).map(([, v]) => v) : []);
const newest = (events: NostrEvent[]) => events.reduce<NostrEvent | undefined>((a, b) => (!a || b.created_at > a.created_at ? b : a), undefined);
const coordOf = (event: NostrEvent) => `${event.kind}:${event.pubkey}:${tag(event, 'd') ?? ''}`;
const httpsUrl = (value?: string) => (value && /^https:\/\//i.test(value) ? value : undefined);

/** The opening of a campaign's story: its first full paragraphs, without headings, pictures, links, or markup. */
function opening(story: string): string {
  const plain = story
    .split('\n')
    .filter((line) => !/^\s*(?:#|!\[|https?:)/.test(line) && !/hero image/i.test(line))
    .map((line) =>
      line
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/(?:https?:\/\/|nostr:)\S+/g, '')
        .replace(/[*_#>`~|]+/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((line) => line.length > 50)
    .join(' ')
    .replace(/^EN\s+/, '');
  return plain.length > 220 ? `${plain.slice(0, 220).replace(/\s\S*$/, '')}…` : plain;
}

async function explorer<T>(path: string, signal: AbortSignal): Promise<T | undefined> {
  for (const base of EXPLORERS) {
    try {
      const res = await fetch(`${base}${path}`, { signal });
      if (res.ok) return (await res.json()) as T;
    } catch {
      // try the next one
    }
  }
  return undefined;
}

/** Card payments, in cents, that a campaign's checkout page reports. */
async function cardCents(url: string, signal: AbortSignal): Promise<number> {
  try {
    const res = await fetch(url, { headers: { accept: 'application/json' }, signal });
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) return 0;
    const { received } = (await res.json()) as { received?: unknown };
    return typeof received === 'number' && received > 0 ? received : 0;
  } catch {
    return 0;
  }
}

export function useAgoraFeaturedCampaigns() {
  const { nostr } = useNostr();

  return useQuery<AgoraFeaturedCampaign[]>({
    queryKey: ['agora-featured-campaigns'],
    queryFn: async (c) => {
      const pool =
        typeof (nostr as { group?: unknown }).group === 'function'
          ? (nostr as unknown as { group: (urls: string[]) => typeof nostr }).group(AGORA_RELAYS)
          : nostr;
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(9000)]);
      const ask = (filters: NostrFilter[]) => pool.query(filters, { signal });

      const [curated, verified, moderation] = await Promise.all([
        ask([
          { kinds: [FOLLOW_PACK_KIND], authors: [CURATOR], '#d': [TEAM_PACK, WLC_PACK] },
          { kinds: [LIST_KIND], authors: [CURATOR], '#d': ['featured-campaigns'] },
        ]),
        ask([{ kinds: [LABEL_KIND], '#L': [VERIFIED], limit: 500 }]),
        ask([{ kinds: [LABEL_KIND], '#L': [MODERATION], limit: 500 }]),
      ]);
      const own = curated.filter((e) => e.pubkey === CURATOR);
      const pack = (d: string) => pubkeys(newest(own.filter((e) => e.kind === FOLLOW_PACK_KIND && tag(e, 'd') === d)));
      const team = new Set(pack(TEAM_PACK)), wlc = new Set(pack(WLC_PACK));
      const order = (newest(own.filter((e) => e.kind === LIST_KIND))?.tags ?? []).filter(([n]) => n === 'a').map(([, v]) => v);

      // The newest hide or unhide from a moderator wins.
      const hides = new Map<string, { hidden: boolean; at: number }>();
      for (const e of moderation) {
        const value = tag(e, 'l'), coord = tag(e, 'a');
        if (!team.has(e.pubkey) || !coord || (value !== 'hidden' && value !== 'unhidden')) continue;
        if ((hides.get(coord)?.at ?? 0) < e.created_at) hides.set(coord, { hidden: value === 'hidden', at: e.created_at });
      }

      const labels = verified.filter((e) => {
        const coord = tag(e, 'a') ?? '';
        return (
          (team.has(e.pubkey) || wlc.has(e.pubkey) || e.pubkey === STRINGER) &&
          tag(e, 'l') === 'verified' &&
          coord.startsWith(`${CAMPAIGN_KIND}:`) &&
          coord.split(':')[1] !== e.pubkey &&
          !hides.get(coord)?.hidden
        );
      });
      if (!labels.length) return [];
      const coords = [...new Set(labels.map((e) => tag(e, 'a')!))];

      const found = await ask([
        { kinds: [CAMPAIGN_KIND], authors: [...new Set(coords.map((a) => a.split(':')[1]))], '#d': coords.map((a) => a.split(':').slice(2).join(':')) },
        { kinds: [5], '#a': coords },
        { kinds: [5], '#e': labels.map((e) => e.id) },
      ]);
      const deletions = found.filter((e) => e.kind === 5);
      const kept = labels.filter((l) => !deletions.some((d) => d.pubkey === l.pubkey && d.tags.some(([n, v]) => n === 'e' && v === l.id)));

      const latest = new Map<string, NostrEvent>();
      for (const e of found) {
        if (e.kind !== CAMPAIGN_KIND) continue;
        const coord = coordOf(e);
        if ((latest.get(coord)?.created_at ?? 0) < e.created_at) latest.set(coord, e);
      }

      const rank = (coord: string) => (order.includes(coord) ? order.indexOf(coord) : order.length);
      const ready = [...latest]
        .filter(([coord, e]) => {
          const gone = deletions.some((d) => d.pubkey === e.pubkey && d.created_at >= e.created_at && d.tags.some(([n, v]) => n === 'a' && v === coord));
          return !gone && kept.some((l) => tag(l, 'a') === coord) && tag(e, 'title') && httpsUrl(tag(e, 'banner')) && e.pubkey !== AGORA_PUBKEY && ![...OURS, ...FEATURED_ELSEWHERE].includes(tag(e, 'd') ?? '');
        })
        .sort(([a, x], [b, y]) => rank(a) - rank(b) || y.created_at - x.created_at);

      const seen = new Map<string, number>();
      const country = (e: NostrEvent) => e.tags.map(([n, v]) => (n === 'i' ? /^iso3166(?:-1)?:([A-Z]{2})/i.exec(v ?? '')?.[1]?.toUpperCase() : undefined)).find(Boolean);
      const chosen = ready
        .filter(([, e]) => {
          const code = country(e);
          if (!code) return true;
          seen.set(code, (seen.get(code) ?? 0) + 1);
          return seen.get(code)! <= PER_COUNTRY;
        })
        .slice(0, MAX_FEATURED_CAMPAIGNS);

      const price = (await explorer<{ USD?: number }>('/v1/prices', signal))?.USD;
      const { nip19 } = await import('nostr-tools');

      return Promise.all(
        chosen.map(async ([coord, e]): Promise<AgoraFeaturedCampaign> => {
          const identifier = tag(e, 'd') ?? '';
          const address = e.tags.find(([n, v]) => n === 'w' && /^bc1[qp][a-z0-9]+$/i.test(v ?? ''))?.[1];
          const pay = httpsUrl(tag(e, 'pay'));
          const [chain, cents] = await Promise.all([
            address && price ? explorer<{ chain_stats?: { funded_txo_sum?: number; funded_txo_count?: number } }>(`/address/${address}`, signal) : undefined,
            pay ? cardCents(pay, signal) : 0,
          ]);
          const sats = chain?.chain_stats?.funded_txo_sum, goal = tag(e, 'goal');
          return {
            aTag: coord,
            pubkey: e.pubkey,
            identifier,
            title: tag(e, 'title')!.trim(),
            summary: (tag(e, 'summary') ?? '').trim() || opening(e.content),
            banner: httpsUrl(tag(e, 'banner')),
            countryCode: country(e),
            goalUsd: goal && /^\d+$/.test(goal) ? parseInt(goal, 10) : undefined,
            raisedUsd: sats !== undefined && price ? (sats / 100_000_000) * price + cents / 100 : undefined,
            giftCount: chain?.chain_stats?.funded_txo_count,
            naddr: nip19.naddrEncode({ kind: CAMPAIGN_KIND, pubkey: e.pubkey, identifier, relays: AGORA_RELAYS }),
          };
        }),
      );
    },
    staleTime: 1000 * 60 * 5,
    refetchInterval: 1000 * 60 * 10,
    retry: 1,
  });
}
