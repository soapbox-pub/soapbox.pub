import { Layout } from "@/components/Layout";
import { Band, Heading, Panel, Pill, Pills, TextLink } from "@/components/site";
import { IssueBoard } from "@/components/involved/IssueBoard";
import { PaperPlane } from "@/components/involved/PaperPlane";
import { StageRaising } from "@/components/involved/StageRaising";
import { TownClock } from "@/components/involved/TownClock";
import { useSEO } from "@/hooks/useSEO";
import { OCE_URL } from "@/lib/transparencyReports";

const AGORA_DONATE_URL = "https://agora.spot/naddr1qvzqqqyygupzq7q6z5ns2hm5c8msyv83qwzxpxe52j8c4d4q5m92wsp9sflelkh9qqx8getpd5khxmmpwp3x77q6va4q9";

const openPositions = [
  {
    title: "Senior Full Stack Developer",
    department: "Engineering",
    type: "Full-time",
    location: "Remote",
    description: "Take ownership of features from concept to deployment. Work across our entire stack to deliver exceptional user experiences on decentralized platforms.",
    compensation: "Depends on experience and other circumstances, maximum budget $120k. Options available for W2 work + benefits (if in US) or contract outside of US.",
    requirements: [
      "5+ years of full stack development experience",
      "Proficiency in both frontend and backend technologies",
      "Experience with modern web frameworks and databases",
      "Strong problem-solving and architectural skills"
    ],
    tags: ["Typescript", "React", "Node.js", "Database Design"],
    applicationInstructions: "To apply, please email alex@alexgleason.me with a link to your github or gitlab profile."
  },
  {
    title: "UI/UX Designer",
    department: "Design",
    type: "Full-time",
    location: "Remote",
    description: "Lead the design of Shakespeare and Soapbox products with a focus on user research and creating intuitive, beautiful interfaces. Help shape the user experience of decentralized social platforms.",
    compensation: "Competitive compensation based on experience and location.",
    requirements: [
      "Experience conducting user research and incorporating feedback into design",
      "Strong portfolio demonstrating UI/UX design work",
      "Proficiency with design tools (Figma, Sketch, or similar)",
      "Understanding of web design principles and accessibility",
      "Ability to work collaboratively with developers and stakeholders"
    ],
    tags: ["UI Design", "UX Research", "User Testing", "Figma", "Accessibility"],
    applicationInstructions: "To apply, please email mkfain1@gmail.com with your portfolio and a brief introduction."
  },
  {
    title: "Brand and Marketing Consultant",
    department: "Marketing",
    type: "Contract/Part-time",
    location: "Remote",
    description: "Help shape and amplify the Soapbox and Shakespeare brands. Drive marketing strategy, create compelling visual content, and build our presence in the decentralized web community.",
    compensation: "Competitive compensation based on experience and scope of work.",
    requirements: [
      "Proven experience in brand strategy and development",
      "Strong digital marketing skills across multiple channels",
      "Proficiency with Canva and other graphic design tools",
      "Excellent written and visual communication skills",
      "Understanding of or interest in decentralized technologies"
    ],
    tags: ["Brand Strategy", "Digital Marketing", "Canva", "Content Creation", "Social Media"],
    applicationInstructions: "To apply, please email mkfain1@gmail.com with examples of your work and a brief overview of your experience."
  }
];

export default function GetInvolved() {
  // Set custom SEO for Get Involved page
  useSEO({
    title: 'Get Involved with Soapbox - Careers & Open Source Contributions | Join Our Mission',
    description: 'Join Soapbox team and help build the future of decentralized social media. Open positions for developers, marketing, and open source contributors welcome.',
    type: 'website',
    image: '/assets/og/get-involved.jpg',
    keywords: 'soapbox careers, decentralized social media jobs, open source contributions, remote developer jobs, nostr development, gitlab contributions',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      "hiringOrganization": {
        "@type": "Organization",
        "name": "Soapbox",
        "url": "https://soapbox.pub"
      },
      "description": "Join our team building decentralized social media platforms and open source tools",
      "jobLocation": {
        "@type": "Place",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Remote"
        }
      },
      "employmentType": ["FULL_TIME", "PART_TIME", "CONTRACTOR"]
    }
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
                <Pill to="#open-positions" look="white">Open positions</Pill>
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
                We offer paid mentorships for young or new developers who are passionate about free software. Patrick dos Reis of Brazil and Shantaram of India started as mentees, and both are on our team today.
              </p>
              <p className="mt-4">
                Are you a teacher or an organizer? Our workshop guide helps you show a room full of beginners how to build an app in an hour.
              </p>
            </Heading>
            <Pills>
              <Pill to="mailto:contact@soapbox.pub?subject=Mentorship">Ask about mentorships</Pill>
              <Pill to="/blog/shakespeare-workshop-guide" look="line">Host a workshop</Pill>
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

      <Band tone="violet" id="open-positions" className="scroll-mt-16">
        <Heading title="Open positions">
          <p>We're growing our team. All of these are remote.</p>
        </Heading>
        <div className="mt-12 grid gap-5">
          {openPositions.map((job) => (
            <Panel key={job.title} tone="white" className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:p-10">
              <div>
                <h3 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">{job.title}</h3>
                <p className="mt-2 text-lg font-bold">{job.department}, {job.type.toLowerCase()}, {job.location.toLowerCase()}</p>
                <p className="mt-4 text-lg leading-relaxed">{job.description}</p>
                <h4 className="mt-6 font-display text-xl font-bold">Pay</h4>
                <p className="mt-1 text-lg leading-relaxed">{job.compensation}</p>
              </div>
              <div>
                <h4 className="font-display text-xl font-bold">What we're looking for</h4>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-lg leading-relaxed marker:text-soap-violet">
                  {job.requirements.map((r) => <li key={r}>{r}</li>)}
                </ul>
                <p className="mt-4 text-lg leading-relaxed"><span className="font-bold">You'll use </span>{job.tags.slice(0, -1).join(", ")}, and {job.tags[job.tags.length - 1]}.</p>
              </div>
              <p className="rounded-[1.5rem] bg-soap-mist p-5 text-lg leading-relaxed lg:col-span-2">{job.applicationInstructions}</p>
            </Panel>
          ))}
        </div>
        <p className="mt-10 max-w-3xl text-lg leading-relaxed">
          Soapbox is an equal opportunity employer. We welcome applications from all qualified candidates
          regardless of race, color, religion, sex, sexual orientation, national origin, age, disability,
          veteran status, or any other characteristic protected by law.
        </p>
      </Band>

      <Band tone="yellow" id="donate" className="scroll-mt-16">
        <Heading title="Fund a free internet" size="xl">
          <p>
            We make no money from our products or our users. Grants and donations pay for everything we build, and our <TextLink to="/transparency">public reports</TextLink> show what we build with them.
          </p>
        </Heading>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <Panel tone="white" className="flex flex-col items-start lg:p-10">
            <h3 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Dollars and euros</h3>
            <p className="mb-7 mt-3 text-lg leading-relaxed">
              Give once or every month on Open Collective Europe, through our fiscal sponsor, And Other Stuff.
            </p>
            <Pill to={OCE_URL} className="mt-auto">Donate on Open Collective</Pill>
          </Panel>
          <Panel tone="orange" className="flex flex-col items-start lg:p-10">
            <h3 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Bitcoin</h3>
            <p className="mb-7 mt-3 text-xl font-bold leading-relaxed">
              Give through Agora, our own fundraising platform. Bitcoin goes straight from your wallet to ours.
            </p>
            <Pill to={AGORA_DONATE_URL} look="white" className="mt-auto">Donate on Agora</Pill>
          </Panel>
        </div>
      </Band>
    </Layout>
  );
}
