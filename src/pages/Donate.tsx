import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { FaBitcoin } from "react-icons/fa6";
import { QRCodeSVG } from "qrcode.react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Panel, Pill, Pills } from "@/components/site";
import { PageHero } from "@/components/network/PageHero";
import { NetworkField, productNode, type FieldEdge, type FieldNode } from "@/components/network/NetworkField";
import { useSEO } from "@/hooks/useSEO";
import { useToast } from "@/hooks/useToast";
import { BTC_ADDRESS } from "@/lib/donations";

const BITCOIN_URI = `bitcoin:${BTC_ADDRESS}`;

const nodes: FieldNode[] = [
  { id: "f1", x: 60, y: 130, r: 60, color: "#ff4f98" },
  { id: "bitcoin", x: 170, y: 420, r: 128, color: "#ff8a1f", label: "Bitcoin", inside: <FaBitcoin className="h-[62%] w-[62%] text-white" aria-hidden="true" /> },
  { id: "soapbox", x: 490, y: 400, r: 142, color: "#0a8cf0", icon: "/assets/network/soapbox.svg", iconScale: 0.56 },
  productNode("din", 740, 130, 88),
  productNode("ditto", 830, 400, 88),
  productNode("armada", 740, 670, 88),
];
const edges: FieldEdge[] = [
  { a: "f1", b: "bitcoin", far: true },
  { a: "bitcoin", b: "soapbox" },
  { a: "soapbox", b: "din" },
  { a: "soapbox", b: "ditto" },
  { a: "soapbox", b: "armada" },
];

export default function Donate() {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  useSEO({
    title: "Donate Bitcoin to Soapbox",
    description: "Donate Bitcoin to Soapbox. Donations pay for free, open source software with no ads and no data sales.",
    type: "website",
    image: "/assets/og/donate.jpg",
    keywords: "donate to soapbox, donate bitcoin, open source donations, soapbox funding",
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(BTC_ADDRESS);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Couldn't copy", description: "Select the address and copy it by hand.", variant: "destructive" });
    }
  };

  return (
    <Layout>
      <PageHero
        tone="yellow"
        title="Donate to Soapbox"
        actions={<><Pill to="#bitcoin">Give Bitcoin</Pill><Pill to="/transparency" look="white">How we're funded</Pill></>}
        art={<NetworkField width={960} height={800} nodes={nodes} edges={edges} farLine="rgba(0,0,0,0.28)" activeLine="#0a8cf0" lineWidth={30} lively labels labelClassName="text-sm sm:text-base" />}
      >
        <p>We make free, open source software with no ads and no data sales. Grants and donations pay for the work.</p>
      </PageHero>

      <Band id="bitcoin" className="scroll-mt-16">
        <Panel tone="mist" className="grid items-center gap-x-14 gap-y-8 md:grid-cols-[auto_minmax(0,1fr)] lg:p-12">
          <div className="justify-self-start rounded-[1.75rem] bg-white p-5">
            <QRCodeSVG value={BITCOIN_URI} size={256} level="M" title="QR code for our Bitcoin address" className="h-56 w-56 lg:h-64 lg:w-64" />
          </div>
          <div>
            <Heading title="Give Bitcoin" size="md">
              <p>Scan the code with your wallet, or copy the address. Send on the Bitcoin network, because this address doesn't take Lightning payments.</p>
            </Heading>
            <p className="mt-6 select-all break-all font-mono text-lg font-medium leading-relaxed sm:text-xl">{BTC_ADDRESS}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={copy}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-full border-[3px] border-soap-ink bg-soap-ink px-6 font-display text-lg font-bold text-white outline-none transition-colors hover:border-soap-yellow hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-soap-yellow"
              >
                {copied ? <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" /> : <Copy className="h-5 w-5" strokeWidth={3} aria-hidden="true" />}
                <span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
              </button>
              <Pill to={BITCOIN_URI} look="line">Open in wallet</Pill>
            </div>
          </div>
        </Panel>
      </Band>

      <Band tone="blue">
        <Heading title="What we build">
          <p className="text-2xl leading-snug">Our grant reports list the work we've done, one quarter at a time.</p>
        </Heading>
        <Pills><Pill to="/transparency#reports" look="white">Read the reports</Pill></Pills>
      </Band>
    </Layout>
  );
}
