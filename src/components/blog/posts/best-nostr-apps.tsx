import type { BlogPostMeta } from '@/lib/blog/types';
import { FAQSection } from '@/components/blog/FAQSection';
import { GitBranch } from 'lucide-react';

export const meta: BlogPostMeta = {
  slug: 'best-nostr-apps',
  title: 'Best Nostr Apps in 2027: iOS, Android, and Web Clients',
  excerpt:
    'A guide to the best Nostr apps in 2027, from social clients like Damus and Primal to video, photos, music, books, and chat. One account works across all of them.',
  coverImage: '/assets/blog/best-nostr-apps/cover.png',
  date: '2026-07-23',
  updated: '2027-01-01',
  author: {
    name: 'M. K. Fain',
    picture: '/assets/avatars/mk.jpg',
  },
  ogImage: {
    url: '/assets/blog/best-nostr-apps/cover.png',
  },
  featured: false,
  tags: [
    'best nostr apps',
    'nostr apps',
    'nostr clients',
    'best nostr client',
    'nostr',
    'damus',
    'primal',
    'amethyst',
    'ditto',
    'decentralized social media',
    'nostr ios',
    'nostr android',
    'nostr guide',
    'nostr book app',
  ],
  keywords:
    'best nostr apps, nostr apps, nostr clients, best nostr client, nostr apps ios, nostr apps android, nostr web client, damus, primal, amethyst, ditto, nostr social media apps, decentralized social media apps, nostr client comparison, how to use nostr, what is nostr, nostr book app, nostr goodreads alternative',
  faq: [
    {
      question: 'What is the best Nostr app for beginners?',
      answer:
        'Ditto and Primal are the easiest places to start. Both create your account for you, work in a normal web browser, and cover the main social features (posts, photos, replies, and following people) without any setup. You can switch to another app later without losing your account.',
    },
    {
      question: 'What are the best Nostr apps for iOS?',
      answer:
        'Damus and Primal are the two most popular Nostr apps on iPhone. Damus is a clean, fast social client, and Primal adds discovery features and a built-in Bitcoin wallet. Nostur is also a solid iOS option.',
    },
    {
      question: 'What are the best Nostr apps for Android?',
      answer:
        'Amethyst is the most feature-rich Nostr client on Android. Primal and Ditto also have strong Android apps. Most people also install Amber, a separate signer app that logs you in to other Nostr apps without pasting your secret key.',
    },
    {
      question: 'Are Nostr apps free?',
      answer:
        'Yes. Nearly every Nostr app is free to download and use, and most are open source. There are no ads and no subscription required to post, follow people, or read your feed.',
    },
    {
      question: 'Can I use the same account across different Nostr apps?',
      answer:
        'Yes, and this is the main advantage of Nostr. Your account is a key pair that you control, not a login tied to one company. The same keys work in Damus, Primal, Amethyst, Ditto, and every other Nostr app, and your profile and followers come with you.',
    },
    {
      question: 'What is a Nostr client?',
      answer:
        'A Nostr client is any app that reads and writes to the Nostr network. Clients are interchangeable: they all talk to the same open protocol, so you can use several at once or move between them freely while keeping one identity.',
    },
    {
      question: 'Do I need Bitcoin to use Nostr apps?',
      answer:
        'No. Nostr apps work without any Bitcoin. Many support zaps, small Bitcoin tips you can send with a tap, but zaps are optional and you never need them to use an app.',
    },
  ],
};

/** The tags let Bookstr count the readers this guide sends. */
const BOOKSTR = 'https://bookstr.xyz/?utm_source=soapbox.pub&utm_campaign=best-nostr-apps';

const SOAPBOX_APPS: Array<{
  name: string;
  category: string;
  description: string;
  href: string;
  icon: string | null;
  screenshot: string;
  alt: string;
  accent: string;
  readMore?: { href: string; label: string };
}> = [
  {
    name: 'Ditto',
    category: 'Your homebase on Nostr',
    description:
      'One app for nearly every kind of content on Nostr: posts, photos, articles, music, podcasts, livestreams, events, books, polls, and short videos. Most apps do one thing; Ditto does it all, with custom themes.',
    href: 'https://ditto.pub',
    icon: '/assets/toolbox/ditto-icon.png',
    screenshot: '/assets/media-kit/screenshots/ditto/desktop-2.webp',
    alt: 'Ditto Nostr homebase showing a profile with a custom theme, media grid, and feed',
    accent: 'bg-[#6b41cf]',
  },
  {
    name: 'Armada',
    category: 'Communities & Chat',
    description:
      'A Discord-style chat app with end-to-end encrypted communities, voice rooms, and private DMs, connected to the Buzz workspace app from Block.',
    href: 'https://armada.buzz',
    icon: '/assets/armada/icon.png',
    screenshot: '/assets/media-kit/screenshots/armada/desktop-2.webp',
    alt: 'Armada encrypted community chat on Nostr with channels, reactions, and a member list',
    accent: 'bg-[#6b41cf]',
    readMore: {
      href: '/blog/armada-buzz-communities',
      label: 'How Armada works with Buzz',
    },
  },
];

const COMPARISON: Array<{
  name: string;
  href: string;
  platforms: string;
  bestFor: string;
}> = [
  { name: 'Ditto', href: 'https://ditto.pub', platforms: 'iOS, Android, Web', bestFor: 'Homebase for every content type' },
  { name: 'Primal', href: 'https://primal.net', platforms: 'iOS, Android, Web', bestFor: 'Discovery and a built-in wallet' },
  { name: 'Damus', href: 'https://damus.io', platforms: 'iOS, Android, Desktop', bestFor: 'Clean, fast iPhone social' },
  { name: 'Amethyst', href: 'https://amethyst.social', platforms: 'Android, Desktop', bestFor: 'Power users on Android' },
  { name: 'Divine', href: 'https://divine.video', platforms: 'iOS, Android, Web', bestFor: 'Short looping video' },
  { name: 'Zappix', href: 'https://zappix.app', platforms: 'Web, Android', bestFor: 'Photos and visual posts' },
  { name: 'zap.stream', href: 'https://zap.stream', platforms: 'Web, Android', bestFor: 'Live streaming' },
  { name: 'Fountain', href: 'https://fountain.fm', platforms: 'iOS, Android', bestFor: 'Podcasts' },
  { name: 'Wavlake', href: 'https://wavlake.com', platforms: 'Web', bestFor: 'Music' },
  { name: 'ZapTrax', href: 'https://zaptrax.app', platforms: 'Web, Android', bestFor: 'Nostr-native music' },
  { name: 'Plektos', href: 'https://plektos.app', platforms: 'Web, Android', bestFor: 'Events and RSVPs' },
  { name: 'Nests', href: 'https://nostrnests.com', platforms: 'Web, Android', bestFor: 'Live audio rooms' },
  { name: 'Bookstr', href: BOOKSTR, platforms: 'Android, Web', bestFor: 'Book reviews and book clubs' },
  { name: 'Polaroids', href: 'https://polaroids.club', platforms: 'Web', bestFor: 'Photo scrapbooks' },
  { name: 'YakiHonne', href: 'https://www.yakihonne.com', platforms: 'iOS, Android, Web', bestFor: 'Long-form writing' },
  { name: 'Armada', href: 'https://armada.buzz', platforms: 'Web, Android, Desktop, iOS (beta)', bestFor: 'Encrypted communities and chat' },
];

export default function BestNostrApps() {
  return (
    <article className="prose prose-lg max-w-none">
      <p>
        <strong>
          The best Nostr app depends on what you want to do, but they all share
          one thing: a single account that works across every app on the
          network.
        </strong>{' '}
        On Nostr there is no separate sign-up for your social feed, your photos,
        your music player, and your group chat. You create one identity once,
        and it logs you in everywhere. This guide covers the best Nostr apps in
        2027 by category and platform, from the flagship social clients to
        video, photos, music, books, and communities. If you want one app that
        does all of it, we recommend Ditto as your homebase.
      </p>

      <p>
        New to the network? Start with our{' '}
        <a href="/blog/nostr101">Nostr 101 beginner guide</a>, which explains
        what Nostr is and walks you through creating an account in under a
        minute. If you already know the basics, keep reading for the apps.
      </p>

      <h2>What is a Nostr client?</h2>
      <p>
        A <strong>Nostr client</strong> is any app that reads from and writes to
        the Nostr network. Because Nostr is an open protocol rather than a
        company, clients are interchangeable. They all speak the same language,
        so you can run several at once or move between them whenever you like.
        Your posts, profile, and followers live on the network itself, so
        switching apps never means starting over.
      </p>
      <p>
        That is the practical reason there are so many Nostr apps: developers
        can build a specialized experience (short video, podcasts, group chat)
        without asking you to make a new account. Below are the apps worth
        knowing, grouped by what they are best at.
      </p>

      <h2>Best Nostr apps for getting started</h2>
      <p>
        If you just want to sign up and start posting, these two do everything
        and handle your keys for you:
      </p>
      <ul>
        <li>
          <strong>
            <a href="https://ditto.pub" target="_blank" rel="noopener noreferrer">
              Ditto
            </a>
          </strong>{' '}
          (iOS, Android, web): A full social platform with posts, photos,
          articles, polls, communities, and custom themes. It runs in any
          browser, and it is on the App Store and Google Play.
        </li>
        <li>
          <strong>
            <a href="https://primal.net" target="_blank" rel="noopener noreferrer">
              Primal
            </a>
          </strong>{' '}
          (iOS, Android, web): A polished general client with strong content
          discovery and a built-in Bitcoin wallet, so sending and receiving zaps
          works out of the box.
        </li>
      </ul>

      <h2>Ditto: your homebase on Nostr</h2>
      <p>
        Most Nostr apps do one thing well. Damus is for social posts,
        Zappix is for photos, Fountain is for podcasts.{' '}
        <a href="https://ditto.pub" target="_blank" rel="noopener noreferrer">
          Ditto
        </a>{' '}
        is the exception. It brings nearly every kind of content on Nostr into
        one app: posts, photos, articles, music, podcasts, livestreams, events,
        books, polls, and short videos, all with custom themes to make it yours.
        If you install only one Nostr app, make it Ditto.
      </p>
      <p>
        It runs in any browser and is on the{' '}
        <a href="https://apps.apple.com/us/app/ditto-fun-social-media/id6761851821" target="_blank" rel="noopener noreferrer">
          App Store
        </a>{' '}
        and{' '}
        <a href="https://play.google.com/store/apps/details?id=pub.ditto.app" target="_blank" rel="noopener noreferrer">
          Google Play
        </a>
        . Because it is built on Nostr, the same account still logs you in to
        every other app in this guide.
      </p>

      <h2>Best Nostr apps for iOS</h2>
      <p>
        On iPhone and iPad, these are the most popular and actively maintained
        Nostr clients:
      </p>
      <ul>
        <li>
          <strong>
            <a href="https://ditto.pub" target="_blank" rel="noopener noreferrer">
              Ditto
            </a>
          </strong>
          : Our pick for an all-in-one iPhone app. On the{' '}
          <a href="https://apps.apple.com/us/app/ditto-fun-social-media/id6761851821" target="_blank" rel="noopener noreferrer">
            App Store
          </a>
          , with every content type in one place.
        </li>
        <li>
          <strong>
            <a href="https://damus.io" target="_blank" rel="noopener noreferrer">
              Damus
            </a>
          </strong>
          : The most well-known iOS Nostr app. Clean, fast, and focused on the
          core social experience.
        </li>
        <li>
          <strong>
            <a href="https://primal.net" target="_blank" rel="noopener noreferrer">
              Primal
            </a>
          </strong>
          : Discovery-focused, with a wallet built in for zaps.
        </li>
        <li>
          <strong>
            <a href="https://nostur.com" target="_blank" rel="noopener noreferrer">
              Nostur
            </a>
          </strong>
          : A native iOS and macOS client with a wide range of features.
        </li>
      </ul>

      <h2>Best Nostr apps for Android</h2>
      <p>Android has some of the deepest Nostr apps available:</p>
      <ul>
        <li>
          <strong>
            <a href="https://ditto.pub" target="_blank" rel="noopener noreferrer">
              Ditto
            </a>
          </strong>
          : Our top pick on Android, and the most customizable Nostr app. Themes
          let you restyle the whole interface, and every content type lives in
          one place. On Google Play and the App Store.
        </li>
        <li>
          <strong>
            <a href="https://amethyst.social" target="_blank" rel="noopener noreferrer">
              Amethyst
            </a>
          </strong>
          : The choice for Nostr power users. The most feature-rich client on any
          platform, with support for nearly every content type and setting on the
          network.
        </li>
        <li>
          <strong>
            <a href="https://primal.net" target="_blank" rel="noopener noreferrer">
              Primal
            </a>
          </strong>
          : A polished, discovery-focused client with a built-in Bitcoin wallet.
        </li>
        <li>
          <strong>
            <a href="https://github.com/greenart7c3/Amber" target="_blank" rel="noopener noreferrer">
              Amber
            </a>
          </strong>
          : A signer app, not a client. It holds your secret key and logs you in
          to other Nostr apps so you never paste your key into them directly. If
          you use several Android apps, install this too. Learn more about{' '}
          <a href="/blog/managing-nostr-keys">managing your Nostr keys</a>.
        </li>
      </ul>

      <h2>Best Nostr web clients</h2>
      <p>
        Prefer to stay in the browser? These need no install and work on any
        device:
      </p>
      <ul>
        <li>
          <strong>
            <a href="https://ditto.pub" target="_blank" rel="noopener noreferrer">
              Ditto
            </a>
          </strong>
          : The most customizable web client, and a full home for every content
          type.
        </li>
        <li>
          <strong>
            <a href="https://primal.net" target="_blank" rel="noopener noreferrer">
              Primal
            </a>
          </strong>
          : A fast, discovery-focused web app with a built-in wallet.
        </li>
        <li>
          <strong>
            <a href="https://jumble.social" target="_blank" rel="noopener noreferrer">
              Jumble
            </a>
          </strong>
          : Focused on browsing individual relay feeds, a nice way to find niche
          communities.
        </li>
      </ul>

      <h2>Best Nostr apps for video, photos, and media</h2>
      <p>
        Nostr is not only a Twitter alternative. The same account publishes
        every kind of media:
      </p>
      <ul>
        <li>
          <strong>Short video:</strong>{' '}
          <a href="https://divine.video" target="_blank" rel="noopener noreferrer">
            Divine
          </a>
          , looping clips in the spirit of Vine.{' '}
          <a href="/blog/what-is-nostr-divine">Read how Divine uses Nostr.</a>
        </li>
        <li>
          <strong>Photos:</strong>{' '}
          <a href="https://zappix.app" target="_blank" rel="noopener noreferrer">
            Zappix
          </a>
          , a trending feed of photos and short clips, on the web and Android.
        </li>
        <li>
          <strong>Live streaming:</strong>{' '}
          <a href="https://zap.stream" target="_blank" rel="noopener noreferrer">
            zap.stream
          </a>
          , where viewers can zap you Bitcoin as you stream.
        </li>
        <li>
          <strong>Podcasts:</strong>{' '}
          <a href="https://fountain.fm" target="_blank" rel="noopener noreferrer">
            Fountain
          </a>
          , a podcast app with value-for-value payments.
        </li>
        <li>
          <strong>Music:</strong>{' '}
          <a href="https://wavlake.com" target="_blank" rel="noopener noreferrer">
            Wavlake
          </a>
          , where artists publish tracks and get paid directly.
        </li>
      </ul>

      <h2>Best Nostr apps for writing and long-form content</h2>
      <ul>
        <li>
          <strong>
            <a href="https://pareto.space" target="_blank" rel="noopener noreferrer">
              Pareto
            </a>
          </strong>
          : A publishing client for long-form articles and citizen journalism
          on Nostr.
        </li>
        <li>
          <strong>
            <a href="https://www.yakihonne.com" target="_blank" rel="noopener noreferrer">
              YakiHonne
            </a>
          </strong>
          : A cross-platform app that combines long-form writing with social
          posting.
        </li>
      </ul>

      <h2>Best Nostr apps for communities and chat</h2>
      <ul>
        <li>
          <strong>
            <a href="https://armada.buzz" target="_blank" rel="noopener noreferrer">
              Armada
            </a>
          </strong>
          : A Discord-style app with end-to-end encrypted communities, voice
          rooms, and private DMs.{' '}
          <a href="/blog/armada-open-source-encrypted-discord-alternative">
            See why it is an open source Discord alternative.
          </a>
        </li>
        <li>
          <strong>
            <a href="https://flotilla.social" target="_blank" rel="noopener noreferrer">
              Flotilla
            </a>
          </strong>
          : Group chat built around relay-based communities.
        </li>
        <li>
          <strong>
            <a href="https://0xchat.com" target="_blank" rel="noopener noreferrer">
              0xchat
            </a>
          </strong>
          : Private, encrypted one-to-one messaging.
        </li>
      </ul>

      <h2>More Nostr apps to explore</h2>
      <p>
        The ecosystem keeps growing, and one account reaches all of it. A few
        newer apps, many built by the Soapbox team and still experimental, show
        how far Nostr goes beyond a social feed:
      </p>
      <ul>
        <li>
          <strong>Events:</strong>{' '}
          <a href="https://plektos.app" target="_blank" rel="noopener noreferrer">
            Plektos
          </a>
          , discover events and RSVP on a decentralized calendar, on the web
          and Android.
        </li>
        <li>
          <strong>Live audio:</strong>{' '}
          <a href="https://nostrnests.com" target="_blank" rel="noopener noreferrer">
            Nests
          </a>
          , drop-in audio rooms and live podcasts, with web and Android apps.
        </li>
        <li>
          <strong>Music:</strong>{' '}
          <a href="https://zaptrax.app" target="_blank" rel="noopener noreferrer">
            ZapTrax
          </a>
          , stream Nostr-native music and zap the artists you love, in the
          browser or on Android.
        </li>
        <li>
          <strong>Podcasts:</strong>{' '}
          <a href="https://podstr.org" target="_blank" rel="noopener noreferrer">
            Podstr
          </a>
          , own your podcast community with Lightning support.
        </li>
        <li>
          <strong>Books:</strong>{' '}
          <a href={BOOKSTR} target="_blank" rel="noopener noreferrer">
            Bookstr
          </a>
          , our app for book videos, reviews, reading shelves, and monthly book
          clubs. You can import your Goodreads history.{' '}
          <a href="/blog/bookstr-goodreads-alternative">
            Read more about Bookstr.
          </a>
        </li>
        <li>
          <strong>Photo scrapbooks:</strong>{' '}
          <a href="https://polaroids.club" target="_blank" rel="noopener noreferrer">
            Polaroids
          </a>
          , photos taped, captioned, and dated the analog way.
        </li>
      </ul>
      <p>
        See more experiments in the <a href="/toybox">Soapbox Toybox</a>.
      </p>

      <h2>Build your own Nostr app</h2>
      <p>
        Because Nostr is open, you are not limited to the apps other people
        build. With{' '}
        <a href="https://shakespeare.diy" target="_blank" rel="noopener noreferrer">
          Shakespeare
        </a>{' '}
        you can describe the app you want in plain language, watch it build
        live, and deploy it, all without writing code. It runs on{' '}
        <a href="/mkstack">MKStack</a>, the same open source framework used to
        build the apps above.
      </p>

      <h2>Nostr apps compared</h2>
      <p>A quick reference for the apps in this guide:</p>
      <div className="not-prose my-8 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-soap-mist">
              <th className="border border-border px-4 py-3 text-left">App</th>
              <th className="border border-border px-4 py-3 text-left">
                Platforms
              </th>
              <th className="border border-border px-4 py-3 text-left">
                Best for
              </th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map((row) => (
              <tr key={row.name}>
                <td className="border border-border px-4 py-3 font-semibold">
                  <a
                    href={row.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-violet-600 no-underline hover:underline"
                  >
                    {row.name}
                  </a>
                </td>
                <td className="border border-border px-4 py-3">
                  {row.platforms}
                </td>
                <td className="border border-border px-4 py-3">
                  {row.bestFor}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Nostr apps built by Soapbox</h2>
      <p>
        We build several of the apps in this guide. Each one is open source and
        shares the same Nostr account as every other app on the network:
      </p>
      <div className="not-prose my-8 grid gap-6 sm:grid-cols-2">
        {SOAPBOX_APPS.map(
          ({
            name,
            category,
            description,
            href,
            icon,
            screenshot,
            alt,
            accent,
            readMore,
          }) => (
            <div
              key={name}
              className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card transition-all duration-300 hover:-translate-y-1"
            >
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="relative block aspect-[16/10] overflow-hidden bg-muted"
              >
                <img
                  src={screenshot}
                  alt={alt}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500"
                />
                <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </a>
              <div className="relative px-6">
                <div
                  className={`absolute -top-7 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full ${accent} p-[4px]`}
                >
                  {icon ? (
                    <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white">
                      <img
                        src={icon}
                        alt={`${name} logo`}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  ) : (
                    <GitBranch className="h-7 w-7 text-white" aria-hidden="true" />
                  )}
                </div>
              </div>
              <div className="flex flex-1 flex-col px-6 pb-6 pt-10">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {category}
                </div>
                <h3 className="mt-1 text-xl font-bold text-foreground">
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="no-underline hover:underline"
                  >
                    {name}
                  </a>
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
                {readMore && (
                  <a
                    href={readMore.href}
                    className="mt-3 text-sm font-semibold text-violet-600 no-underline hover:underline"
                  >
                    {readMore.label} &rarr;
                  </a>
                )}
              </div>
            </div>
          )
        )}
      </div>
      <p>
        Browse the rest of our production apps in the{' '}
        <a href="/toolbox">Soapbox Toolbox</a>, and see what we are experimenting
        with in the <a href="/toybox">Toybox</a>. To find even more clients,
        browse{' '}
        <a href="https://nostrapps.com" target="_blank" rel="noopener noreferrer">
          Nostrapps.com
        </a>{' '}
        or see which apps people are posting from right now on{' '}
        <a href="https://ditto.pub/trends" target="_blank" rel="noopener noreferrer">
          Ditto trends
        </a>
        .
      </p>

      <h2>How to start using a Nostr app</h2>
      <p>
        Picking an app is the hard part. Signing up takes under a minute and
        needs no email or phone number:
      </p>
      <ol>
        <li>Open any app above. Ditto in your browser is the quickest.</li>
        <li>
          Tap sign up. The app generates your key pair: an npub (your public
          identity) and an nsec (your secret key).
        </li>
        <li>
          Save your nsec somewhere safe, like a password manager. It cannot be
          reset.
        </li>
        <li>
          Add a name and picture, follow a few people, and post. The same keys
          log you in to every other app on this list.
        </li>
      </ol>
      <p>
        For a full walkthrough with screenshots, see our{' '}
        <a href="/blog/nostr101">Nostr 101 guide</a>.
      </p>

      <hr className="my-12 border-border" />

      <FAQSection
        items={[
          {
            question: 'What is the best Nostr app for beginners?',
            defaultOpen: true,
            answer: (
              <p>
                <a href="https://ditto.pub" target="_blank" rel="noopener noreferrer">
                  Ditto
                </a>{' '}
                and{' '}
                <a href="https://primal.net" target="_blank" rel="noopener noreferrer">
                  Primal
                </a>{' '}
                are the easiest places to start. Both create your account for
                you, work in a normal web browser, and cover the main social
                features without any setup. You can switch to another app later
                without losing your account.
              </p>
            ),
          },
          {
            question: 'What are the best Nostr apps for iOS?',
            answer: (
              <p>
                <a href="https://damus.io" target="_blank" rel="noopener noreferrer">
                  Damus
                </a>{' '}
                and{' '}
                <a href="https://primal.net" target="_blank" rel="noopener noreferrer">
                  Primal
                </a>{' '}
                are the two most popular Nostr apps on iPhone. Damus is a clean,
                fast social client, and Primal adds discovery features and a
                built-in Bitcoin wallet. Nostur is also a solid iOS option.
              </p>
            ),
          },
          {
            question: 'What are the best Nostr apps for Android?',
            answer: (
              <p>
                <a href="https://amethyst.social" target="_blank" rel="noopener noreferrer">
                  Amethyst
                </a>{' '}
                is the most feature-rich Nostr client on Android. Primal and
                Ditto also have strong Android apps. Most people also install
                Amber, a separate signer app that logs you in to other Nostr
                apps without pasting your secret key.
              </p>
            ),
          },
          {
            question: 'Are Nostr apps free?',
            answer: (
              <p>
                Yes. Nearly every Nostr app is free to download and use, and most
                are open source. There are no ads and no subscription required to
                post, follow people, or read your feed.
              </p>
            ),
          },
          {
            question: 'Can I use the same account across different Nostr apps?',
            answer: (
              <p>
                Yes, and this is the main advantage of Nostr. Your account is a
                key pair that you control, not a login tied to one company. The
                same keys work in Damus, Primal, Amethyst, Ditto, and every other
                Nostr app, and your profile and followers come with you.
              </p>
            ),
          },
          {
            question: 'What is a Nostr client?',
            answer: (
              <p>
                A Nostr client is any app that reads and writes to the Nostr
                network. Clients are interchangeable: they all talk to the same
                open protocol, so you can use several at once or move between them
                freely while keeping one identity.
              </p>
            ),
          },
          {
            question: 'Do I need Bitcoin to use Nostr apps?',
            answer: (
              <p>
                No. Nostr apps work without any Bitcoin. Many support zaps, small
                Bitcoin tips you can send with a tap, but zaps are optional and
                you never need them to use an app. See our{' '}
                <a href="/blog/zapping-101">Zapping 101 guide</a> for how they
                work.
              </p>
            ),
          },
        ]}
      />

      <h2>Related reading</h2>
      <ul>
        <li>
          <a href="/blog/nostr101">
            Nostr 101: A Beginner Guide to the Decentralized Social Network
          </a>
        </li>
        <li>
          <a href="/blog/comparing-protocols">
            Nostr vs. Fediverse vs. Bluesky: Comparing Decentralized Protocols
          </a>
        </li>
        <li>
          <a href="/blog/managing-nostr-keys">
            How to Protect Your Nostr Keys
          </a>
        </li>
        <li>
          <a href="/blog/zapping-101">
            Zapping 101: How to Send and Receive Bitcoin Tips on Nostr
          </a>
        </li>
      </ul>

      <div className="not-prose my-8 rounded-2xl p-6 sm:p-8 bg-soap-mist">
        <h3 className="mb-3 text-2xl font-bold text-foreground">
          New to Nostr? Start with Ditto
        </h3>
        <p className="mb-6 leading-relaxed text-foreground/80">
          <strong>Ditto</strong> is the easiest way to try Nostr, and your
          homebase once you are in. It creates your account for you and brings
          posts, photos, articles, music, podcasts, events, and more into one
          app, with a single login that works across every app in this guide.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://ditto.pub"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-2xl bg-[#6b41cf] px-6 py-3 text-base font-semibold text-white no-underline transition-colors duration-150 hover:bg-soap-ink active:bg-soap-ink"
          >
            Try Ditto <span aria-hidden="true">&rarr;</span>
          </a>
          <a
            href="https://apps.apple.com/us/app/ditto-fun-social-media/id6761851821"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-violet-600 bg-white px-6 py-3 text-base font-semibold text-violet-600 no-underline transition-colors duration-150 hover:bg-soap-ink hover:text-white active:bg-soap-ink"
          >
            <img src="/assets/icons/app-store.svg" alt="" className="h-5 w-5" />
            App Store
          </a>
          <a
            href="/blog/nostr101"
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-violet-600 bg-white px-6 py-3 text-base font-semibold text-violet-600 no-underline transition-colors duration-150 hover:bg-soap-ink hover:text-white active:bg-soap-ink"
          >
            Read Nostr 101
          </a>
        </div>
      </div>
    </article>
  );
}
