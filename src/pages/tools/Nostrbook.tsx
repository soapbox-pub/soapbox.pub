import { useState, type ReactNode } from "react";
import { ArrowUpRight, Bot, FileText, UserRound } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Panel, Pill, Pills, TextLink } from "@/components/site";
import { PageHero } from "@/components/network/PageHero";
import { ConnectsTo } from "@/components/network/Connections";
import { NetworkField, productNode, type FieldEdge, type FieldNode } from "@/components/network/NetworkField";
import { SupportCard } from "@/components/SupportCard";
import { useSEO } from "@/hooks/useSEO";
import { cn } from "@/lib/utils";

/** Who reads Nostrbook (left) and where its pages come from (right). */
const icon = (el: ReactNode) => <span className="flex h-full w-full items-center justify-center text-soap-ink [&>svg]:h-[52%] [&>svg]:w-[52%]">{el}</span>;
const heroNodes: FieldNode[] = [
  { id: "d0", x: 40, y: 400, r: 60, color: "#a6db3c" },
  { id: "d1", x: 940, y: 400, r: 74, color: "#0a8cf0" },
  { id: "d2", x: 480, y: 770, r: 62, color: "#ff4f98" },
  { id: "people", x: 205, y: 165, r: 92, color: "#19e0ea", label: "Developers", inside: icon(<UserRound strokeWidth={2.5} />) },
  { id: "agents", x: 205, y: 625, r: 98, color: "#ff4f98", label: "AI agents", inside: icon(<Bot strokeWidth={2.25} />) },
  { id: "nips", x: 760, y: 165, r: 92, color: "#ffffff", label: "Official specs", inside: icon(<FileText strokeWidth={2.25} />), href: "https://github.com/nostr-protocol/nips" },
  productNode("nostrhub", 770, 630, 98),
  { ...productNode("nostrbook", 480, 395, 172), to: undefined, href: undefined, color: "#ffffff" },
];
const heroEdges: FieldEdge[] = [
  { a: "d0", b: "people", far: true },
  { a: "d1", b: "nips", far: true },
  { a: "d2", b: "nostrhub", far: true },
  { a: "nostrbook", b: "people" },
  { a: "nostrbook", b: "agents" },
  { a: "nostrbook", b: "nips" },
  { a: "nostrbook", b: "nostrhub" },
];

/** The functions the MCP server gives an agent. */
const lookups = [
  { id: "nip", word: "Specs", call: "read_nip(nip)", does: "Fetches a spec, called a NIP, from the official repository.", color: "#ff4f98" },
  { id: "kind", word: "Kinds", call: "read_kind(kind)", does: "Gets the documentation for a kind of event, such as a text note or an article.", color: "#19e0ea" },
  { id: "tag", word: "Tags", call: "read_tag(tag)", does: "Explains what a tag means and how to format one.", color: "#a6db3c" },
  { id: "protocol", word: "Protocol", call: "read_protocol(doc)", does: "Gets the core protocol documentation.", color: "#7c52e0" },
  { id: "index", word: "Index", call: "read_nips_index()", does: "Lists all the NIPs, kinds, and tags.", color: "#ff8a1f" },
];

const lookupWord = (w: string, on = "#1d0f30") => <span className="font-display text-[3.7cqw] font-extrabold leading-none" style={{ color: on }}>{w}</span>;
const lookupNodes: FieldNode[] = [
  { id: "agent", x: 100, y: 390, r: 88, color: "#ffffff", inside: <span className="flex h-full w-full flex-col items-center justify-center text-soap-ink"><Bot className="h-[46%] w-[46%]" strokeWidth={2.25} />{lookupWord("Agent")}</span> },
  productNode("nostrbook", 340, 390, 104),
  ...lookups.map((l, i): FieldNode => ({ id: l.id, x: [560, 620, 640, 620, 560][i], y: [70, 230, 390, 550, 710][i], r: 72, color: l.color, inside: lookupWord(l.word, l.id === "protocol" ? "#ffffff" : undefined) })),
];
const lookupEdges: FieldEdge[] = [{ a: "agent", b: "nostrbook" }, ...lookups.map((l) => ({ a: "nostrbook", b: l.id }))];

/** An agent's question, going through Nostrbook to the page that answers it. */
function Lookup() {
  const [chosen, setChosen] = useState(lookups[1].id);
  return (
    <div className="mt-12 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <NetworkField width={740} height={780} nodes={lookupNodes} edges={lookupEdges} selected={chosen} lineWidth={26} className="mx-auto w-full max-w-[600px]" />
      <ul className="space-y-3">
        {lookups.map((l) => {
          const on = l.id === chosen;
          return (
            <li key={l.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setChosen(l.id)}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") setChosen(l.id); }}
                className={cn(
                  "w-full rounded-[1.5rem] px-5 py-4 text-left outline-none transition-colors focus-visible:ring-4 focus-visible:ring-white sm:px-7",
                  on ? "bg-soap-yellow text-soap-ink" : "bg-white/10 text-white",
                )}
              >
                <code className="block break-words font-mono text-xl font-bold sm:text-2xl">{l.call}</code>
                <span className="mt-1 block text-lg leading-snug">{l.does}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const extras = [
  { title: "Plain explanations", body: "Detailed write-ups, real-world examples, and implementation guides in one consistent format." },
  { title: "Full-text search", body: "Search all of the documentation, then follow cross-references between related ideas." },
  { title: "Community specs", body: "Custom and experimental NIPs that people publish on NostrHub are here alongside the core protocol." },
  { title: "Kept current", body: "Regular updates follow changes to the protocol, with help from the community." },
];

const topics = [
  {
    name: "Core protocol",
    items: [
      { name: "Basic protocol flow", nip: "NIP-01", body: "Event structure, relay communication, and basic client behavior.", to: "https://nostrbook.dev/protocol/" },
      { name: "Contact list", nip: "NIP-02", body: "How people follow each other and manage their social graph.", to: "https://nostrbook.dev/kinds/3" },
      { name: "Encrypted messages", nip: "NIP-04", body: "End-to-end encrypted direct messages between two people.", to: "https://nostrbook.dev/kinds/4" },
    ],
  },
  {
    name: "Event types",
    items: [
      { name: "Long-form content", body: "Publishing articles and blog posts.", to: "https://nostrbook.dev/kinds/30023" },
      { name: "Lightning zaps", body: "Bitcoin payments for tips and earning money.", to: "/blog/zapping-101" },
      { name: "Communities", body: "Creating and running groups, with moderation.", to: "https://nostrbook.dev/kinds/34550" },
    ],
  },
  {
    name: "Applications",
    items: [
      { name: "Web clients", body: "Building Nostr apps for the browser." },
      { name: "Signers and keys", body: "Keeping keys safe and signing with them." },
      { name: "Bots and automation", body: "Automated systems that use Nostr." },
    ],
  },
  {
    name: "Infrastructure",
    items: [
      { name: "Relay implementation", body: "Building and deploying relay servers." },
      { name: "Scaling and performance", body: "Tuning Nostr infrastructure as it grows." },
      { name: "Security and privacy", body: "Good practices for protecting people." },
    ],
  },
];

const eventCode = `{
  "id": "event_id",
  "pubkey": "author_pubkey",
  "created_at": timestamp,
  "kind": number,
  "tags": [...],
  "content": "...",
  "sig": "signature"
}`;

const vscodeCode = `{
  "servers": {
    "nostr": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "xjsr", "@nostrbook/mcp"]
    }
  }
}`;

const code = (c: string) => <code className="break-words rounded-lg bg-white px-1.5 py-0.5 font-mono text-[0.92em]">{c}</code>;

export default function Nostrbook() {
  useSEO({
    title: 'Nostrbook MCP - AI-Optimized Nostr Documentation | Model Context Protocol',
    description: 'Access comprehensive Nostr protocol documentation optimized for AI systems. Includes Model Context Protocol integration, custom NIPs from NostrHub, and structured knowledge for developers.',
    type: 'website',
    image: '/assets/images/nostrbook.png',
    keywords: 'nostrbook, nostr documentation, model context protocol, mcp, ai documentation, nostr protocol, nips, structured knowledge, ai integration',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "Nostrbook MCP",
      "description": "AI-optimized Nostr protocol documentation with Model Context Protocol integration",
      "applicationCategory": "Documentation Platform",
      "operatingSystem": "Cross-platform",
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
        "Model Context Protocol (MCP) integration",
        "Custom NIPs from NostrHub",
        "Searchable knowledge base",
        "AI-optimized documentation format"
      ]
    }
  });

  return (
    <Layout>
      <PageHero
        tone="yellow"
        title="Nostrbook"
        actions={
          <>
            <Pill to="https://nostrbook.dev" className="hover:border-white hover:bg-white">Browse the docs <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
            <Pill to="#setup" look="white" className="hover:border-soap-ink hover:bg-soap-ink hover:text-white">Connect Nostrbook to your AI</Pill>
          </>
        }
        art={<NetworkField width={940} height={800} nodes={heroNodes} edges={heroEdges} farLine="#d9a800" activeLine="#0a8cf0" lineWidth={30} lively labels labelClassName="text-sm sm:text-base" />}
      >
        <p>
          The manual for Nostr, the open protocol behind our apps. People can read it, and AI agents can look
          things up in it while they write code.
        </p>
      </PageHero>

      <Band tone="ink">
        <Heading title="Your AI asks, Nostrbook answers">
          <p>
            An AI model only knows what it was trained on, which goes out of date. Nostrbook connects to AI
            tools through the Model Context Protocol (MCP), so an agent can call one of these five functions
            and read the current documentation.
          </p>
        </Heading>
        <Lookup />
      </Band>

      <Band>
        <div className="grid items-start gap-14 lg:grid-cols-2">
          <div>
            <Heading title="More than the official specs">
              <p>
                The official repository defines how Nostr works. Nostrbook explains it, with more than 100
                NIPs documented and more than 500 code examples.
              </p>
            </Heading>
            <dl className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2">
              {extras.map((e) => (
                <div key={e.title}>
                  <dt className="font-display text-2xl font-bold leading-tight">{e.title}</dt>
                  <dd className="mt-1.5 text-lg leading-relaxed">{e.body}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="overflow-hidden rounded-[2rem] border-[10px] border-soap-yellow bg-soap-yellow">
            <p className="px-4 pb-3 pt-1 font-mono text-base font-bold">nostrbook.dev/nip-01</p>
            <div className="rounded-[1.4rem] bg-white p-5 sm:p-8">
              <h3 className="font-display text-3xl font-extrabold leading-tight">NIP-01: Basic protocol flow</h3>
              <p className="mt-6 font-display text-xl font-bold">Event structure</p>
              <pre className="mt-3 overflow-x-auto rounded-[1.25rem] bg-soap-ink p-5 font-mono text-base leading-relaxed text-white sm:text-lg sm:leading-relaxed">{eventCode}</pre>
            </div>
          </div>
        </div>
        <Panel tone="mist" className="mt-14 text-lg leading-relaxed">
          <h3 className="font-display text-2xl font-bold">Markdown and llms.txt support</h3>
          <p className="mt-1 max-w-3xl">
            Pages are available as Markdown, and the site follows the llms.txt convention, so scripts and AI
            tools can read it without scraping.
          </p>
        </Panel>
      </Band>

      <Band tone="cyan">
        <Heading title="Topics covered" />
        <div className="mt-10 border-t-[6px] border-soap-ink">
          {topics.map((t) => (
            <section key={t.name} className="grid gap-x-10 gap-y-6 border-b-[6px] border-soap-ink py-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
              <h3 className="font-display text-3xl font-extrabold leading-tight">{t.name}</h3>
              <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-3">
                {t.items.map((i) => (
                  <li key={i.name}>
                    <h4 className="font-display text-xl font-bold leading-tight">
                      {i.to ? <TextLink to={i.to}>{i.name}</TextLink> : i.name}
                    </h4>
                    <p className="mt-1.5 text-lg leading-snug">{"nip" in i && <b>{i.nip}. </b>}{i.body}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <Pills><Pill to="https://nostrbook.dev">Browse the docs <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill></Pills>
      </Band>

      <Band tone="mist" id="setup">
        <Heading title="Connect Nostrbook to your AI">
          <p>
            Once it's installed, you can ask your assistant something like "What is the structure of a Nostr
            Kind 1 event?" and it answers from the live documentation.
          </p>
        </Heading>
        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0">
            <h3 className="font-display text-3xl font-extrabold">Goose</h3>
            <ol className="mt-6 text-lg leading-relaxed">
              {[
                <>Run {code("goose configure")}</>,
                <>Choose "Add Extension"</>,
                <>Choose "Command-line Extension"</>,
                <>Enter "nostr" as the name</>,
                <>Enter the command {code("npx -y xjsr @nostrbook/mcp")}</>,
                <>Enter "10" seconds for the timeout</>,
              ].map((s, i, all) => (
                <li key={i} className="relative flex gap-5 pb-5 last:pb-0">
                  {i < all.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[18px] top-4 w-[8px] bg-soap-blue" />}
                  <span aria-hidden="true" className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[5px] border-soap-blue bg-white font-display font-extrabold">{i + 1}</span>
                  <span className="min-w-0 pt-2">{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-3xl font-extrabold">Copilot in VS Code</h3>
            <p className="mt-6 text-lg">Create {code(".vscode/mcp.json")}:</p>
            <pre className="mt-4 overflow-x-auto rounded-[1.5rem] bg-soap-ink p-5 font-mono text-sm leading-relaxed text-white sm:p-7 sm:text-base sm:leading-relaxed">{vscodeCode}</pre>
            <h3 className="mt-10 font-display text-3xl font-extrabold">Other MCP clients</h3>
            <p className="mt-3 text-lg leading-relaxed">Use the command {code("npx -y xjsr @nostrbook/mcp")}</p>
            <Pill to="https://nostrbook.dev/mcp" look="line" className="mt-6">Full setup guide <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
          </div>
        </div>
      </Band>

      <ConnectsTo id="nostrbook" tone="violet" />

      <Band tone="lime">
        <Heading title="Explore the documentation" size="xl">
          <p>Nostrbook is free to read, whether you're a developer, a researcher, or somebody's AI agent.</p>
        </Heading>
        <Pills>
          <Pill to="https://nostrbook.dev">Browse the docs <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
          <Pill to="https://nostrbook.dev/mcp" look="line">Set up MCP</Pill>
        </Pills>
      </Band>

      <Band className="py-10 sm:py-14">
        <SupportCard />
      </Band>
    </Layout>
  );
}
