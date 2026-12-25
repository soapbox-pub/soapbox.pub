import { Lock, Mail } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Pill } from "@/components/site";
import { PageHero } from "@/components/network/PageHero";
import { NetworkField, type FieldEdge, type FieldNode } from "@/components/network/NetworkField";
import { useSEO } from "@/hooks/useSEO";
import { cn } from "@/lib/utils";

// A private line between whoever found the bug and us.
const heroNodes: FieldNode[] = [
  { id: "f1", x: 60, y: 130, r: 60, color: "#7c52e0" },
  { id: "f2", x: 900, y: 610, r: 80, color: "#19e0ea" },
  { id: "you", x: 220, y: 430, r: 138, color: "#ff4f98", rim: true, inside: <span className="font-display text-[8cqw] font-extrabold text-soap-ink">You</span> },
  { id: "lock", x: 500, y: 330, r: 88, color: "#ffd234", rim: true, inside: <Lock className="h-1/2 w-1/2 text-soap-ink" strokeWidth={2.75} aria-hidden="true" /> },
  { id: "us", x: 770, y: 230, r: 138, color: "#0668c4", icon: "/assets/network/soapbox.svg", iconScale: 0.56 },
];
const heroEdges: FieldEdge[] = [
  { a: "f1", b: "you", far: true },
  { a: "f2", b: "us", far: true },
  { a: "you", b: "lock" },
  { a: "lock", b: "us" },
];

const SECURITY_EMAIL = 'security@soapbox.pub';

const tiers = [
  { amount: '$1,000', label: 'Private key or wallet theft' },
  { amount: '$500', label: 'Impersonating users or getting paid services free' },
  { amount: '$0', label: 'Everything else' },
];

const rules = [
  'First valid report only.',
  'One bounty per person per quarter, unless both are critical.',
  'Test the live service or latest main.',
  'Proof in the email body, not attachments.',
  'No disclosure deadlines.',
];

const outOfScope = [
  'Behavior that works as designed.',
  'Findings with no demonstrated impact.',
  'Email and DNS configuration.',
  'Denial of service and rate limits.',
  "Attacks that need privileged access or the victim's prior approval.",
  'Legacy or unmaintained projects.',
  'Unverified scanner or AI output.',
];

const include = [
  'Project and version or URL.',
  'The issue and its impact.',
  'Steps to reproduce.',
  'How to credit you.',
];

export default function Security() {
  useSEO({
    title: 'Security and Bug Bounty - Soapbox',
    description: 'Report security vulnerabilities in Soapbox software to security@soapbox.pub. We pay bounties in Bitcoin, up to $1,000 for private key or wallet theft.',
    type: 'website',
    image: '/assets/og/security.jpg',
    keywords: 'soapbox security, bug bounty, vulnerability disclosure, responsible disclosure, bitcoin bug bounty, nostr security',
  });

  const list = "mt-6 list-disc space-y-3 pl-6 text-xl leading-relaxed marker:text-soap-pink";

  return (
    <Layout>
      <PageHero
        tone="ink"
        title="Security"
        actions={<Pill to={`mailto:${SECURITY_EMAIL}`} look="yellow"><Mail className="h-5 w-5" aria-hidden="true" /> {SECURITY_EMAIL}</Pill>}
        art={<NetworkField width={960} height={700} nodes={heroNodes} edges={heroEdges} farLine="#4a3566" lineWidth={32} lively />}
      >
        <p>Found a vulnerability? Tell us privately so we can fix it.</p>
      </PageHero>

      <Band tone="yellow">
        <Heading title="Bounties">
          <p>Bounties are paid in Bitcoin, up to the amounts shown.</p>
        </Heading>
        <ul className="relative mt-14 grid gap-8 md:grid-cols-3 md:items-center">
          <li aria-hidden="true" className="absolute left-[16%] right-[16%] top-1/2 hidden h-[20px] -translate-y-1/2 bg-white md:block" />
          {tiers.map((t, i) => (
            <li
              key={t.amount}
              className={cn(
                "relative mx-auto flex aspect-square w-full flex-col items-center justify-center rounded-full border-[14px] border-white px-9 text-center",
                ["max-w-[340px] bg-soap-pink", "max-w-[310px] bg-soap-cyan", "max-w-[270px] bg-soap-lime"][i],
              )}
            >
              <span className="font-display text-6xl font-extrabold leading-none lg:text-7xl">{t.amount}</span>
              <span className="mt-3 text-lg font-bold leading-tight">{t.label}</span>
            </li>
          ))}
        </ul>
      </Band>

      <Band>
        <div className="grid gap-x-16 gap-y-14 md:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Rules</h2>
            <ul className={list}>{rules.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
          <div>
            <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">What to include</h2>
            <ul className={list}>{include.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
        </div>
      </Band>

      <Band tone="mist">
        <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Out of scope</h2>
        <ul className={cn(list, "md:columns-2 md:gap-16")}>{outOfScope.map((r) => <li key={r} className="break-inside-avoid">{r}</li>)}</ul>
      </Band>
    </Layout>
  );
}
