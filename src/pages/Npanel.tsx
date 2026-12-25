import { ArrowUpRight, FolderKey, Globe, HardDrive, Link2, LockKeyhole, Server, Undo2, Users } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Panel, Pill, Pills, StepLine, TextLink } from "@/components/site";
import { ConnectsTo } from "@/components/network/Connections";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AppCity } from "@/components/npanel/AppCity";
import { Benchmark } from "@/components/npanel/Benchmark";
import { BillStack } from "@/components/npanel/BillStack";
import { BugArcade } from "@/components/npanel/BugArcade";
import { COMMUNITY_APPS } from "@/components/npanel/communityApps";
import { DashboardTour } from "@/components/npanel/DashboardTour";
import { HomeTunnel } from "@/components/npanel/HomeTunnel";
import { Install } from "@/components/npanel/Install";
import { LaunchPad } from "@/components/npanel/LaunchPad";
import { TrafficRush } from "@/components/npanel/TrafficRush";
import { useSEO } from "@/hooks/useSEO";
import { cn } from "@/lib/utils";

/** npanel source, releases, and docs. */
const SOURCE_URL = "https://gitworkshop.dev/soapbox.pub/npanel";

/** NIP-5A, the nsite spec. */
const NIP5A_URL = "https://github.com/nostr-protocol/nips/blob/master/5A.md";

const NPANEL_OG_IMAGE = "/assets/og/npanel.jpg";

/** Shown on the page and repeated in the FAQPage structured data. */
const NPANEL_FAQ: Array<{ question: string; answer: string }> = [
  {
    question: "What is npanel?",
    answer:
      "npanel is free software that turns one Linux server into a home for all your websites and web apps. You point your domains at the server and pick a site for each one in the dashboard. npanel downloads the files, keeps them on its own disk, and serves them over HTTPS.",
  },
  {
    question: "Do I need to be a system administrator?",
    answer:
      "You need to rent a Linux server, add a DNS record, and paste a few commands. After that, you add sites, teammates, and settings in the dashboard, and most changes take effect without a restart.",
  },
  {
    question: "How big a server do I need?",
    answer:
      "npanel used 35 MB of memory while serving pages in our load test, and 119 MB after a burst of analytics events. Memory grows with your traffic and your number of sites. A small server is enough to start with, and disk space is the main limit on how many sites fit.",
  },
  {
    question: "Can npanel run apps with a backend or a database?",
    answer:
      "npanel serves websites and apps that run in the browser. When an app needs its own server program or database, run that program on any computer and connect it to your domain with npanel tunnel. The computer needs no public address or open port.",
  },
  {
    question: "How do I publish a site?",
    answer:
      "Press Deploy in Shakespeare, or publish a folder with nsyte (nsyte deploy ./dist), ngit, or DinOS. Then add the site in npanel and point your domain at the server. npanel spots each later update and puts it live, with nothing to configure.",
  },
  {
    question: "What is an nsite?",
    answer:
      "An nsite is a website published on Nostr, an open network (NIP-5A). Your files are stored on Blossom servers, and a list signed with your key says which file goes where. Whoever holds the key controls the site, and any gateway that supports the standard can serve it.",
  },
  {
    question: "What happens if a deploy fails?",
    answer:
      "The previous version keeps serving. A version goes live once every file has been downloaded. Failed deploys are retried, and each version has a log that says which file failed, which servers were tried, and why.",
  },
  {
    question: "What happens if the relays or Blossom servers go down?",
    answer:
      "Your sites stay up. npanel serves every file from its own disk, so visitors don't depend on the relays and Blossom servers the files came from. New deploys wait until those are back.",
  },
  {
    question: "Do I need a reverse proxy?",
    answer:
      "No. npanel can get certificates from Let's Encrypt and serve HTTPS itself. A Caddyfile and a Docker Compose setup with Caddy are included if you prefer a proxy.",
  },
  {
    question: "Is npanel free?",
    answer:
      "Yes. npanel is free and open source under the AGPL-3.0 license, and you pay for the server you run it on. Releases are Linux packages and static binaries for x86_64 and aarch64 with the dashboard built in.",
  },
];

/** Read from each company's pricing page on December 25, 2026. */
const PRICES = [
  { name: "Vercel Pro", price: "$20", unit: "a month for each developer", body: "A team of five pays $100 a month, before usage.", source: "https://vercel.com/pricing", color: "bg-white" },
  { name: "Netlify Pro", price: "$20", unit: "a month for 3,000 credits", body: "Each production deploy uses 15 credits, and each gigabyte of traffic uses 20.", source: "https://www.netlify.com/pricing/", color: "bg-white" },
  { name: "npanel", price: "$6", unit: "a month for the server", body: "npanel is free, with no charge for teammates or deploys. The price is DigitalOcean's 1 GB server.", source: "https://www.digitalocean.com/pricing/droplets", color: "bg-soap-green" },
];

const perks = [
  { icon: Undo2, color: "#ffd234", title: "Undo any deploy", body: "npanel keeps the last 20 versions of each site. Roll back to one that worked, or pin a version so nothing changes." },
  { icon: LockKeyhole, color: "#2ee66b", title: "Automatic certificates", body: "Each domain gets HTTPS from Let's Encrypt, renewed before the certificate runs out." },
  { icon: Users, color: "#19e0ea", title: "Teammates included", body: "Add the whole team, and choose which sites each person can manage. A log records each change." },
  { icon: Link2, color: "#ff4f98", title: "Rich link previews", body: "Add a small preview script, and each profile, post, or product gets its own picture and title when shared." },
];

const yours = [
  { icon: Server, color: "#ff8a1f", title: "Your server", body: "Run npanel at any hosting company, or on a machine you own. Change providers whenever you like." },
  { icon: Globe, color: "#19e0ea", title: "Your domains", body: "Put each app at an address with your name on the door, from your main site to tonight's experiment." },
  { icon: FolderKey, color: "#ffd234", title: "Your key", body: "Only the holder of a site's key can publish an update. No company can lock you out of your own app." },
  { icon: HardDrive, color: "#ff4f98", title: "Your files", body: "Your server keeps a full copy of each site, and the open standard lets you move to another gateway any day." },
];

const setup = [
  { mark: "1", color: "#2ee66b", title: "Rent a small server", body: "Pick any Linux server, and point a domain at its address." },
  { mark: "2", color: "#ffd234", title: "Install npanel", body: "Paste the commands below, and set the name of your dashboard." },
  { mark: "3", color: "#19e0ea", title: "Log in with your key", body: "Your Nostr key is your account, so there is no password to make." },
  { mark: "4", color: "#ff4f98", title: "Add your first site", body: "Name the domain and the site. npanel fetches the files and goes live." },
];

/** Circles on a rim, each with what you get. */
function Circles({ items, rim }: { items: typeof perks; rim: string }) {
  return (
    <ul className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-2">
      {items.map(({ icon: Icon, color, title, body }) => (
        <li key={title} className="flex gap-5">
          <span aria-hidden="true" className={cn("flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[6px] text-soap-ink sm:h-20 sm:w-20 sm:border-[7px]", rim)} style={{ backgroundColor: color }}><Icon className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={2.25} /></span>
          <div className="min-w-0">
            <h3 className="font-display text-3xl font-bold leading-tight">{title}</h3>
            <p className="mt-1.5 max-w-md text-lg leading-relaxed">{body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Npanel() {
  useSEO({
    title: "npanel: Host All Your Apps on One Server You Own | Soapbox",
    description:
      "npanel hosts all your sites and AI-built apps from one small server you own, on your own domains. Free and open source, with analytics and crash reports built in.",
    image: NPANEL_OG_IMAGE,
    type: "website",
    keywords:
      "npanel, self-hosted vercel alternative, netlify alternative, host ai generated apps, deploy ai apps, vibe coding hosting, self-hosted static site hosting, host many websites one server, nsite, nsite gateway, nostr website hosting, nip-5a, blossom, nsyte, shakespeare deploy, onion site hosting, soapbox",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "npanel",
      description:
        "Free software that serves all your websites and web apps from one server, with a team dashboard, versioned deploys, HTTPS, analytics, error tracking, tunnels, link previews, and Tor onion services.",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Linux",
      softwareVersion: "0.7.3",
      license: "https://www.gnu.org/licenses/agpl-3.0.html",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      url: "https://soapbox.pub/npanel",
      sameAs: [SOURCE_URL],
      publisher: { "@type": "Organization", name: "Soapbox", url: "https://soapbox.pub" },
    },
    additionalStructuredData: [
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: NPANEL_FAQ.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  });

  return (
    <Layout>
      <section className="overflow-hidden bg-soap-amber text-soap-ink">
        <div className="px-5 pt-10 sm:px-8 sm:pt-12">
          <div className="mx-auto grid max-w-7xl items-end gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <h1 className="text-balance font-display text-[3.1rem] font-extrabold leading-[0.95] tracking-tight sm:text-7xl sm:leading-[0.93] lg:text-[4.25rem] min-[1400px]:text-[5.25rem]">npanel gives your next thousand apps a&nbsp;home</h1>
            <div>
              <p className="max-w-xl text-pretty text-xl font-medium leading-snug sm:text-2xl sm:leading-snug">
                Build as many apps as you can dream up. npanel puts them all online, on your own domains, from one small server that belongs to you.
              </p>
              <Pills className="mt-5">
                <Pill to="#install">Get your own server</Pill>
                <Pill to="#launch" look="white">Watch a launch</Pill>
              </Pills>
            </div>
          </div>
        </div>
        <div className="mt-4 sm:-mt-2"><AppCity /></div>
      </section>

      <section id="launch" className="scroll-mt-16 overflow-hidden bg-soap-blue text-white">
        <div className="relative z-10 px-5 pt-20 sm:px-8 sm:pt-28"><div className="mx-auto max-w-7xl">
          <Heading title="Launch a new app in seconds" size="xl">
            <p>
              Press Deploy in Shakespeare, or publish a folder with one command. npanel copies the files to your server and puts your app on your domain. Updates go live the same way.
            </p>
          </Heading>
        </div></div>
        <div className="mt-6 lg:-mt-[18.5rem]"><LaunchPad /></div>
      </section>

      <Band>
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Heading title="3,400 sites on one npanel" size="xl">
            <p>
              On <TextLink to="/shakespeare">Shakespeare</TextLink>, anyone can build an app by describing an idea to AI. The apps they publish at shakespeare.wtf all live on a single npanel, which counted 3,400 sites from 540 authors in December 2026.
            </p>
            <p className="mt-4">Here are {COMMUNITY_APPS.length} of them. Pick one and play.</p>
          </Heading>
          <ul className="grid grid-cols-7 gap-2 sm:gap-4">
            {COMMUNITY_APPS.map((a, i) => (
              <li key={a.domain}>
                <a
                  href={`https://${a.domain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={a.name}
                  aria-label={a.name}
                  className={cn("flex aspect-square items-center justify-center rounded-full border-[3px] outline-none transition-transform hover:scale-110 focus-visible:ring-4 focus-visible:ring-soap-blue sm:border-[6px]", a.dark ? "bg-soap-ink" : "bg-white")}
                  style={{ borderColor: ["#ff4f98", "#ffd234", "#19e0ea", "#ff8a1f", "#2ee66b", "#7c52e0", "#0a8cf0", "#a6db3c"][(i * 3) % 8] }}
                >
                  <img src={a.icon} alt="" loading="lazy" className="h-[62%] w-[62%] rounded-[24%] object-contain" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      <Band tone="yellow">
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <Heading title="Trade a stack of bills for one small server" size="xl">
            <p>
              Hosting companies charge for each seat, each deploy, and each gigabyte. npanel costs nothing, so you rent one small server and fill it with apps.
            </p>
          </Heading>
          <BillStack />
        </div>
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {PRICES.map((p) => (
            <li key={p.name} className={cn("rounded-[2rem] p-6 sm:p-7", p.color)}>
              <h3 className="font-display text-2xl font-bold">{p.name}</h3>
              <p className="mt-2 font-display text-6xl font-extrabold tracking-tight">{p.price}</p>
              <p className="mt-1 font-display text-xl font-bold leading-tight">{p.unit}</p>
              <p className="mt-3 text-lg leading-snug">{p.body} <TextLink to={p.source}>See the price list</TextLink></p>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-4xl text-lg">Prices checked December 25, 2026. Vercel and Netlify also run server functions and a global network of servers, and both have free plans for smaller projects.</p>
      </Band>

      <section className="overflow-hidden bg-soap-cyan text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28"><div className="mx-auto max-w-7xl">
          <Heading title="Go viral on a tiny server" size="xl">
            <p>
              Your app could hit the front page tonight. npanel served 41,549 pages a second on two processor cores, faster than nginx and Caddy in our test.
            </p>
          </Heading>
        </div></div>
        <div className="mt-6"><TrafficRush /></div>
        <div className="bg-white px-5 py-16 sm:px-8 sm:py-20">
          <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <Benchmark />
            <div>
              <h3 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Requests per second</h3>
              <p className="mt-4 text-lg leading-relaxed">
                Each server sent the same home page (gzip, 8.5 KB) from the same two cores of a Ryzen 7 5850U. We used oha with 64 connections over HTTP/1.1, and took the median of three 10-second rounds. nginx ran 4 workers with sendfile and gzip_static, and Caddy 2.11.7 served precompressed files.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Band tone="pink">
        <Heading title="Squash crashes down to the line of code" size="xl">
          <p>
            Browsers report a crash as scrambled code. npanel already has your source maps, so you see the real file, the real line, and how many visitors got hit. Hand that to your AI, and ship the fix.
          </p>
        </Heading>
        <div className="mt-10"><BugArcade /></div>
      </Band>

      <Band tone="mist">
        <Heading title="Run all your apps from one dashboard" size="xl">
          <p>
            Launch a site, check your numbers, and bring in teammates from the same screen, whether you have one app or hundreds.
          </p>
        </Heading>
        <div className="mt-10"><DashboardTour /></div>
        <p className="mt-4 text-lg">Example numbers.</p>
        <Circles items={perks} rim="border-white" />
      </Band>

      <Band tone="lime">
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <Heading title="Run a business from your laptop" size="xl">
              <p>
                Some apps need a database or a server program. Keep yours running on a computer at home, and one command connects that computer to your domain. You don't need a public address or an open port.
              </p>
            </Heading>
            <Panel tone="ink" className="mt-8 max-w-xl overflow-x-auto !rounded-[1.5rem] !p-5 font-mono text-[15px] sm:text-base">
              <p className="whitespace-pre"><span className="text-soap-amber">$ </span>npanel tunnel panel.example.com 8080</p>
            </Panel>
          </div>
          <HomeTunnel />
        </div>
      </Band>

      <Band tone="ink">
        <Heading title="Control your stack, ship fast" size="xl">
          <p>
            Other hosts rent you a room and keep the master key. With npanel, you own the building.
          </p>
        </Heading>
        <Circles items={yours} rim="border-white" />
      </Band>

      <Band tone="amber" id="install" className="scroll-mt-16">
        <Heading title="Launch your own server tonight" size="xl">
          <p>
            npanel installs like any other Linux program. Copy the commands, or hand them to your AI and let Claude or Din do the typing.
          </p>
        </Heading>
        <StepLine steps={setup} className="mt-12" />
        <div className="mt-14"><Install /></div>
        <Pills>
          <Pill to={SOURCE_URL}>Get npanel <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
          <Pill to="https://github.com/soapbox-pub/npanel/blob/main/docs/deployment.md" look="white">Read the setup guide</Pill>
        </Pills>
      </Band>

      <Band inner="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <Heading title="Frequently asked questions" />
        <Accordion type="single" collapsible defaultValue="0">
          {NPANEL_FAQ.map((item, i) => (
            <AccordionItem key={item.question} value={String(i)}>
              <AccordionTrigger className="gap-4 py-5 text-left text-xl sm:text-2xl">{item.question}</AccordionTrigger>
              <AccordionContent className="max-w-2xl pb-6">{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Band>

      <ConnectsTo id="npanel" tone="blue" />

      <Band tone="yellow">
        <Heading title="Give your next app a home" size="xl">
          <p>
            npanel is free and open source under the AGPL-3.0, built by Soapbox on{" "}
            <TextLink to={NIP5A_URL}>NIP-5A</TextLink>, the open standard for websites on Nostr.
          </p>
        </Heading>
        <Pills>
          <Pill to={SOURCE_URL}>Get npanel <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
          <Pill to="https://shakespeare.diy" look="white">Build an app with Shakespeare</Pill>
        </Pills>
      </Band>
    </Layout>
  );
}
