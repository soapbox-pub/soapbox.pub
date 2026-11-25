import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useSEO } from '@/hooks/useSEO';
import { Mail, ShieldCheck } from 'lucide-react';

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
    image: '/og-image-v2.png',
    keywords: 'soapbox security, bug bounty, vulnerability disclosure, responsible disclosure, bitcoin bug bounty, nostr security',
  });

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">

        {/* Hero */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-4xl mx-auto text-center">
            <ShieldCheck className="h-12 w-12 text-azure mx-auto mb-6" />
            <h1 className="text-5xl md:text-6xl font-bold font-display text-gray-900 mb-6">
              Security
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Found a vulnerability? Tell us privately so we can fix it.
            </p>
            <Button size="lg" className="bg-azure hover:bg-azure-600 text-white mt-8" asChild>
              <a href={`mailto:${SECURITY_EMAIL}`}>
                <Mail className="h-5 w-5" />
                {SECURITY_EMAIL}
              </a>
            </Button>
          </div>
        </section>

        {/* What we pay for */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold font-display text-gray-900 mb-6">
              Bounties
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {tiers.map((tier) => (
                <Card key={tier.amount}>
                  <CardContent className="p-6">
                    <h3 className="font-bold font-display text-azure text-4xl mb-2">{tier.amount}</h3>
                    <p className="text-gray-600">{tier.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="text-gray-600 mt-4">Bounties are paid in Bitcoin, up to the amounts shown.</p>
          </div>
        </section>

        {/* Rules */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold font-display text-gray-900 mb-6">
              Rules
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-600 text-lg">
              {rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Out of scope */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold font-display text-gray-900 mb-6">
              Out of Scope
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-600 text-lg">
              {outOfScope.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* What to include */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold font-display text-gray-900 mb-6">
              What to Include
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-600 text-lg">
              {include.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

      </div>
    </Layout>
  );
}
