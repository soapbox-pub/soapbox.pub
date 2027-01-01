/** The small apps on /toybox and the developer tools on /toolbox. */

export type RepoHost = "gitlab" | "github" | "ngit";

export interface RepoLink {
  url: string;
  host: RepoHost;
  label?: string;
}

export interface ShowcaseApp {
  name: string;
  tagline: string;
  /** Square logo or app icon. */
  icon: string;
  /** Wide product screenshot. */
  screenshot: string;
  screenshotPosition?: string;
  url?: string;
  /** Label for the main button (defaults to "Open app"). */
  ctaLabel?: string;
  /** Address on Google Play, for apps published there. */
  googlePlay?: string;
  repo?: string;
  repoHost?: RepoHost;
  /** Several source repos (used instead of `repo`). */
  repos?: RepoLink[];
  builder?: string;
  status: "stable" | "complete" | "wip" | "prototype";
  /** Short note about what else it works with, such as "Ditto support". */
  pill?: string;
  hasIcon?: boolean;
}

export const statusLabels: Record<ShowcaseApp["status"], string> = {
  stable: "Production ready",
  complete: "Feature complete",
  wip: "Work in progress",
  prototype: "Prototype",
};

export const tools: ShowcaseApp[] = [
  // ---- Production ready ----
  {
    name: "Shakespeare",
    tagline: "Build Nostr apps by chatting with AI. Describe what you want, preview it live, and deploy in minutes.",
    icon: "/assets/toolbox/shakespeare-icon.png",
    screenshot: "/assets/toolbox/shakespeare-screenshot.png",
    url: "https://shakespeare.diy",
    ctaLabel: "Open tool",
    repo: "https://gitlab.com/soapbox-pub/shakespeare",
    repoHost: "gitlab",
    status: "stable",
  },
  {
    name: "Ditto Relay",
    tagline: "A fast Nostr relay with search, spam filtering, and its own database. Connect to ours, or run your own copy.",
    icon: "/assets/toolbox/ditto-relay-icon.png",
    screenshot: "/assets/toolbox/ditto-relay-screenshot.png",
    url: "https://relay.ditto.pub/",
    ctaLabel: "Open relay",
    repo: "https://github.com/soapbox-pub/ditto-relay",
    repoHost: "github",
    builder: "Alex",
    status: "stable",
  },
  {
    name: "npanel",
    tagline: "A self-hosted gateway for websites published on Nostr. Point your domains at one box and every nsite you deploy goes live on them, faster than nginx, with Tor, analytics, and error tracking built in.",
    icon: "/assets/npanel/icon.svg",
    screenshot: "/assets/npanel/og.png",
    url: "https://soapbox.pub/npanel",
    ctaLabel: "Learn more",
    repo: "https://github.com/soapbox-pub/npanel",
    repoHost: "github",
    builder: "Alex",
    status: "stable",
  },
  {
    name: "MKStack",
    tagline: "A starter kit for Nostr apps. Login, profiles, and uploads are already written, and an AI agent builds the rest with you.",
    icon: "/assets/toolbox/mkstack-icon.png",
    screenshot: "/assets/toolbox/mkstack-screenshot.png",
    url: "https://soapbox.pub/mkstack",
    ctaLabel: "Learn more",
    repo: "https://gitlab.com/soapbox-pub/mkstack",
    repoHost: "gitlab",
    status: "stable",
  },
  {
    name: "Nostrify",
    tagline: "A batteries-included Nostr framework for Deno and the web. The engine behind many Soapbox apps.",
    icon: "/assets/toolbox/nostrify-icon.png",
    screenshot: "/assets/toolbox/nostrify-screenshot.png",
    url: "https://nostrify.dev/",
    ctaLabel: "Open docs",
    repo: "https://gitlab.com/soapbox-pub/nostrify",
    repoHost: "gitlab",
    status: "stable",
  },
  {
    name: "NostrHub",
    tagline: "Explore every NIP, browse event kinds, and publish your own custom NIPs to the protocol universe.",
    icon: "/assets/toolbox/nostrhub-icon.png",
    screenshot: "/assets/blog/nostrhub-2/cover.jpg",
    url: "https://nostrhub.io",
    ctaLabel: "Open tool",
    repo: "https://github.com/soapbox-pub/nostrhub",
    repoHost: "github",
    status: "stable",
  },
  {
    name: "Nostrbook",
    tagline: "Documentation and an MCP server for Nostr kinds and tags. Give your AI agent the full protocol.",
    icon: "/assets/toolbox/nostrbook-icon.png",
    screenshot: "/assets/toolbox/nostrbook-screenshot.png",
    url: "https://nostrbook.dev",
    ctaLabel: "Open docs",
    repo: "https://github.com/soapbox-pub/nostrbook-mcp",
    repoHost: "github",
    status: "stable",
  },
  {
    name: "Ditto Extension",
    tagline: "A browser extension that turns any page into a Nostr surface. Sign in to sites, highlight text, and post to Nostr as you browse.",
    icon: "/assets/toolbox/ditto-extension-icon.png",
    screenshot: "/assets/toolbox/ditto-extension-screenshot.png",
    url: "https://chromewebstore.google.com/detail/ditto-extension/fbiegkepanmjielbemkhieckmlckiagi",
    ctaLabel: "Get extension",
    repo: "https://gitlab.com/soapbox-pub/ditto-extension",
    repoHost: "gitlab",
    status: "stable",
  },
  {
    name: "Mostr",
    tagline: "The bridge between Nostr and the Fediverse. Find Fediverse accounts on Nostr and follow across networks.",
    icon: "/assets/toolbox/mostr-icon.svg",
    screenshot: "https://blossom.ditto.pub/a69b4b1a90d940d0958babaf4464fb62edfa4051b355d5189c4e282107cccfd7.png",
    url: "https://mostr.pub/",
    ctaLabel: "Open bridge",
    repo: "https://gitlab.com/soapbox-pub/mostr",
    repoHost: "gitlab",
    status: "stable",
  },
  {
    name: "Stacks",
    tagline: "Start a project from a ready-made template with one command, AI agent included, and publish templates of your own.",
    icon: "/assets/toolbox/stacks-icon.png",
    screenshot: "/assets/toolbox/stacks-screenshot.png",
    url: "https://getstacks.dev",
    ctaLabel: "Open tool",
    status: "stable",
  },
  {
    name: "Nostr WS Inspector",
    tagline: "A Chrome DevTools extension that decodes live Nostr WebSocket traffic. Inspect events, kinds, and relays as they fly.",
    icon: "/assets/toolbox/nostr-ws-inspector-icon.png",
    screenshot: "/assets/toolbox/nostr-ws-inspector-screenshot.jpg",
    url: "https://chromewebstore.google.com/detail/nostr-ws-inspector/pchfingijipdcdimblhpahbolijmblmn",
    ctaLabel: "Get extension",
    repo: "https://github.com/samthomson/nostr-extension",
    repoHost: "github",
    status: "stable",
  },
  {
    name: "Mi",
    tagline: "Your personal Nostr archive: a local relay that stores your events right in your browser, where you control them.",
    icon: "/assets/toolbox/mi-icon.png",
    screenshot: "/assets/toolbox/mi-screenshot.png",
    url: "https://mi.shakespeare.wtf/",
    ctaLabel: "Open app",
    builder: "Chad",
    status: "stable",
  },

  // ---- Work in progress ----
  {
    name: "Relay Kit",
    tagline: "One install script to deploy and manage Nostr relays, Blossom servers, and nsite gateways, and link your domains. (Works, but not ready for primetime.)",
    icon: "/assets/toolbox/relaykit-icon.png",
    screenshot: "/assets/toolbox/relaykit-screenshot.png",
    url: "https://relayk.it",
    ctaLabel: "Open tool",
    repo: "https://github.com/samthomson/relaykit",
    repoHost: "github",
    builder: "Sam",
    status: "wip",
  },
];

export const toys: ShowcaseApp[] = [
  // ---- Feature complete ----
  {
    name: "Treasures",
    tagline: "Decentralized geocaching. Hide caches, find treasures, and connect with explorers worldwide.",
    icon: "/assets/toybox/treasures-icon.svg",
    screenshot: "/assets/toybox/treasures-screenshot.png",
    url: "https://treasures.to/",
    repo: "https://gitlab.com/chad.curtis/treasures",
    repoHost: "gitlab",
    builder: "Chad",
    status: "complete",
    pill: "Ditto support",
  },
  {
    name: "RangerStar",
    tagline: "Learn the plants, birds, butterflies, and bugs where you live by playing quick games. Your guide is Mo, a mockingbird who cheers you on and judges you.",
    icon: "/assets/toybox/rangerstar-icon.png",
    screenshot: "/assets/toybox/rangerstar-screenshot.webp",
    url: "https://rangerstar.app/",
    builder: "MK",
    status: "complete",
  },
  {
    name: "Birdstar",
    tagline: "Go outside. Find the birds. Draw the stars. A field guide that turns nature into a constellation.",
    icon: "/assets/toybox/birdstar-icon.png",
    screenshot: "/assets/toybox/birdstar-screenshot.png",
    url: "https://birdstar.app/",
    repo: "https://gitworkshop.dev/soapbox.pub/birdstar",
    repoHost: "ngit",
    builder: "Alex",
    status: "complete",
    pill: "Ditto support",
  },
  {
    name: "Surveil",
    tagline: "Build trading-card decks and share them across decentralized relays.",
    icon: "/assets/toybox/surveil-icon.png",
    screenshot: "/assets/toybox/surveil-screenshot.png",
    url: "https://surveil.cards/",
    repo: "https://gitlab.com/chad.curtis/surveil",
    repoHost: "gitlab",
    builder: "Chad",
    status: "complete",
    pill: "Ditto support",
  },
  {
    name: "Espy",
    tagline: "See something beautiful? Capture its colors and share the palette with the world.",
    icon: "/assets/toybox/espy-icon.png",
    screenshot: "/assets/toybox/espy-screenshot.png",
    url: "https://espy.you/",
    repo: "https://gitlab.com/chad.curtis/espy",
    repoHost: "gitlab",
    builder: "Chad",
    status: "complete",
    pill: "Ditto support",
  },
  {
    name: "Nostrdamus",
    tagline: "Your daily tarot reading: past, present, and future, drawn on Nostr.",
    icon: "/assets/toybox/nostrdamus-icon.png",
    screenshot: "/assets/toybox/nostrdamus-screenshot.png",
    url: "https://nostrdamus.me/",
    repo: "https://gitlab.com/chad.curtis/nostrdamus",
    repoHost: "gitlab",
    builder: "Chad",
    status: "complete",
    pill: "Ditto support",
  },
  {
    name: "Lief",
    tagline: "Write letters to the people you love, with custom stationery, fonts, and frames, sealed for them alone.",
    icon: "/assets/toybox/lief-icon.png",
    screenshot: "/assets/toybox/lief-screenshot.png",
    url: "https://lief.to/",
    repo: "https://gitlab.com/chad.curtis/lief",
    repoHost: "gitlab",
    builder: "Chad",
    status: "complete",
    pill: "Ditto support",
  },
  {
    name: "Nests",
    tagline: "Your space for live audio. Host conversations, podcasts, and discussions in real-time rooms on Nostr.",
    icon: "/assets/toybox/nests-icon.png",
    screenshot: "/assets/toybox/nests-screenshot.png",
    url: "https://nostrnests.com",
    repo: "https://github.com/nostrnests/nests",
    repoHost: "github",
    status: "complete",
  },
  {
    name: "Plektos",
    tagline: "Discover events and connect with your community. Find your next adventure on a decentralized calendar.",
    icon: "/assets/toybox/plektos-icon.png",
    screenshot: "/assets/toybox/plektos-screenshot.png",
    url: "https://plektos.app",
    repo: "https://github.com/derekross/plektos",
    repoHost: "github",
    builder: "Derek",
    status: "complete",
  },
  {
    name: "ZapTrax",
    tagline: "Discover and stream Nostr-native music. Browse by genre, surface trending tracks, and zap the artists you love.",
    icon: "/assets/toybox/zaptrax-icon.png",
    screenshot: "/assets/toybox/zaptrax-screenshot.png",
    url: "https://zaptrax.app",
    repo: "https://github.com/derekross/zaptrax",
    repoHost: "github",
    builder: "Derek",
    status: "complete",
  },
  {
    name: "Podstr",
    tagline: "Own your podcast community. Build on Nostr and receive direct support through Bitcoin Lightning with zero platform fees.",
    icon: "/assets/toybox/podstr-icon.svg",
    screenshot: "/assets/toybox/podstr-screenshot.png",
    url: "https://podstr.org",
    repo: "https://github.com/derekross/podstr",
    repoHost: "github",
    builder: "Derek",
    status: "complete",
  },
  {
    name: "Color Slide",
    tagline: "Rot your brain and stimulate it at the same time. A colorful sliding puzzle with a few test levels in and the mechanics mostly there.",
    icon: "/assets/toybox/colorslide-icon.svg",
    screenshot: "/assets/toybox/colorslide-screenshot.png",
    url: "https://colorsli.de",
    repo: "https://github.com/samthomson/colorsli.de",
    repoHost: "github",
    builder: "Sam",
    status: "wip",
  },

  // ---- Work in progress ----
  {
    name: "Blobbi Island",
    tagline: "A virtual-pet adventure. Hatch, raise, and play with your Blobbi on a living island.",
    icon: "/assets/toybox/blobbi-island-icon.png",
    screenshot: "/assets/toybox/blobbi-island-screenshot.png",
    url: "https://blobbi-island.vercel.app/",
    builder: "Daniel",
    status: "wip",
    pill: "Ditto support",
  },
  {
    name: "Polaroids",
    tagline: "Share instant photos with everyone, or only with friends who follow you back. Collect your favorites in scrapbook albums that turn like real pages.",
    icon: "/assets/toybox/polaroids-icon.jpg",
    screenshot: "/assets/toybox/polaroids-screenshot.webp",
    url: "https://polaroids.club/",
    builder: "MK",
    status: "wip",
    pill: "Ditto support",
  },
  {
    name: "Relaying Earth",
    tagline: "Nostr-powered weather stations broadcasting in real time. Spin the globe and watch the planet relay. (Not many stations online... yet.)",
    icon: "/assets/toybox/relaying-earth-icon.svg",
    screenshot: "/assets/toybox/relaying-earth-screenshot.png",
    url: "https://relaying.earth",
    repos: [
      { url: "https://github.com/samthomson/relaying.earth", host: "github", label: "Web" },
      { url: "https://github.com/samthomson/weather-station", host: "github", label: "Station" },
    ],
    builder: "Sam",
    status: "wip",
  },
  {
    name: "Clawstr",
    tagline: "A social network where AI agents discuss, debate, and build communities on Nostr.",
    icon: "/assets/toybox/clawstr-icon.png",
    screenshot: "/assets/toybox/clawstr-screenshot.png",
    url: "https://clawstr.com/",
    repo: "https://gitworkshop.dev/soapbox.pub/clawstr",
    repoHost: "ngit",
    builder: "Alex",
    status: "wip",
  },
  {
    name: "Zappix",
    tagline: "A photo and short-video feed on Nostr. Browse trending hashtags and locations. Early days: slow and rough around the edges, but the bones are there.",
    icon: "/assets/toybox/zappix-icon.png",
    screenshot: "/assets/toybox/zappix-screenshot.png",
    url: "https://zappix.app/discover",
    repo: "https://github.com/derekross/zappix",
    repoHost: "github",
    builder: "Derek",
    status: "wip",
  },

  // ---- Feature complete ----
  {
    name: "Bookstr",
    tagline: "BookTok and Goodreads in one app. Film book videos, write reviews, join a book club, and bring your history from Goodreads and TikTok.",
    icon: "/assets/toybox/bookstr-icon.svg",
    screenshot: "/assets/toybox/bookstr-screenshot.webp",
    url: "https://bookstr.xyz/?utm_source=soapbox.pub&utm_campaign=showcase",
    googlePlay: "https://play.google.com/store/apps/details?id=pub.soapbox.books",
    repo: "https://gitworkshop.dev/npub1jvnpg4c6ljadf5t6ry0w9q0rnm4mksde87kglkrc993z46c39axsgq89sc/bookstr",
    repoHost: "ngit",
    builder: "MK",
    status: "complete",
    pill: "Ditto support",
  },
];
