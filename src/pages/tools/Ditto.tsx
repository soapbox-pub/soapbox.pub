import { useState } from "react";
import { FolderDown, KeyRound, Megaphone, ShieldCheck } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Pill, Pills, Shot, TextLink } from "@/components/site";
import { FriendParty } from "@/components/ditto/FriendParty";
import { HomeStreet } from "@/components/ditto/HomeStreet";
import { MovingDay } from "@/components/ditto/MovingDay";
import { PhoneRow } from "@/components/ditto/PhoneRow";
import { ThemeStage } from "@/components/ditto/ThemeStage";
import { ToyBox } from "@/components/ditto/ToyBox";
import { MOMENTS } from "@/components/ditto/moments";
import { stores } from "@/components/ditto/stores";
import { blobbi } from "@/components/ditto/themes";
import { useSEO } from "@/hooks/useSEO";

const networks = [
  {
    name: "Mastodon",
    color: "#6364ff",
    ink: "#ffffff",
    body: <>Follow and reply to accounts on Mastodon and the rest of the Fediverse. Our <TextLink to="https://mostr.pub">Mostr Bridge</TextLink> carries posts both ways.</>,
    link: { to: "/blog/mostr-fediverse-nostr-bridge", label: "How the bridge works" },
  },
  {
    name: "Bluesky",
    color: "#0a8cf0",
    ink: "#ffffff",
    body: <>Friends on Bluesky opt in with <TextLink to="https://fed.brid.gy/docs">Bridgy Fed</TextLink>, and their posts land in your feed.</>,
    link: { to: "/blog/follow-bluesky", label: "Follow a Bluesky account" },
  },
  {
    name: "Nostr",
    color: "#7c52e0",
    ink: "#ffffff",
    body: <>Ditto runs on Nostr, an open network of thousands of apps. Your account works in all of them.</>,
    link: { to: "/blog/comparing-protocols", label: "Compare the networks" },
  },
];

const freedoms = [
  { icon: Megaphone, color: "#ff4f98", title: "No ads", body: <>Ditto has no ads, no tracking, and no data sales. Grants and donations pay for the work. <TextLink to="/transparency">See our funding</TextLink></> },
  { icon: ShieldCheck, color: "#2ee66b", title: "You pick the feed", body: <>Follow who you like and choose what shows up. No hidden algorithm ranks your friends. <TextLink to="/ethics">Read our ethics pledge</TextLink></> },
  { icon: KeyRound, color: "#ffd234", title: "You hold the key", body: <>Sign up without an email or a phone number. Your account is a key that only you hold. <TextLink to="https://about.ditto.pub/learn/what-is-nostr">Learn about keys</TextLink></> },
  { icon: FolderDown, color: "#19e0ea", title: "You keep your posts", body: <>Download your whole history as a file, and load it onto another server whenever you want. <TextLink to="/blog/ditto-import-export-take-your-history-with-you">See how export works</TextLink></> },
];

const parade = ["mushie", "pandi", "flammi", "leafy", "catti", "droppi", "crysti", "froggi", "rosey", "owli", "bloomi", "cacti"];

export default function Ditto() {
  // The color moment in the feed repaints the band around it.
  const [moment, setMoment] = useState(0);

  useSEO({
    title: "Ditto - Social Media You Can Customize | Soapbox",
    description:
      "Ditto makes the internet fun again. Design your own profile, play games in your feed, and follow friends on Mastodon and Bluesky, with no ads and an account no company can delete.",
    type: "website",
    image: "/assets/og/ditto.jpg",
    keywords:
      "ditto, customizable social media, custom profile themes, myspace alternative, social media without ads, nostr app, mastodon, bluesky, virtual pets, open source social media",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Ditto",
      description: "Social media you can fully customize, with games and pets in the feed, friends from Mastodon and Bluesky, and no ads.",
      applicationCategory: "SocialNetworkingApplication",
      operatingSystem: "Web, Android, iOS",
      url: "https://ditto.pub",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      author: { "@type": "Organization", name: "Soapbox" },
    },
  });

  return (
    <Layout>
      <ThemeStage />

      <section className="overflow-hidden bg-white text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28">
          <div className="mx-auto max-w-7xl">
            <Heading title="The old internet is back" size="xl">
              <p>
                Your page used to look like you. Then Big Tech painted all of them beige and sold the walls to advertisers. Ditto hands you the paint: colors, fonts, wallpaper, music, badges, and a pet.
              </p>
            </Heading>
          </div>
        </div>
        <div className="mt-12"><HomeStreet /></div>
      </section>

      <section className="overflow-hidden px-5 py-20 text-soap-ink transition-colors duration-700 sm:px-8 sm:py-28" style={{ backgroundColor: MOMENTS[moment].band }}>
        <div className="mx-auto max-w-7xl">
          <Heading title="Play with your feed" size="xl">
            <p>
              Scroll into a game, a pet, a song, or a fortune. Posts on Ditto are toys, and all five of these work.
            </p>
          </Heading>
          <div className="mt-12"><ToyBox worn={moment} onWear={setMoment} /></div>
        </div>
      </section>

      <section className="overflow-hidden bg-soap-mist py-20 text-soap-ink sm:py-28">
        <div className="px-5 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <Heading title="One app, endless entertainment" size="xl">
              <p>Watch a livestream, hunt for hidden treasure, trade emoji packs, or write a friend a letter with a wax seal.</p>
            </Heading>
          </div>
        </div>
        <div className="mt-12"><PhoneRow /></div>
      </section>

      <section className="overflow-hidden bg-soap-pink text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28">
          <div className="mx-auto max-w-7xl">
            <Heading title="Three networks, one party" size="xl">
              <p>
                Your friends never picked the same app, so stop choosing between them. Follow people on Mastodon, Bluesky, and Nostr from one account.
              </p>
            </Heading>
          </div>
        </div>
        <div className="mt-14"><FriendParty /></div>
      </section>

      <Band>
        <ul className="grid gap-x-12 gap-y-12 md:grid-cols-3">
          {networks.map((n) => (
            <li key={n.name}>
              <h3 className="inline-block rounded-full px-6 py-2 font-display text-3xl font-extrabold" style={{ backgroundColor: n.color, color: n.ink }}>{n.name}</h3>
              <p className="mt-4 text-xl leading-relaxed">{n.body}</p>
              <TextLink to={n.link.to} className="mt-3 inline-block text-lg">{n.link.label}</TextLink>
            </li>
          ))}
        </ul>
        <Pills className="mt-12"><Pill to="https://mostr.pub">Find your friends on Mostr</Pill></Pills>
      </Band>

      <section className="overflow-hidden bg-soap-blue text-white">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28">
          <div className="mx-auto max-w-7xl">
            <Heading title="No company can delete your account" size="xl">
              <p>
                Other platforms can lock you out overnight and keep your friends, photos, and name. On Ditto, your account belongs to you. If a server shuts its gates, take the key and go.
              </p>
            </Heading>
          </div>
        </div>
        <div className="mt-6"><MovingDay /></div>
      </section>

      <Band tone="lime">
        <Heading title="Fun requires freedom" size="xl" />
        <ul className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {freedoms.map(({ icon: Icon, color, title, body }) => (
            <li key={title} className="flex gap-5">
              <span aria-hidden="true" className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-[7px] border-white" style={{ backgroundColor: color }}><Icon className="h-9 w-9" strokeWidth={2.25} /></span>
              <div className="min-w-0">
                <h3 className="font-display text-3xl font-bold leading-tight">{title}</h3>
                <p className="mt-1.5 max-w-md text-lg leading-relaxed">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Band>

      <Band tone="mist">
        <div className="grid items-center gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <Heading title="Build your own version of Ditto">
              <p>
                Ditto is open source, so you can change more than the wallpaper. Ask <TextLink to="/shakespeare">Shakespeare</TextLink> for a new feature or a whole new design, then publish the result on your own domain for your own community.
              </p>
            </Heading>
            <Pills>
              <Pill to="https://shakespeare.diy/clone?url=https%3A%2F%2Fgitlab.com%2Fsoapbox-pub%2Fditto.git">Edit Ditto with Shakespeare</Pill>
              <Pill to="https://about.ditto.pub/guides/self-hosting" look="line">Read the hosting guide</Pill>
              <Pill to="https://gitlab.com/soapbox-pub/ditto" look="line">View the source code</Pill>
            </Pills>
            <p className="mt-6 text-lg">Licensed under the AGPL-3.0.</p>
          </div>
          <Shot src="/assets/images/ditto/edit-ditto-in-shakespeare.webp" alt="Editing Ditto themes in Shakespeare" className="border-soap-violet bg-soap-violet" />
        </div>
      </Band>

      <section className="overflow-hidden bg-soap-violet px-5 pt-20 text-white sm:px-8 sm:pt-28">
        <div className="mx-auto max-w-7xl">
          <Heading title="Claim your corner of the internet" size="xl">
            <p>Pick a theme, hatch a pet, and invite your friends over. Ditto is free on the web, iPhone, and Android.</p>
          </Heading>
          <Pills>
            <Pill to="https://ditto.pub" look="yellow">Join Ditto</Pill>
            {stores.map((s) => (
              <Pill key={s.name} to={s.href} look="white"><img src={s.icon} alt="" className="h-6 w-6 rounded" /> {s.name}</Pill>
            ))}
          </Pills>
        </div>
        <ul aria-hidden="true" className="-mx-10 mt-14 flex justify-center">
          {parade.map((name, i) => (
            <li key={name} className="-mx-3 -mb-5 w-36 shrink-0 motion-safe:animate-[ditto-hop_1.4s_ease-in-out_infinite] sm:-mb-7 sm:w-44" style={{ animationDelay: `${i * -0.23}s` }}>
              <img src={blobbi(name)} alt="" loading="lazy" className="h-full w-full" />
            </li>
          ))}
        </ul>
      </section>
    </Layout>
  );
}
