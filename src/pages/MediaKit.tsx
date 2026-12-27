import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Check, Copy, Download, Link2 } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Panel, Pill, Pills, Shot, StepLine, TextLink, type Tone } from "@/components/site";
import { PageHero } from "@/components/network/PageHero";
import { NetworkField, type FieldEdge, type FieldNode } from "@/components/network/NetworkField";
import { ProductDot } from "@/components/network/Connections";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useSEO } from "@/hooks/useSEO";
import { formatDate, getAllPosts } from "@/lib/blog/utils";
import { getProduct, type ProductId } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";

const EMAIL = "contact@soapbox.pub";

const sections = [
  { id: "press-release", label: "Press release" },
  { id: "guests", label: "Guests" },
  { id: "media-coverage", label: "Coverage" },
  { id: "media-assets", label: "Photos" },
  { id: "logos", label: "Logos" },
  { id: "screenshots", label: "Screenshots" },
  { id: "company-background", label: "Timeline" },
  { id: "contact", label: "Contact" },
];

/** Room for the site header and the jump list when a link lands on a section. */
const landing = "scroll-mt-[128px]";

interface MediaAsset {
  url: string;
  /** Full caption, for the large view and alt text. */
  caption: string;
  /** Caption under the thumbnail, where the place is already in the heading. */
  short?: string;
  credit?: string;
}

interface Guest {
  id: string;
  name: string;
  title: string;
  photo: string;
  png: string;
  jpg: string;
  focus?: string;
  tone: Tone;
  bio: string;
  links: Array<{ label: string; href: string }>;
  talk: { title: string; event: string; where: string; href: string; embed: string };
}

const guests: Guest[] = [
  {
    id: "alex-gleason",
    name: "Alex Gleason",
    title: "CEO & Co-Founder",
    photo: "/assets/avatars/alex-headshot-new.jpg",
    png: "/assets/avatars/alex-headshot-new.png",
    jpg: "/assets/avatars/alex-headshot-new.jpg",
    tone: "pink",
    bio: "Alex has more than a decade of experience building social platforms, and is one of the foremost experts on decentralized social protocols, including Nostr and the Fediverse. He was the head of engineering at Truth Social from 2022 to 2023, and has built some of the largest communities on the decentralized web.",
    links: [
      { label: "Nostr", href: "https://ditto.pub/@alex@gleasonator.dev" },
      { label: "Website", href: "https://alexgleason.me" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/alex-gleason-9743832b3/" },
      { label: "GitHub", href: "https://github.com/alexgleason" },
      { label: "GitLab", href: "https://gitlab.com/alexgleason" },
    ],
    talk: {
      title: "The Mostr Bridge",
      event: "Nostr World: Asia",
      where: "Tokyo, Japan, November 2023",
      href: "https://www.youtube.com/watch?v=075wrIJ1vHg",
      embed: "https://www.youtube.com/embed/075wrIJ1vHg",
    },
  },
  {
    id: "mk-fain",
    name: "MK Fain",
    title: "Chief Strategy Officer & Co-Founder",
    photo: "/assets/avatars/mk-headshot.jpg",
    png: "/assets/avatars/mk-headshot.png",
    jpg: "/assets/avatars/mk-headshot.jpg",
    tone: "white",
    bio: "M. K. is a passionate advocate for digital freedom with a track record for building spaces for silenced groups online. In 2019 she founded Spinster, the largest women's community on the decentralized web. She is the former Communications Director for the Women's Liberation Front, and her work has been profiled in outlets such as the Atlantic and Vice.",
    links: [
      { label: "Nostr", href: "https://ditto.pub/@mk@ditto.pub" },
      { label: "Website", href: "https://marykatefain.com/" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/marykatefain/" },
      { label: "X (Twitter)", href: "https://x.com/mkay_fain" },
      { label: "GitHub", href: "https://github.com/marykatefain" },
      { label: "GitLab", href: "https://gitlab.com/marykatefain" },
    ],
    talk: {
      title: "A Dictator's Worst Nightmare: Digital Tools of Empowerment",
      event: "Nostr vs. the Fediverse",
      where: "September 2024",
      href: "https://www.youtube.com/watch?v=jD-CD8RC5UU",
      embed: "https://www.youtube.com/embed/jD-CD8RC5UU?si=UK_-YxHe5sW-stXs",
    },
  },
  {
    id: "derek-ross",
    name: "Derek Ross",
    title: "Developer Relations",
    photo: "/assets/avatars/derek-headshot.jpg",
    png: "/assets/avatars/derek-headshot.png",
    jpg: "/assets/avatars/derek-headshot.jpg",
    focus: "38% 30%",
    tone: "lime",
    bio: "Derek Ross wears many hats, reflected by his many nicknames in the Nostr space. Called \"The Nostr Evangelist\" in all seriousness and, jokingly, \"The Nostr CEO,\" no one loves the open source protocol of Nostr more than Derek. He builds up Nostr through education, evangelism, and making useful applications.",
    links: [
      { label: "Nostr", href: "https://ditto.pub/@derekross@grownostr.org" },
      { label: "Website", href: "https://derekross.me" },
      { label: "X (Twitter)", href: "https://x.com/GrowNostrOrg" },
      { label: "GitHub", href: "https://github.com/derekross" },
      { label: "GitLab", href: "https://gitlab.com/derekross" },
    ],
    talk: {
      title: "Nostr for Beginners",
      event: "Nostr World: Riga",
      where: "Riga, Latvia, 2024",
      href: "https://www.youtube.com/watch?v=NVm_jGdwTjQ",
      embed: "https://www.youtube.com/embed/NVm_jGdwTjQ",
    },
  },
];

const FORBES_CRISIS = "https://www.forbes.com/sites/digital-assets/2026/07/16/when-the-financial-system-cant-reach-people-in-crisis-bitcoin-can/";
const TECHCRUNCH = "https://techcrunch.com/2025/07/16/jack-dorsey-pumps-10m-into-a-nonprofit-focused-on-open-source-social-media/";

const coverage = [
  { outlet: "Forbes", headline: "When The Financial System Can't Reach People In Crisis, Bitcoin Can", href: FORBES_CRISIS },
  { outlet: "Forbes", headline: "How Freedom Tech Is Pushing Back Against Digital Authoritarianism", href: "https://www.forbes.com/sites/digital-assets/2026/06/04/how-freedom-tech-is-pushing-back-against-digital-authoritarianism/" },
  { outlet: "Associated Press", headline: "World Liberty Congress Launches Agora at Oslo Freedom Forum to Power Global Support for Human Rights Movements", href: "https://apnews.com/press-release/pr-newswire/world-liberty-congress-launches-agora-at-oslo-freedom-forum-to-power-global-support-for-human-rights-movements-8ac37ef4848992ef07a67acb9c1ff370" },
  { outlet: "Nerds.xyz", headline: "Ditto wants to bring back the weird customizable internet people actually loved", href: "https://nerds.xyz/2026/05/ditto-decentralized-social-platform/" },
  { outlet: "USA Today", headline: "Shakespeare AI: Alex Gleason's Open-Source Alternative for AI Web Building", href: "https://www.usatoday.com/story/special/contributor-content/2026/02/01/shakespeare-ai-alex-gleasons-open-source-alternative-for-ai-web-building/88464569007/" },
  { outlet: "TechCrunch", headline: "Jack Dorsey pumps $10M into a nonprofit focused on open source social media", href: TECHCRUNCH },
  { outlet: "Associated Press", headline: "Shakespeare Launches as Open Source Competitor to AI Site Builders", href: "https://apnews.com/press-release/pr-newswire/shakespeare-launches-as-open-source-competitor-to-ai-site-builders-c7a4c938e6dd710df4d76c4cd9500999" },
  { outlet: "Bitcoin Magazine", headline: "Are You Even a Bitcoiner If You're Not on Nostr?", href: "https://bitcoinmagazine.com/conference/a-bitcoiner-must-be-on-nostr" },
];

/** Photos sorted by where they were taken. */
const photoGroups: Array<{ place: string; credit?: string; photos: MediaAsset[] }> = [
  {
    place: "BTC++ Nairobi, June 2026",
    credit: "BTC++",
    photos: [
      { url: "/assets/media-kit/alex-presents-nairobi-btc++-june-2026.jpg", short: "Alex Gleason presents", caption: "Alex Gleason presents at BTC++ Nairobi, June 2026" },
      { url: "/assets/media-kit/alex-presents-nairobi-btc++-june-2026-2.jpg", short: "Alex Gleason presents", caption: "Alex Gleason presents at BTC++ Nairobi, June 2026" },
      { url: "/assets/media-kit/alex-presents-nairobi-btc++-june-2026-3.jpg", short: "Alex Gleason presents", caption: "Alex Gleason presents at BTC++ Nairobi, June 2026" },
      { url: "/assets/media-kit/alex-presents-agora-nairobi-btc++-june-2026-2.jpg", short: "Alex Gleason presents Agora", caption: "Alex Gleason presents Agora at BTC++ Nairobi, June 2026" },
      { url: "/assets/media-kit/mk-presents-nairobi-btc++-june-2026.jpg", short: "MK Fain presents", caption: "MK Fain presents at BTC++ Nairobi, June 2026" },
      { url: "/assets/media-kit/sam-presents-nairobi-btc++-june-2026.jpg", short: "Sam presents", caption: "Sam presents at BTC++ Nairobi, June 2026" },
      { url: "/assets/media-kit/shantaram-presents-nairobi-btc++-june-2026.jpg", short: "Shantaram presents", caption: "Shantaram presents at BTC++ Nairobi, June 2026" },
      { url: "/assets/media-kit/alex-judge-hackathon-nairobi-btc++-june-2026-2.jpg", short: "Alex Gleason judging the hackathon", caption: "Alex Gleason judging the hackathon at BTC++ Nairobi, June 2026" },
      { url: "/assets/media-kit/alex-judge-hackathon-nairobi-btc++-june-2026-3.jpg", short: "Alex Gleason judging the hackathon", caption: "Alex Gleason judging the hackathon at BTC++ Nairobi, June 2026" },
      { url: "/assets/media-kit/alex-judge-sam-and-shantaram-hackathon-nairobi-btc++-june-2026.jpg", short: "Alex Gleason, Sam, and Shantaram judging the hackathon", caption: "Alex Gleason, Sam, and Shantaram judging the hackathon at BTC++ Nairobi, June 2026" },
      { url: "/assets/media-kit/alex-awards-hackathon-prize-nairobi-btc++-june-2026.jpg", short: "Alex Gleason awards a hackathon prize", caption: "Alex Gleason awards a hackathon prize at BTC++ Nairobi, June 2026" },
    ],
  },
  {
    place: "Agora in Kenya and Oslo, 2026",
    photos: [
      { url: "/assets/media-kit/alex-and-mk-meet-bitcoin-babies-kenya-june-2026-agora.jpg", caption: "Alex Gleason and MK Fain meet with Bitcoin Babies in Kenya, June 2026" },
      { url: "/assets/media-kit/mk-with-bitcoin-babies-merchants-kenya-june-2026-agora.jpg", caption: "MK Fain with Bitcoin Babies merchants in Kenya, June 2026" },
      { url: "/assets/media-kit/agora-presented-at-oslo-freedom-forum-by-leopoldo-lopez-may-2026.jpg", caption: "Agora presented at Oslo Freedom Forum by Leopoldo López, May 2026" },
      { url: "/assets/media-kit/working-on-agora-at-oslo-freedom-forum-may-2026.jpg", caption: "Working on Agora at Oslo Freedom Forum, May 2026" },
    ],
  },
  {
    place: "SatsConf Brazil, November 2025",
    photos: [
      { url: "/assets/press/satsconf-brazil-2025/shakespeare-workshop.jpeg", short: "Shakespeare workshop", caption: "Shakespeare workshop at SatsConf Brazil, November 2025" },
      { url: "/assets/press/satsconf-brazil-2025/shakespare-workshop.jpeg", short: "Attendees learning Shakespeare", caption: "Attendees learning Shakespeare at SatsConf Brazil, November 2025" },
      { url: "/assets/press/satsconf-brazil-2025/alex-workshop-room.jpeg", short: "Alex Gleason presenting", caption: "Alex Gleason presenting at SatsConf Brazil, November 2025" },
      { url: "/assets/press/satsconf-brazil-2025/alex-sam-workshop.jpeg", short: "Alex Gleason with a workshop attendee", caption: "Alex Gleason with workshop attendee at SatsConf Brazil, November 2025" },
      { url: "/assets/press/satsconf-brazil-2025/alex-workshop.jpeg", short: "Alex Gleason teaching Shakespeare", caption: "Alex Gleason teaching Shakespeare at SatsConf Brazil, November 2025" },
    ],
  },
  {
    place: "Riga 2024, and other events",
    photos: [
      { url: "https://image.nostr.build/d4c7963cf4c4b754cae889d9f66d39ca37619a23768748875d180425cf9b6167.jpg", caption: "Alex Gleason presents at Nostr World: Riga, 2024" },
      { url: "/assets/images/riga-team.png", caption: "Alex Gleason with Soapbox mentee Patrick DosReis, and Jack Dorsey (Nostr World: Riga, 2024)" },
      { url: "https://image.nostr.build/161516025ffe27e1eae1736e26f85742ad0517cf352f84b2e1a2cf4aa0c2979d.jpg", caption: "Alex Gleason presents on Nostrify at Nostr World: Riga, 2024" },
      { url: "https://image.nostr.build/ca0a9db642f6b1345a8a8893ffc364c28ccb17f91874eeb40583afe683719987.jpg", caption: "Alex Gleason with other Nostr developers" },
      { url: "/assets/media-kit/team-soapbox-wins-for-breakout-at-aos-hackathon.jpg", caption: "Team Soapbox wins the Breakout award at the AOS Hackathon" },
    ],
  },
];

interface LogoAsset {
  name: string;
  preview: string;
  tone: Tone;
  downloads: Array<{ label: string; url: string }>;
}

const productLogos: LogoAsset[] = [
  { name: "Ditto", preview: "/ditto-logo-transparent.png", tone: "mist", downloads: [{ label: "PNG", url: "/ditto-logo-transparent.png" }] },
  {
    name: "Agora", preview: "/assets/media-kit/logos/agora-logo.svg", tone: "mist",
    downloads: [{ label: "SVG", url: "/assets/media-kit/logos/agora-logo.svg" }, { label: "PNG", url: "/assets/media-kit/logos/agora-logo.png" }],
  },
  { name: "Shakespeare", preview: "/assets/logos/shakespeare-logo.png", tone: "mist", downloads: [{ label: "PNG", url: "/assets/logos/shakespeare-logo.png" }] },
  {
    name: "Armada", preview: "/assets/media-kit/logos/armada-logo.svg", tone: "mist",
    downloads: [{ label: "SVG", url: "/assets/media-kit/logos/armada-logo.svg" }, { label: "PNG", url: "/assets/media-kit/logos/armada-logo.png" }],
  },
  { name: "Armada mark", preview: "/assets/media-kit/logos/armada-logo-mark.svg", tone: "mist", downloads: [{ label: "SVG", url: "/assets/media-kit/logos/armada-logo-mark.svg" }] },
];

const phoneShots = (product: "ditto" | "agora" | "armada", name: string): MediaAsset[] =>
  Array.from({ length: 10 }, (_, i) => ({ url: `/assets/media-kit/screenshots/${product}/${i + 1}.webp`, caption: `${name} mobile app` }));

/** In an order where each neighbor is a real connection, since they share a line. */
const screenshots: Array<{ product: ProductId; desktop: MediaAsset[]; mobile: MediaAsset[] }> = [
  {
    product: "agora",
    desktop: [
      { url: "/assets/media-kit/screenshots/agora/desktop-1.webp", caption: "Agora home page with verified campaigns (desktop)" },
      { url: "/assets/media-kit/screenshots/agora/desktop-2.webp", caption: "Agora campaign page for the Venezuela Earthquake Relief Fund (desktop)" },
    ],
    mobile: phoneShots("agora", "Agora"),
  },
  {
    product: "armada",
    desktop: [
      { url: "/assets/media-kit/screenshots/armada/desktop-1.webp", caption: "Armada community chat, dark theme (desktop)" },
      { url: "/assets/media-kit/screenshots/armada/desktop-2.webp", caption: "Armada community chat, light theme (desktop)" },
    ],
    mobile: phoneShots("armada", "Armada"),
  },
  {
    product: "ditto",
    desktop: [
      { url: "/assets/media-kit/screenshots/ditto/desktop-1.webp", caption: "Ditto feed with custom galaxy theme (desktop)" },
      { url: "/assets/media-kit/screenshots/ditto/desktop-2.webp", caption: "Ditto profile page with custom theme (desktop)" },
    ],
    mobile: phoneShots("ditto", "Ditto"),
  },
  {
    product: "shakespeare",
    desktop: [
      { url: "/assets/toolbox/shakespeare-screenshot.png", caption: "Shakespeare, an AI app builder (desktop)" },
      { url: "/assets/images/shakespeare-screenshots/edit-the-code-in-browser.png", caption: "Editing code in the browser with Shakespeare" },
    ],
    mobile: [{ url: "/assets/images/shakespeare-mobile.png", caption: "Shakespeare on a phone" }],
  },
];

const markIcon = (src: string, scale = 62) => <img src={src} alt="" style={{ width: `${scale}%`, height: `${scale}%` }} className="object-contain" />;

const milestones = [
  {
    mark: markIcon("/assets/network/agora.svg"), color: "#ed4c18", title: "Agora launches", date: "May 2026",
    body: <><TextLink to="/blog/agora-is-live">Agora launched at Oslo Freedom Forum</TextLink>. It's a Bitcoin crowdfunding platform built with the World Liberty Congress, for peer-to-peer, censorship-resistant fundraising by human rights movements around the world.</>,
  },
  {
    mark: markIcon("/assets/network/ditto.svg", 80), color: "#7c52e0", title: "Ditto relaunches", date: "March 2026",
    body: <>A <TextLink to="/blog/announcing-ditto-2">major update to Ditto</TextLink>, our customizable, open source, decentralized social platform. It added themes, backgrounds, and fonts, plus articles, music, photos, livestreams, and other content types.</>,
  },
  {
    mark: markIcon("/assets/logos/shakespeare-logo.png", 74), color: "#ff4f98", title: "Shakespeare Act 2", date: "October 2025",
    body: <><TextLink to="/blog/announcing-shakespeare-act-2">Shakespeare Act 2</TextLink> turned an AI website builder into a full development environment, with Git and local file storage.</>,
  },
  {
    mark: markIcon("/assets/logos/shakespeare-logo.png", 74), color: "#ff4f98", title: "Shakespeare launches", date: "July 2025",
    body: <><TextLink to="/blog/announcing-shakespeare">Shakespeare</TextLink> is an AI website builder that runs entirely on Nostr. You describe the site you want in a conversation.</>,
  },
  {
    mark: <img src="/assets/avatars/aos.png" alt="" className="h-full w-full object-cover" />, color: "#1d0f30", title: "Soapbox joins And Other Stuff", date: "May 2025",
    body: <>Soapbox joined <TextLink to="https://andotherstuff.org/">And Other Stuff (AOS)</TextLink>, a collective of open source developers working on Nostr.</>,
  },
  {
    mark: markIcon("/assets/network/ditto.svg", 80), color: "#7c52e0", title: "Ditto launches", date: "June 2024",
    body: <><TextLink to="/blog/announcing-ditto">Ditto</TextLink> started as a Nostr community server with moderation and spam filters, used by several communities with thousands of users.</>,
  },
  {
    mark: markIcon("/assets/toolbox/mostr-icon.svg"), color: "#1d0f30", title: "The Mostr Bridge", date: "July 2023",
    body: <>The <TextLink to="/blog/mostr-fediverse-nostr-bridge">Mostr Bridge</TextLink> connected the Fediverse and Nostr. From here on, Soapbox focused on Nostr.</>,
  },
  {
    mark: <span className="text-soap-ink">T</span>, color: "#ffd234", title: "Truth Social launches", date: "February 2022",
    body: "Truth Social deployed using Soapbox technology, which showed it could handle a social network at large scale.",
  },
  {
    mark: markIcon("/assets/network/soapbox.svg"), color: "#0a8cf0", title: "Soapbox is founded", date: "June 2020",
    body: <>Alex Gleason founded <TextLink to="/blog/announcing-soapbox-fe-v1.0">Soapbox</TextLink> to build a friendly, customizable frontend for the Fediverse, centered on communities.</>,
  },
  {
    mark: markIcon("/assets/logos/spinster-logo.png", 100), color: "#ffffff", title: "Spinster launches", date: "August 2019",
    body: <><TextLink to="https://spinster.xyz/">Spinster</TextLink>, a women-focused social platform, was the early version of what became Soapbox: decentralized social media run by its community.</>,
  },
];

/** Who we can put on your show, and places they have spoken. */
const heroNodes: FieldNode[] = [
  { id: "riga", x: 190, y: 640, r: 104, photo: "/assets/images/riga-team.png", focus: "50% 40%", label: "Riga 2024" },
  { id: "nairobi", x: 775, y: 160, r: 112, photo: "/assets/media-kit/alex-presents-agora-nairobi-btc++-june-2026-2.jpg", focus: "8% 50%", label: "Nairobi 2026" },
  { id: "brazil", x: 175, y: 165, r: 96, photo: "/assets/press/satsconf-brazil-2025/alex-sam-workshop.jpeg", focus: "52% 50%", label: "Brazil 2025" },
  { id: "alex", x: 455, y: 335, r: 168, photo: "/assets/avatars/alex-headshot-new.jpg", focus: "50% 20%", label: "Alex Gleason", to: "#alex-gleason" },
  { id: "mk", x: 770, y: 520, r: 128, photo: "/assets/avatars/mk-headshot.jpg", focus: "50% 25%", label: "MK Fain", to: "#mk-fain" },
  { id: "derek", x: 480, y: 695, r: 98, photo: "/assets/avatars/derek-headshot.jpg", focus: "38% 30%", label: "Derek Ross", to: "#derek-ross" },
];
const heroEdges: FieldEdge[] = [
  { a: "alex", b: "nairobi" }, { a: "mk", b: "nairobi" }, { a: "alex", b: "brazil" }, { a: "alex", b: "riga" }, { a: "derek", b: "riga" },
];

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error("Failed to copy:", err);
    return false;
  }
}

/** True for two seconds after something was copied. */
function useCopied() {
  const [copied, setCopied] = useState(false);
  const copy = async (text: string) => {
    if (!(await copyText(text))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return { copied, copy };
}

/** Copies a link that lands on one section, for sharing with a colleague. */
function CopyLink({ id }: { id: string }) {
  const { copied, copy } = useCopied();
  return (
    <button
      type="button"
      onClick={() => copy(`${window.location.origin}${window.location.pathname}#${id}`)}
      aria-label={copied ? "Link copied" : "Copy link to this section"}
      title="Copy link to this section"
      className="ml-2 inline-flex h-11 w-11 items-center justify-center rounded-full align-middle outline-none transition-colors hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-soap-yellow"
    >
      {copied ? <Check className="h-6 w-6" aria-hidden="true" /> : <Link2 className="h-6 w-6" aria-hidden="true" />}
    </button>
  );
}

function CopyEmail({ className }: { className?: string }) {
  const { copied, copy } = useCopied();
  return (
    <button
      type="button"
      onClick={() => copy(EMAIL)}
      className={cn("inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border-[3px] border-current px-6 font-display text-lg font-bold outline-none transition-colors hover:bg-white hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-white", className)}
    >
      {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />}
      {copied ? "Copied" : "Copy address"}
    </button>
  );
}

function DownloadPill({ url, label, name, look = "ink" }: { url: string; label: string; name?: string; look?: "ink" | "line" }) {
  return (
    <a
      href={url}
      download={name ?? true}
      className={cn(
        "inline-flex min-h-[44px] items-center gap-2 rounded-full border-[3px] border-soap-ink px-4 font-display text-base font-bold outline-none transition-colors hover:border-soap-yellow hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-soap-yellow",
        look === "ink" ? "bg-soap-ink text-white" : "text-soap-ink",
      )}
    >
      <Download className="h-4 w-4" aria-hidden="true" /> {label}
    </a>
  );
}

/** A picture that opens large, with its download button on the corner. */
function Asset({ asset, onOpen, ratio, children }: { asset: MediaAsset; onOpen: (asset: MediaAsset) => void; ratio: string; children?: ReactNode }) {
  return (
    <figure>
      <div className="relative">
        <button type="button" onClick={() => onOpen(asset)} className="group block w-full overflow-hidden rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-soap-yellow sm:rounded-3xl" aria-label={`Enlarge: ${asset.caption}`}>
          <img src={asset.url} alt={asset.caption} loading="lazy" className={cn("w-full bg-soap-mist object-cover object-top transition-opacity group-hover:opacity-85", ratio)} />
        </button>
        <a
          href={asset.url}
          download
          target={asset.url.startsWith("http") ? "_blank" : undefined}
          rel="noopener noreferrer"
          aria-label={`Download: ${asset.caption}`}
          title="Download"
          className="absolute bottom-2 right-2 flex h-11 w-11 items-center justify-center rounded-full bg-white text-soap-ink outline-none transition-colors hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-yellow"
        >
          <Download className="h-5 w-5" aria-hidden="true" />
        </a>
      </div>
      {children && <figcaption className="mt-3 text-base font-medium leading-snug sm:text-lg sm:leading-snug">{children}</figcaption>}
    </figure>
  );
}

function GuestBand({ guest }: { guest: Guest }) {
  const file = `${guest.id}-headshot`;
  const line = guest.tone === "white" ? "bg-soap-blue" : "bg-white";
  const border = guest.tone === "white" ? "border-soap-blue" : "border-white";
  return (
    <Band tone={guest.tone} id={guest.id} className={landing}>
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* The guest and a talk they gave, on one line. */}
        <div className="flex flex-col">
          <img src={guest.photo} alt={guest.name} style={{ objectPosition: guest.focus ?? "50% 20%" }} className={cn("relative z-10 aspect-square w-60 rounded-full border-[12px] object-cover sm:w-80", border)} />
          <span aria-hidden="true" className={cn("-my-1 ml-[104px] h-14 w-5 sm:ml-[150px]", line)} />
          <div className={cn("overflow-hidden rounded-[1.75rem] border-[8px] bg-soap-ink", border)}>
            <iframe
              src={guest.talk.embed}
              title={guest.talk.title}
              loading="lazy"
              className="block aspect-video w-full rounded-[1.1rem]"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <p className="mt-4 text-lg leading-snug">
            <TextLink to={guest.talk.href}>{guest.talk.title}</TextLink>
            <br />
            {guest.talk.event}. {guest.talk.where}.
          </p>
        </div>

        <div className="max-lg:order-first lg:pt-8">
          <h2 className="font-display text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-7xl">
            {guest.name}<CopyLink id={guest.id} />
          </h2>
          <p className="mt-3 font-display text-2xl font-bold">{guest.title}</p>
          <p className="mt-6 text-pretty text-xl leading-relaxed">{guest.bio}</p>
          <div className="mt-8">
            <h3 className="font-display text-xl font-bold">Headshot</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <DownloadPill url={guest.png} label="PNG" name={`${file}.png`} />
              <DownloadPill url={guest.jpg} label="JPG" name={`${file}.jpg`} />
            </div>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 text-lg">
            {guest.links.map((l) => (
              <li key={l.label}><TextLink to={l.href} className="inline-block py-2">{l.label}</TextLink></li>
            ))}
          </ul>
        </div>
      </div>
    </Band>
  );
}

function LogoTile({ logo }: { logo: LogoAsset }) {
  return (
    <Panel tone={logo.tone} className="flex flex-col p-5 sm:p-6">
      <div className="flex h-32 items-center justify-center sm:h-40">
        <img src={logo.preview} alt={`${logo.name} logo`} loading="lazy" className="max-h-full max-w-[85%] object-contain" />
      </div>
      <h3 className="mt-5 font-display text-xl font-bold">{logo.name}</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {logo.downloads.map((d) => <DownloadPill key={d.label} url={d.url} label={d.label} look="line" />)}
      </div>
    </Panel>
  );
}

/** Product named in the URL, such as #ditto-screenshots. */
function productFromHash(): ProductId | undefined {
  if (typeof window === "undefined") return undefined;
  return screenshots.find((s) => window.location.hash === `#${s.product}-screenshots`)?.product;
}

function Screenshots({ onOpen }: { onOpen: (asset: MediaAsset) => void }) {
  const [selected, setSelected] = useState<ProductId>(() => productFromHash() ?? "ditto");
  useEffect(() => {
    const update = () => setSelected((now) => productFromHash() ?? now);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const shown = screenshots.find((s) => s.product === selected)!;

  return (
    <Band tone="cyan" id="screenshots" className={landing}>
      <Heading title={<>Screenshots<CopyLink id="screenshots" /></>} />

      <div className="relative mt-10 grid max-w-3xl grid-cols-4" role="group" aria-label="Product">
        <span aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-[28px] h-3 bg-white sm:top-[42px] sm:h-4" />
        {screenshots.map((s) => {
          const product = getProduct(s.product);
          const on = s.product === selected;
          return (
            <button key={s.product} id={`${s.product}-screenshots`} type="button" aria-pressed={on} onClick={() => setSelected(s.product)} className={cn("group flex min-w-0 flex-col items-center outline-none", landing)}>
              <ProductDot product={product} size={100} rim={on ? "#1d0f30" : "#ffffff"} className="relative !h-[68px] !w-[68px] transition-transform group-hover:scale-105 group-focus-visible:scale-105 sm:!h-[100px] sm:!w-[100px]" />
              <span className={cn("mt-2 rounded-full px-2 py-1 font-display text-[0.8rem] font-bold sm:px-4 sm:text-lg", on && "bg-soap-ink text-white")}>{product.name}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {shown.desktop.map((asset) => <Asset key={asset.url} asset={asset} onOpen={onOpen} ratio="aspect-video">{asset.caption}</Asset>)}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
        {shown.mobile.map((asset) => <Asset key={asset.url} asset={asset} onOpen={onOpen} ratio="aspect-[9/16]" />)}
      </div>
      <p className="mt-6 flex items-center text-lg font-medium">
        Link to the {getProduct(selected).name} screenshots <CopyLink key={selected} id={`${selected}-screenshots`} />
      </p>
    </Band>
  );
}

export default function MediaKit() {
  const [selectedImage, setSelectedImage] = useState<MediaAsset | null>(null);

  useSEO({
    title: 'Media Kit - Soapbox Leadership Team',
    description: 'Meet the Soapbox leadership team available for podcast interviews and media appearances. Expert insights on decentralized technology, AI innovation, and digital freedom.',
    type: 'website',
    image: '/assets/og/media-kit.jpg',
    keywords: 'soapbox media kit, podcast guests, interviews, alex gleason, mk fain, derek ross, nostr experts, decentralized technology'
  });

  // The router doesn't scroll to #sections, so shared links need this.
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  const release = getAllPosts().find((post) => post.tags?.includes("Press Release"));

  return (
    <Layout>
      <PageHero
        tone="yellow"
        title="Media kit"
        actions={<><Pill to={`mailto:${EMAIL}`} className="hover:border-white hover:bg-white">{EMAIL}</Pill><CopyEmail /></>}
        art={<NetworkField width={940} height={800} nodes={heroNodes} edges={heroEdges} line="#ffffff" activeLine="#0a8cf0" lineWidth={30} lively labels labelClassName="text-xs sm:text-base" />}
      >
        <p>
          Our leadership team is available for interviews, talks, and podcasts about decentralized
          technology, AI, and building online communities.
        </p>
      </PageHero>

      <nav aria-label="On this page" className="sticky top-[72px] z-30 bg-soap-ink px-2 text-white sm:px-8">
        <ul className="mx-auto flex max-w-7xl overflow-x-auto [scrollbar-width:none] sm:[&>li:first-child>a]:pl-0">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="flex min-h-[52px] items-center whitespace-nowrap px-2.5 font-display text-base font-bold outline-none transition-colors hover:text-soap-yellow focus-visible:text-soap-yellow sm:px-3 sm:text-lg">{s.label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <Band tone="mist" id="press-release" className={landing}>
        {release ? (
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <Link to={`/blog/${release.slug}`} className="block rounded-[1.75rem] outline-none focus-visible:ring-4 focus-visible:ring-soap-yellow" tabIndex={-1} aria-hidden="true">
              <Shot src={release.coverImage} alt="" />
            </Link>
            <div>
              <h2 className="font-display text-xl font-bold">Latest press release<CopyLink id="press-release" /></h2>
              <h3 className="mt-2 text-balance font-display text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl">{release.title}</h3>
              <p className="mt-3 text-lg font-medium">{formatDate(release.date)}</p>
              <p className="mt-4 line-clamp-4 text-lg leading-relaxed">{release.excerpt}</p>
              <Pills>
                <Pill to={`/blog/${release.slug}`}>Read the release</Pill>
                <Pill to="/blog?tag=Press%20Release" look="line">All press releases</Pill>
              </Pills>
            </div>
          </div>
        ) : (
          <Heading title="Press releases"><p>There aren't any press releases right now.</p></Heading>
        )}
      </Band>

      <div id="guests" className={landing}>
        {guests.map((guest) => <GuestBand key={guest.id} guest={guest} />)}
      </div>

      <Band id="media-coverage" className={landing}>
        <Heading title={<>Press coverage<CopyLink id="media-coverage" /></>} />
        <div className="mt-12 grid gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <ul>
            {coverage.map((c) => (
              <li key={c.href} className="border-t-[3px] border-soap-ink">
                <a href={c.href} target="_blank" rel="noopener noreferrer" className="group grid gap-x-6 gap-y-1 py-5 outline-none sm:grid-cols-[10rem_minmax(0,1fr)_auto]">
                  <span className="text-lg font-bold text-soap-line sm:pt-0.5">{c.outlet}</span>
                  <span className="text-pretty font-display text-xl font-bold leading-snug group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4 group-focus-visible:underline sm:text-2xl sm:leading-snug">{c.headline}</span>
                  <ArrowUpRight className="hidden h-7 w-7 sm:block" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <div className="grid content-start gap-8 sm:grid-cols-2 lg:grid-cols-1">
            <a href={FORBES_CRISIS} target="_blank" rel="noopener noreferrer" className="group outline-none">
              <Shot src="/assets/media-kit/forbes-bitcoin-crisis-coverage.png" alt="The Forbes article" className="border-soap-mist transition-colors group-hover:border-soap-yellow group-focus-visible:border-soap-yellow" />
              <p className="mt-3 text-lg font-medium leading-snug">Forbes covers Bitcoin crisis relief that ran on Agora</p>
            </a>
            <a href={TECHCRUNCH} target="_blank" rel="noopener noreferrer" className="group outline-none">
              <Shot src="/assets/images/shakespeare-screenshots/techcrunch-cover.png" alt="The TechCrunch article" className="border-soap-mist transition-colors group-hover:border-soap-yellow group-focus-visible:border-soap-yellow" />
              <p className="mt-3 text-lg font-medium leading-snug">TechCrunch features Soapbox's open source social media work</p>
            </a>
          </div>
        </div>
      </Band>

      <Band tone="night" id="media-assets" className={landing}>
        <Heading title={<>Photos<CopyLink id="media-assets" /></>}>
          <p>For press use, in full size.</p>
        </Heading>
        {photoGroups.map((group) => (
          <div key={group.place} className="mt-14">
            <h3 className="font-display text-2xl font-bold sm:text-3xl">{group.place}</h3>
            {group.credit && <p className="mt-1 text-lg">Photo credit: {group.credit}</p>}
            <div className={cn("mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:gap-x-5", group.photos.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4")}>
              {group.photos.map((p) => (
                <Asset key={p.url} asset={{ ...p, credit: group.credit }} onOpen={setSelectedImage} ratio="aspect-[4/3]">{p.short ?? p.caption}</Asset>
              ))}
            </div>
          </div>
        ))}
      </Band>

      <Band id="logos" className={landing}>
        <Heading title={<>Logos<CopyLink id="logos" /></>}>
          <p>The Soapbox mark is four dots joined by lines. These are the official files for Soapbox and our products.</p>
        </Heading>
        <div className="mt-12 grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <Panel className="flex flex-col">
            <div className="flex flex-1 items-center justify-center py-8">
              <img src="/logo.svg" alt="The Soapbox mark: four dots joined by lines" className="w-1/2 lg:w-3/5" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-2xl font-bold">Soapbox mark</h3>
              <DownloadPill url="/logo.svg" label="SVG" />
            </div>
          </Panel>
          <div className="grid gap-5">
            <Panel>
              <img src="/assets/soapbox-full-logo.png" alt="Soapbox logo with the name" loading="lazy" className="mx-auto my-6 w-full max-w-sm" />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-2xl font-bold">Soapbox, full logo</h3>
                <DownloadPill url="/assets/soapbox-full-logo.png" label="PNG" />
              </div>
            </Panel>
            <Panel tone="blue">
              <img src="/assets/soapbox-full-logo-white.png" alt="Soapbox logo with the name, in white" loading="lazy" className="mx-auto my-6 w-full max-w-sm" />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-2xl font-bold">Soapbox, full logo in white</h3>
                <DownloadPill url="/assets/soapbox-full-logo-white.png" label="PNG" />
              </div>
            </Panel>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
          {productLogos.map((logo) => <LogoTile key={logo.name} logo={logo} />)}
        </div>
      </Band>

      <Screenshots onOpen={setSelectedImage} />

      <Band tone="mist" id="company-background" className={cn(landing, "overflow-visible")}>
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div className="self-start lg:sticky lg:top-[168px]">
            <Heading title={<>About Soapbox<CopyLink id="company-background" /></>}>
              <p>
                Soapbox builds free, open source software for decentralized social media. We make tools for
                online communities that put user freedom, data ownership, and censorship resistance first,
                including Ditto, Agora, Armada, Shakespeare, and MKStack.
              </p>
              <p className="mt-4">
                Alex Gleason started Soapbox as a solo developer. It's now a distributed team. Our tools run
                communities with thousands of users, and have carried millions of interactions on
                decentralized protocols like Nostr.
              </p>
              <p className="mt-4"><TextLink to="/about">Meet the whole team</TextLink></p>
            </Heading>
          </div>
          <StepLine
            down
            line="#0a8cf0"
            steps={milestones.map((m) => ({
              mark: m.mark,
              color: m.color,
              title: m.title,
              body: <><p className="font-bold">{m.date}</p><p className="mt-1">{m.body}</p></>,
            }))}
          />
        </div>
      </Band>

      <Band tone="violet" id="contact" className={landing}>
        <Heading title={<>Book a guest<CopyLink id="contact" /></>} size="xl">
          <p>
            Write to us to schedule an interview with our leadership team, or for anything you can't find on
            this page.
          </p>
        </Heading>
        <Pills>
          <Pill to={`mailto:${EMAIL}`} look="yellow">{EMAIL}</Pill>
          <CopyEmail />
        </Pills>
      </Band>

      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="flex max-h-[92vh] w-[calc(100%-1.5rem)] max-w-5xl flex-col overflow-y-auto rounded-[2rem] border-0 p-5 text-soap-ink shadow-none sm:rounded-[2rem] sm:p-8">
          {selectedImage && (
            <>
              <img src={selectedImage.url} alt="" className="mt-8 max-h-[62vh] min-h-0 w-full rounded-3xl object-contain" />
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0 max-w-2xl text-left">
                  <DialogTitle className="font-display text-2xl font-bold leading-tight">{selectedImage.caption}</DialogTitle>
                  <DialogDescription className={cn("mt-1 text-lg text-soap-ink", !selectedImage.credit && "sr-only")}>
                    {selectedImage.credit ? `Photo credit: ${selectedImage.credit}` : "Large view"}
                  </DialogDescription>
                </div>
                <a
                  href={selectedImage.url}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-soap-ink px-6 font-display text-lg font-bold text-white outline-none hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-soap-yellow"
                >
                  <Download className="h-5 w-5" aria-hidden="true" /> Download
                </a>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
