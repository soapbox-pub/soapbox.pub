import { useId, useState, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Pill, Pills, TextLink } from "@/components/site";
import { ProductHero } from "@/components/network/PageHero";
import { ConnectsTo, ProductDot, ProductLink } from "@/components/network/Connections";
import { SupportCard } from "@/components/SupportCard";
import { useSEO } from "@/hooks/useSEO";
import { getProduct, type ProductId } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";

/* Colours for the code samples. */
const K = ({ children }: { children: ReactNode }) => <span className="text-soap-cyan">{children}</span>;
const F = ({ children }: { children: ReactNode }) => <span className="text-soap-yellow">{children}</span>;
const S = ({ children }: { children: ReactNode }) => <span className="text-soap-lime">{children}</span>;
const C = ({ children }: { children: ReactNode }) => <span className="text-white/70">{children}</span>;

function Code({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <pre className={cn("min-w-0 overflow-x-auto rounded-[1.5rem] bg-soap-ink p-5 font-mono text-sm leading-relaxed text-white sm:p-8 sm:text-base sm:leading-relaxed", className)}>
      <code>{children}</code>
    </pre>
  );
}

const Install = ({ className }: { className?: string }) => (
  <div className={cn("rounded-[1.5rem] bg-soap-ink px-5 py-4 font-mono text-base leading-relaxed text-white sm:px-7", className)}>
    <div><C>$</C> npx jsr add @nostrify/nostrify</div>
    <div><C>// Available on JSR, a modern alternative to npm</C></div>
  </div>
);

/** Our projects that use Nostrify. */
const standing: ProductId[] = ["ditto", "agora", "armada", "shakespeare", "mkstack", "mostr"];

/** Our apps as circles on posts, all resting on one slab. */
function Foundation() {
  return (
    <div className="mt-14">
      <ul className="grid grid-cols-6">
        {standing.map((id, i) => {
          const p = getProduct(id);
          return (
            <li key={id} className="flex flex-col items-center justify-end">
              <ProductLink product={p} className="group relative z-10 flex flex-col items-center outline-none">
                <ProductDot product={p} size={132} className="!h-[13.5vw] max-h-[132px] !w-[13.5vw] max-w-[132px] max-sm:!border-[5px] transition-transform group-hover:scale-105 group-focus-visible:scale-105" />
                <span className="-mt-2 whitespace-nowrap rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-soap-ink group-hover:bg-soap-yellow group-focus-visible:bg-soap-yellow sm:-mt-4 sm:px-4 sm:py-1 sm:text-lg">
                  {p.name}
                </span>
              </ProductLink>
              <span aria-hidden="true" className={cn("-mt-2 w-[10px] bg-white sm:w-[26px]", i % 2 ? "h-10 sm:h-16" : "h-28 sm:h-36")} />
            </li>
          );
        })}
      </ul>
      <div className="relative z-10 rounded-[2rem] border-[8px] border-white bg-soap-cyan px-6 py-7 text-soap-ink sm:border-[14px] sm:px-10 sm:py-10">
        <p className="flex items-center gap-4 font-display text-5xl font-extrabold leading-none tracking-tight sm:gap-7 sm:text-8xl">
          <img src="/assets/toolbox/nostrify-icon.png" alt="" className="h-12 w-12 object-contain sm:h-24 sm:w-24" />
          Nostrify
        </p>
      </div>
    </div>
  );
}

const modules = [
  { name: "Relays", to: "https://nostrify.dev/relay/", body: "Connect to the servers that carry Nostr. Connections come back by themselves, events from a pool are gathered efficiently, and results stream in through AsyncGenerators.", color: "#0a8cf0" },
  { name: "Storages", to: "https://nostrify.dev/store/", body: "Keep events in memory, a SQL database, or a relay. They share one interface, so you can swap one for another.", color: "#ff4f98" },
  { name: "Signers", to: "https://nostrify.dev/sign/", body: "Sign with private keys, hardware wallets, remote signers, and more. They're all compatible with NIP-07, the standard for browser extensions.", color: "#ffd234" },
  { name: "Schemas", to: "https://nostrify.dev/schema/", body: "Check events, relay messages, and other data you can't trust before you use it.", color: "#a6db3c" },
  { name: "Policies", to: "https://nostrify.dev/policy/", body: "Reject events by your own rules, in an app or on a relay. Chain several together to moderate.", color: "#7c52e0" },
  { name: "Uploaders", to: "https://nostrify.dev/upload/", body: "Send files to Blossom, nostr.build, and others, with NIP-94 metadata.", color: "#ed4c18" },
];

const samples = [
  {
    id: "relay",
    name: "Relays",
    title: "Stream events with a loop",
    body: "Relays return AsyncGenerators, so you read them with for await. Leaving the loop closes the subscription.",
    code: (
      <>
        <K>import</K> {"{ NRelay1 }"} <K>from</K> <S>'@nostrify/nostrify'</S>;{"\n\n"}
        <K>const</K> relay = <K>new</K> <F>NRelay1</F>(<S>'wss://relay.damus.io'</S>);{"\n\n"}
        <K>for await</K> (<K>const</K> msg <K>of</K> relay.<F>req</F>([{"{ kinds: [1, 6] }"}])) {"{\n  "}
        <K>if</K> (msg[0] === <S>'EVENT'</S>) console.<F>log</F>(msg[2]);{"\n  "}
        <K>if</K> (msg[0] === <S>'EOSE'</S>) <K>break</K>;{"\n}\n"}
        <C>// Breaking out of loop automatically sends CLOSE</C>
      </>
    ),
  },
  {
    id: "storage",
    name: "Storage",
    title: "Treat a cache and a relay alike",
    body: "Relays and storages implement the same NStore interface.",
    code: (
      <>
        <K>import</K> {"{ NCache, NRelay1 }"} <K>from</K> <S>'@nostrify/nostrify'</S>;{"\n\n"}
        <C>// Both implement NStore interface</C>{"\n"}
        <K>const</K> cache = <K>new</K> <F>NCache</F>();{"\n"}
        <K>const</K> relay = <K>new</K> <F>NRelay1</F>(<S>'wss://relay.damus.io'</S>);{"\n\n"}
        <C>// Same interface works on both!</C>{"\n"}
        <K>await</K> cache.<F>event</F>(event);{"\n"}
        <K>await</K> relay.<F>event</F>(event);{"\n\n"}
        <K>const</K> events = <K>await</K> cache.<F>query</F>([{"{ kinds: [0] }"}]);
      </>
    ),
  },
  {
    id: "signer",
    name: "Signers",
    title: "Swap in another signer",
    body: "Several signers stand in for window.nostr, the object that browser extensions provide.",
    code: (
      <>
        <K>import</K> {"{ NSeedSigner }"} <K>from</K> <S>'@nostrify/nostrify'</S>;{"\n\n"}
        <K>const</K> signer = <K>new</K> <F>NSeedSigner</F>(<S>'your-seed-phrase...'</S>);{"\n\n"}
        <C>// Full NIP-07 interface</C>{"\n"}
        <K>const</K> pubkey = <K>await</K> signer.<F>getPublicKey</F>();{"\n"}
        <K>const</K> signed = <K>await</K> signer.<F>signEvent</F>(event);{"\n\n"}
        <C>// NIP-44 encryption</C>{"\n"}
        <K>const</K> encrypted = <K>await</K> signer.nip44.<F>encrypt</F>(pubkey, <S>'secret'</S>);
      </>
    ),
  },
  {
    id: "policy",
    name: "Policies",
    title: "Build a filter from small rules",
    body: "A pipeline runs an event through each policy you give it, and custom rules can join in.",
    code: (
      <>
        <K>import</K> {"{ PipePolicy, PowPolicy, KeywordPolicy }"} <K>from</K> <S>'@nostrify/policies'</S>;{"\n\n"}
        <K>const</K> policy = <K>new</K> <F>PipePolicy</F>([{"\n  "}
        <K>new</K> <F>PowPolicy</F>({"{ difficulty: 20 }"}),{"\n  "}
        <K>new</K> <F>KeywordPolicy</F>([<S>'spam'</S>, <S>'bitcoin giveaway'</S>]),{"\n"}
        ]);{"\n\n"}
        <K>const</K> [_, eventId, ok, reason] = <K>await</K> policy.<F>call</F>(event);{"\n"}
        <C>// Powerful moderation without complexity</C>
      </>
    ),
  },
];

function Samples() {
  const [active, setActive] = useState(0);
  const uid = useId();
  const sample = samples[active];
  return (
    <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
      <div>
        <div
          role="tablist"
          aria-label="Code samples"
          className="flex flex-wrap gap-x-7 gap-y-1 lg:flex-col lg:gap-2"
          onKeyDown={(e) => {
            const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!step) return;
            e.preventDefault();
            const next = (active + step + samples.length) % samples.length;
            setActive(next);
            document.getElementById(`${uid}-tab-${next}`)?.focus();
          }}
        >
          {samples.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              id={`${uid}-tab-${i}`}
              aria-selected={i === active}
              aria-controls={`${uid}-panel`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className="group flex min-h-[48px] items-center gap-3 rounded-full text-left font-display text-2xl font-extrabold outline-none focus-visible:ring-4 focus-visible:ring-soap-ink sm:text-4xl lg:text-5xl"
            >
              <span aria-hidden="true" className={cn("h-5 w-5 shrink-0 rounded-full border-[5px] border-soap-ink sm:h-7 sm:w-7", i === active ? "bg-soap-ink" : "bg-white group-hover:bg-soap-pink")} />
              {s.name}
            </button>
          ))}
        </div>
      </div>
      <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${active}`} className="min-w-0 lg:min-h-[520px]">
        <h3 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{sample.title}</h3>
        <p className="mt-2 max-w-2xl text-lg leading-relaxed">{sample.body}</p>
        <Code className="mt-5">{sample.code}</Code>
      </div>
    </div>
  );
}

const resources = [
  { title: "Quick start guide", body: "Build a first app with relays, storage, and signers. It's a 5 minute read.", href: "https://nostrify.dev/start/" },
  { title: "Documentation", body: "Relays, storages, signers, policies, uploaders, and integrations.", href: "https://nostrify.dev/" },
  { title: "Source code", body: "Read it, report a problem, or contribute. It has an MIT license.", href: "https://gitlab.com/soapbox-pub/nostrify" },
];

export default function Nostrify() {
  useSEO({
    title: 'Nostrify - TypeScript Framework for Nostr Development | Cross-Platform Library',
    description: 'Build Nostr applications with TypeScript. Flexible library for relays, storage, signers, policies and more. Works in browsers, Node.js, Deno, and mobile apps.',
    type: 'website',
    image: '/assets/images/nostrify2.png',
    keywords: 'nostrify, nostr development, typescript library, nostr framework, async generators, nip-07, relay connections, cross-platform',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "Nostrify",
      "description": "TypeScript framework for building Nostr applications",
      "applicationCategory": "Development Framework",
      "operatingSystem": "Cross-platform",
      "programmingLanguage": "TypeScript",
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
        "AsyncGenerator-based relay streaming",
        "Interchangeable storage interfaces",
        "NIP-07 compatible signers",
        "Composable moderation policies"
      ]
    }
  });

  return (
    <Layout>
      <ProductHero
        product="nostrify"
        tone="cyan"
        around={["ditto", "agora", "armada", "shakespeare", "mkstack"]}
        title="Nostrify"
        actions={
          <>
            <Pill to="https://nostrify.dev/start/">Get started <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
            <Pill to="https://nostrify.dev/" look="white">Documentation</Pill>
          </>
        }
      >
        <p>
          The code library our apps share. It's written in TypeScript, it handles the Nostr protocol, and it
          works in browsers, Node.js, Deno, and mobile apps.
        </p>
      </ProductHero>

      <Band tone="ink">
        <Heading title="The library behind six Soapbox projects">
          <p>
            Reading posts, publishing them, and signing in are the same job in any Nostr app. We wrote that
            code once, and you can use it too.
          </p>
        </Heading>
        <Foundation />
      </Band>

      <Band>
        <div className="grid items-end gap-x-14 gap-y-10 lg:grid-cols-2">
          <Heading title="Small, focused modules">
            <p>
              Each module follows a standard interface, so you can switch to a different implementation or
              write your own.
            </p>
          </Heading>
          <Code>
            <K>import</K> {"{ NostrEvent, NRelay1 }"} <K>from</K> <S>'@nostrify/nostrify'</S>;{"\n"}
            <C>// Simple, powerful, cross-platform</C>{"\n\n"}
            <K>const</K> relay = <K>new</K> <F>NRelay1</F>(<S>'wss://relay.damus.io'</S>);{"\n\n"}
            <K>for await</K> (<K>const</K> msg <K>of</K> relay.<F>req</F>([{"{}"}])) {"{\n  "}
            <K>if</K> (msg[0] === <S>'EVENT'</S>) <K>break</K>;{"\n}"}
          </Code>
        </div>
        <ul className="mt-16 grid gap-x-14 gap-y-10 md:grid-cols-2">
          {modules.map((m) => (
            <li key={m.name} className="flex gap-5 sm:gap-7">
              <span aria-hidden="true" className="mt-1.5 h-9 w-9 shrink-0 rounded-full sm:h-14 sm:w-14" style={{ backgroundColor: m.color }} />
              <div>
                <h3 className="font-display text-4xl font-extrabold leading-tight sm:text-5xl">
                  <a href={m.to} target="_blank" rel="noopener noreferrer" className="outline-none decoration-soap-blue decoration-[5px] underline-offset-8 hover:underline focus-visible:underline">{m.name}</a>
                </h3>
                <p className="mt-2 text-lg leading-relaxed">{m.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Band>

      <Band tone="yellow">
        <Heading title="Code examples" />
        <Samples />
      </Band>

      <Band tone="mist">
        <Heading title="Documentation and source" />
        <ul className="mt-10 border-t-[6px] border-soap-blue">
          {resources.map((r) => (
            <li key={r.title} className="border-b-[6px] border-soap-blue">
              <a href={r.href} target="_blank" rel="noopener noreferrer" className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 py-7 outline-none lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_auto]">
                <span className="font-display text-3xl font-extrabold leading-tight decoration-[4px] underline-offset-8 group-hover:underline group-focus-visible:underline sm:text-4xl">{r.title}</span>
                <span className="text-lg leading-snug max-lg:order-last max-lg:col-span-2">{r.body}</span>
                <ArrowRight className="h-9 w-9 shrink-0 -rotate-45" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </Band>

      <ConnectsTo id="nostrify" tone="violet" />

      <Band tone="lime">
        <Heading title="Start with one line" size="xl" />
        <Install className="mt-10 max-w-2xl" />
        <Pills>
          <Pill to="https://nostrify.dev/start/">Get started <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
          <Pill to="https://gitlab.com/soapbox-pub/nostrify" look="line">View on GitLab</Pill>
        </Pills>
        <p className="mt-10 max-w-2xl text-lg leading-relaxed">
          If you'd like an app that already uses Nostrify, begin with <TextLink to="/mkstack">MKStack</TextLink>.
        </p>
      </Band>

      <Band className="py-10 sm:py-14">
        <SupportCard />
      </Band>
    </Layout>
  );
}
