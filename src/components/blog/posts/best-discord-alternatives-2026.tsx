import type { ReactNode } from 'react';
import type { BlogPostMeta } from '@/lib/blog/types';
import { FAQSection } from '@/components/blog/FAQSection';
import { Check, Minus, X } from 'lucide-react';

export const meta: BlogPostMeta = {
  slug: 'best-discord-alternatives-2026',
  title: 'The Best Discord Alternatives in 2027, Compared',
  excerpt:
    "We compared the best Discord alternatives for 2027 on encryption, price, screen sharing, iPhone apps, and signup, with facts from each app's own site.",
  coverImage: '/assets/blog/best-discord-alternatives-2026/cover-2027.png',
  date: '2026-07-30',
  updated: '2027-01-01',
  author: {
    name: 'M. K. Fain',
    picture: '/assets/avatars/mk.jpg',
  },
  ogImage: {
    url: '/assets/blog/best-discord-alternatives-2026/cover-2027.png',
  },
  featured: true,
  tags: [
    'discord alternative',
    'discord alternatives',
    'best discord alternative',
    'encrypted discord alternative',
    'open source discord alternative',
    'self hosted discord alternative',
    'discord alternative with screen share',
    'discord alternative without age verification',
    'matrix vs discord',
    'revolt',
    'stoat',
    'fluxer',
    'nerimity',
    'gamevox',
    'flotilla',
    'armada',
    'decentralized chat',
    'self-hosting',
  ],
  keywords:
    'best discord alternatives, discord alternatives, discord alternatives 2027, discord alternatives 2026, encrypted discord alternative, open source discord alternative, self hosted discord alternative, discord alternative with screen share, discord alternative without age verification, discord alternative with end to end encryption, discord alternative for gaming, free discord alternatives, fluxer vs discord, fluxer vs stoat, stoat vs discord, matrix vs discord, nerimity, gamevox, armada discord alternative, is discord encrypted, discord age verification',
  faq: [
    {
      question: 'What is the best Discord alternative in 2027?',
      answer:
        'For a community app with channels, roles, and calls where messages are end-to-end encrypted, choose Armada. Fluxer comes closest to Discord in layout and features, but nothing on Fluxer is end-to-end encrypted yet. Matrix is the most established federated network, and GameVox suits gaming groups that want free 1080p screen sharing.',
    },
    {
      question: 'Which Discord alternatives are end-to-end encrypted?',
      answer:
        'Armada encrypts community messages, files, calls, and direct messages end to end. Matrix encrypts new private rooms by default, while large public rooms usually are not encrypted. Flotilla encrypts direct messages but not its community spaces. Stoat, Fluxer, Nerimity, and GameVox do not offer end-to-end encryption today, though Fluxer plans encrypted calls and direct messages for early 2027.',
    },
    {
      question: 'Which Discord alternative has no ID check or age verification?',
      answer:
        'Armada, Flotilla, GameVox, and Fluxer do not ask for an ID or a face scan. Armada and Flotilla use a Nostr key as your account, and GameVox asks for a username and password. Fluxer lets you look around with only a name, but you need an email address to send messages.',
    },
    {
      question: 'Which Discord alternatives have screen sharing?',
      answer:
        'Armada, Fluxer, Stoat, GameVox, Element, and Flotilla all have screen sharing. GameVox shares at 1080p and 30 fps for free, and Fluxer shares at 720p and 30 fps for free. Flotilla includes calls in its hosted plans, which start at $5 a month.',
    },
    {
      question: 'Which Discord alternatives have an iPhone app?',
      answer:
        'Fluxer, GameVox, Element, and Flotilla are in the App Store. Armada has an iPhone beta on TestFlight. Stoat is still building its iPhone app, so for now you add its web app to your home screen.',
    },
    {
      question: 'What happened to Revolt and Guilded?',
      answer:
        'Revolt renamed itself Stoat in October 2025 after a trademark dispute, and passed one million registered users in March 2026. Roblox bought Guilded in 2021 and shut it down in December 2025.',
    },
    {
      question: 'Can I move my Discord server to another app?',
      answer:
        "Yes. Armada's import tool copies your channels, roles, and custom emoji, along with message history for servers with 100 members or fewer, and can bridge channels to Discord while your members move. GameVox imports Discord servers too, and Fluxer reads Discord server templates. Members have to join the new community themselves.",
    },
    {
      question: 'Is Armada free and open source?',
      answer:
        'Yes. Armada is free and open source under the AGPL-3.0 license, with no ads and no paid tier. Use Armada in your browser at armada.buzz, or install the app for Android, macOS, Linux, or Windows.',
    },
  ],
  howTo: {
    name: 'How to choose a Discord alternative',
    description:
      'Pick a Discord alternative that fits your privacy and community needs.',
    totalTime: 'PT5M',
    steps: [
      {
        name: 'Decide whether you need encrypted chat',
        text: 'Armada encrypts community chat end to end, and Matrix encrypts private rooms. Discord, Stoat, Fluxer, Nerimity, and GameVox can read text messages on their servers.',
      },
      {
        name: 'Decide who can shut your community down',
        text: 'Stoat, Fluxer, Nerimity, and GameVox accounts depend on one service. Matrix, Armada, and Flotilla run across independent servers.',
      },
      {
        name: 'Check the signup requirements',
        text: 'Armada and Flotilla accounts are keys, and GameVox asks for a username and password. Stoat, Fluxer, Nerimity, and matrix.org need an email address.',
      },
      {
        name: 'Test the app with a few members',
        text: 'Create a community, invite a few friends, and try a call and a screen share before you move the whole group.',
      },
    ],
  },
  nextStep: {
    product: 'armada',
    title: 'Try Armada with your group',
    body:
      "Open Armada in your browser, create a community, and send a few friends the invite link. You won't need an email, a phone number, or an ID.",
    label: 'Open Armada',
    to: 'https://armada.buzz',
    image: '/assets/armada/crews/raid-crew.webp',
    imageAlt:
      'A gaming group chatting in an Armada community, with channels on the left and members on the right',
  },
};

type Support = 'yes' | 'no' | 'partial';

interface CompRow {
  app: string;
  logo: string;
  highlight?: boolean;
  cells: { value: Support; label: string }[];
}

const LOGOS = {
  armada: '/assets/network/armada.svg',
  discord: '/assets/blog/best-discord-alternatives-2026/logos/discord.svg',
  element: '/assets/blog/best-discord-alternatives-2026/logos/element.svg',
  stoat: '/assets/blog/best-discord-alternatives-2026/logos/stoat.svg',
  fluxer: '/assets/blog/best-discord-alternatives-2026/logos/fluxer.png',
  nerimity: '/assets/blog/best-discord-alternatives-2026/logos/nerimity.png',
  gamevox: '/assets/blog/best-discord-alternatives-2026/logos/gamevox.png',
  flotilla: '/assets/blog/best-discord-alternatives-2026/logos/flotilla.png',
};

const columns = [
  'Open source',
  'End-to-end encrypted chat',
  'No single company in control',
  'Self-hostable',
  'Signup without an email or phone',
  'No ads',
];

const rows: CompRow[] = [
  {
    app: 'Armada',
    logo: LOGOS.armada,
    highlight: true,
    cells: [
      { value: 'yes', label: 'AGPL-3.0' },
      { value: 'yes', label: 'Chat, files, and calls' },
      { value: 'yes', label: 'Runs on many Nostr relays' },
      { value: 'yes', label: 'Free, one install command' },
      { value: 'yes', label: 'Your account is a key' },
      { value: 'yes', label: 'No ads' },
    ],
  },
  {
    app: 'Discord',
    logo: LOGOS.discord,
    cells: [
      { value: 'no', label: 'Proprietary' },
      { value: 'no', label: 'Calls only' },
      { value: 'no', label: 'One company' },
      { value: 'no', label: 'Hosted only' },
      { value: 'no', label: 'Email or phone, plus age checks for some' },
      { value: 'no', label: 'Quests and video ads' },
    ],
  },
  {
    app: 'Matrix / Element',
    logo: LOGOS.element,
    cells: [
      { value: 'yes', label: 'AGPL-3.0' },
      { value: 'partial', label: 'New private rooms, rarely public ones' },
      { value: 'yes', label: 'Federated servers' },
      { value: 'yes', label: 'Free' },
      { value: 'partial', label: 'Set by each server; matrix.org needs an email' },
      { value: 'yes', label: 'No ads' },
    ],
  },
  {
    app: 'Fluxer',
    logo: LOGOS.fluxer,
    cells: [
      { value: 'yes', label: 'AGPL-3.0' },
      { value: 'no', label: 'DMs planned for early 2027' },
      { value: 'no', label: 'Federation planned for early 2027' },
      { value: 'yes', label: 'Free' },
      { value: 'no', label: 'Email needed to send messages' },
      { value: 'yes', label: 'No ads' },
    ],
  },
  {
    app: 'Stoat (ex-Revolt)',
    logo: LOGOS.stoat,
    cells: [
      { value: 'yes', label: 'AGPL-3.0' },
      { value: 'no', label: 'Not offered' },
      { value: 'no', label: 'One company; no federation' },
      { value: 'yes', label: 'Free' },
      { value: 'no', label: 'Email required' },
      { value: 'yes', label: 'No ads' },
    ],
  },
  {
    app: 'Nerimity',
    logo: LOGOS.nerimity,
    cells: [
      { value: 'yes', label: 'GPL-3.0' },
      { value: 'no', label: 'Not offered' },
      { value: 'no', label: 'One service; no federation' },
      { value: 'yes', label: 'Code is public' },
      { value: 'no', label: 'Email required' },
      { value: 'yes', label: 'Runs on donations' },
    ],
  },
  {
    app: 'GameVox',
    logo: LOGOS.gamevox,
    cells: [
      { value: 'no', label: 'Proprietary' },
      { value: 'no', label: 'Not offered' },
      { value: 'no', label: 'One company' },
      { value: 'partial', label: 'Free, but sign-in uses their cloud' },
      { value: 'yes', label: 'Username and password' },
      { value: 'yes', label: 'No ads' },
    ],
  },
  {
    app: 'Flotilla',
    logo: LOGOS.flotilla,
    cells: [
      { value: 'yes', label: 'MIT' },
      { value: 'partial', label: 'DMs, not community spaces' },
      { value: 'yes', label: 'Runs on Nostr relays' },
      { value: 'yes', label: 'Free' },
      { value: 'yes', label: 'Your account is a key' },
      { value: 'yes', label: 'No ads' },
    ],
  },
];

const featureColumns = [
  'Voice chat',
  'Video and screen share',
  'Custom emoji',
  'GIF picker',
  'Threads',
  'Events',
  'Bots',
];

const featureRows: CompRow[] = [
  {
    app: 'Armada',
    logo: LOGOS.armada,
    highlight: true,
    cells: [
      { value: 'yes', label: 'Voice channels' },
      { value: 'yes', label: 'Both' },
      { value: 'yes', label: 'Per community' },
      { value: 'yes', label: 'Built in' },
      { value: 'yes', label: 'Yes' },
      { value: 'yes', label: 'With RSVPs' },
      { value: 'yes', label: 'Bots and slash commands' },
    ],
  },
  {
    app: 'Fluxer',
    logo: LOGOS.fluxer,
    cells: [
      { value: 'yes', label: 'Voice channels' },
      { value: 'yes', label: 'Both' },
      { value: 'yes', label: '500 per community' },
      { value: 'yes', label: 'Built in' },
      { value: 'yes', label: 'Yes, and forums' },
      { value: 'no', label: 'Planned for early 2027' },
      { value: 'yes', label: 'Discord-style API' },
    ],
  },
  {
    app: 'Matrix / Element',
    logo: LOGOS.element,
    cells: [
      { value: 'yes', label: 'Element Call' },
      { value: 'yes', label: 'Both' },
      { value: 'partial', label: 'In some Matrix apps' },
      { value: 'partial', label: 'Through integrations' },
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'Not built in' },
      { value: 'yes', label: 'Bots and bridges' },
    ],
  },
  {
    app: 'Stoat (ex-Revolt)',
    logo: LOGOS.stoat,
    cells: [
      { value: 'yes', label: 'Voice channels' },
      { value: 'yes', label: 'Both, added in 2026' },
      { value: 'yes', label: 'Free' },
      { value: 'yes', label: 'Gifbox' },
      { value: 'no', label: 'No' },
      { value: 'no', label: 'No' },
      { value: 'yes', label: 'Bot API' },
    ],
  },
  {
    app: 'Flotilla',
    logo: LOGOS.flotilla,
    cells: [
      { value: 'yes', label: 'Voice rooms' },
      { value: 'yes', label: 'Both' },
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
      { value: 'yes', label: 'Yes' },
      { value: 'yes', label: 'Calendar with RSVPs' },
      { value: 'no', label: 'No' },
    ],
  },
];

const priceRows: { app: string; logo: string; highlight?: boolean; price: string; phone: string; computer: string }[] = [
  { app: 'Armada', logo: LOGOS.armada, highlight: true, price: 'Free, with no paid tier', phone: 'Android; iPhone in beta', computer: 'Web, Windows, macOS, Linux' },
  { app: 'Discord', logo: LOGOS.discord, price: 'Free; Nitro is $9.99 a month', phone: 'Android, iPhone', computer: 'Web, Windows, macOS, Linux' },
  { app: 'Matrix / Element', logo: LOGOS.element, price: 'Free; paid plans for organizations', phone: 'Android, iPhone', computer: 'Web, Windows, macOS, Linux' },
  { app: 'Fluxer', logo: LOGOS.fluxer, price: 'Free; Plutonium is $4.99 a month', phone: 'Android, iPhone', computer: 'Web, Windows, macOS, Linux' },
  { app: 'Stoat', logo: LOGOS.stoat, price: 'Free, with no paid tier', phone: 'Android in early access; web app on iPhone', computer: 'Web, Windows, macOS, Linux' },
  { app: 'Nerimity', logo: LOGOS.nerimity, price: 'Free, funded by donations', phone: 'Android download', computer: 'Web, Windows, macOS, Linux' },
  { app: 'GameVox', logo: LOGOS.gamevox, price: 'Free; server upgrades from $3 a month', phone: 'Android, iPhone', computer: 'Web, Windows, macOS, Linux' },
  { app: 'Flotilla', logo: LOGOS.flotilla, price: 'Free; hosting from $5 a month', phone: 'Android, iPhone', computer: 'Web, Windows, macOS, Linux' },
];

function SupportIcon({ value }: { value: Support }) {
  if (value === 'yes') {
    return <Check className="mx-auto h-5 w-5 text-emerald-600" aria-hidden />;
  }
  if (value === 'no') {
    return <X className="mx-auto h-5 w-5 text-rose-700" aria-hidden />;
  }
  return <Minus className="mx-auto h-5 w-5 text-amber-700" aria-hidden />;
}

const supportText: Record<Support, string> = {
  yes: 'Yes',
  no: 'No',
  partial: 'Partial',
};

function ComparisonTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: CompRow[];
}) {
  return (
    <div className="not-prose relative my-8 overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison table">
      <table className="w-full min-w-[768px] border-collapse text-sm [overflow-wrap:normal]">
        <thead>
          <tr className="border-b-2 border-border">
            <th
              className="sticky left-0 bg-background px-2 py-3 align-middle font-semibold"
              style={{ textAlign: 'center' }}
            >
              App
            </th>
            {columns.map((col) => (
              <th
                key={col}
                className="px-2 py-3 align-middle font-semibold text-muted-foreground"
                style={{ textAlign: 'center' }}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.app}
              className={
                row.highlight
                  ? 'border-b border-border bg-[#ec4899]/5'
                  : 'border-b border-border'
              }
            >
              <th
                scope="row"
                className={
                  row.highlight
                    ? 'sticky left-0 bg-[#fdf2f8] px-2 py-3 text-center align-top'
                    : 'sticky left-0 bg-background px-2 py-3 text-center align-top'
                }
              >
                <div className="flex flex-col items-center text-center">
                  <img
                    src={row.logo}
                    alt={`${row.app} logo`}
                    loading="lazy"
                    className="mb-1.5 h-7 w-7 rounded-lg object-contain"
                  />
                  <span
                    className={
                      row.highlight
                        ? 'font-bold text-[#db2777]'
                        : 'font-semibold'
                    }
                  >
                    {row.app.includes(' (') ? (
                      <>
                        {row.app.slice(0, row.app.indexOf(' ('))}
                        <span className="block text-xs font-normal text-muted-foreground">
                          {row.app.slice(row.app.indexOf(' (') + 1)}
                        </span>
                      </>
                    ) : (
                      row.app
                    )}
                  </span>
                </div>
              </th>
              {row.cells.map((cell, i) => (
                <td key={columns[i]} className="px-2 py-3 text-center align-top">
                  <SupportIcon value={cell.value} />
                  <span className="sr-only">{supportText[cell.value]}. </span>
                  <span className="mt-1 block text-xs leading-tight text-muted-foreground">
                    {cell.label}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PriceTable() {
  return (
    <div className="not-prose relative my-8 overflow-x-auto" tabIndex={0} role="region" aria-label="Prices and platforms">
      <table className="w-full min-w-[640px] border-collapse text-base">
        <thead>
          <tr className="border-b-2 border-border">
            {['App', 'Price', 'Phone', 'Computer'].map((col) => (
              <th key={col} className="p-3 font-semibold" style={{ textAlign: 'left' }}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {priceRows.map((row) => (
            <tr key={row.app} className={row.highlight ? 'border-b border-border bg-[#fdf2f8]' : 'border-b border-border'}>
              <th scope="row" className="p-3 align-top font-semibold" style={{ textAlign: 'left' }}>
                <span className="flex items-center gap-2.5">
                  <img src={row.logo} alt="" loading="lazy" className="h-7 w-7 shrink-0 rounded-lg object-contain" />
                  {row.app}
                </span>
              </th>
              <td className="p-3 align-top">{row.price}</td>
              <td className="p-3 align-top">{row.phone}</td>
              <td className="p-3 align-top">{row.computer}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function A({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export default function BestDiscordAlternatives2026() {
  return (
    <article className="prose prose-lg max-w-none">
      <p className="lead">
        The best Discord alternative depends on what your group needs. Armada is
        the one to pick for encrypted community chat, Fluxer looks and works the
        most like Discord, and Matrix is the most established network you can
        host yourself.
      </p>

      <p>
        Soapbox, the team behind this guide, makes Armada. We checked the facts
        about every app here against its own website, help pages, or source code
        on January 1, 2027.
      </p>

      <h2>Our picks for 2027</h2>

      <ul>
        <li><strong>Encrypted communities:</strong> <a href="#armada">Armada</a></li>
        <li><strong>Closest match to Discord:</strong> <a href="#fluxer">Fluxer</a></li>
        <li><strong>Federated servers:</strong> <a href="#matrix">Matrix and Element</a></li>
        <li><strong>Free with no paid tier, since 2021:</strong> <a href="#stoat">Stoat</a>, formerly Revolt</li>
        <li><strong>Gaming and free 1080p screen sharing:</strong> <a href="#gamevox">GameVox</a></li>
        <li><strong>Clubs with a shared calendar:</strong> <a href="#flotilla">Flotilla</a></li>
        <li><strong>A small, donation-funded app:</strong> <a href="#nerimity">Nerimity</a></li>
      </ul>

      <h2>Discord alternatives compared on privacy and control</h2>

      <p>
        A green check is a yes, a red X is a no, and an amber dash is a partial
        answer.
      </p>

      <ComparisonTable columns={columns} rows={rows} />

      <p className="text-sm text-muted-foreground">
        Encrypted chat means text messages that the company running the servers
        can't read. Self-hosted Fluxer, Stoat, and Nerimity servers don't connect
        to each other, so members need an account on each one.
      </p>

      <h2>Prices and platforms</h2>

      <PriceTable />

      <p>
        Discord's paid plan is <A href="https://discord.com/nitro">Nitro</A>.{' '}
        <A href="https://fluxer.com/plutonium">Fluxer Plutonium</A> raises upload
        and streaming limits,{' '}
        <A href="https://gamevox.com/pricing">GameVox power-ups</A> upgrade a
        whole server, and{' '}
        <A href="https://flotilla.social/pricing">Flotilla's hosted plans</A> add
        calls and file storage.
      </p>

      <h2>Open source Discord alternatives with the most features</h2>

      <p>
        Armada, Fluxer, Matrix, Stoat, and Flotilla all have channels, roles, and
        file sharing. The table below covers the features where they differ.
      </p>

      <ComparisonTable columns={featureColumns} rows={featureRows} />

      <p>
        Armada is the only app in the table with all seven. Fluxer is missing
        events, which its <A href="https://fluxer.com/roadmap">roadmap</A> puts in
        early 2027, and Stoat is missing threads and events.
      </p>

      <h2 id="armada">Armada: the encrypted Discord alternative</h2>

      <p>
        Armada has the layout you know from Discord, with communities on the left,
        channels in a sidebar, chat in the middle, and members on the right.
        Unlike the other apps here, Armada is open source, encrypts community
        chat by default, lets you host your own server, and signs you up without
        any personal information. <a href="/">Soapbox</a> builds Armada on{' '}
        <a href="/blog/nostr101">Nostr</a>, an open protocol that works like
        email: many independent servers, and one identity that you own.
      </p>

      <figure className="m-0">
        <img
          src="/assets/armada/crews/book-club.webp"
          alt="Armada, an open source encrypted Discord alternative, showing a book club's channels, replies, and member roles"
          className="w-full rounded-2xl border"
          loading="lazy"
        />
        <figcaption>A book club's encrypted community in Armada</figcaption>
      </figure>

      <h3>End-to-end encrypted communities</h3>

      <p>
        Armada encrypts messages, files, calls, channel names, and member lists
        using the open{' '}
        <A href="https://github.com/concord-protocol/concord">Concord protocol</A>.
        Messages are locked on your device before they leave, and the servers that
        carry them can't read them. Team Soapbox shut down our company Signal and
        moved our internal chat to Armada. In June 2026, we paid a researcher
        $1,000 for finding a role-revocation flaw, and fixed the flaw the same day.
      </p>

      <h3>Accounts no company can delete</h3>

      <p>
        Your Armada account is a cryptographic key that you hold. Community owners
        can remove you from their own communities, but nobody can delete your
        account. Each community publishes to several independent servers at once,
        so if one goes down, Armada keeps working through the others. Back up your
        key, since nobody can reset it for you. Our guide to{' '}
        <a href="/blog/managing-nostr-keys">managing your Nostr key</a> covers how.
      </p>

      <h3>Discord import and bridge</h3>

      <p>
        Armada can{' '}
        <a href="/blog/migrate-discord-server-to-armada">import a Discord server</a>,
        including channels, roles, and custom emoji. You can keep a two-way bridge
        open while your members move. Bridged channels are mirrored to Discord, so
        they aren't end-to-end encrypted until you turn the bridge off.
      </p>

      <h3>Features you won't find on Discord</h3>

      <ul>
        <li>
          Bluetooth mesh chat on Android passes messages between nearby phones
          with no internet, and works with bitchat.
        </li>
        <li>
          Android notifications can arrive straight from your community, without
          Google's push servers.
        </li>
        <li>
          Armada opens{' '}
          <a href="/blog/armada-buzz-communities">Buzz communities</a>, Block's open
          source team chat with forums, git projects, and AI agents.
        </li>
        <li>
          Your key signs you in to other Nostr apps, so your profile and contacts
          stay yours if you stop using Armada.
        </li>
      </ul>

      <p>
        Armada is in open beta ahead of version 1.0, so expect occasional rough
        edges and frequent updates. Use Armada in your browser, get the{' '}
        <A href="https://play.google.com/store/apps/details?id=buzz.armada.app">Android app</A>,
        join the{' '}
        <A href="https://testflight.apple.com/join/t61a4BFe">iPhone beta</A>, or{' '}
        <A href="https://armada.buzz/downloads">download the desktop app</A> for
        Windows, macOS, or Linux. You can also{' '}
        <a href="/blog/how-to-self-host-armada">host your own Armada server</a>.
      </p>

      <h2 id="fluxer">Fluxer</h2>

      <p>
        <A href="https://fluxer.com">Fluxer</A> is an open source chat app from
        Sweden that looks and works the most like Discord. Communities get voice
        channels, stage channels, threads, forums, polls, and up to 500 custom
        emoji for free. Fluxer has apps for Android, iPhone, and desktop, imports
        Discord server templates, and is free to host yourself.
      </p>

      <p>
        Fluxer's own help page says{' '}
        <A href="https://fluxer.com/help/encryption">
          nothing on Fluxer is end-to-end encrypted today
        </A>
        . Encrypted calls and direct messages are planned for early 2027, with
        community channels later. You can look around with only a name, but you{' '}
        <A href="https://fluxer.com/help/claim-account">
          need an email address to send messages
        </A>
        . Free accounts share their screens at up to 720p and 30 fps and upload
        files up to 25 MB. Plutonium costs $4.99 a month or $49.99 a year, and
        raises the limits to 4K at 120 fps and 500 MB.
      </p>

      <h2 id="matrix">Matrix and Element</h2>

      <p>
        <A href="https://matrix.org">Matrix</A> is a federated network, and Element
        is the best-known app for it. People on different servers can talk to each
        other, and no single company can take the network down. New private rooms
        are end-to-end encrypted by default, while large public rooms usually
        aren't. Servers still see who is in a room and when they post.
      </p>

      <p>
        The project's own lead{' '}
        <A href="https://matrix.org/blog/2026/02/welcome-discord/">
          told Discord users in February 2026
        </A>{' '}
        that no Matrix app is a full replacement for Discord yet, and pointed them
        to Cinny and Commet for a closer feel. The{' '}
        <A href="https://matrix.org/legal/terms-and-conditions/">
          matrix.org server
        </A>{' '}
        requires you to be 18 and have a verified email, and other servers set
        their own rules. Choose Matrix if somebody in your group is happy to run a
        server.
      </p>

      <h2 id="stoat">Stoat, formerly Revolt</h2>

      <p>
        Revolt became <A href="https://stoat.chat">Stoat</A> in October 2025 after
        a trademark dispute, and{' '}
        <A href="https://stoat.chat/updates">passed one million registered users</A>{' '}
        in March 2026. Stoat is open source, has no ads, and has no paid tier.
        Video calls and screen sharing arrived in 2026, and custom emoji, GIFs, and
        bots are included.
      </p>

      <p>
        Chat on Stoat isn't end-to-end encrypted, and you need{' '}
        <A href="https://support.stoat.chat/kb/getting-started/creating-an-account">
          an email address to sign up
        </A>
        . The Android app is in early access, and the{' '}
        <A href="https://stoat.chat/download/ios">iPhone app is still being built</A>,
        so iPhone owners add the web app to their home screen.
      </p>

      <h2 id="gamevox">GameVox</h2>

      <p>
        <A href="https://gamevox.com">GameVox</A> is a voice, video, and text app
        for gaming groups, now in open beta. Signup takes a username and password,
        with no email, phone number, or ID. Screen sharing at 1080p and 30 fps is
        free, and so are file uploads up to 500 MB. GameVox can import a Discord
        server, and adds proximity voice for games like Arma 3. Custom emoji start
        with the Silver level, which costs $4.99 a month for the whole server.
      </p>

      <p>
        GameVox is closed source, and its help center says the app{' '}
        <A href="https://gamevox.com/help/is-gamevox-encrypted/">
          isn't end-to-end encrypted
        </A>
        . You can host your own server for free, but members still sign in through
        GameVox's cloud, so{' '}
        <A href="https://gamevox.com/help/can-members-join-a-self-hosted-server-if-gamevox-is-down/">
          nobody can connect while the cloud is down
        </A>
        .
      </p>

      <h2 id="flotilla">Flotilla</h2>

      <p>
        <A href="https://flotilla.social">Flotilla</A> is another Nostr app, made
        by Coracle Social. Communities are called spaces, and each space has chat
        rooms, threads, polls, a member directory, and an event calendar with
        RSVPs. Flotilla is open source, with apps for Android, iPhone, and desktop,
        and the same Nostr key works in Flotilla and Armada.
      </p>

      <p>
        Direct messages on Flotilla are end-to-end encrypted, and community spaces
        aren't. Flotilla's free plan covers chat, events, and moderation. Voice and
        video calls come with hosted plans, which start at $5 a month for up to 100
        members.
      </p>

      <h2 id="nerimity">Nerimity</h2>

      <p>
        <A href="https://nerimity.com">Nerimity</A> is a small open source chat app
        that runs on donations. Animated avatars and emoji are free, people can
        publish posts on their profiles, and you can browse public communities.
        Nerimity has a web app, desktop apps, and an Android download. Signup asks
        for an email address, and chat isn't end-to-end encrypted.
      </p>

      <h2>Reasons to leave Discord</h2>

      <h3>Age checks and leaked IDs</h3>

      <p>
        In a breach disclosed in October 2025, attackers got into a customer
        support vendor Discord used and{' '}
        <A href="https://arstechnica.com/security/2025/10/discord-says-hackers-stole-government-ids-of-70000-users/">
          stole about 70,000 government ID photos
        </A>{' '}
        that people had uploaded for age appeals.
      </p>

      <p>
        In September 2026, Discord{' '}
        <A href="https://discord.com/blog/safer-for-teens-same-discord-for-adults">
          launched age checks worldwide
        </A>
        . Discord now sorts accounts into adult and teen groups using signals like
        the age of your account and the servers you belong to. Discord says more
        than 90% of users won't be asked to confirm their age. Adults placed in the
        wrong group can use a credit card, an app store, a face scan, or an ID.
      </p>

      <h3>Text messages Discord can read</h3>

      <p>
        Discord now{' '}
        <A href="https://discord.com/blog/every-voice-and-video-call-on-discord-is-now-end-to-end-encrypted">
          encrypts voice and video calls end to end
        </A>
        , except for stage channels. Text messages aren't included, and Discord
        says it has "no current plans" to add them. Your DMs and server history sit
        on Discord's servers in a form the company can read and hand over in
        response to legal requests.
      </p>

      <h3>Bans that are hard to appeal</h3>

      <p>
        Search "banned from Discord for no reason" and you will find years of
        similar stories: an account disabled overnight, an automated denial, and no
        human to reach. A Discord ban covers the whole platform, so you lose all of
        your servers and DMs at once.
      </p>

      <h3>Ads, and a possible IPO</h3>

      <p>
        Discord launched sponsored Quests in 2024 and brought video ads to phones
        in 2025. In January 2026,{' '}
        <A href="https://www.reuters.com/business/chat-platform-discord-confidentially-file-us-ipo-bloomberg-news-reports-2026-01-06/">
          Bloomberg reported
        </A>{' '}
        that Discord had filed confidentially to go public. Discord still had no
        public filing with the{' '}
        <A href="https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001763840">
          Securities and Exchange Commission
        </A>{' '}
        on January 1, 2027. Discord says it doesn't sell your personal information,
        but it does target ads using your activity.
      </p>

      <h2>How to choose a Discord alternative</h2>

      <ol>
        <li>
          Decide whether you need encrypted group chat. Armada encrypts community
          chat, and Matrix encrypts private rooms.
        </li>
        <li>
          Ask who can shut the app down. Roblox closed Guilded in December 2025, and
          its communities went with it.
        </li>
        <li>
          Check what signup asks for. An email, a phone number, or an ID is a record
          that can leak.
        </li>
        <li>
          Test a call and a screen share with a few friends before you move the
          whole group.
        </li>
      </ol>

      <FAQSection items={meta.faq ?? []} title="Discord alternatives FAQ" />

      <h2>Related reading</h2>

      <ul>
        <li>
          <a href="/blog/migrate-discord-server-to-armada">
            How to Migrate Your Discord Server to Armada
          </a>
        </li>
        <li>
          <a href="/blog/armada-open-source-encrypted-discord-alternative">
            Armada: The Open Source, Encrypted Discord Alternative
          </a>
        </li>
        <li>
          <a href="/blog/how-to-self-host-armada">How to Self-host Armada</a>
        </li>
        <li>
          <a href="/blog/how-to-disappear-from-the-surveillance-internet">
            How to Disappear From the Surveillance Internet
          </a>
        </li>
      </ul>
    </article>
  );
}
