/**
 * Everything Soapbox makes, and how the pieces connect.
 *
 * The home page, /ecosystem, the footer, and the "how it connects" section on
 * each product page all read from here, so a new product or connection only
 * has to be written once.
 *
 * Only add a link you can point to: a dependency in package.json, a default in
 * the app's config, a feature in the app, or something a blog post says.
 */

export type ProductId =
  | "din"
  | "ditto"
  | "agora"
  | "armada"
  | "shakespeare"
  | "mostr"
  | "mkstack"
  | "nostrify"
  | "nostrhub"
  | "nostrbook"
  | "ditto-relay"
  | "npanel"
  | "stacks"
  | "extension"
  | "toybox";

export type Layer = "apps" | "building" | "underneath";

export interface Product {
  id: ProductId;
  name: string;
  /** What it is, in a few words. */
  what: string;
  /** What it does, in a sentence or two. */
  about: string;
  layer: Layer;
  /** The colour of its circle, and of its page. */
  color: string;
  /** Text colour that reads on `color`. */
  on: "white" | "ink";
  icon: string;
  /** Icon size as a share of the circle. 1 fills it edge to edge. */
  iconScale: number;
  /** Page on this site. */
  to?: string;
  /** The live thing. */
  href?: string;
}

/** Armada on a pink page: its original colours, so the logo stands out. */
export const ARMADA_ON_PINK = { color: "#100b15", icon: "/assets/network/armada-dark.svg" };

export const products: Product[] = [
  {
    id: "din",
    name: "DinOS",
    what: "The AI operating system",
    about:
      "A free, open source operating system with AI at the center. Say what you want, and your whole computer goes to work for you.",
    layer: "apps",
    color: "#2ee66b",
    on: "ink",
    icon: "/assets/network/din.svg",
    iconScale: 1,
    to: "/din",
    href: "https://din.computer",
  },
  {
    id: "ditto",
    name: "Ditto",
    what: "Fully customizable social media",
    about:
      "Post, follow people, and theme your profile. Music, livestreams, polls, books, and games all show up in one feed.",
    layer: "apps",
    color: "#7c52e0",
    on: "white",
    icon: "/assets/network/ditto.svg",
    iconScale: 0.8,
    to: "/ditto",
    href: "https://ditto.pub",
  },
  {
    id: "agora",
    name: "Agora",
    what: "Unstoppable Bitcoin fundraising",
    about:
      "Start a fundraiser and get paid in Bitcoin, straight from the donor's wallet to yours. Agora never holds the money.",
    layer: "apps",
    color: "#ed4c18",
    on: "white",
    icon: "/assets/network/agora.svg",
    iconScale: 0.6,
    to: "/agora",
    href: "https://agora.spot",
  },
  {
    id: "armada",
    name: "Armada",
    what: "Encrypted community chat",
    about:
      "Channels, threads, voice, and custom emoji for your group, encrypted so that only members can read them.",
    layer: "apps",
    color: "#ff4f98",
    on: "ink",
    icon: "/assets/network/armada.svg",
    iconScale: 0.98,
    to: "/armada",
    href: "https://armada.buzz",
  },
  {
    id: "shakespeare",
    name: "Shakespeare",
    what: "AI app builder for your browser",
    about:
      "Describe an app, preview the result live in your browser, and publish. You own the code.",
    layer: "building",
    color: "#d227ec",
    on: "white",
    icon: "/assets/logos/shakespeare-logo.png",
    iconScale: 0.72,
    to: "/shakespeare",
    href: "https://shakespeare.diy",
  },
  {
    id: "toybox",
    name: "Toybox",
    what: "Experimental Nostr apps",
    about:
      "Geocaching, tarot, birdwatching, nature quizzes, and virtual pets, built by the Soapbox team.",
    layer: "apps",
    color: "#a6db3c",
    on: "ink",
    icon: "/assets/toybox/treasures-icon.svg",
    iconScale: 0.62,
    to: "/toybox",
  },
  {
    id: "mkstack",
    name: "MKStack",
    what: "A starter kit for Nostr apps",
    about:
      "Login, profiles, uploads, and payments are already written, so you start with an app that works.",
    layer: "building",
    color: "#0668c4",
    on: "white",
    icon: "/assets/network/soapbox.svg",
    iconScale: 0.56,
    to: "/mkstack",
    href: "https://mkstack.xyz",
  },
  {
    id: "nostrhub",
    name: "NostrHub",
    what: "The hub for Nostr specs",
    about: "Read the protocol's specs, look up event kinds, and publish a spec of your own.",
    layer: "building",
    color: "#ffffff",
    on: "ink",
    icon: "/assets/toolbox/nostrhub-icon.png",
    iconScale: 0.62,
    to: "/tools/nostrhub",
    href: "https://nostrhub.io",
  },
  {
    id: "nostrbook",
    name: "Nostrbook",
    what: "Nostr documentation for humans and AI",
    about: "Documentation for the protocol, with a server that lets an AI agent look things up while it codes.",
    layer: "building",
    color: "#ffd234",
    on: "ink",
    icon: "/assets/toolbox/nostrbook-icon.png",
    iconScale: 0.6,
    to: "/tools/nostrbook",
    href: "https://nostrbook.dev",
  },
  {
    id: "nostrify",
    name: "Nostrify",
    what: "TypeScript library for Nostr",
    about: "A TypeScript library that handles relays, signing, and storage for browsers and servers.",
    layer: "underneath",
    color: "#19e0ea",
    on: "ink",
    icon: "/assets/toolbox/nostrify-icon.png",
    iconScale: 0.7,
    to: "/tools/nostrify",
    href: "https://nostrify.dev",
  },
  {
    id: "ditto-relay",
    name: "Ditto Relay",
    what: "High-performance Nostr relay",
    about: "A fast public relay with search. Anyone can use ours or run their own copy.",
    layer: "underneath",
    color: "#4a2ba6",
    on: "white",
    icon: "/assets/network/ditto.svg",
    iconScale: 0.72,
    href: "https://relay.ditto.pub",
  },
  {
    id: "mostr",
    name: "Mostr",
    what: "The bridge to Mastodon and Bluesky",
    about: "Copies posts and replies between Nostr and the Fediverse, and reaches Bluesky through Bridgy Fed.",
    layer: "underneath",
    color: "#1d0f30",
    on: "white",
    icon: "/assets/toolbox/mostr-icon.svg",
    iconScale: 0.6,
    href: "https://mostr.pub",
  },
  {
    id: "npanel",
    name: "npanel",
    what: "Your own hosting for sites and apps",
    about: "One box you own that puts all your sites online, on your own domains, with analytics, error tracking, and Tor built in.",
    layer: "apps",
    color: "#ff8a1f",
    on: "ink",
    icon: "/assets/network/npanel.svg",
    iconScale: 0.72,
    to: "/npanel",
  },
  {
    id: "stacks",
    name: "Stacks",
    what: "Project templates with AI built in",
    about: "Installs a ready-made project, AI agent included, and lets anyone share their own.",
    layer: "building",
    color: "#5b4ff0",
    on: "white",
    icon: "/assets/toolbox/stacks-icon.png",
    iconScale: 1,
    to: "/tools/stacks",
    href: "https://getstacks.dev",
  },
  {
    id: "extension",
    name: "Ditto Extension",
    what: "Nostr sign-in for your browser",
    about: "Signs you in to Nostr sites and lets you comment on any page you visit.",
    layer: "apps",
    color: "#ffffff",
    on: "ink",
    icon: "/assets/toolbox/ditto-extension-icon.png",
    iconScale: 0.72,
    href: "https://chromewebstore.google.com/detail/ditto-extension/fbiegkepanmjielbemkhieckmlckiagi",
  },
];

export interface Connection {
  between: [ProductId, ProductId];
  /** What the two do for each other. */
  how: string;
}

export const connections: Connection[] = [
  {
    between: ["din", "ditto"],
    how: "Din and Ditto share themes, so your desktop can match your profile. Links to ditto.pub open in the Ditto app on your computer.",
  },
  {
    between: ["din", "npanel"],
    how: "Ask Din for a website, and npanel serves the finished site on your own domain.",
  },
  {
    between: ["din", "shakespeare"],
    how: "Din brings Shakespeare's AI app building to the whole computer, and your Shakespeare AI credits can power Din's assistant.",
  },
  {
    between: ["din", "ditto-relay"],
    how: "Din's App Store finds apps through the relay, and Ditto's media servers store what you publish.",
  },
  {
    between: ["din", "mkstack"],
    how: "Din's desktop is built on the MKStack template.",
  },
  {
    between: ["din", "nostrify"],
    how: "Din signs you in and talks to relays with Nostrify.",
  },
  {
    between: ["ditto", "agora"],
    how: "Agora fundraisers show up in Ditto feeds, and you can donate right there. Agora itself began as a copy of Ditto's code.",
  },
  {
    between: ["ditto", "armada"],
    how: "Armada invites open as cards in a Ditto feed, and a name in Armada links to that person's posts on Ditto.",
  },
  {
    between: ["ditto", "shakespeare"],
    how: "We rebuilt Ditto with Shakespeare. You can open Ditto's code there to change it, and sites you publish from Shakespeare run inside Ditto.",
  },
  {
    between: ["agora", "shakespeare"],
    how: "The first Agora was built with Shakespeare at the Human Rights Foundation's AI hackathon, where it was one of the winners.",
  },
  {
    between: ["agora", "armada"],
    how: "Agora and Armada read your profile from the same relay, so your name and picture match in both.",
  },
  {
    between: ["ditto", "mostr"],
    how: "Mostr brings people on Mastodon and Bluesky into your Ditto feed, and carries your posts out to the Fediverse.",
  },
  {
    between: ["ditto", "toybox"],
    how: "Nine of the toys work inside Ditto too. A geocache from Treasures or a palette from Espy shows up in your feed.",
  },
  {
    between: ["ditto", "ditto-relay"],
    how: "The relay stores what you post on Ditto and answers its searches.",
  },
  {
    between: ["agora", "ditto-relay"],
    how: "Fundraisers are saved to the relay by default, which is how other apps can find them.",
  },
  {
    between: ["armada", "ditto-relay"],
    how: "Armada keeps profiles and your list of groups there by default.",
  },
  {
    between: ["shakespeare", "mkstack"],
    how: "MKStack is a template Shakespeare can start from, so a new app has login and profiles before you ask for them.",
  },
  {
    between: ["shakespeare", "npanel"],
    how: "Publish from Shakespeare and npanel puts the site on your own domain.",
  },
  {
    between: ["mkstack", "nostrbook"],
    how: "MKStack's AI agent looks up how the protocol works in Nostrbook while it writes your app.",
  },
  {
    between: ["mkstack", "nostrhub"],
    how: "NostrHub was built with MKStack.",
  },
  {
    between: ["mkstack", "toybox"],
    how: "Treasures was built with MKStack, and so were other toys.",
  },
  {
    between: ["mkstack", "stacks"],
    how: "Stacks installs MKStack with one command.",
  },
  {
    between: ["mkstack", "extension"],
    how: "The extension is built on MKStack.",
  },
  {
    between: ["ditto", "extension"],
    how: "The extension signs you in to Ditto with a key that stays in your browser.",
  },
  {
    between: ["nostrbook", "nostrhub"],
    how: "Specs people publish on NostrHub show up in Nostrbook.",
  },
  {
    between: ["nostrify", "ditto"],
    how: "Ditto reads, writes, and signs posts with Nostrify.",
  },
  {
    between: ["nostrify", "agora"],
    how: "Agora uses Nostrify to publish and load fundraisers.",
  },
  {
    between: ["nostrify", "armada"],
    how: "Armada talks to its relays through Nostrify.",
  },
  {
    between: ["nostrify", "shakespeare"],
    how: "Shakespeare uses Nostrify for sign-in and publishing.",
  },
  {
    between: ["nostrify", "mkstack"],
    how: "Nostrify comes with MKStack, so apps you make have it from the start.",
  },
  {
    between: ["nostrify", "mostr"],
    how: "Mostr's site finds people across networks using Nostrify.",
  },
  {
    between: ["mostr", "ditto-relay"],
    how: "Private messages that cross the bridge only travel through relays that check who is asking, and Ditto Relay is one.",
  },
  {
    between: ["npanel", "ditto"],
    how: "npanel puts ditto.pub online.",
  },
  {
    between: ["npanel", "agora"],
    how: "npanel puts agora.spot online.",
  },
  {
    between: ["npanel", "armada"],
    how: "npanel puts armada.buzz online, along with its .onion address for Tor.",
  },
  {
    between: ["npanel", "toybox"],
    how: "npanel serves toys such as treasures.to, birdstar.app, and rangerstar.app.",
  },
  {
    between: ["npanel", "nostrhub"],
    how: "npanel serves nostrhub.io.",
  },
];

const byId = new Map(products.map((p) => [p.id, p]));

export function getProduct(id: ProductId): Product {
  return byId.get(id)!;
}

/** Everything a product connects to, in the order the links are written above. */
export function getConnections(id: ProductId): Array<{ product: Product; how: string }> {
  return connections.flatMap(({ between: [a, b], how }) =>
    a === id ? [{ product: getProduct(b), how }] : b === id ? [{ product: getProduct(a), how }] : [],
  );
}
