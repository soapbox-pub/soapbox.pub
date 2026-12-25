import { Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Band, Heading, Pill, Pills, TextLink } from "@/components/site";
import { PageHero } from "@/components/network/PageHero";
import { NetworkField, type FieldEdge, type FieldNode } from "@/components/network/NetworkField";
import { useSEO } from "@/hooks/useSEO";

const pledges: Array<{ color: string; ink?: boolean; title: string; body: string; links: Array<{ to: string; label: string }> }> = [
  {
    color: "#0a8cf0",
    title: "Open source software",
    body: "All of our work intended for public consumption is released as open source, freely licensed software. Anyone can view, modify, audit, and distribute our code. There are no black boxes, no proprietary lock-in, and no hidden surveillance.",
    links: [
      { to: "https://gitlab.com/soapbox-pub", label: "View our code" },
      { to: "/blog/our-stance-on-ai", label: "Our stance on AI" },
      { to: "/blog/free-software-free-societies", label: "Free software, free societies" },
    ],
  },
  {
    color: "#7c52e0",
    title: "Decentralized protocols",
    body: "We build exclusively on decentralized protocols like Nostr and ActivityPub. We reject centralized platforms that concentrate power in corporate hands. We consider decentralization a moral imperative, because it's how people keep control.",
    links: [
      { to: "/blog/nostr101", label: "Nostr 101" },
      { to: "/blog/comparing-protocols", label: "Comparing protocols" },
      { to: "/blog/future-is-decentralized", label: "The future is decentralized" },
    ],
  },
  {
    color: "#a6db3c",
    ink: true,
    title: "Never selling user data",
    body: "Your data is yours. We will never sell, trade, or exploit user data for profit. We're here to provide valuable tools and services, and surveillance has no part in how we fund them.",
    links: [
      { to: "/transparency", label: "How we're funded" },
      { to: "/blog/future-is-decentralized", label: "The future is decentralized" },
    ],
  },
  {
    color: "#ed4c18",
    title: "Fighting government censorship",
    body: "We build tools that resist censorship from any authority. Free speech is not negotiable. We will not implement backdoors, comply with unjust takedown requests, or compromise our users' ability to communicate freely.",
    links: [
      { to: "/blog/agora-connecting-freedom-fighters", label: "Agora: connecting freedom fighters" },
      { to: "/blog/building-freedom-first-communities", label: "Building freedom-first communities" },
    ],
  },
  {
    color: "#ff4f98",
    ink: true,
    title: "Resisting corporate control",
    body: "Digital resources should not be controlled by corporations seeking to maximize profit at users' expense. We reject extractive business models, walled gardens, and artificial scarcity.",
    links: [
      { to: "/blog/comparing-protocols", label: "Comparing protocols" },
      { to: "/blog/nostr101", label: "Nostr 101" },
    ],
  },
  {
    color: "#19e0ea",
    ink: true,
    title: "Staying independent",
    body: "We will never sell our products or company to any entity that does not share and uphold these commitments. Our mission is not for sale. We would rather shut down than compromise our principles for profit.",
    links: [
      { to: "/about", label: "About Soapbox" },
      { to: "/get-involved", label: "Get involved" },
    ],
  },
];

const spots: Array<[number, number, string]> = [
  [215, 165, "Open source"],
  [560, 105, "Decentralized"],
  [835, 330, "Private"],
  [740, 660, "Uncensored"],
  [390, 715, "Not corporate"],
  [105, 470, "Independent"],
];
const heroNodes: FieldNode[] = [
  ...spots.map(([x, y, label], i): FieldNode => ({
    id: label, x, y, r: 98, label, rim: true,
    // Violet would disappear into the page.
    color: pledges[i].color === "#7c52e0" ? "#ffd234" : pledges[i].color,
    inside: <span className="pb-[1cqw] font-display text-[8.5cqw] font-extrabold" style={{ color: pledges[i].ink || i === 1 ? "#1d0f30" : "#ffffff" }}>{i + 1}</span>,
  })),
  { id: "soapbox", x: 480, y: 410, r: 142, color: "#0668c4", icon: "/assets/network/soapbox.svg", iconScale: 0.56 },
];
const heroEdges: FieldEdge[] = spots.map(([, , label]) => ({ a: "soapbox", b: label }));

const reading = [
  { title: "Our stance on AI", body: "How we approach AI with open source principles", to: "/blog/our-stance-on-ai" },
  { title: "Free software, free societies", body: "Why free software matters for a free world", to: "/blog/free-software-free-societies" },
  { title: "The future is decentralized", body: "Why decentralized protocols will win", to: "/blog/future-is-decentralized" },
];

export default function SoftwareEthicsPledge() {
  useSEO({
    title: 'Our Software Ethics Pledge - Soapbox',
    description: 'Soapbox commits to open source software, decentralized protocols, user privacy, and resistance to censorship and corporate control.',
    type: 'website',
    keywords: 'open source, software ethics, decentralization, privacy, censorship resistance, corporate independence'
  });

  return (
    <Layout>
      <PageHero
        tone="violet"
        title="Our software ethics pledge"
        art={<NetworkField width={960} height={840} nodes={heroNodes} edges={heroEdges} lineWidth={28} lively labels labelClassName="text-[11px] sm:text-base" />}
      >
        <p>
          We believe software should serve people. This pledge holds us accountable to our community, and to
          the principles of freedom, transparency, and user sovereignty.
        </p>
      </PageHero>

      <Band>
        <Heading title="We commit to" />
        <ol className="mt-14">
          {pledges.map((p, i) => (
            <li key={p.title} className="relative grid grid-cols-[64px_minmax(0,1fr)] gap-x-5 pb-14 last:pb-0 sm:grid-cols-[128px_minmax(0,1fr)] sm:gap-x-10 sm:pb-20">
              {i < pledges.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[27px] top-8 w-[10px] bg-soap-ink sm:left-[55px] sm:w-[18px]" />}
              <span
                aria-hidden="true"
                className="relative flex h-16 w-16 items-center justify-center rounded-full border-[6px] border-soap-ink font-display text-2xl font-extrabold sm:h-32 sm:w-32 sm:border-[12px] sm:text-6xl"
                style={{ backgroundColor: p.color, color: p.ink ? "#1d0f30" : "#ffffff" }}
              >
                {i + 1}
              </span>
              <div className="max-w-3xl pt-2 sm:pt-4">
                <h2 className="font-display text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">{p.title}</h2>
                <p className="mt-4 text-lg leading-relaxed sm:text-xl sm:leading-relaxed">{p.body}</p>
                <p className="mt-4 flex flex-wrap gap-x-7 gap-y-2 text-lg">
                  {p.links.map((l) => <TextLink key={l.to} to={l.to}>{l.label}</TextLink>)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Band>

      <Band tone="mist">
        <Heading size="md" title="Further reading" />
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {reading.map((r) => (
            <li key={r.to}>
              <Link to={r.to} className="block h-full rounded-[2rem] bg-white p-7 outline-none transition-colors hover:bg-soap-yellow focus-visible:bg-soap-yellow">
                <h3 className="font-display text-2xl font-bold leading-tight">{r.title}</h3>
                <p className="mt-2 text-lg leading-snug">{r.body}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Band>

      <Band tone="yellow">
        <Heading title="Take the pledge with us">
          <p>
            We think these principles should be the foundation of all software development. If you're a
            developer, a user, or an organization, come build a more ethical, decentralized future with us.
          </p>
        </Heading>
        <Pills>
          <Pill to="https://gitlab.com/soapbox-pub">View our code</Pill>
          <Pill to="/ecosystem" look="line">See our projects</Pill>
        </Pills>
      </Band>
    </Layout>
  );
}
