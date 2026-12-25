import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Pill, Pills, Shot, TextLink } from "@/components/site";
import { ShakespeareMailchimpForm } from "@/components/ShakespeareMailchimpForm";
import { YouTubeEmbed } from "@/components/YouTubeEmbed";
import { DinFace } from "@/components/din/DinFace";
import { Marquee } from "@/components/shakespeare/Marquee";
import { PitchForm } from "@/components/shakespeare/PitchForm";
import { Rehearsal } from "@/components/shakespeare/Rehearsal";
import { Revolve } from "@/components/shakespeare/Revolve";
import { TireShop } from "@/components/shakespeare/TireShop";
import { useSEO } from "@/hooks/useSEO";
import { getAllPostsIncludingResources } from "@/lib/blog/utils";

const APP_URL = "https://shakespeare.diy";
const REPO = "https://gitworkshop.dev/npub10qdp2fc9ta6vraczxrcs8prqnv69fru2k6s2dj48gqjcylulmtjsg9arpj/shakespeare";
const clone = (repo: string) => `${APP_URL}/clone?url=${encodeURIComponent(repo)}`;

/** Only templates whose code still opens in Shakespeare. */
const templates = [
  { name: "Restaurant", image: "restaurant", id: "greenbite-woodlands" },
  { name: "Petition", image: "petition-site", id: "oceanguard-petition" },
  { name: "Nonprofit", image: "nonprofit-organization", id: "pawprint-sanctuary" },
  { name: "Small business", image: "small-business", id: "bizcraft-solutions" },
  { name: "Portfolio", image: "personal-portfolio", id: "portfoliux" },
].map((t) => ({ ...t, image: `/assets/showcase/template-${t.image}-screenshot.jpg`, to: clone(`https://git.shakespeare.diy/npub1jvnpg4c6ljadf5t6ry0w9q0rnm4mksde87kglkrc993z46c39axsgq89sc/${t.id}.git`) }));

/** What readers own. `others` is about hosted builders, with prices checked December 25, 2026. */
const bill = [
  { part: "AI models", shakespeare: "Any you choose: Claude, GPT, Gemini, or a model on your own computer", others: "The ones each company offers" },
  { part: "Your files", shakespeare: "Saved in your browser. Download a ZIP or push to GitHub or GitLab", others: "On the company's servers, with export rules that vary by plan" },
  { part: "Price", shakespeare: "Free. Pay your AI provider for what you use", others: "Paid plans start at $20 to $30 a month on Replit, Lovable, Bolt, and v0" },
  { part: "Source code", shakespeare: "Open to everyone under the AGPL\u20113.0", others: "Usually closed" },
];

const comparisons = [["Lovable", "lovable"], ["Replit", "replit"], ["v0", "v0"], ["Base44", "base44"], ["Cursor", "cursor"], ["Goose", "goose"]];

export default function Shakespeare() {
  const guides = useMemo(() => getAllPostsIncludingResources().filter((post) => post.tags?.includes("shakespeare-resource")).slice(0, 4), []);

  useSEO({
    title: "Shakespeare - Free, Open Source AI App Builder | Soapbox",
    description:
      "Describe your app idea, watch Shakespeare build a live preview, and publish. Free, open source, and nothing to install. Use any AI and keep all of your code.",
    type: "website",
    image: "/assets/og/shakespeare.jpg",
    keywords: "shakespeare, ai app builder, ai website builder, open source app builder, no code, vibe coding, lovable alternative, replit alternative, local ai models, git",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Shakespeare",
      description: "A free, open source AI app builder that runs in your browser, works with any AI provider, and keeps your code on your own device.",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web, Android",
      url: APP_URL,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      author: { "@type": "Organization", name: "Soapbox" },
    },
  });

  return (
    <Layout>
      <PitchForm
        heading={<h1 className="text-balance font-display text-[clamp(2.4rem,11.9vw,3.4rem)] font-extrabold leading-[0.95] tracking-tight sm:text-7xl sm:leading-[0.93] lg:text-[clamp(3.6rem,5.75vw,5.25rem)]">Shakespeare gives your idea an opening night</h1>}
        lead={<p className="max-w-xl text-pretty text-xl font-bold leading-snug sm:text-2xl sm:leading-snug">You know the app you keep telling friends about? Describe the idea, watch your app come together, and send everyone the link.</p>}
      />

      <section className="overflow-hidden bg-soap-pink text-soap-ink">
        <div className="px-5 pt-16 sm:px-8 sm:pt-24">
          <div className="mx-auto max-w-7xl">
            <Heading title="AI that tests your app for you" size="xl" className="xl:max-w-xl">
              <p>Shakespeare opens your app, clicks the buttons, fills in the forms, and takes screenshots to check the design. Broken parts get fixed while you sit back and watch.</p>
            </Heading>
          </div>
        </div>
        <div className="mt-8 xl:-mt-64"><Rehearsal /></div>
      </section>

      <Band className="sm:py-20">
        <Revolve>
          <Heading title="Try wild ideas, undo any change" size="xl">
            <p>Ask for a bold new look or a silly experiment. Shakespeare saves each version as you go, so you can roll back to the one you loved.</p>
          </Heading>
        </Revolve>
      </Band>

      <section className="overflow-hidden bg-soap-lime text-soap-ink">
        <div className="px-5 pt-16 sm:px-8 sm:pt-24">
          <div className="mx-auto max-w-7xl">
            <Heading title="Build an app from your phone" size="xl">
              <p>
                Derek, from our team, needed a writing app while waiting for new tires. By the time the car was ready, Shakespeare had built Inkwell for about $3. Type your idea or say yours out loud, wherever you are.
              </p>
            </Heading>
            <Pills>
              <Pill to="/blog/inkwell-born-in-walmart">Read the true story</Pill>
              <Pill to="https://inkwell.shakespeare.wtf" look="line">Try Inkwell</Pill>
            </Pills>
          </div>
        </div>
        <div className="pointer-events-none mt-8 xl:-mt-60"><TireShop /></div>
      </section>

      <Band tone="ink" className="sm:py-20">
        <Marquee />
      </Band>

      <Band tone="mist" className="sm:py-20">
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div>
            <Heading title="Your app, your code, your choice of AI" size="xl">
              <p>Own the whole production. Bring in a project from GitHub or GitLab, edit any file by hand, and publish to a free web address or your own domain.</p>
            </Heading>
            <Pills>
              <Pill to={APP_URL}>Open Shakespeare</Pill>
              <Pill to={REPO} look="line">View the source code</Pill>
            </Pills>
          </div>
          <Shot src="/assets/shakespeare/product.webp" alt="Shakespeare with an ocean petition open. A request for a map of beach cleanups is typed in the chat, and the live site fills the right side." className="border-soap-magenta bg-soap-magenta" />
        </div>
        <h3 className="mt-14 font-display text-3xl font-extrabold leading-tight sm:text-4xl">Shakespeare and other AI app builders</h3>
        <dl className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {bill.map((b) => (
            <div key={b.part} className="border-t-[4px] border-soap-ink pt-4 text-lg leading-snug">
              <dt className="font-display text-2xl font-extrabold">{b.part}</dt>
              <dd className="mt-2 font-bold">{b.shakespeare}</dd>
              <dd className="mt-3"><span className="font-bold">Others:</span> {b.others}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-lg leading-loose">
          Read how Shakespeare compares with{" "}
          {comparisons.map(([name, slug], i) => <span key={slug}>{i === comparisons.length - 1 ? "and " : ""}<TextLink to={`/blog/shakespeare-vs-${slug}`}>{name}</TextLink>{i < comparisons.length - 1 ? ", " : "."}</span>)}
        </p>
      </Band>

      <Band tone="cyan" className="sm:py-20">
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <YouTubeEmbed src="https://www.youtube.com/embed/TtYxFeayDKQ" title="Shakespeare tutorial with Derek Ross" className="mb-0 border-[8px] border-white" />
          <div>
            <Heading title="Build your first website in one video">
              <p>Follow along as Derek Ross builds a complete website, start to finish.</p>
            </Heading>
            <ul className="mt-6 space-y-2 text-lg">
              {guides.map((g) => <li key={g.slug}><TextLink to={`/blog/${g.slug}`}>{g.title}</TextLink></li>)}
            </ul>
            <Pills className="mt-6">
              <Pill to="/shakespeare-resources">See all guides</Pill>
              <Pill to="/shakespeare-community" look="line">Join the community</Pill>
            </Pills>
          </div>
        </div>
        <h2 className="mt-16 font-display text-4xl font-extrabold leading-tight tracking-tight">Start with a template</h2>
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-5">
          {templates.map((t) => (
            <li key={t.name}>
              <a href={t.to} target="_blank" rel="noopener noreferrer" className="group block rounded-[1.25rem] outline-none focus-visible:ring-4 focus-visible:ring-soap-ink">
                <img src={t.image} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-[1.1rem] border-[5px] border-white object-cover object-top transition-colors group-hover:border-soap-ink" />
                <span className="mt-2 block font-display text-xl font-bold leading-tight group-hover:underline">{t.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </Band>

      <Band tone="magenta" className="sm:py-20">
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <Heading title="Raise the curtain on your idea" size="xl">
              <p className="text-2xl font-bold leading-snug">Shakespeare is free and open right now, in the browser you're using.</p>
            </Heading>
            <Pills><Pill to={APP_URL} look="yellow">Start building <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill></Pills>
            <Link to="/din" className="group mt-12 flex max-w-lg items-center gap-5 rounded-[2rem] bg-soap-yellow p-5 text-soap-ink outline-none focus-visible:ring-4 focus-visible:ring-white">
              <span aria-hidden="true" className="block h-20 w-20 shrink-0 rounded-full border-[5px] border-white bg-soap-green"><DinFace /></span>
              <span className="text-lg leading-snug">
                <strong className="block font-display text-2xl font-extrabold leading-tight group-hover:underline">Meet DinOS</strong>
                Get AI for your whole computer, with our free operating system.
              </span>
            </Link>
          </div>
          <ShakespeareMailchimpForm className="bg-white" />
        </div>
      </Band>
    </Layout>
  );
}
