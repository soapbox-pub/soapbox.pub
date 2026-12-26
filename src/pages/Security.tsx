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

const rules = [
  'Report privately by email. Please keep the details out of public issues, pull requests, and posts until a fix is out.',
  'Use only your own accounts and test data. Stop if you reach somebody else\'s.',
  "Don't damage data, disrupt a service, or ask for payment in exchange for details.",
  'Test the live service or latest main, and confirm the problem yourself before you write.',
  'Put the proof in the email body, not in attachments.',
];

const outOfScope = [
  'Behavior that works as designed.',
  'Findings with no demonstrated impact.',
  'Email and DNS configuration.',
  'Denial of service and rate limits.',
  "Attacks that need privileged access or the victim's prior approval.",
  'Legacy or unmaintained projects.',
  'Unverified output from a scanner or an AI tool.',
];

const include = [
  'Project and version or URL.',
  'The issue and its impact.',
  'Steps to reproduce.',
  'How to credit you.',
];

export default function Security() {
  useSEO({
    title: 'Security: Report a Vulnerability - Soapbox',
    description: 'Found a security vulnerability in Soapbox software? Report it privately to security@soapbox.pub. We read each report, and may offer a bounty for a particularly severe finding.',
    type: 'website',
    image: '/assets/og/security.jpg',
    keywords: 'soapbox security, report a vulnerability, vulnerability disclosure, responsible disclosure, nostr security',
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
        <p>If you find a vulnerability, email us privately so we can fix the problem. Thank you for helping keep people safe.</p>
      </PageHero>

      <Band tone="yellow">
        <Heading title="Bounties for severe vulnerabilities" size="xl">
          <div className="space-y-4 text-2xl leading-snug">
            <p>We may offer a bounty for a particularly severe vulnerability that is reported ethically, such as a flaw that exposes private keys or lets somebody take another person's money.</p>
            <p>Bounties aren't guaranteed. We decide case by case, based on the real harm a flaw could cause and the quality of the report. Most reports won't receive one.</p>
          </div>
        </Heading>
      </Band>

      <Band>
        <div className="grid gap-x-16 gap-y-14 md:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Ethical reporting</h2>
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
