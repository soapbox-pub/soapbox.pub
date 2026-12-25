import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Panel, Pill } from "@/components/site";
import { PageHero } from "@/components/network/PageHero";
import { NetworkField, type FieldEdge, type FieldNode } from "@/components/network/NetworkField";
import { useSEO } from "@/hooks/useSEO";
import { transparencyReports, OCE_URL } from "@/lib/transparencyReports";

const AGORA_DONATE_URL = 'https://agora.spot/naddr1qvzqqqyygupzq7q6z5ns2hm5c8msyv83qwzxpxe52j8c4d4q5m92wsp9sflelkh9qqx8getpd5khxmmpwp3x77q6va4q9';

const funders = [
  {
    name: "OpenSats",
    href: "https://opensats.org/",
    logo: "/assets/logos/opensats-logo-soapbox.png",
    body: "Funds core development of Ditto, Nostrify, Shakespeare, and the broader Soapbox ecosystem through ongoing grants.",
  },
  {
    name: "And Other Stuff (AOS)",
    href: "https://andotherstuff.org/",
    logo: "/assets/logos/aos-andotherstuff-logo-soapbox.png",
    body: "Our fiscal sponsor. AOS is a collective of open source developers building freedom technology. Donations to Soapbox are made through AOS via Open Collective Europe.",
  },
  {
    name: "Human Rights Foundation",
    href: "https://hrf.org/",
    logo: "/assets/logos/hrf-humanrightsfoudnation-logo.png",
    body: "Supports our work building censorship-resistant tools for activists, journalists, and communities under authoritarian regimes.",
  },
];

const nodes: FieldNode[] = [
  { id: "f1", x: 30, y: 420, r: 60, color: "#ffd234" },
  { id: "f2", x: 930, y: 120, r: 70, color: "#ff4f98" },
  { id: "opensats", x: 230, y: 160, r: 120, color: "#ffffff", icon: funders[0].logo, iconScale: 0.72, label: "OpenSats", href: funders[0].href },
  { id: "aos", x: 690, y: 170, r: 112, color: "#ffffff", icon: funders[1].logo, iconScale: 0.66, label: "And Other Stuff", href: funders[1].href },
  { id: "hrf", x: 750, y: 580, r: 118, color: "#ffffff", icon: funders[2].logo, iconScale: 0.72, label: "Human Rights Foundation", href: funders[2].href },
  { id: "people", x: 210, y: 660, r: 112, color: "#a6db3c", label: "Individual donors", inside: <span className="px-[1cqw] text-center font-display text-[4.6cqw] font-extrabold leading-none text-soap-ink">Donors</span> },
  { id: "soapbox", x: 480, y: 420, r: 142, color: "#0668c4", icon: "/assets/network/soapbox.svg", iconScale: 0.56 },
];
const edges: FieldEdge[] = [
  { a: "f1", b: "opensats", far: true },
  { a: "f2", b: "aos", far: true },
  { a: "opensats", b: "soapbox" },
  { a: "aos", b: "soapbox" },
  { a: "hrf", b: "soapbox" },
  { a: "people", b: "soapbox" },
];

export default function Transparency() {
  useSEO({
    title: 'Funding Transparency - Soapbox',
    description: 'Soapbox is funded by grants and donations, not ads or data sales. See how we are funded, who supports us, and read our quarterly grant reports.',
    type: 'website',
    image: '/assets/og/transparency.jpg',
    keywords: 'soapbox funding, transparency, open source funding, grants, donations, opensats',
  });

  return (
    <Layout>
      <PageHero
        tone="blue"
        title="How we're funded"
        actions={<><Pill to="#donate">Donate</Pill><Pill to="#reports" look="white">Read the reports</Pill></>}
        art={<NetworkField width={960} height={820} nodes={nodes} edges={edges} lineWidth={30} lively labels labelClassName="text-[11px] sm:text-base" />}
      >
        <p>By grants from nonprofit organizations and by donations. We make no income from our users or our apps.</p>
      </PageHero>

      <Band>
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <Heading title="Our funders">
            <p>
              There are no ads, no data sales, no venture capital, and no shareholders. We're working toward
              establishing a 501(c)(3) nonprofit.
            </p>
          </Heading>
          <ul className="space-y-10">
            {funders.map((f) => (
              <li key={f.name} className="grid gap-x-8 gap-y-4 sm:grid-cols-[200px_minmax(0,1fr)] sm:items-center">
                <a href={f.href} target="_blank" rel="noopener noreferrer" className="flex h-32 items-center rounded-[1.5rem] bg-soap-mist p-6 outline-none transition-colors hover:bg-soap-yellow focus-visible:bg-soap-yellow">
                  <img src={f.logo} alt="" loading="lazy" className="max-h-full w-full object-contain" />
                </a>
                <div>
                  <h3 className="font-display text-2xl font-bold">{f.name}</h3>
                  <p className="mt-1 text-lg leading-relaxed">{f.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      <Band tone="yellow" id="donate" className="scroll-mt-16">
        <Heading title="Donate to Soapbox" />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <Panel tone="white" className="flex flex-col items-start lg:p-10">
            <h3 className="font-display text-3xl font-extrabold leading-tight">Dollars and euros</h3>
            <p className="mb-7 mt-3 text-lg leading-relaxed">
              Support Soapbox through our fiscal sponsor, AOS, on Open Collective Europe. You can give once or
              set up a recurring contribution.
            </p>
            <Pill to={OCE_URL} className="mt-auto">Open Collective</Pill>
          </Panel>
          <Panel tone="orange" className="flex flex-col items-start lg:p-10">
            <h3 className="font-display text-3xl font-extrabold leading-tight">Bitcoin</h3>
            <p className="mb-7 mt-3 text-xl font-bold leading-relaxed">
              Send Bitcoin to Soapbox through Agora, our own donation platform. Donations go from your wallet to ours with no custodian.
            </p>
            <Pill to={AGORA_DONATE_URL} look="white" className="mt-auto">Donate on Agora</Pill>
          </Panel>
        </div>
      </Band>

      <Band id="reports" className="scroll-mt-16">
        <Heading title="Grant reports">
          <p>We publish our grant reports so you can see exactly what we're building with the funds we receive.</p>
        </Heading>
        <ol className="mt-12 max-w-4xl">
          {transparencyReports.map((r, i) => (
            <li key={r.slug} className="relative">
              {i < transparencyReports.length - 1 && <span aria-hidden="true" className="absolute bottom-[-1rem] left-[15px] top-6 w-[10px] bg-soap-blue" />}
              <Link to={`/transparency/${r.slug}`} className="group relative block pb-9 pl-16 outline-none">
                <span aria-hidden="true" className="absolute left-0 top-0 h-10 w-10 rounded-full border-[8px] border-soap-blue bg-white transition-colors group-hover:bg-soap-yellow group-focus-visible:bg-soap-yellow" />
                <span className="flex items-center gap-2 font-display text-2xl font-bold leading-tight group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4 group-focus-visible:underline">
                  {r.dateRange}
                  <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                </span>
                <span className="mt-1 block text-lg leading-relaxed">{r.summary}</span>
              </Link>
            </li>
          ))}
        </ol>
      </Band>
    </Layout>
  );
}
