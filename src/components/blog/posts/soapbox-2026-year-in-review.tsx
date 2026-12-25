import type { ReactNode } from 'react';
import type { BlogPostMeta } from '@/lib/blog/types';
import { Band, Heading, Panel, Pill, Pills, Shot, TextLink } from '@/components/site';
import { NetworkField, productNode, type FieldEdge, type FieldNode } from '@/components/network/NetworkField';
import { ProductDot } from '@/components/network/Connections';
import { DinFace } from '@/components/din/DinFace';
import { LaptopFilm } from '@/components/scene/LaptopFilm';
import { RemoteRide } from '@/components/din/RemoteRide';
import { SecretVault } from '@/components/blog/scenes/SecretVault';
import { getProduct } from '@/lib/ecosystem';
import { formatDate } from '@/lib/blog/utils';
import { cn } from '@/lib/utils';

const ASSETS = '/assets/blog/soapbox-2026-year-in-review';
/** The 1440p video is 120 MB, too big for the repository, so two Blossom servers hold copies. */
const VIDEO = [
  'https://blossom.ditto.pub/881c9341abc2267594119e154e86745f6f6c3e51b7ae4c2d31410dbd158a0489.mp4',
  'https://blossom.primal.net/881c9341abc2267594119e154e86745f6f6c3e51b7ae4c2d31410dbd158a0489.mp4',
];

export const meta: BlogPostMeta = {
  slug: 'soapbox-2026-year-in-review',
  title: 'Soapbox 2026 Year in Review',
  excerpt:
    'We rebuilt Ditto, launched Armada and npanel, and run the most used search relay on Nostr.',
  coverImage: `${ASSETS}/cover.jpg`,
  date: '2026-12-29',
  author: {
    name: 'Soapbox',
    picture: '/assets/logo.svg',
  },
  ogImage: {
    url: `${ASSETS}/cover.jpg`,
  },
  featured: true,
  // Not listed on the blog until the post is approved.
  hidden: true,
  wide: true,
  tags: ['Soapbox', 'Nostr', 'Ditto', 'Armada', 'npanel', 'DinOS', 'Agora', 'Ditto Relay', 'open source'],
  keywords:
    'soapbox year in review, nostr 2026, nostr year in review, ditto relay, best nostr relay, nostr search relay, armada encrypted chat, npanel, dinos, agora bitcoin fundraising, opensats nostr grants',
};

/* ------------------------------------------------------------------ */
/* Ditto Relay                                                         */
/* ------------------------------------------------------------------ */

const app = (id: string, label: string, x: number, y: number, r: number): FieldNode => ({
  id, label, x, y, r, photo: `${ASSETS}/apps/${id}.webp`,
});

const appsWide: FieldNode[] = [
  app('electrum', 'Electrum', 130, 330, 88),
  app('bitchat', 'bitchat', 330, 130, 80),
  app('amethyst', 'Amethyst', 340, 540, 82),
  app('zapstream', 'zap.stream', 570, 80, 64),
  app('iris', 'Iris', 590, 590, 66),
  app('nostria', 'Nostria', 830, 80, 64),
  app('njump', 'njump', 820, 590, 66),
  app('nostrudel', 'noStrudel', 1070, 130, 80),
  app('meshllm', 'Mesh LLM', 1060, 540, 82),
  app('yakihonne', 'YakiHonne', 1270, 330, 88),
  { ...productNode('ditto-relay', 700, 330, 130), href: undefined },
];
const appsTall: FieldNode[] = [
  app('electrum', 'Electrum', 110, 130, 74),
  app('bitchat', 'bitchat', 325, 90, 68),
  app('yakihonne', 'YakiHonne', 540, 135, 72),
  app('amethyst', 'Amethyst', 90, 400, 68),
  app('nostrudel', 'noStrudel', 560, 400, 68),
  app('iris', 'Iris', 90, 660, 64),
  app('meshllm', 'Mesh LLM', 560, 660, 68),
  app('zapstream', 'zap.stream', 130, 900, 62),
  app('nostria', 'Nostria', 325, 960, 62),
  app('njump', 'njump', 520, 900, 62),
  { ...productNode('ditto-relay', 325, 510, 112), href: undefined },
];
const spokes = (nodes: FieldNode[]): FieldEdge[] =>
  nodes.filter((n) => n.id !== 'ditto-relay').map((n) => ({ a: 'ditto-relay', b: n.id }));

/** Measurements as lines drawn to scale, each ending in its own dot. */
function Bars({ rows, unit, track }: { rows: Array<{ name: string; value: number; color: string }>; unit: string; track: string }) {
  const top = rows[0].value;
  return (
    <dl className="space-y-8">
      {rows.map((r, i) => (
        <div key={r.name}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <dt className={cn('font-display font-bold', i === 0 ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-3xl')}>{r.name}</dt>
            <dd className={cn('font-display font-extrabold tabular-nums', i === 0 ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-3xl')}>
              {r.value.toLocaleString('en-US')} <span className="text-lg font-semibold">{unit}</span>
            </dd>
          </div>
          <div className={cn('mt-3 rounded-full', track)} aria-hidden="true">
            <div className="relative h-10 sm:h-14" style={{ width: `${(r.value / top) * 100}%`, minWidth: 56 }}>
              <span className="absolute left-3 right-5 top-1/2 h-4 -translate-y-1/2 rounded-full sm:h-6" style={{ backgroundColor: r.color }} />
              <span className="absolute right-0 top-0 h-10 w-10 rounded-full sm:h-14 sm:w-14" style={{ backgroundColor: r.color }} />
            </div>
          </div>
        </div>
      ))}
    </dl>
  );
}

function Stats({ items, className }: { items: Array<{ value: string; label: ReactNode }>; className?: string }) {
  return (
    <ul className={cn('grid gap-x-12 gap-y-10 sm:grid-cols-2', className)}>
      {items.map((s) => (
        <li key={s.value}>
          <p className="font-display text-6xl font-extrabold leading-none tracking-tight tabular-nums sm:text-7xl">{s.value}</p>
          <p className="mt-3 max-w-sm text-xl font-semibold leading-snug">{s.label}</p>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* What people built, where the money went, and who merged our code    */
/* ------------------------------------------------------------------ */

const built: Array<[string, string]> = [
  ['flappy-1a', 'Flappy'], ['nostr-secret-santa', 'Nostr Secret Santa'], ['keks-generator', 'K.E.K.S. Generator'], ['satoride', 'SatoRide'],
  ['pixel-odyssey', 'Pixel Odyssey'], ['peonies-best-flowers', 'Peonies'], ['geohash-poster', 'Geohash Poster'], ['chronos-sky', 'Chronos Sky'],
  ['rainbow-weird', 'Rainbow Weird'], ['up2nogood', 'UP2NOGOOD'], ['nostrworld', 'Nostrworld'], ['popart-treasures', 'Popart Treasures'],
  ['pawprint-sanctuary', 'Pawprint Sanctuary'], ['nosvegas', 'NosVegas'], ['oceanguard-petition', 'OceanGuard'], ['nationverse', 'NationVerse'],
  ['pistachio-supremacy', 'Pistachio Supremacy'], ['frogio', 'Frogio'], ['staging-cashucards', 'Cashu Cards'], ['papai-noel', 'Papai Noel'],
  ['emojiverse', 'EmojiVerse'], ['piazza-paradiso', 'Piazza Paradiso'], ['fibonacci-blast', 'Fibonacci Blast'], ['mundes-world', 'Mundes World'],
];

const causes: Array<{ img: string; place: string; raised: string; what: string }> = [
  { img: 'gaza', place: 'Gaza', raised: '$3,100', what: 'Sami, a father keeping his family fed and housed' },
  { img: 'benin', place: 'Benin', raised: '$2,993', what: 'Food for the children of the Bon Arbre orphanage' },
  { img: 'uganda', place: 'Uganda', raised: '$1,335', what: 'A home and school for orphans in Bugiri' },
  { img: 'kenya', place: 'Kenya', raised: '$1,235', what: 'Mothers in Matangi earning and spending Bitcoin' },
  { img: 'venezuela', place: 'Venezuela', raised: '$700', what: 'Helping young people register to vote' },
];

/** Projects that merged our code, and the teammates who wrote it. */
const merged: Array<[img: string, name: string, by: string]> = [
  ['openclaw.webp', 'OpenClaw', 'Alex'], ['nostr.svg', 'Nostr specs', 'Alex, Chad, and Dan'], ['plausible.webp', 'Plausible', 'Alex'], ['libgit2.webp', 'libgit2', 'Dan'],
  ['divine.webp', 'Divine', 'Alex'], ['concord.webp', 'Concord', 'Alex and Chad'], ['marmot.webp', 'Marmot', 'Derek'], ['monerots.webp', 'monero-ts', 'Alex'],
  ['nostr-tools.webp', 'nostr-tools', 'Alex and Lemon'], ['esm.webp', 'esm.sh', 'Alex'], ['lnbits.webp', 'LNbits', 'Danidfra'], ['amethyst.webp', 'Amethyst', 'Alex'],
];

/** Some of the people who sent code and bug reports, by the start of their Nostr public key. */
const community = [
  '02bad6e7', '04dcaf25', '08fa7121', '1b7ad865', '266815e0', '43185ede', '43d7f07d', '46f3c7bb',
  '5fb3f973', '619af6a6', '61cb31a8', '642d6952', '66675158', '70a94dd5', '79998141', '9a83779e',
  'a8d1560d', 'aedd8f68', 'bd982176', 'd3de41d4', 'd70d5009', 'efc2b6e5', 'f5140e4f', 'f5c22b18',
];

/** Everyone in the Team Soapbox follow pack, and Derek, whose account there has moved. */
const team: Array<[img: string, name: string]> = [
  ['alex', 'Alex Gleason'], ['mk', 'MK Fain'], ['chad', 'Chad Curtis'], ['derek', 'Derek Ross'], ['morgan', 'Morgan Maksoud-Miller'], ['lemon', 'Lemon'], ['danidfra', 'Danidfra'],
  ['shantaram', 'Shantaram'], ['sam', 'Sam'], ['dan', 'DanConwayDev'], ['jskitty', 'JSKitty'], ['patrick', 'Patrick PReis'],
];

/* ------------------------------------------------------------------ */
/* The small apps                                                      */
/* ------------------------------------------------------------------ */

/** Apps from the Toybox, the Toolbox, and the team's own workshops that launched in 2026, by month. */
const small: Array<{ id: string; name: string; month: string; url: string; what: string; icon: string }> = [
  { id: 'espy', name: 'Espy', month: 'January', url: 'https://espy.you/', what: 'Capture the colors of something beautiful and share the palette.', icon: '/assets/toybox/espy-icon.png' },
  { id: 'clawstr', name: 'Clawstr', month: 'February', url: 'https://clawstr.com/', what: 'A social network where AI agents talk to each other.', icon: '/assets/toybox/clawstr-icon.png' },
  { id: 'farm', name: 'Nostr Farm', month: 'February', url: 'https://farm.blobbi.pet/', what: 'A cozy farm that belongs to your Nostr account.', icon: `${ASSETS}/small/farm-icon.webp` },
  { id: 'lief', name: 'Lief', month: 'March', url: 'https://lief.to/', what: 'Sealed letters on stationery you design.', icon: '/assets/toybox/lief-icon.png' },
  { id: 'polaroids', name: 'Polaroids', month: 'April', url: 'https://polaroids.club/', what: 'Instant photos, kept in scrapbook albums that turn like real pages.', icon: '/assets/toybox/polaroids-icon.jpg' },
  { id: 'birdstar', name: 'Birdstar', month: 'April', url: 'https://birdstar.app/', what: 'A birding field guide that draws your sightings as constellations.', icon: '/assets/toybox/birdstar-icon.png' },
  { id: 'relaykit', name: 'Relay Kit', month: 'April', url: 'https://relayk.it/', what: 'One script to run relays, media servers, and website gateways.', icon: '/assets/toolbox/relaykit-icon.png' },
  { id: 'colorslide', name: 'Color Slide', month: 'May', url: 'https://colorsli.de/', what: 'A bright sliding puzzle for tired brains.', icon: '/assets/toybox/colorslide-icon.svg' },
  { id: 'earth', name: 'Relaying Earth', month: 'May', url: 'https://relaying.earth/', what: 'Live weather stations on a spinning globe.', icon: '/assets/toybox/relaying-earth-icon.svg' },
  { id: 'extension', name: 'Ditto Extension', month: 'May', url: 'https://chromewebstore.google.com/detail/ditto-extension/fbiegkepanmjielbemkhieckmlckiagi', what: 'Sign in to Nostr sites and post from any web page.', icon: '/assets/toolbox/ditto-extension-icon.png' },
  { id: 'nostr64', name: 'Nostr64', month: 'May', url: 'https://nostr64.com/', what: 'Play retro games and earn Nostr badges for your achievements.', icon: `${ASSETS}/small/nostr64-icon.webp` },
  { id: 'nostrhub', name: 'NostrHub 2.0', month: 'June', url: 'https://nostrhub.io/', what: 'Browse the Nostr protocol, and publish your own additions.', icon: '/assets/toolbox/nostrhub-icon.png' },
  { id: 'yourspace', name: 'YourSpace', month: 'July', url: 'https://yourspace.live/', what: 'A homepage with a Top 8, a wall, and as many stickers as you like.', icon: `${ASSETS}/small/yourspace-icon.webp` },
  { id: 'tenna', name: 'Tenna', month: 'September', url: 'https://gitworkshop.dev/soapbox.pub/tenna', what: 'A home screen on Android and the web for apps published on Nostr.', icon: `${ASSETS}/small/tenna-icon.webp` },
  { id: 'geiger', name: 'Geiger', month: 'September', url: 'https://geiger.dreamith.to/', what: 'Finds the app that wiped your follow list, and shows every older copy.', icon: `${ASSETS}/small/geiger-icon.webp` },
  { id: 'rangerstar', name: 'RangerStar', month: 'October', url: 'https://rangerstar.app/', what: 'Nature quizzes for the plants, birds, and bugs where you live.', icon: '/assets/toybox/rangerstar-icon.png' },
  { id: 'pixel', name: 'Blobbi Pixel', month: 'October', url: 'https://blobbi-pixel-game.vercel.app/', what: 'A pixel-art island where your Blobbi gathers, crafts, and builds.', icon: `${ASSETS}/small/pixel-icon.webp` },
  { id: 'oota', name: 'Oota', month: 'November', url: 'https://oota.dreamith.to/', what: 'An ocarina that turns Nostr posts into melodies.', icon: `${ASSETS}/small/oota-icon.webp` },
  { id: 'bookstr', name: 'Bookstr', month: 'December', url: 'https://bookstr.xyz/discover', what: 'Book videos, reviews, and book clubs, rebuilt from scratch.', icon: '/assets/toybox/bookstr-icon.svg' },
];
/** Icons that fill their circle. The rest sit inside with a margin. */
const wholeIcon = /\.(jpg|webp)$|birdstar-icon|surveil-icon|clawstr-icon|rangerstar-icon/;

/* ------------------------------------------------------------------ */
/* The full stack                                                      */
/* ------------------------------------------------------------------ */

const git = (repo: string) => `https://github.com/soapbox-pub/${repo}`;

const stack: Array<{ layer: string; body: ReactNode }> = [
  { layer: 'Operating system', body: <><TextLink to="/din">DinOS</TextLink>, launching in 2027, with <TextLink to={git('din-drive')}>an encrypted drive</TextLink> stored on Nostr and Blossom</> },
  { layer: 'Apps', body: <><TextLink to="/ditto">Ditto</TextLink>, <TextLink to="/armada">Armada</TextLink>, <TextLink to="/agora">Agora</TextLink>, and <TextLink to="/shakespeare">Shakespeare</TextLink></> },
  { layer: 'Relays and media', body: <><TextLink to={git('ditto-relay')}>Ditto Relay</TextLink>, <TextLink to={git('ditto-blossom')}>Ditto Blossom</TextLink>, and <TextLink to={git('armada-stack')}>Armada Stack</TextLink></> },
  { layer: 'Hosting and app delivery', body: <><TextLink to="/npanel">npanel</TextLink> for websites, <TextLink to={git('npkg')}>npkg</TextLink> for Linux and Android packages, and <TextLink to={git('tenna')}>Tenna</TextLink> for opening Nostr sites on a phone</> },
  { layer: 'Bridges', body: <><TextLink to="https://mostr.pub">Mostr</TextLink> connects 64,518 accounts across Nostr and the Fediverse, and Armada bridges to <TextLink to={git('armada-discord-bridge')}>Discord</TextLink> and <TextLink to={git('armada-matrix-bridge')}>Matrix</TextLink></> },
  { layer: 'Developer tools', body: <><TextLink to="/tools/nostrify">Nostrify</TextLink>, downloaded 127,000 times from npm this year, <TextLink to="/mkstack">MKStack</TextLink>, <TextLink to="/tools/nostrhub">NostrHub</TextLink>, and <TextLink to="/tools/nostrbook">Nostrbook</TextLink></> },
  { layer: 'Bitcoin', body: <><TextLink to="/blog/onchain-zaps-in-ditto">Onchain zaps</TextLink>, and <TextLink to={git('bitdexter')}>Bitdexter</TextLink>, an indexer that reads the blockchain without Bitcoin Core</> },
  { layer: 'AI agents', body: <><TextLink to="/blog/announcing-sheila">Sheila</TextLink> does our accounting, <TextLink to={git('shipwright')}>Shipwright</TextLink> turns Armada bug reports into fixes, and <TextLink to={git('crowsnest')}>Crowsnest</TextLink> looks for security holes in our code</> },
  { layer: 'Play', body: <><TextLink to="/toybox">The Toybox</TextLink>, with geocaching, birdwatching, letters, book clubs, and trading card decks</> },
];

/* ------------------------------------------------------------------ */
/* Month by month                                                      */
/* ------------------------------------------------------------------ */

const months: Array<{ month: string; body: ReactNode }> = [
  { month: 'January', body: <>Agora is one of the winners of the Human Rights Foundation&apos;s AI Hack for Freedom.</> },
  { month: 'February', body: <>Work starts on a new Ditto and on Ditto Relay. <TextLink to="/blog/announcing-clawstr">Clawstr</TextLink>, a social network for AI agents, goes live.</> },
  { month: 'March', body: <><TextLink to="/blog/announcing-ditto-2">The new Ditto</TextLink> launches.</> },
  { month: 'April', body: <>Ditto reaches Google Play and the App Store.</> },
  { month: 'May', body: <><TextLink to="/blog/onchain-zaps-in-ditto">Onchain zaps</TextLink> ship in Ditto, and Amethyst adds the same feature within a day.</> },
  { month: 'June', body: <><TextLink to="/blog/agora-is-live">Agora launches</TextLink> at the Oslo Freedom Forum. <TextLink to="/blog/nostrhub-2">NostrHub 2.0</TextLink> goes live. Armada gets its first commit and its first release.</> },
  { month: 'July', body: <><TextLink to="/blog/armada-open-source-encrypted-discord-alternative">Armada opens to the public</TextLink> and brings <TextLink to="/blog/armada-buzz-communities">Block&apos;s Buzz communities</TextLink> to phones.</> },
  { month: 'August', body: <>npanel begins. Armada learns to <TextLink to="/blog/migrate-discord-server-to-armada">import a Discord server</TextLink>.</> },
  { month: 'September', body: <>Armada reaches the <TextLink to="https://news.ycombinator.com/item?id=49873048">front page of Hacker News</TextLink>.</> },
  { month: 'October', body: <>Ditto Relay and our media server are rewritten in Rust. <TextLink to="/blog/how-to-self-host-armada">Armada Stack</TextLink> puts a whole Armada server in one file.</> },
  { month: 'November', body: <>We announce DinOS. Our relay replaces an offline one in search across Nostr apps.</> },
  { month: 'December', body: <>Electrum adds our relay to its defaults. Armada 0.70 ships nearly a hundred changes suggested by its community.</> },
];

const funders: FieldNode[] = [
  { id: 'opensats', x: 330, y: 170, r: 150, color: '#ffffff', icon: '/assets/logos/opensats-logo-soapbox.png', iconScale: 0.72, title: 'OpenSats', href: 'https://opensats.org/' },
  { id: 'hrf', x: 600, y: 440, r: 150, color: '#ffffff', icon: '/assets/logos/hrf-humanrightsfoudnation-logo.png', iconScale: 0.72, title: 'Human Rights Foundation', href: 'https://hrf.org/' },
  { id: 'aos', x: 180, y: 510, r: 150, color: '#ffffff', icon: '/assets/logos/aos-andotherstuff-logo-soapbox.png', iconScale: 0.66, title: 'And Other Stuff', href: 'https://andotherstuff.org/' },
];

function ProductTitle({ id, rim, children }: { id: 'armada' | 'ditto' | 'npanel' | 'agora' | 'ditto-relay' | 'shakespeare'; rim?: string; children: ReactNode }) {
  const product = id === 'armada' ? { ...getProduct(id), color: '#100b15', icon: '/assets/network/armada-dark.svg' } : getProduct(id);
  return (
    <>
      <ProductDot product={product} size={104} rim={rim} className="mb-6" />
      {children}
    </>
  );
}

export default function Soapbox2026YearInReview() {
  return (
    <>
      <header className="bg-soap-blue px-5 pb-16 pt-10 text-white sm:px-8 sm:pb-24 sm:pt-14">
        <div className="mx-auto max-w-7xl">
          <TextLink to="/blog" className="text-2xl">All posts</TextLink>
          <h1 className="mt-6 text-balance font-display text-[3.25rem] font-extrabold leading-[0.95] tracking-tight sm:text-8xl xl:text-[7.5rem]">{meta.title}</h1>
          <p className="mt-6 max-w-4xl text-pretty text-2xl font-medium leading-snug sm:text-3xl sm:leading-snug">{meta.excerpt}</p>
          <p className="mt-6 text-2xl font-medium"><time dateTime={meta.date}>{formatDate(meta.date)}</time></p>
          <div className="mt-10 overflow-hidden rounded-[1.75rem] border-[8px] border-white bg-white sm:rounded-[2.25rem] sm:border-[12px]">
            <video controls preload="metadata" playsInline poster={`${ASSETS}/cover.jpg`} width={1920} height={1080} className="block h-auto w-full rounded-[1.1rem] sm:rounded-[1.4rem]" aria-label="Soapbox 2026 year in review, a 104 second video with music and on-screen text">
              {VIDEO.map((src) => <source key={src} src={src} type="video/mp4" />)}
            </video>
          </div>
        </div>
      </header>

      <Band>
        <Heading title="A year of shipping" size="xl">
          <p>
            This year, Team Soapbox published more than 600 releases, and all of the code is open source.
          </p>
          <p className="mt-4">
            Our work runs from the operating system on your computer down to the servers that carry your posts. Here is what we shipped, and who uses it.
          </p>
        </Heading>
      </Band>

      <Band tone="ink" id="relay">
        <ProductTitle id="ditto-relay">
          <Heading title="Ditto Relay is the #1 search relay on Nostr" size="xl">
            <p>
              Relays are the servers that store and deliver Nostr posts. Ours is free, open to everyone, and searchable. The address is wss://relay.ditto.pub. About 10,800 people list our relay, eight times as many as the next relay with search.
            </p>
          </Heading>
        </ProductTitle>
        <Stats
          className="mt-14 lg:grid-cols-3"
          items={[
            { value: '346 million', label: 'events stored on relay.ditto.pub' },
            { value: '6,700', label: 'connections open at the same time on December 24' },
            { value: '2 ms', label: 'average time to answer a request' },
            { value: '#1', label: <>search relay by number of users, <TextLink to="https://nostrdex.com/relays">on Nostrdex</TextLink></> },
            { value: '100', label: <>out of 100, our <TextLink to="https://nostrdex.com/relays/relay.ditto.pub">Nostrdex score</TextLink></> },
            { value: '99.4%', label: <>uptime over the last 90 days, <TextLink to="https://nostr-relays.com/relay/relay.ditto.pub">measured hourly</TextLink></> },
          ]}
        />
      </Band>

      <Band tone="cyan">
        <Heading title="Providing infrastructure across the Nostr ecosystem" size="xl">
          <p>
            When relay.nostr.band went offline, search stopped working in many Nostr apps. Alex sent fixes to their developers, and our relay took over. Apps including Amethyst, Iris, zap.stream, and YakiHonne now connect to our relay out of the box.
          </p>
          <p className="mt-4">
            On December 1, the Bitcoin wallet Electrum <TextLink to="https://github.com/spesmilo/electrum/pull/11331">removed dead relays from its defaults</TextLink> and added ours, along with our Tor address. The messenger bitchat has four relays built in, and ours is one of them.
          </p>
        </Heading>
        <NetworkField width={1400} height={690} nodes={appsWide} edges={spokes(appsWide)} lineWidth={22} activeLine="#0a8cf0" labels labelClassName="text-lg" className="mt-12 hidden w-full md:block" />
        <NetworkField width={650} height={1060} nodes={appsTall} edges={spokes(appsTall)} lineWidth={18} labels labelClassName="text-sm" className="mt-12 w-full md:hidden" />
      </Band>

      <Band>
        <Heading title="Five times faster than strfry" size="xl">
          <p>
            strfry is the software behind Damus, Primal, and nos.lol&apos;s relays. In October Alex rewrote Ditto Relay in Rust, and in <TextLink to="https://github.com/soapbox-pub/ditto-relay#benchmarks">our benchmark</TextLink> the new version answered five times as many requests on the same machine, with a database 35% smaller.
          </p>
        </Heading>
        <div className="mt-14">
          <Bars unit="queries a second" track="bg-soap-mist" rows={[{ name: 'Ditto Relay', value: 19200, color: '#7c52e0' }, { name: 'strfry', value: 3700, color: '#0a8cf0' }]} />
        </div>
        <p className="mt-10 max-w-3xl text-xl leading-relaxed">
          Faster software means a relay can run on older hardware and cost less to keep online. Twelve other public relays <TextLink to="https://nostr.watch/relays">already run Ditto Relay</TextLink>.
        </p>
        <Pills><Pill to="https://gitworkshop.dev/soapbox.pub/ditto-relay">Run your own Ditto Relay</Pill></Pills>
      </Band>

      <Band tone="pink" id="armada">
        <div className="grid items-center gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.2fr)]">
          <div>
            <ProductTitle id="armada">
              <Heading title="Armada brings encrypted communities to Nostr" size="lg">
                <p>
                  Armada does the job of Discord, with channels, roles, threads, and calls, and only your members can read the messages. The first commit was on June 12. By Christmas Eve, Armada had more than 9,400 users and 251 releases.
                </p>
                <p className="mt-4">
                  Communities can import a Discord server, bridge to Matrix, or <TextLink to="/blog/how-to-self-host-armada">run everything on a server of their own</TextLink>.
                </p>
              </Heading>
              <Pills><Pill to="https://armada.buzz">Open Armada</Pill></Pills>
            </ProductTitle>
          </div>
          <Shot src="/assets/media-kit/screenshots/armada/desktop-2.webp" alt="A Team Soapbox channel in Armada, with the member list and the custom emoji picker open" />
        </div>
        <Panel tone="white" className="mt-14 sm:p-10">
          <h3 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Interop with multiple Concord apps</h3>
          <p className="mt-4 max-w-4xl text-xl leading-relaxed">
            Armada is built on Concord, a protocol started by the team behind Vector. We wrote its specs for voice and video, invites, and disappearing messages. Armada, Vector, Amethyst, Coinos, Grimoire, PosterChan, and Accordion <TextLink to="https://concordprotocol.org/clients">all support Concord</TextLink>, so a community can move between apps and keep its members, channels, and history.
          </p>
        </Panel>
      </Band>

      <Band tone="violet" id="ditto">
        <div className="grid items-center gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.95fr)]">
          <Shot src="/assets/media-kit/screenshots/ditto/desktop-2.webp" alt="A profile on Ditto with a custom galaxy theme, badges, photos, and music" className="order-last lg:order-first" />
          <div>
            <ProductTitle id="ditto">
              <Heading title="Ditto, rebuilt from scratch" size="lg">
                <div className="space-y-4 text-2xl font-medium leading-snug">
                  <p>We started over in February and launched in March, with custom themes, badges, games, and virtual pets. More than 7,900 people used it this year, on the web, Android, and iPhone. Ditto has 5.0 stars on the App Store, the highest rating of any Nostr social app there.</p>
                  <p>In May, Ditto let people send Bitcoin to any Nostr account, with nothing for either side to set up. Amethyst added the same feature within a day.</p>
                </div>
              </Heading>
              <Pills><Pill to="https://ditto.pub" look="yellow">Join Ditto</Pill></Pills>
            </ProductTitle>
          </div>
        </div>
      </Band>

      <Band tone="magenta" id="shakespeare">
        <ProductTitle id="shakespeare">
          <Heading title="2,100 projects deployed to Shakespeare" size="xl">
            <p>
              Shakespeare builds an app from a description, right in your browser. More than 500 people now keep over 2,100 projects on Shakespeare&apos;s Nostr git server. They have made ride sharing for Kenya, an endless role-playing game, a printer for pop art geocaches, a petition for the oceans, and a detailed argument that pistachios are the best nut.
            </p>
          </Heading>
        </ProductTitle>
        <ul className="mt-14 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-6">
          {built.map(([id, name]) => (
            <li key={id}>
              <a href={`https://${id}.shakespeare.wtf`} target="_blank" rel="noopener noreferrer" className="group block outline-none focus-visible:ring-4 focus-visible:ring-soap-yellow">
                <img src={`${ASSETS}/shakespeare/${id}.webp`} alt="" loading="lazy" width={560} height={350} className="block h-auto w-full rounded-[1.1rem] border-[5px] border-white transition-colors group-hover:border-soap-yellow sm:border-[7px]" />
                <span className="mt-2 block font-display text-xl font-bold group-hover:underline sm:text-2xl">{name}</span>
              </a>
            </li>
          ))}
        </ul>
        <Pills><Pill to="https://shakespeare.diy">Build an app with Shakespeare</Pill></Pills>
      </Band>

      <Band tone="lime" id="small-apps">
        <Heading title="19 small apps for work and play" size="xl">
          <p>
            Our big projects are only part of the year. The team also launched these apps in 2026, from the <TextLink to="/toybox">Toybox</TextLink>, the <TextLink to="/toolbox">Toolbox</TextLink>, and the team's side projects.
          </p>
        </Heading>
        <ul className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {small.map((a) => (
            <li key={a.id}>
              <a href={a.url} target="_blank" rel="noopener noreferrer" className="group block outline-none focus-visible:ring-4 focus-visible:ring-soap-ink">
                <img src={`${ASSETS}/small/${a.id}.webp`} alt="" loading="lazy" width={640} height={400} className="block h-auto w-full rounded-[1.1rem] border-[6px] border-white bg-white transition-colors group-hover:border-soap-ink" />
                <span className="-mt-7 ml-3 flex items-end gap-3">
                  <span className="relative flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-full border-[5px] border-white bg-white">
                    <img src={a.icon} alt="" loading="lazy" className={wholeIcon.test(a.icon) ? 'h-full w-full object-cover' : 'h-[74%] w-[74%] object-contain'} />
                  </span>
                  <h3 className="font-display text-2xl font-extrabold leading-tight group-hover:underline">{a.name}</h3>
                </span>
                <span className="mt-3 block px-1 text-xl leading-snug">{a.what}</span>
                <span className="mt-1 block px-1 text-lg font-semibold">{a.month}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-14 max-w-4xl text-2xl font-medium leading-snug">
          Older favorites kept getting better, too. Treasures, Surveil, Nostrdamus, Nests, Plektos, ZapTrax, Podstr, and Zappix all shipped updates this year, along with Nostrify and MKStack.
        </p>
        <Pills><Pill to="/toybox">Open the Toybox</Pill><Pill to="/toolbox" look="white">Open the Toolbox</Pill></Pills>
      </Band>

      <Band tone="amber" id="npanel">
        <ProductTitle id="npanel">
          <Heading title="npanel hosts websites faster than nginx" size="xl">
            <p>
              npanel puts websites published on Nostr onto normal web addresses, from a server you control. This site runs on npanel, and so do Ditto, Armada, Agora, and the apps people publish with Shakespeare.
            </p>
          </Heading>
        </ProductTitle>
        <div className="mt-14">
          <Bars unit="requests a second" track="bg-white/40" rows={[{ name: 'npanel', value: 41549, color: '#ffffff' }, { name: 'nginx', value: 36852, color: '#1d0f30' }, { name: 'Caddy', value: 8891, color: '#1d0f30' }]} />
        </div>
        <p className="mt-10 max-w-3xl text-xl font-medium leading-relaxed">
          Our new media server got the same attention. We replayed a full day of real traffic from Ditto, and <TextLink to="https://github.com/soapbox-pub/ditto-blossom">Ditto Blossom</TextLink> served the files 46 times faster than the software we had been using.
        </p>
        <Pills><Pill to="/npanel">Host a site with npanel</Pill></Pills>
      </Band>

      <Band tone="orange" id="agora">
        <div className="grid items-center gap-x-14 gap-y-12 lg:grid-cols-2">
          <div>
            <ProductTitle id="agora">
              <Heading title="Agora funds people the banks won't serve" size="lg">
                <div className="space-y-4 text-2xl font-medium leading-snug">
                  <p>We launched Agora with the World Liberty Congress at the Oslo Freedom Forum in June. Donations go straight from the donor&apos;s Bitcoin wallet to the fundraiser&apos;s, so no company can freeze them.</p>
                  <p>People have started fundraisers in more than 40 countries. In July, <TextLink to="https://www.forbes.com/sites/digital-assets/2026/07/16/when-the-financial-system-cant-reach-people-in-crisis-bitcoin-can/">Forbes covered</TextLink> a <TextLink to="/blog/gaza-families-bitcoin-crowdfunding-agora">father in Gaza</TextLink> who turned to Agora after the money raised for his family on GoFundMe never reached him. Donors have now sent more than $7,700 to families in Gaza, in 98 gifts to 49 fundraisers.</p>
                </div>
              </Heading>
              <Pills><Pill to="https://agora.spot" look="white">Browse fundraisers</Pill></Pills>
            </ProductTitle>
          </div>
          <Shot src="/assets/media-kit/forbes-bitcoin-crisis-coverage.png" alt="The Forbes article, titled When The Financial System Can't Reach People In Crisis, Bitcoin Can" />
        </div>
        <ul className="mt-16 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {causes.map((c) => (
            <li key={c.place}>
              <img src={`${ASSETS}/agora/${c.img}.webp`} alt="" loading="lazy" width={720} height={480} className="block h-auto w-full rounded-[1.1rem] border-[7px] border-white" />
              <h3 className="mt-4 font-display text-3xl font-extrabold leading-tight">{c.place}</h3>
              <p className="font-display text-2xl font-bold tabular-nums">{c.raised} raised</p>
              <p className="mt-1 text-2xl font-medium leading-snug">{c.what}</p>
            </li>
          ))}
        </ul>
      </Band>

      <Band tone="yellow">
        <Heading title="129 contributions to other open source projects" size="xl">
          <p>
            Nostr only works when its apps work together, so we fix problems wherever we find them. This year more than 40 projects run by other people merged pull requests from Team Soapbox. Some are Nostr apps, and some, like OpenClaw and Plausible, are popular far beyond Nostr.
          </p>
        </Heading>
        <ul className="mt-14 grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-6">
          {merged.map(([img, name, by]) => (
            <li key={name} className="text-center">
              <img src={`${ASSETS}/apps/${img}`} alt="" loading="lazy" className="mx-auto h-24 w-24 rounded-full border-[7px] border-white bg-white object-cover sm:h-32 sm:w-32 sm:border-[9px]" />
              <span className="mt-2 block font-display text-lg font-bold sm:text-xl">{name}</span>
              <span className="block text-base font-medium leading-snug sm:text-lg">{by}</span>
            </li>
          ))}
        </ul>
        <ul className="mt-16 grid gap-x-12 gap-y-10 md:grid-cols-2">
          <li>
            <h3 className="font-display text-3xl font-bold leading-tight">Nostr specs</h3>
            <p className="mt-2 max-w-lg text-xl leading-relaxed">More than a dozen changes to the protocol, covering badges, search, custom emoji, profile pictures, country tags, geocaching, and code hosting.</p>
          </li>
          <li>
            <h3 className="font-display text-3xl font-bold leading-tight">Security</h3>
            <p className="mt-2 max-w-lg text-xl leading-relaxed">Safer sign-in and private messages in nostr-tools, a library downloaded 800,000 times a week, and a fix to the code relays use to sync with each other.</p>
          </li>
          <li>
            <h3 className="font-display text-3xl font-bold leading-tight">Search</h3>
            <p className="mt-2 max-w-lg text-xl leading-relaxed">Working search for noStrudel, 0xchat, Nosotros, Yana, and the nak command line tool, after the relay they used went offline.</p>
          </li>
          <li>
            <h3 className="font-display text-3xl font-bold leading-tight">Tools beyond Nostr</h3>
            <p className="mt-2 max-w-lg text-xl leading-relaxed">Fixes for Plausible Analytics, OpenClaw, esm.sh, libgit2, and Monero&apos;s JavaScript library.</p>
          </li>
        </ul>
      </Band>

      <Band tone="blue" id="community">
        <Heading title="95 community contributors" size="xl">
          <p>
            Our projects get better because people outside the team pitch in. This year they sent more than 400 code changes, bug reports, and ideas to Soapbox projects. Thank you.
          </p>
        </Heading>
        <ul className="mt-12 flex flex-wrap gap-3 sm:gap-4" aria-label="Profile pictures of some of the contributors">
          {community.map((id) => (
            <li key={id}><img src={`${ASSETS}/community/${id}.webp`} alt="" loading="lazy" width={160} height={160} className="h-16 w-16 rounded-full border-[5px] border-white bg-white object-cover sm:h-24 sm:w-24 sm:border-[7px]" /></li>
          ))}
        </ul>
      </Band>

      <Band>
        <Heading title="One small team, the full Nostr stack" size="xl">
          <p>Most of these projects are new in 2026, and each one makes the others better.</p>
        </Heading>
        <dl className="mt-12 border-t-[4px] border-soap-ink">
          {stack.map((s) => (
            <div key={s.layer} className="grid gap-x-10 gap-y-2 border-b-[4px] border-soap-ink py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              <dt className="font-display text-2xl font-bold leading-tight sm:text-3xl">{s.layer}</dt>
              <dd className="text-xl leading-relaxed">{s.body}</dd>
            </div>
          ))}
        </dl>
        <Pills><Pill to="/ecosystem">Explore the Soapbox ecosystem</Pill></Pills>
      </Band>

      <Band tone="mist">
        <Heading title="2026, month by month" size="xl" />
        <ol className="mt-12 grid gap-x-14 md:grid-flow-col md:grid-cols-2 md:grid-rows-6">
          {months.map((m, i) => (
            <li key={m.month} className="relative pb-9 pl-16">
              {i < months.length - 1 && <span aria-hidden="true" className={cn('absolute -bottom-2 left-[15px] top-3 w-[10px] bg-soap-blue', i === 5 && 'md:hidden')} />}
              <span aria-hidden="true" className="absolute left-0 top-0 h-10 w-10 rounded-full border-[6px] border-white bg-soap-ink" />
              <h3 className="font-display text-3xl font-bold leading-tight">{m.month}</h3>
              <p className="mt-1 text-xl leading-relaxed">{m.body}</p>
            </li>
          ))}
        </ol>
      </Band>

      <Band tone="ink" className="pb-10 sm:pb-14">
        <Heading title="Coming in 2027" size="xl" />
      </Band>

      <Band tone="cyan" id="dinos">
        <div className="grid items-center gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)]">
          <div>
            <span aria-hidden="true" className="mb-6 block h-28 w-28 rounded-full border-[8px] border-white bg-soap-green"><DinFace /></span>
            <Heading title="DinOS, the AI operating system you own" size="lg">
              <p>
                Ask for a website, a game, or a new look for your desktop, and DinOS makes one while you watch. The whole system is free and open source, and you choose the AI, including one that runs only on your own computer. DinOS launches in 2027.
              </p>
            </Heading>
            <Pills><Pill to="/din">Discover DinOS</Pill></Pills>
          </div>
          <LaptopFilm src="/assets/din/hack.mp4" poster="/assets/din/hack-start.webp" still="/assets/din/hack-still.webp" label="A recording of DinOS resizing its dock, tiling windows, setting the mouse on fire, and turning the desktop into a galaxy, a mountain lake, and a rainforest" className="mb-14" />
        </div>
      </Band>

      <div className="bg-soap-blue"><RemoteRide /></div>

      <Band tone="violet" className="isolate">
        <Heading title={<><span className="whitespace-nowrap">Future-proof</span> Nostr</>} size="xl">
          <p className="text-2xl leading-snug">
            People are trusting Nostr with their identities, their friendships, and their money, so the protocol has to last for decades. We&apos;re working on a secret new proposal, coming soon!
          </p>
        </Heading>
        <div className="mt-10"><SecretVault /></div>
      </Band>

      <Band tone="yellow">
        <div className="grid items-center gap-x-14 gap-y-12 lg:grid-cols-2">
          <div>
            <Heading title="Tools for the future of freedom" size="xl">
              <p>
                We build for people who want to make something of their own: builders, creatives, and the communities they belong to. In 2027 we&apos;ll keep giving them tools that no company can take away.
              </p>
            </Heading>
            <Pills><Pill to="/get-involved">Build with Soapbox</Pill></Pills>
          </div>
          <Shot src="/assets/media-kit/mk-with-bitcoin-babies-merchants-kenya-june-2026-agora.jpg" alt="Three women smiling in front of a market stall in Kenya that accepts Bitcoin" />
        </div>
      </Band>

      <Band tone="pink" id="team">
        <Heading title="Thank you, Team Soapbox!" size="xl">
          <p>These are the people of Team Soapbox who wrote, designed, tested, and shared this work.</p>
        </Heading>
        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-4 lg:grid-cols-6">
          {team.map(([img, name]) => (
            <li key={img} className="text-center">
              <img src={`${ASSETS}/team/${img}.webp`} alt="" loading="lazy" width={320} height={320} className="mx-auto h-32 w-32 rounded-full border-[8px] border-white bg-white object-cover sm:h-40 sm:w-40" />
              <span className="mt-3 block font-display text-xl font-bold leading-tight sm:text-2xl">{name}</span>
            </li>
          ))}
        </ul>
      </Band>

      <Band tone="blue">
        <div className="grid items-center gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div>
            <Heading title="Thank you to our funders" size="xl">
              <div className="space-y-4 text-2xl font-medium leading-snug">
                <p>Grants from OpenSats, And Other Stuff, and the Human Rights Foundation, together with donations from people who use our software, paid for this work. That funding is why everything here is free, open source, and has no ads.</p>
                <p>Thank you also to everyone who sent code, translations, bug reports, and ideas.</p>
              </div>
            </Heading>
            <Pills>
              <Pill to="/transparency" look="white">Read our funding reports</Pill>
              <Pill to="/get-involved">Get involved</Pill>
            </Pills>
          </div>
          <NetworkField width={780} height={680} nodes={funders} edges={[{ a: 'opensats', b: 'hrf' }, { a: 'hrf', b: 'aos' }, { a: 'aos', b: 'opensats' }]} lineWidth={34} lively className="w-full" />
        </div>
      </Band>

      <Band tone="mist" className="py-16 sm:py-20">
        <div className="max-w-4xl">
          <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Sources for these numbers</h2>
          <div className="mt-5 space-y-4 text-lg leading-relaxed">
            <p>We collected the figures on December 24, 2026. Relay totals come from <TextLink to="https://relay.ditto.pub/stats">relay.ditto.pub/stats</TextLink>, and Mostr accounts come from <TextLink to="https://mostr.pub/nodeinfo/2.1">mostr.pub</TextLink>. On Nostrdex, 10,855 people list our relay. The next relay that supports search (NIP-50) has 1,355. The counts of people using Ditto and Armada are accounts whose public Nostr events carry each app&apos;s client tag, counted on our relay for 2026: 7,914 for Ditto and 9,419 for Armada. Ditto&apos;s rating is from the United States App Store, compared with Nostr social apps that have at least 10 ratings. Shakespeare&apos;s total is the 2,122 repositories, by 521 accounts, announced on Nostr with a copy at git.shakespeare.diy, including some of our own.</p>
            <p>The speed tests for Ditto Relay, npanel, and Ditto Blossom are our own. The relay test used 2 million real events and 33,613 real requests, with 16 connections. Releases are version tags in our public repositories, and we left out Nostrify&apos;s because each of its packages is tagged separately. Pull requests are those merged on GitHub outside the Soapbox organization, leaving out projects run by the person who wrote the code. Community contributors are people outside the team, not counting bots, who opened an issue or sent code to a Soapbox project on Nostr, GitHub, or GitLab in 2026. Donation totals are what each fundraiser&apos;s public Bitcoin address received after it opened, in dollars at the price that day. Gifts sent to private Silent Payment addresses can&apos;t be counted. Small apps are listed by the month they launched or, for a few, the month work began. Agora&apos;s countries are the 44 that people chose when they created a fundraiser, and a few of those fundraisers were tests.</p>
            <p>The music in the video is &quot;Digital Lemonade&quot; by Kevin MacLeod (<TextLink to="https://incompetech.com">incompetech.com</TextLink>), licensed under <TextLink to="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0</TextLink>.</p>
          </div>
        </div>
      </Band>
    </>
  );
}
