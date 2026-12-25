import { repoIcons } from "@/lib/repoIcons";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Band, Heading, Pill, Pills, Shot, TextLink } from "@/components/site";
import { DinFace } from "@/components/din/DinFace";
import { EventBelt } from "@/components/toolbox/EventBelt";
import { MarbleRun } from "@/components/toolbox/MarbleRun";
import { NailRace } from "@/components/toolbox/NailRace";
import { PegWall } from "@/components/toolbox/PegWall";
import { toolImage } from "@/components/toolbox/art";
import { localUrl, reposOf, shelf } from "@/components/toolbox/links";
import { statusLabels } from "@/lib/showcaseApps";

export default function Toolbox() {
  return (
    <Layout>
      <SEO
        title="Toolbox - Free Developer Tools for Building on Nostr"
        description={`${shelf.length} free tools for building on Nostr: start an app, host your websites, run a relay, write a spec, and give your AI agent the whole protocol.`}
        type="website"
        image="/assets/og/toolbox.jpg"
        keywords="nostr developer tools, mkstack, npanel, ditto relay, nostr relay, nostrify, nostrhub, nostrbook, stacks, ditto extension, nostr ws inspector, relay kit, mi, mostr, shakespeare, build on nostr"
      />

      <section className="overflow-hidden bg-soap-yellow px-5 pb-16 pt-9 text-soap-ink sm:px-8 sm:pb-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-end gap-x-14 gap-y-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <h1 className="text-balance font-display text-[3.4rem] font-extrabold leading-[0.95] tracking-tight sm:text-7xl sm:leading-[0.93]">Fill your Toolbox, build&nbsp;anything</h1>
            <p className="max-w-xl text-pretty pb-1 text-xl font-medium leading-snug sm:text-2xl sm:leading-snug">
              Take what you need to build and launch on Nostr, the open network no company owns. All {shelf.length} tools are free.
            </p>
          </div>
          <div className="mt-7"><PegWall /></div>
        </div>
      </section>

      <section className="overflow-hidden bg-soap-violet text-white">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28">
          <div className="mx-auto max-w-7xl">
            <Heading title="Drop in an idea, get a live site" size="xl">
              <p className="text-xl font-bold sm:text-2xl">
                The tools fit together. Look up how Nostr works, start from a finished kit, connect to the network, and launch on your own domain.
              </p>
            </Heading>
          </div>
        </div>
        <div className="pb-14 pt-8 sm:pb-20"><MarbleRun /></div>
      </section>

      <section className="overflow-hidden bg-soap-cyan text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28">
          <div className="mx-auto max-w-7xl">
            <Heading title="See inside live Nostr traffic" size="xl">
              <p>
                Posts, reactions, and tips all travel as small numbered events. These boxes are arriving on our relays right now. The <TextLink to="https://chromewebstore.google.com/detail/nostr-ws-inspector/pchfingijipdcdimblhpahbolijmblmn">Nostr WS Inspector</TextLink> opens the ones your own app sends, and <TextLink to="/tools/nostrbook">Nostrbook</TextLink> explains the numbers.
              </p>
            </Heading>
          </div>
        </div>
        <div className="mt-4"><EventBelt /></div>
      </section>

      <section className="overflow-hidden bg-soap-pink text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28">
          <div className="mx-auto max-w-7xl">
            <Heading title="Answer 19,200 queries a second" size="xl">
              <p>
                Ditto Relay stores your community's posts and finds them fast. Each nail stands for 1,000 requests, and one second is slowed down so you can watch.
              </p>
            </Heading>
            <Pills>
              <Pill to="https://github.com/soapbox-pub/ditto-relay#installing">Install Ditto Relay</Pill>
              <Pill to="https://github.com/soapbox-pub/ditto-relay#benchmarks" look="line">Read the benchmark</Pill>
            </Pills>
          </div>
        </div>
        <div className="mx-auto mt-4 max-w-[1440px]"><NailRace /></div>
        <p className="mx-auto max-w-7xl px-5 pb-16 pt-6 text-lg leading-relaxed sm:px-8 sm:pb-20">
          Measured on one machine with 16 connections, 2 million real events, and 33,613 real requests, against <TextLink to="https://github.com/hoytech/strfry">strfry</TextLink>.
        </p>
      </section>

      <Band tone="mist" id="tools" className="scroll-mt-16">
        <Heading title={`Meet all ${shelf.length} tools`} size="xl" />
        <ul className="mt-12 grid gap-x-14 lg:grid-cols-2">
          {shelf.map((t) => {
            const src = toolImage(t.name);
            return (
              <li key={t.name} className="flex gap-5 border-t-[5px] border-white py-8 sm:gap-7">
                <span aria-hidden="true" className="flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-full bg-soap-yellow sm:h-[124px] sm:w-[124px]"><img src={src ?? t.icon} alt="" loading="lazy" className="h-[78%] w-[62%] object-contain" /></span>
                <div className="min-w-0">
                  <h3 className="font-display text-3xl font-extrabold leading-tight">{t.name}</h3>
                  <p className="mt-1.5 text-lg leading-snug">{t.tagline}</p>
                  {(t.status !== "stable" || t.builder) && <p className="mt-2 text-base">{t.status !== "stable" && statusLabels[t.status]}{t.status !== "stable" && t.builder && ". "}{t.builder && `Made by ${t.builder}.`}</p>}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {t.url && <Pill to={localUrl(t.url)} size="sm">{t.ctaLabel ?? "Open tool"}</Pill>}
                    {reposOf(t).map((r) => { const Icon = repoIcons[r.host]; return <Pill key={r.url} to={r.url} size="sm" look="line"><Icon className="h-5 w-5" aria-hidden="true" /> Source<span className="sr-only"> code for {t.name}</span></Pill>; })}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Band>

      <Band tone="blue">
        <div className="grid items-center gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <Heading title="New to code? Start with DinOS" size="xl">
              <p className="text-xl font-bold sm:text-2xl">
                Tell Din what you want to make. The AI in this free operating system writes the code, shows you the result, and puts your app or website online.
              </p>
            </Heading>
            <Pills><Pill to="/din" look="yellow">Discover DinOS</Pill></Pills>
          </div>
          <div className="relative">
            <Shot src="/assets/din/build.webp" alt="Din building a website for a bike tour company" />
            <span aria-hidden="true" className="absolute -bottom-9 -left-3 block h-28 w-28 rounded-full border-[8px] border-white bg-soap-green sm:-left-9 sm:h-36 sm:w-36"><DinFace /></span>
          </div>
        </div>
      </Band>

      <Band tone="lime">
        <Heading title="Meet the apps these tools built" size="xl">
          <p>Hunt for treasure, name the birds in your yard, or draw a tarot card. Our team made the toys in the Toybox, and other builders have apps to show you too.</p>
        </Heading>
        <Pills><Pill to="/toybox">Open the Toybox</Pill><Pill to="/showcase" look="line">Browse community apps</Pill></Pills>
      </Band>
    </Layout>
  );
}
