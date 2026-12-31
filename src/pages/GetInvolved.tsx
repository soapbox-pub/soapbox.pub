import { Layout } from "@/components/Layout";
import { Band, Heading, Pill, Pills, TextLink } from "@/components/site";
import { IssueBoard } from "@/components/involved/IssueBoard";
import { PaperPlane } from "@/components/involved/PaperPlane";
import { StageRaising } from "@/components/involved/StageRaising";
import { TownClock } from "@/components/involved/TownClock";
import { useSEO } from "@/hooks/useSEO";

export default function GetInvolved() {
  // Set custom SEO for Get Involved page
  useSEO({
    title: 'Get Involved with Soapbox: Contribute to Open Source',
    description: 'Volunteer with Soapbox: fix an open issue, test our apps, host a workshop, or donate to free and open source software.',
    type: 'website',
    image: '/assets/og/get-involved.jpg',
    keywords: 'open source contributions, volunteer developers, nostr development, app workshops, donate to open source',
  });

  return (
    <Layout>
      <section className="overflow-hidden bg-soap-lime pt-10 text-soap-ink sm:pt-12">
        <div className="relative z-10 px-5 sm:px-8">
          <div className="mx-auto grid max-w-7xl items-end gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <h1 className="text-balance font-display text-[3.35rem] font-extrabold leading-[0.95] tracking-tight sm:text-7xl sm:leading-[0.93] xl:text-[4.9rem]">Build a free internet with Soapbox</h1>
            <div>
              <p className="max-w-xl text-pretty text-xl font-medium leading-snug sm:text-2xl sm:leading-snug">
                Write code, design, test, translate, or tell a friend. Add your piece, and the whole world gets a bigger stage.
              </p>
              <Pills className="mt-5">
                <Pill to="#issues">Find an open issue</Pill>
                <Pill to="#donate" look="white">Fund our work</Pill>
              </Pills>
            </div>
          </div>
        </div>
        <StageRaising />
      </section>

      <Band tone="mist" id="issues" className="scroll-mt-16">
        <Heading title="Pick up an open issue" size="xl">
          <p>Choose a note, read the issue, and send a patch. You can also claim one by leaving a comment.</p>
        </Heading>
        <div className="mt-10"><IssueBoard /></div>
      </Band>

      <Band tone="cyan" className="pb-20 sm:pb-28">
        <Heading title="Help for five minutes or for years" size="xl" />
        <div className="mt-10"><TownClock /></div>
      </Band>

      <section className="overflow-hidden bg-soap-pink text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28">
          <div className="mx-auto max-w-7xl pb-10">
            <Heading title="One small fix reaches thousands" size="xl">
              <p>
                More than 9,400 people used Armada in 2026. Correct one typo, and all of them see your work in the next release.
              </p>
            </Heading>
          </div>
        </div>
        <PaperPlane />
      </section>

      <Band>
        <div className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div>
            <Heading title="Learn beside us" size="xl">
              <p>
                Patrick dos Reis of Brazil and Shantaram of India started as mentees, and both are on our team today. We don't have any mentorship openings right now, but new developers are welcome to pick up an <TextLink to="#issues">open issue</TextLink>.
              </p>
              <p className="mt-4">
                Are you a teacher or an organizer? Our workshop guide helps you show a room full of beginners how to build an app in an hour.
              </p>
            </Heading>
            <Pills>
              <Pill to="/blog/shakespeare-workshop-guide">Host a workshop</Pill>
            </Pills>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <figure className="sm:col-span-2">
              <img src="/assets/about/sao-paulo-mentoring.webp" alt="Young developers work on laptops covered in stickers" loading="lazy" className="aspect-[16/9] w-full rounded-[2rem] object-cover" />
              <figcaption className="mt-2.5 text-lg">Mentoring women in open source, São Paulo</figcaption>
            </figure>
            <figure>
              <img src="/assets/images/riga-team.png" alt="Alex Gleason, Patrick dos Reis, and Jack Dorsey give a thumbs up under purple lights" loading="lazy" className="aspect-[4/3] w-full rounded-[2rem] object-cover" />
              <figcaption className="mt-2.5 text-lg">Alex Gleason with mentee Patrick dos Reis and Jack Dorsey, Riga, 2024</figcaption>
            </figure>
            <figure>
              <img src="/assets/about/brazil-workshop.webp" alt="A presenter teaches Shakespeare in a workshop room lit in purple" loading="lazy" className="aspect-[4/3] w-full rounded-[2rem] object-cover" style={{ objectPosition: "45% 50%" }} />
              <figcaption className="mt-2.5 text-lg">Shakespeare workshop, Brazil, 2025</figcaption>
            </figure>
          </div>
        </div>
      </Band>

      <Band tone="yellow" id="donate" className="scroll-mt-16">
        <Heading title="Fund a free internet" size="xl">
          <p>
            We make no money from our products or our users. Grants and donations pay for everything we build, and our <TextLink to="/transparency">public reports</TextLink> show what we build with them.
          </p>
        </Heading>
        <Pills><Pill to="/donate">Donate Bitcoin</Pill></Pills>
      </Band>
    </Layout>
  );
}
