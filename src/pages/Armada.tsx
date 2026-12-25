import { ArrowUpRight, KeyRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Band, Heading, Panel, Pill, Pills, Shot, TextLink } from '@/components/site';
import { NetworkField, productNode, type FieldEdge, type FieldNode } from '@/components/network/NetworkField';
import { EmailSignupForm } from '@/components/EmailSignupForm';
import { CrewSwitcher } from '@/components/armada/CrewSwitcher';
import { FleetHero } from '@/components/armada/FleetHero';
import { GameNight } from '@/components/armada/GameNight';
import { HarborBuild } from '@/components/armada/HarborBuild';
import { HarborLights } from '@/components/armada/HarborLights';
import { InstallCommand } from '@/components/armada/InstallCommand';
import { KrakenVault } from '@/components/armada/KrakenVault';
import { MovingDay } from '@/components/armada/MovingDay';
import { UltraShop } from '@/components/armada/UltraShop';
import { useSEO } from '@/hooks/useSEO';
import { getAllPosts, formatDate } from '@/lib/blog/utils';

const ARMADA_URL = 'https://armada.buzz';
const DOWNLOADS_URL = 'https://armada.buzz/downloads';
const TESTFLIGHT_URL = 'https://testflight.apple.com/join/t61a4BFe';
const CONCORD_URL = 'https://github.com/concord-protocol/concord';
const CLIENTS_URL = 'https://concordprotocol.org/clients';
const SOURCE_URL = 'https://gitworkshop.dev/soapbox.pub/armada';
const STACK_URL = 'https://gitworkshop.dev/soapbox.pub/armada-stack';
const SELF_HOST_GUIDE = '/blog/how-to-self-host-armada';
const IMPORT_GUIDE = '/blog/migrate-discord-server-to-armada';

const stores = [
  { name: 'Google Play', icon: '/assets/icons/google-play.svg', href: 'https://play.google.com/store/apps/details?id=buzz.armada.app' },
  { name: 'Zapstore', icon: '/assets/icons/zapstore.png', href: 'https://zapstore.dev/apps/buzz.armada.app' },
];

function StorePills() {
  return stores.map((s) => (
    <Pill key={s.name} to={s.href} look="white">
      <img src={s.icon} alt="" className="h-6 w-6 rounded" /> {s.name}
    </Pill>
  ));
}

/** Other Nostr chat apps the same key signs in to. */
const nostrApps = [
  {
    name: 'Buzz',
    url: 'https://github.com/block/buzz',
    desc: "Block's open source team chat with AI agents. Armada joins Buzz servers directly.",
    logo: '/assets/armada/interop/buzz-logo.jpg',
  },
  {
    name: 'Flotilla',
    url: 'https://flotilla.social',
    desc: "Coracle's Nostr communities client, with rooms, events, and moderation.",
    logo: '/assets/armada/interop/flotilla-logo.png',
  },
  {
    name: 'Vector',
    url: 'https://vectorapp.io',
    desc: 'A private, end-to-end encrypted Nostr direct-messaging app.',
    logo: '/assets/armada/interop/vector-logo.png',
  },
  {
    name: 'Obelisk',
    url: 'https://obelisk.ar',
    desc: 'A Discord-style group chat that runs entirely on Nostr, no backend.',
    logo: '/assets/armada/interop/obelisk-logo.png',
  },
];

const spots: Array<[number, number]> = [[110, 200], [480, 170], [130, 490], [490, 500]];
const keyNodes: FieldNode[] = [
  { ...productNode('armada', 300, 90, 82), to: undefined },
  ...nostrApps.map((app, i): FieldNode => ({
    id: app.name,
    x: spots[i][0],
    y: spots[i][1],
    r: 74,
    photo: app.logo,
    label: app.name,
    href: app.url,
  })),
  { id: 'key', x: 300, y: 345, r: 100, color: '#ffd234', label: 'Your key', inside: <KeyRound className="h-[17cqw] w-[17cqw] text-soap-ink" strokeWidth={1.75} /> },
];
const keyEdges: FieldEdge[] = ['armada', ...nostrApps.map((a) => a.name)].map((b) => ({ a: 'key', b }));

/** What people do in a voice room, all in Armada today. */
const together = [
  { title: 'Share your screen', body: 'Pick the resolution and frame rate, stream with sound, and pop a stream out into its own window.' },
  { title: 'Watch videos in sync', body: 'Start a video for the whole room, and playback stays together for all of you.' },
  { title: 'Play inside the chat', body: 'Launch multiplayer mini games from the message box, or roll 3D dice with a /roll command.' },
];

/** Who can read what. Each line follows the Concord specs and the app's own settings text. */
const privacy = [
  { title: 'Encrypted end to end', body: 'Messages, files, calls, channel names, and the member list of an Armada community, plus your direct messages.' },
  { title: 'Visible to servers', body: 'Your IP address, when you connect, and how much data moves. Armada works in Tor Browser if you want to hide your address.' },
  { title: 'Readable outside the crew', body: 'Channels you bridge to Discord, along with NIP-29 and Buzz servers, where the host can read messages.' },
];

/** Shown on the page and repeated word for word in the FAQ structured data. */
const ARMADA_FAQ: Array<{
  question: string;
  answer: string;
  link?: { href: string; label: string };
}> = [
  {
    question: 'Is Armada a good Discord alternative?',
    answer:
      'If you have used Discord, you already know the layout: communities, channels, threads, voice, and moderation. Armada communities are also end-to-end encrypted, your account is a key instead of an email, and each community lives on several servers at once, so no company can delete your account or your server.',
    link: {
      href: '/blog/armada-open-source-encrypted-discord-alternative',
      label: 'Read the full comparison',
    },
  },
  {
    question: 'Is Armada free?',
    answer:
      'Yes. Armada is free and open source under the AGPL-3.0 license, with no ads and no paid tier. Armada Ultra, the premium tier, costs $0.00.',
  },
  {
    question: 'Can I be banned from Armada?',
    answer:
      "Community owners can remove you from their own communities, but nobody can delete your account. Soapbox keeps a blocklist that hides some communities and accounts in the Armada app. You can edit the blocklist or turn it off in Settings, and a hidden community stays online on its own servers.",
  },
  {
    question: 'Do I need a phone number, an email, or an ID to sign up?',
    answer:
      'No. Signing up generates a cryptographic key, and that key is your whole account, on Armada and across other Nostr apps. Keep a backup, since nobody can reset the key for you.',
    link: {
      href: '/blog/managing-nostr-keys',
      label: 'How to store your key',
    },
  },
  {
    question: 'Will my Discord members move over automatically?',
    answer:
      'No. The import brings your channels, roles, custom emoji, and message history, and your friends join through an invite link. You can bridge channels both ways in the meantime, so people on either side can keep talking.',
    link: { href: IMPORT_GUIDE, label: 'Read the import guide' },
  },
  {
    question: 'Does Armada work on iPhone?',
    answer:
      'Yes, in beta. You can install the iPhone app through TestFlight or use the web app at armada.buzz. Native apps are also available for Android, macOS, Linux, and Windows.',
    link: { href: TESTFLIGHT_URL, label: 'Join the TestFlight beta' },
  },
  {
    question: 'Is Armada ready to use?',
    answer:
      'Armada is in open beta ahead of version 1.0. Communities, encrypted direct messages, and voice and video calls all work today, and Soapbox runs its own company on Armada. Expect occasional rough edges and frequent updates.',
  },
  {
    question: 'What happens if Soapbox disappears?',
    answer:
      'Your community keeps running on its servers. The code is open source, you can host the whole stack yourself, and other apps that support the Concord protocol can open the same community.',
  },
];

export default function Armada() {
  useSEO({
    title: 'Armada: The Open Source, Encrypted Discord Alternative | Soapbox',
    description:
      'A free, open source, end-to-end encrypted Discord alternative: channels, voice, video, games, and moderation, in a community no company can shut down. Now in open beta.',
    image: '/assets/og/armada.jpg',
    type: 'website',
    keywords:
      'armada, armada.buzz, discord alternative, open source discord alternative, encrypted discord alternative, free discord alternative, import discord server, banned from discord, buzz communities, block buzz app, buzz client, concord protocol, encrypted group chat, end-to-end encryption, nostr, nostr communities, nip-29, private communities, decentralized chat, voice chat, bluetooth mesh, bitchat, soapbox, self-hosted discord, e2ee communities',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Armada',
      description:
        'A Discord-style chat app built on Nostr with end-to-end encrypted communities powered by the Concord protocol. Channels, voice, video, and moderation, with no company in the middle. Built by Team Soapbox.',
      applicationCategory: 'CommunicationApplication',
      operatingSystem: 'Web, Android, iOS (beta), macOS, Linux, Windows',
      softwareVersion: '0.70',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      url: ARMADA_URL,
      sameAs: [SOURCE_URL, CONCORD_URL],
      publisher: {
        '@type': 'Organization',
        name: 'Soapbox',
        url: 'https://soapbox.pub',
      },
    },
    additionalStructuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: ARMADA_FAQ.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  });

  const posts = getAllPosts()
    .filter((post) => post.tags?.includes('armada'))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  return (
    <Layout>
      <section className="overflow-hidden bg-soap-pink pt-10 text-soap-ink sm:pt-12">
        <div className="relative z-10 px-5 sm:px-8">
          <div className="mx-auto grid max-w-7xl items-end gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <h1 className="text-balance font-display text-[3.35rem] font-extrabold leading-[0.95] tracking-tight sm:text-7xl sm:leading-[0.93] xl:text-[4.9rem]">Armada keeps your crew together</h1>
            <div>
              <p className="max-w-xl text-pretty text-xl font-medium leading-snug sm:text-2xl sm:leading-snug">
                Meet the encrypted, open source Discord alternative. Chat, call, and play in a home of your own that no company can read or shut down.
              </p>
              <Pills className="mt-5">
                <Pill to={ARMADA_URL}>Open Armada</Pill>
                <Pill to="#download" look="white">Get the apps</Pill>
              </Pills>
            </div>
          </div>
        </div>
        <FleetHero />
      </section>

      <Band><CrewSwitcher /></Band>

      <section className="overflow-hidden bg-soap-cyan text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28"><div className="mx-auto max-w-7xl">
          <Heading title="Communities no company can shut down" size="xl">
            <p>
              Discord can delete your server overnight. An Armada community lives on several independent servers at once, so when one goes dark, the party carries on from the rest. Add a server of your own, and you hold the switch.
            </p>
          </Heading>
        </div></div>
        <HarborLights />
      </section>

      <section className="overflow-hidden bg-soap-violet text-white">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28"><div className="mx-auto max-w-7xl pb-10">
          <Heading title="Only your crew can read your chats" size="xl">
            <p>
              Armada locks messages, files, and calls on your device before they leave. Your friends hold the keys. Servers, advertisers, and even Soapbox get scrambled characters.
            </p>
          </Heading>
        </div></div>
        <KrakenVault />
        <div className="bg-[#341c7d] px-5 pb-20 pt-4 sm:px-8 sm:pb-24">
          <dl className="mx-auto grid max-w-7xl gap-x-12 gap-y-8 md:grid-cols-3">
            {privacy.map((p) => (
              <div key={p.title} className="border-t-[4px] border-white/40 pt-4">
                <dt className="font-display text-2xl font-bold leading-tight">{p.title}</dt>
                <dd className="mt-2 text-lg leading-relaxed">{p.body}</dd>
              </div>
            ))}
          </dl>
          <p className="mx-auto mt-10 max-w-7xl text-lg">
            Read the open <TextLink to={CONCORD_URL}>Concord protocol</TextLink> to check how the locks work.
          </p>
        </div>
      </section>

      <Band tone="yellow">
        <Heading title="Turn voice chat into game night" size="xl">
          <p>
            Hop in a room, flip your cameras on, and stay up too late together. Voice and video are free for the whole crew, and calls are encrypted.
          </p>
        </Heading>
        <div className="mt-12"><GameNight /></div>
        <ul className="mt-12 grid gap-x-10 gap-y-8 md:grid-cols-3">
          {together.map((f) => (
            <li key={f.title}>
              <h3 className="font-display text-3xl font-bold leading-tight">{f.title}</h3>
              <p className="mt-2 text-lg leading-relaxed">{f.body}</p>
            </li>
          ))}
        </ul>
      </Band>

      <Band>
        <div className="grid items-end gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <Heading title="Free speech, bots, and GIFs" size="xl" />
          <p className="max-w-xl text-pretty text-lg font-medium leading-relaxed sm:text-xl">
            Your community writes its own rules and picks its own moderators, with roles, timeouts, and bans to back them up. Add bots that screen spam, play music, and answer questions, then argue with memes until sunrise.
          </p>
        </div>
        <Shot
          src="/assets/media-kit/screenshots/armada/desktop-1.webp"
          alt="Armada on a desktop: Team Soapbox's community with channels, a voice message, bots, a member list with roles, and the GIF picker open on trending GIFs"
          className="mt-12 border-soap-ink bg-soap-ink"
          imgClassName="aspect-[4/5] object-cover object-[48%_100%] sm:aspect-auto"
        />
      </Band>

      <section className="overflow-hidden bg-soap-amber text-soap-ink" id="import">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28"><div className="mx-auto grid max-w-7xl items-end gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <Heading title="Bring your whole Discord server" size="xl" />
          <div>
            <p className="max-w-xl text-pretty text-lg font-medium leading-relaxed sm:text-xl">
              The import tool rebuilds your channels, roles, and custom emoji on Armada, with up to 10,000 messages of history per channel. Keep channels bridged both ways while your friends switch, so nobody misses a joke.
            </p>
            <Pills className="mt-5">
              <Pill to={ARMADA_URL}>Import a Discord server</Pill>
              <Pill to={IMPORT_GUIDE} look="line">Read the import guide</Pill>
            </Pills>
          </div>
        </div></div>
        <MovingDay />
        <p className="bg-soap-blue px-5 pb-12 pt-4 text-white sm:px-8">
          <span className="mx-auto block max-w-7xl text-pretty font-display text-xl font-bold leading-snug sm:text-2xl">
            Discord can read a bridged channel, because each message is copied there. Turn the bridge off once your crew has moved.
          </span>
        </p>
      </section>

      <Band tone="pink">
        <Heading title="Armada Ultra costs $0.00 a month" size="xl">
          <p>
            Discord sells Nitro. We give away Ultra, along with custom themes, emoji packs, and stickers, because dressing up your chat should be free.
          </p>
        </Heading>
        <div className="mt-12"><UltraShop /></div>
      </Band>

      <section className="overflow-hidden bg-soap-lime text-soap-ink" id="self-host">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28"><div className="mx-auto max-w-7xl pb-10">
          <Heading title="Launch your own harbor with one command" size="xl">
            <p>
              Armada Stack runs the whole service from a server you control: the app, relay, file storage, calls, push notifications, HTTPS, and a Tor address. Point a domain at a Linux server, and the installer finishes in about a minute.
            </p>
          </Heading>
          <Pills>
            <InstallCommand />
            <Pill to={SELF_HOST_GUIDE} look="white">Self-hosting guide</Pill>
            <Pill to={STACK_URL} look="line">Armada Stack source code</Pill>
          </Pills>
        </div></div>
        <HarborBuild />
      </section>

      <Band tone="mist">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <Heading title="One key, many chat apps">
              <p>
                Your account and your community belong to you, so you can take both to another app. Armada, Vector, Amethyst, and{' '}
                <TextLink to={CLIENTS_URL}>four more apps</TextLink> open the same encrypted communities, with the same members and channels.
              </p>
              <p className="mt-4">
                Armada is built on <TextLink to="/blog/nostr101">Nostr</TextLink>, and also joins{' '}
                <TextLink to="https://nostrhub.io/nip/29">NIP-29</TextLink> and{' '}
                <TextLink to="/blog/armada-buzz-communities">Buzz</TextLink> servers with the same key.
              </p>
            </Heading>
            <NetworkField width={600} height={600} nodes={keyNodes} edges={keyEdges} line="#0a8cf0" rim="#ffffff" lineWidth={24} lively labels labelClassName="text-sm sm:text-base" className="mx-auto mt-8 max-w-[560px] lg:hidden" />
            <ul className="mt-10">
              {nostrApps.map((app) => (
                <li key={app.name} className="border-t-4 border-white py-4">
                  <a href={app.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-display text-2xl font-bold decoration-[3px] underline-offset-4 hover:underline">
                    {app.name} <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                  </a>
                  <p className="text-lg leading-relaxed">{app.desc}</p>
                </li>
              ))}
            </ul>
          </div>
          <NetworkField width={600} height={600} nodes={keyNodes} edges={keyEdges} line="#0a8cf0" rim="#ffffff" lineWidth={24} lively labels labelClassName="text-lg" className="hidden lg:block" />
        </div>
      </Band>

      {posts.length > 0 && (
        <Band>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Heading title="Latest on Armada" />
            <Pill to="/blog">Read the blog</Pill>
          </div>
          <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
            {posts.map((post, i) => (
              <Link
                key={post.slug}
                to={`/blog/${post.slug}`}
                className={i === 0 ? 'group outline-none lg:row-span-2' : 'group outline-none'}
              >
                {post.coverImage && (
                  <img
                    src={post.coverImage}
                    alt=""
                    loading="lazy"
                    className="aspect-[16/9] w-full rounded-[1.75rem] border-[6px] border-soap-mist object-cover transition-colors group-hover:border-soap-yellow group-focus-visible:border-soap-yellow"
                  />
                )}
                <h3 className={`mt-4 font-display font-bold leading-tight group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4 ${i === 0 ? 'text-3xl lg:text-4xl' : 'text-2xl'}`}>
                  {post.title}
                </h3>
                <p className="mt-2 text-base">
                  {formatDate(post.date)}{post.author.name ? `, by ${post.author.name}` : ''}
                </p>
                {i === 0 && <p className="mt-3 text-lg leading-relaxed">{post.excerpt}</p>}
              </Link>
            ))}
          </div>
        </Band>
      )}

      <Band tone="mist">
        <Heading title="Frequently asked questions" />
        <dl className="mt-12 grid gap-x-14 gap-y-12 md:grid-cols-2">
          {ARMADA_FAQ.map((item) => (
            <div key={item.question}>
              <dt className="font-display text-2xl font-bold leading-tight">{item.question}</dt>
              <dd className="mt-3 text-lg leading-relaxed">
                {item.answer}
                {item.link && <>{' '}<TextLink to={item.link.href}>{item.link.label}</TextLink>.</>}
              </dd>
            </div>
          ))}
        </dl>
      </Band>

      <Band tone="pink" id="download" className="scroll-mt-16">
        <Heading title="Gather your crew on Armada today" size="xl">
          <p>Start a community in seconds, send one invite link, and save your friends a spot on deck. Armada is free, and open beta is open to all.</p>
        </Heading>
        <Pills>
          <Pill to={ARMADA_URL}>Open Armada <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
          <StorePills />
          <Pill to={TESTFLIGHT_URL} look="white">iPhone beta</Pill>
          <Pill to={DOWNLOADS_URL} look="line">macOS, Linux, and Windows</Pill>
        </Pills>
        <Panel tone="night" className="mt-16 grid items-center gap-10 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:pb-0 lg:px-14 lg:pt-14">
          <div className="md:pb-10">
            <h3 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Get the iOS launch email</h3>
            <p className="mb-6 mt-4 text-lg leading-relaxed">
              The iPhone app is in public beta on <TextLink to={TESTFLIGHT_URL}>TestFlight</TextLink>. Leave your email, and we'll write to you once, on launch day.
            </p>
            <EmailSignupForm tagId="8983956" className="max-w-md [&_button]:h-12 [&_input]:h-12" />
          </div>
          <div className="hidden max-h-[420px] overflow-hidden md:block">
            <img
              src="/assets/armada/ios-hero.png"
              alt="Armada's 'gather your crew' screen on a phone, for starting an encrypted community"
              loading="lazy"
              className="mx-auto w-full max-w-[280px]"
            />
          </div>
        </Panel>
        <p className="mt-10 text-lg">
          <TextLink to={SOURCE_URL}>Armada's source code</TextLink> and the{' '}
          <TextLink to={CONCORD_URL}>Concord protocol specs</TextLink> are open.
        </p>
      </Band>
    </Layout>
  );
}
