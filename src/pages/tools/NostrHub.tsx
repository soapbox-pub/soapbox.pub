import { ArrowUpRight, FileText } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Panel, Pill, Pills, Shot, TextLink } from "@/components/site";
import { ProductHero } from "@/components/network/PageHero";
import { ConnectsTo } from "@/components/network/Connections";
import { NetworkField, productNode, type FieldEdge, type FieldNode } from "@/components/network/NetworkField";
import { SupportCard } from "@/components/SupportCard";
import { RecentNips } from "@/components/RecentNips";
import { FeaturedDevelopers } from "@/components/FeaturedDevelopers";
import { useSEO } from "@/hooks/useSEO";

/**
 * The geocaching spec: written by Chad, published on NostrHub, used by
 * Treasures, shown in Ditto feeds, and readable in Nostrbook.
 */
const specNodes: FieldNode[] = [
  { id: "author", x: 140, y: 300, r: 112, photo: "/assets/avatars/chad-current.png", color: "#ffffff", label: "Chad" },
  {
    id: "spec", x: 520, y: 300, r: 150, color: "#ffd234", label: "Geocaching spec",
    inside: <FileText className="h-[48%] w-[48%] text-soap-ink" strokeWidth={2} />,
  },
  { id: "treasures", x: 900, y: 105, r: 92, color: "#a6db3c", icon: "/assets/toybox/treasures-icon.svg", iconScale: 0.62, label: "Treasures", href: "https://treasures.to/" },
  productNode("ditto", 1020, 330, 92),
  productNode("nostrbook", 860, 510, 92),
];
const specEdges: FieldEdge[] = [
  { a: "author", b: "spec" },
  { a: "spec", b: "treasures" },
  { a: "spec", b: "ditto" },
  { a: "spec", b: "nostrbook" },
];

const sections = [
  {
    name: "Specs",
    body: "Browse the official specs, called NIPs, and custom ones written by the community. Then submit your own and help decide how Nostr works.",
    link: { to: "https://nostrhub.io/nips", label: "Browse NIPs" },
  },
  {
    name: "Apps",
    body: "Find apps by the kinds of events they support, so you know what yours will be compatible with. Then list what you've made.",
    link: { to: "https://nostrhub.io/apps", label: "Browse apps" },
  },
  {
    name: "Code",
    body: "Share an open-source project, find people to work on it with you, and see what other developers are building.",
    link: { to: "https://nostrhub.io/repos", label: "Browse repositories" },
  },
  {
    name: "Community",
    body: "Trade ideas and get help with implementation problems from other Nostr developers.",
    link: { to: "https://nostrhub.io/chat", label: "Join the chat" },
  },
];

export default function NostrHub() {
  useSEO({
    title: 'NostrHub - Your One-Stop Shop for Nostr Development | NIPs, Apps, Community',
    description: 'Comprehensive platform for Nostr developers. Discover NIPs, find compatible apps, share repositories, and connect with the developer community. Everything you need to build on Nostr.',
    type: 'website',
    image: '/assets/nostrhub-screenshot.png',
    keywords: 'nostrhub, nostr development, nostr nips, nostr apps, developer community, app discovery, repository sharing, nostr platform, decentralized development',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "NostrHub",
      "description": "Your one-stop shop for Nostr development - NIPs, apps, repositories, and community",
      "applicationCategory": "Development Platform",
      "operatingSystem": "Web-based",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      },
      "author": {
        "@type": "Organization",
        "name": "Soapbox"
      },
      "featureList": [
        "NIPs repository with official and custom implementations",
        "App discovery organized by event kinds",
        "Repository sharing and collaboration",
        "Built-in developer community (NIP-72)",
        "Interactive comments and discussions",
        "Author profiles and project tracking"
      ]
    }
  });

  return (
    <Layout>
      <ProductHero
        product="nostrhub"
        tone="lime"
        title="NostrHub"
        actions={
          <>
            <Pill to="https://nostrhub.io">Explore NostrHub <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
            <Pill to="https://nostrhub.io/apps" look="white">Browse apps</Pill>
          </>
        }
      >
        <p>
          Where developers work out how Nostr apps talk to each other. Read the specs, publish your own, and
          find the apps, code, and people behind them.
        </p>
      </ProductHero>

      <Band tone="violet">
        <Heading title="One spec, many compatible apps">
          <p>
            Nostr is a set of shared rules, and anyone can propose a new one. Chad on our team wrote a spec
            for geocaching. <TextLink to="https://treasures.to/">Treasures</TextLink> hides and finds caches
            with it, the same caches show up in <TextLink to="/ditto">Ditto</TextLink> feeds, and specs
            published on NostrHub can be read in <TextLink to="/tools/nostrbook">Nostrbook</TextLink>. The
            geocaching spec has since been{" "}
            <TextLink to="https://github.com/nostr-protocol/nips/blob/master/CC.md">accepted as an official NIP</TextLink>.
          </p>
        </Heading>
        <NetworkField width={1140} height={640} nodes={specNodes} edges={specEdges} lineWidth={32} lively labels labelClassName="text-xs sm:text-lg" className="mx-auto mt-10 w-full max-w-5xl" />
      </Band>

      <Band>
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <Heading title="Latest community specs">
            <p>These are the latest custom specs published to Nostr, loaded live.</p>
          </Heading>
          <RecentNips />
        </div>
      </Band>

      <Band tone="yellow">
        <Heading title="Specs, apps, code, and developers" />
        <ul className="mt-12 space-y-12 lg:space-y-10">
          {sections.map((s) => (
            <li key={s.name} className="grid items-center gap-x-10 gap-y-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)_280px]">
              <h3 className="font-display text-6xl font-extrabold leading-none tracking-tight sm:text-7xl lg:text-8xl">{s.name}</h3>
              <p className="max-w-xl text-lg leading-relaxed">{s.body}</p>
              <Pill to={s.link.to} className="justify-self-start lg:justify-self-end">{s.link.label} <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
            </li>
          ))}
        </ul>
      </Band>

      <Band tone="mist">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Heading title="Why NostrHub exists">
              <p>
                Nostr's developers were scattered across documentation sites, chat groups, and code hosts. It
                was hard to find the right spec, see which apps supported a kind of event, show your project
                to the right people, or meet others working on the same problem.
              </p>
              <p className="mt-4">
                NostrHub puts those in one place without putting one company in charge. What you see there is
                published as Nostr events, so it can be read outside NostrHub too.
              </p>
            </Heading>
            <Pills>
              <Pill to="/blog/nostrhub-2" look="line">Read about NostrHub 2.0</Pill>
            </Pills>
          </div>
          <Shot src="/assets/nostrhub-screenshot.png" alt="NostrHub, with rows of official and custom NIPs" className="border-soap-violet bg-soap-violet" />
        </div>
      </Band>

      <Band tone="cyan">
        <Heading title="Get known for your work">
          <p>
            A developer's profile collects the NIPs, apps, and repositories they've published, along with
            feedback from the community and how others are implementing their ideas.
          </p>
        </Heading>
        <Panel tone="white" className="mt-10">
          <h3 className="font-display text-3xl font-extrabold leading-tight">Public discussion on all projects</h3>
          <p className="mt-2 max-w-3xl text-lg leading-relaxed">
            You can comment on NIPs, apps, and repositories to ask questions or suggest improvements. Comments
            are Nostr events too, so they aren't locked to one site.
          </p>
        </Panel>
        <div className="mt-16"><FeaturedDevelopers /></div>
      </Band>

      <ConnectsTo id="nostrhub" tone="blue" />

      <Band tone="pink">
        <Heading title="Bring your idea" size="xl">
          <p>Look around, list your app, share your code, or write the spec that's missing.</p>
        </Heading>
        <Pills>
          <Pill to="https://nostrhub.io">Explore NostrHub <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
          <Pill to="https://nostrhub.io/apps" look="line">Browse apps</Pill>
          <Pill to="https://nostrhub.io/repos" look="line">Share a repository</Pill>
          <Pill to="https://nostrhub.io/chat" look="line">Join the chat</Pill>
        </Pills>
      </Band>

      <Band className="py-10 sm:py-14">
        <SupportCard />
      </Band>
    </Layout>
  );
}
