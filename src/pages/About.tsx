import { Layout } from "@/components/Layout";
import { Band, Heading, Pill, Pills, TextLink } from "@/components/site";
import { FreeMarket } from "@/components/about/FreeMarket";
import { PhotoWall } from "@/components/about/PhotoWall";
import { SoapboxTower } from "@/components/about/SoapboxTower";
import { SquareHero } from "@/components/about/SquareHero";
import { TakeTheStand } from "@/components/about/TakeTheStand";
import { TugOfWar } from "@/components/about/TugOfWar";
import { useSEO } from "@/hooks/useSEO";
import { teamMembers } from "@/lib/teamData";

const ditto = (npub: string) => `https://ditto.pub/${npub}`;

/** Counted in public data on December 24, 2026. */
const numbers = [
  { value: "600+", label: "releases in 2026, in public code repositories", link: { to: "https://github.com/soapbox-pub", label: "See the code" } },
  { value: "346 million", label: "posts and other events stored on our free relay", link: { to: "https://relay.ditto.pub/stats", label: "See the live count" } },
  { value: "131", label: "code contributions merged by other open source projects in 2026", link: { to: "https://github.com/spesmilo/electrum/pull/11331", label: "See one in Electrum" } },
  { value: "97", label: "volunteers who sent us code, bug reports, and ideas in 2026", link: { to: "/get-involved", label: "Join them" } },
];

const funders = [
  { name: "OpenSats", href: "https://opensats.org/", logo: "/assets/logos/opensats-logo-soapbox.png" },
  { name: "And Other Stuff", href: "https://andotherstuff.org/", logo: "/assets/logos/aos-andotherstuff-logo-soapbox.png" },
  { name: "Human Rights Foundation", href: "https://hrf.org/", logo: "/assets/logos/hrf-humanrightsfoudnation-logo.png" },
];

export default function About() {
  useSEO({
    title: 'About Soapbox - Our Mission & Team',
    description: 'Soapbox is a tiny team building free, open source tools so nobody can be thrown off the internet. Meet the team, see our history since 2019, and find out who funds us.',
    type: 'website',
    image: '/assets/og/about.jpg',
    keywords: 'soapbox team, about soapbox, decentralized social media, open source, nostr, mission, free speech online, freedom tech'
  });

  return (
    <Layout>
      <section className="overflow-hidden bg-soap-yellow pt-10 text-soap-ink sm:pt-12">
        <div className="relative z-10 px-5 sm:px-8">
          <div className="mx-auto grid max-w-7xl items-end gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <h1 className="text-balance font-display text-[3.35rem] font-extrabold leading-[0.95] tracking-tight sm:text-7xl sm:leading-[0.93] xl:text-[4.9rem]">Soapbox keeps your voice online</h1>
            <div>
              <p className="max-w-xl text-pretty text-xl font-medium leading-snug sm:text-2xl sm:leading-snug">
                We're a tiny team building free, open source tools, so nobody can be thrown off the internet.
              </p>
              <Pills className="mt-5">
                <Pill to="/ecosystem">See what we build</Pill>
                <Pill to="/get-involved" look="white">Get involved</Pill>
              </Pills>
            </div>
          </div>
        </div>
        <SquareHero />
      </section>

      <section className="overflow-hidden bg-soap-pink text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28">
          <div className="mx-auto max-w-7xl pb-12">
            <Heading title="A tiny team taking on Big Tech" size="xl">
              <p>
                A handful of corporations own the places where the world talks, and they decide who gets to stay. Our small team and volunteers around the world are building places that belong to you.
              </p>
            </Heading>
          </div>
        </div>
        <TugOfWar />
        <div className="bg-soap-lime px-5 pb-20 pt-6 sm:px-8 sm:pb-24">
          <dl className="mx-auto grid max-w-7xl gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {numbers.map((n) => (
              <div key={n.value} className="flex flex-col-reverse justify-end border-t-[5px] border-soap-ink pt-4">
                <dt className="mt-1 text-lg leading-snug">
                  {n.label}. <TextLink to={n.link.to}>{n.link.label}</TextLink>
                </dt>
                <dd className="whitespace-nowrap font-display text-4xl font-extrabold leading-tight">{n.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Band tone="mist">
        <div className="grid items-end gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <Heading title="Free tools for a free internet" size="xl" />
          <p className="max-w-xl text-pretty text-lg font-medium leading-relaxed sm:text-xl">
            Everything we make costs nothing, and the code is open for you to copy, change, and share. We make no money from our products or our users.
          </p>
        </div>
        <FreeMarket />
        <Pills className="mt-14">
          <Pill to="/ecosystem">See all of our projects</Pill>
          <Pill to="/ethics" look="line">Read our ethics pledge</Pill>
        </Pills>
      </Band>

      <SoapboxTower
        heading={
          <Heading title="Seven years of speaking up" size="xl">
            <p className="text-2xl font-semibold leading-snug">
              One small social network in 2019 grew into an operating system, a bridge between networks, and tools for activists around the world.
            </p>
          </Heading>
        }
      />

      <Band tone="yellow">
        <Heading title="Meet us in the real world" size="xl">
          <p>
            We bring our laptops to market stalls, classrooms, and hackathons, teach people to build their own apps, and go home with a list of things to fix.
          </p>
        </Heading>
        <PhotoWall />
      </Band>

      <Band>
        <Heading title="Meet the team" size="xl" />
        <ul className="mt-12 grid gap-12 md:grid-cols-3">
          {teamMembers.map((m, i) => (
            <li key={m.npub}>
              <img src={m.avatar} alt="" loading="lazy" className="h-44 w-44 rounded-full border-[10px] object-cover" style={{ borderColor: ["#a6db3c", "#ff4f98", "#0a8cf0"][i % 3] }} />
              <h3 className="mt-5 font-display text-3xl font-extrabold leading-none">{m.name}</h3>
              <p className="mt-2 text-lg font-bold">{m.role}</p>
              <p className="mt-3 text-lg leading-relaxed">{m.bio}</p>
              <Pill to={ditto(m.npub)} look="line" size="sm" className="mt-5">Follow on Ditto</Pill>
            </li>
          ))}
        </ul>
        <figure className="mt-20 grid items-center gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <img src="/assets/about/team-oslo.webp" alt="Seven members of Team Soapbox crowd together on a boat deck in Oslo and smile" loading="lazy" className="aspect-[4/3] w-full rounded-[2rem] object-cover" style={{ objectPosition: "50% 78%" }} />
          <figcaption>
            <span className="block font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl">One small team, many time zones</span>
            <span className="mt-4 block text-lg leading-relaxed sm:text-xl">
              Some of Team Soapbox in Oslo, Norway, in May 2026. All of us work remotely, from several countries, and we're <TextLink to="/get-involved#open-positions">hiring</TextLink>.
            </span>
          </figcaption>
        </figure>
      </Band>

      <Band tone="mist">
        <Heading title="Supported by">
          <p>
            Soapbox receives no revenue from our products or users. We are entirely supported by grants and
            donations from organizations and individuals who believe in our mission.
          </p>
        </Heading>
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {funders.map((f) => (
            <li key={f.name}>
              <a href={f.href} target="_blank" rel="noopener noreferrer" className="flex h-44 items-center justify-center rounded-[2rem] border-[6px] border-white bg-white p-8 outline-none transition-colors hover:border-soap-yellow focus-visible:border-soap-yellow">
                <img src={f.logo} alt={f.name} loading="lazy" className="max-h-full w-full object-contain" />
              </a>
            </li>
          ))}
        </ul>
        <Pills><Pill to="/transparency">How we're funded</Pill></Pills>
      </Band>

      <section className="overflow-hidden bg-soap-cyan text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28">
          <div className="mx-auto max-w-7xl pb-9">
            <Heading title="Take your turn on the soapbox" size="xl">
              <p>Type a line, pick a neighbor, and speak up. Your words stay in your browser.</p>
            </Heading>
          </div>
        </div>
        <TakeTheStand />
      </section>

      <Band>
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
          <div>
            <Heading title="Join the project">
              <p>
                We're looking for active contributors to join our volunteer and freelance community. We also offer paid mentorships for young or new developers who are passionate about free software.
              </p>
            </Heading>
            <Pills><Pill to="/get-involved">Get involved</Pill></Pills>
          </div>
          <div>
            <Heading title="Tell our story">
              <p>
                The media kit has team photos, press materials, logos, and how to book our leadership for interviews. You can also read about <TextLink to="/security">security</TextLink> at Soapbox.
              </p>
            </Heading>
            <Pills><Pill to="/media-kit" look="line">View the media kit</Pill></Pills>
          </div>
        </div>
      </Band>
    </Layout>
  );
}
