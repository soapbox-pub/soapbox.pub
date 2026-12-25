import type { ReactNode } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Panel, Pill, Pills, StepLine, TextLink } from "@/components/site";
import { PageHero } from "@/components/network/PageHero";
import { ConnectsTo } from "@/components/network/Connections";
import { NetworkField, productNode, type FieldEdge, type FieldNode } from "@/components/network/NetworkField";
import { FeaturedStacks } from "@/components/FeaturedStacks";
import { SupportCard } from "@/components/SupportCard";
import { useSEO } from "@/hooks/useSEO";
import { cn } from "@/lib/utils";

const MKSTACK_NADDR = "naddr1qvzqqqrhl5pzqprpljlvcnpnw3pejvkkhrc3y6wvmd7vjuad0fg2ud3dky66gaxaqqrk66mnw3skx6c4g6ltw";
const MKSTACK_URL = `https://getstacks.dev/stack/${MKSTACK_NADDR}`;

function Terminal({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0 space-y-1.5 break-words rounded-[1.5rem] bg-soap-ink p-5 font-mono text-base leading-relaxed text-white sm:p-6", className)}>
      {children}
    </div>
  );
}

const Cmd = ({ children }: { children: ReactNode }) => <div className="text-soap-lime">{children}</div>;
const Say = ({ children }: { children: ReactNode }) => <div className="text-white/75">{children}</div>;

/** Stacks installs MKStack, and MKStack comes with Nostrify and looks things up in Nostrbook. */
const heroNodes: FieldNode[] = [
  { id: "d0", x: 40, y: 640, r: 80, color: "#ffd234" },
  { id: "d1", x: 520, y: 60, r: 56, color: "#19e0ea" },
  { id: "d2", x: 930, y: 420, r: 62, color: "#ff4f98" },
  { ...productNode("stacks", 265, 330, 170), to: undefined },
  productNode("mkstack", 610, 440, 118),
  productNode("nostrify", 810, 190, 92),
  productNode("nostrbook", 800, 680, 92),
];
const heroEdges: FieldEdge[] = [
  { a: "d0", b: "stacks", far: true },
  { a: "d1", b: "stacks", far: true },
  { a: "d2", b: "nostrify", far: true },
  { a: "stacks", b: "mkstack" },
  { a: "mkstack", b: "nostrify" },
  { a: "mkstack", b: "nostrbook" },
];

/** What lands in your folder when you run `stacks mkstack`. */
const parts = [
  { name: "Nostr login", body: "Sign-in with a browser extension (NIP-07) and account switching.", color: "#ff4f98" },
  { name: "Nostrbook", body: "The protocol's documentation, which your AI can query while it works.", color: "#ffd234" },
  { name: "Context files", body: "Notes that tell AI agents how the codebase is laid out and what it needs.", color: "#19e0ea" },
  { name: "Dork", body: "An AI agent that writes code, answers questions about dependencies, and helps you deploy.", color: "#a6db3c" },
  { name: "Deploy command", body: "npm run deploy publishes your app to NostrDeploy.com.", color: "#7c52e0" },
];

const files = [
  { name: "stack.json", body: "Describes the template: its dependencies, configuration, and structure." },
  { name: "agent.json", body: "Sets up AI agents that understand the project and its requirements." },
  { name: "CONTEXT.md", body: "Gives those agents background knowledge and good habits for this kind of project." },
  { name: "kind 30717", body: "The Nostr event that carries it all. Its naddr is the address you share." },
];

const providers = [
  { name: "OpenRouter", what: "Many AI models through a single API", how: <>Get a key at <TextLink to="https://openrouter.ai/settings/keys">openrouter.ai</TextLink></> },
  { name: "PayPerQ", what: "Pay for each query", how: <>OpenAI-compatible API at <TextLink to="https://ppq.ai/">ppq.ai</TextLink></> },
  { name: "Routstr", what: "Bitcoin Lightning payments", how: <>Pay anonymously with Cashu tokens at <TextLink to="https://www.routstr.com/">routstr.com</TextLink></> },
];

export default function Stacks() {
  useSEO({
    title: 'Stacks - AI-First Development Templates on Nostr | Decentralized Code Sharing',
    description: 'Discover and share AI-powered development templates on Nostr. Build applications faster with decentralized project templates, built-in AI assistance, and censorship-resistant sharing.',
    type: 'website',
    image: '/assets/images/stacks.png',
    keywords: 'stacks, ai templates, nostr development, decentralized templates, ai-first development, code sharing, project templates, dork ai, rapid development',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "Stacks",
      "description": "AI-First Development Templates on Nostr",
      "applicationCategory": "Development Platform",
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
        "Decentralized template sharing on Nostr",
        "AI-powered development with Dork",
        "Censorship-resistant code templates",
        "Rapid application bootstrapping"
      ]
    }
  });

  return (
    <Layout>
      <PageHero
        tone="violet"
        title="Stacks"
        actions={
          <>
            <Pill to="https://getstacks.dev/" look="yellow">Explore Stacks <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
            <Pill to="https://youtu.be/a2UGh6F0Mbg?si=cNrkdwAtiVSy5Keu" look="white"><Play className="h-5 w-5 fill-current" aria-hidden="true" /> Watch a demo</Pill>
          </>
        }
        art={<NetworkField width={940} height={800} nodes={heroNodes} edges={heroEdges} farLine="rgba(0,0,0,0.28)" lineWidth={30} lively labels labelClassName="text-sm sm:text-base" />}
      >
        <p>
          Start a project with one command. Stacks installs a ready-made template with an AI agent inside, and
          lets anyone publish a template of their own.
        </p>
      </PageHero>

      <Band>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-14">
          <div className="min-w-0">
            <Heading title="Start with a working app">
              <p>
                A stack is a project template made for building with AI. Templates are shared over Nostr, an
                open network, and you can go from one to a deployed app in minutes.
              </p>
            </Heading>
            <Terminal className="mt-8">
              <Say>Quick start:</Say>
              <Cmd>$ npm install -g @getstacks/stacks</Cmd>
              <Cmd>$ stacks mkstack</Cmd>
            </Terminal>
          </div>
          <div>
            <div className="aspect-video overflow-hidden rounded-[1.75rem] border-[8px] border-soap-violet bg-soap-violet">
              <iframe
                src="https://www.youtube.com/embed/QyBtU0cmIb0?start=2"
                title="Alex Gleason: The State of Decentralized Social Media"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full rounded-[1.1rem] border-0"
              />
            </div>
            <p className="mt-4 text-lg">
              Alex Gleason on the state of decentralized social media.{" "}
              <TextLink to="https://www.youtube.com/watch?v=QyBtU0cmIb0&t=2s">Watch on YouTube</TextLink>
            </p>
          </div>
        </div>
      </Band>

      <Band tone="ink">
        <Heading title="One command, a whole project">
          <p>
            MKStack, our starter kit for Nostr apps, is the stack to try first. It supports more than 50 of
            the protocol's specs, and an app takes 8 minutes to build on average. This is what you get.
          </p>
        </Heading>

        <div className="mt-14 grid lg:grid-cols-[minmax(0,4fr)_minmax(0,2fr)_minmax(0,6fr)]">
          <div className="relative z-10 self-center rounded-[2rem] bg-soap-violet px-6 py-8 font-mono text-2xl font-bold text-white sm:text-3xl lg:py-14 xl:text-4xl">
            $ stacks mkstack
          </div>
          {/* The rows beside this are equal in height, so each line ends level with a dot. */}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="hidden h-full w-full overflow-visible lg:block">
            {parts.map((p, i) => (
              <path key={p.name} d={`M-8 50L108 ${((i + 0.5) / parts.length) * 100}`} stroke="#ffffff" strokeWidth={14} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          <ul className="max-lg:pl-4 max-lg:pt-8 lg:grid lg:auto-rows-fr">
            {parts.map((p, i) => (
              <li key={p.name} className="relative flex items-center gap-5 py-4 lg:gap-7">
                <span aria-hidden="true" className={cn("absolute left-[21px] w-[10px] bg-white lg:hidden", i === 0 ? "-top-8" : "top-0", i === parts.length - 1 ? "bottom-1/2" : "bottom-0")} />
                <span aria-hidden="true" className="relative h-[52px] w-[52px] shrink-0 rounded-full border-[6px] border-white lg:h-[72px] lg:w-[72px] lg:border-[8px]" style={{ backgroundColor: p.color }} />
                <div className="min-w-0">
                  <h3 className="font-display text-2xl font-bold leading-tight">{p.name}</h3>
                  <p className="mt-1 text-lg leading-snug">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <Panel tone="violet" className="mt-14">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:items-center">
            <div>
              <h3 className="font-display text-3xl font-extrabold leading-tight">Get MKStack</h3>
              <p className="mt-3 text-lg leading-relaxed">Add it to your collection, create a project, and tell Dork what to build.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Pill to={MKSTACK_URL} look="yellow">Get MKStack <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
                <Pill to="/mkstack" look="white">About MKStack</Pill>
              </div>
            </div>
            <Terminal>
              <Say>Add MKStack to your collection:</Say>
              <Cmd><span className="break-all">$ stacks add {MKSTACK_NADDR}</span></Cmd>
              <Say>Create a new project:</Say>
              <Cmd>$ stacks mkstack</Cmd>
              <Say>Tell Dork what to build:</Say>
              <div>"Please build a NIP-28 group chat app with Nostr login"</div>
            </Terminal>
          </div>
        </Panel>
      </Band>

      <Band tone="yellow">
        <Heading title="Install, build, deploy">
          <p>You install the command line tool once. After that, any template is one short command away.</p>
        </Heading>
        <StepLine
          className="mt-14 md:[&_h3]:mt-1"
          steps={[
            {
              mark: "1",
              color: "#ff4f98",
              title: "Install and add",
              body: (
                <>
                  <p>Install the Stacks CLI, then add a template by its naddr, the address it has on Nostr.</p>
                  <Terminal className="mt-4">
                    <Cmd>$ npm install -g @getstacks/stacks</Cmd>
                    <Cmd>$ stacks add [naddr]</Cmd>
                    <Cmd>$ stacks list</Cmd>
                  </Terminal>
                </>
              ),
            },
            {
              mark: "2",
              color: "#19e0ea",
              title: "Run and build",
              body: (
                <>
                  <p>Run a stack to create a project where you are. Then ask Dork for the features you want.</p>
                  <Terminal className="mt-4">
                    <Cmd>$ stacks [alias]</Cmd>
                    <Say>Enter project name: my-app</Say>
                    <div className="text-soap-cyan">&lt;o_o&gt; Dork: What do you need?</div>
                  </Terminal>
                </>
              ),
            },
            {
              mark: "3",
              color: "#a6db3c",
              title: "Deploy",
              body: (
                <>
                  <p>Check it on your computer, then publish it through NostrDeploy.com with one more command.</p>
                  <Terminal className="mt-4">
                    <Cmd>$ npm run dev</Cmd>
                    <Cmd>$ npm run deploy</Cmd>
                    <div className="text-soap-cyan">Deployed to nostrdeploy.com!</div>
                  </Terminal>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band tone="mist">
        <Heading title="Community stacks">
          <p>There are templates for simple websites, complex applications, and even game ROMs.</p>
        </Heading>
        <div className="mt-12"><FeaturedStacks /></div>
      </Band>

      <Band tone="pink">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <Heading title="Censorship-resistant templates">
              <p>
                Stacks are published as Nostr events, so they're copied across many servers. They stay
                available, go wherever Nostr goes, and can't be removed by a company. The Stacks Protocol says what's in one.
              </p>
            </Heading>
            <dl className="mt-10 space-y-6">
              {files.map((f) => (
                <div key={f.name} className="grid gap-x-8 gap-y-1 sm:grid-cols-[220px_minmax(0,1fr)]">
                  <dt className="font-mono text-2xl font-bold">{f.name}</dt>
                  <dd className="text-lg leading-relaxed">{f.body}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Panel tone="white" className="self-end">
            <h3 className="font-display text-3xl font-extrabold leading-tight">Publish your own</h3>
            <Terminal className="mt-5">
              <Say>Create your stack.json:</Say>
              <Cmd>$ stacks init</Cmd>
              <Say>Publish to Nostr:</Say>
              <Cmd>$ stacks publish</Cmd>
            </Terminal>
            <Pill to="https://getstacks.dev/publish" className="mt-6">Publish your stack <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
          </Panel>
        </div>
      </Band>

      <Band>
        <Heading title="Choose your AI provider">
          <p>Dork works with several AI providers. You set yours up from the command line.</p>
        </Heading>
        <Terminal className="mt-8 max-w-2xl">
          <Cmd>$ stacks configure</Cmd>
          <Say>Choose "AI Provider" and follow the prompts</Say>
        </Terminal>
        <ul className="mt-10 border-t-[6px] border-soap-ink text-lg leading-snug">
          {providers.map((p) => (
            <li key={p.name} className="grid gap-x-8 gap-y-1 border-b-[6px] border-soap-ink py-6 md:grid-cols-3 md:items-baseline">
              <h3 className="font-display text-3xl font-extrabold">{p.name}</h3>
              <p>{p.what}</p>
              <p>{p.how}</p>
            </li>
          ))}
        </ul>
        <Pills><Pill to="https://getstacks.dev/docs/providers" look="line">See all the providers <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill></Pills>
      </Band>

      <ConnectsTo id="stacks" tone="blue">
        <p>
          Stacks installs MKStack, and MKStack brings two more of our projects along:{" "}
          <TextLink to="/tools/nostrify">Nostrify</TextLink>, the library that handles relays, storage, and
          signing, and <TextLink to="/tools/nostrbook">Nostrbook</TextLink>, the documentation its AI agent
          reads. <TextLink to="/ecosystem">See the whole map</TextLink>.
        </p>
      </ConnectsTo>

      <Band tone="cyan">
        <Heading title="Browse and publish stacks" size="xl">
          <p>Stacks is open source, and the templates live on Nostr.</p>
        </Heading>
        <Pills>
          <Pill to="https://getstacks.dev/">Explore Stacks <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
          <Pill to={MKSTACK_URL} look="line">Try MKStack</Pill>
        </Pills>
      </Band>

      <Band className="py-10 sm:py-14">
        <SupportCard />
      </Band>
    </Layout>
  );
}
