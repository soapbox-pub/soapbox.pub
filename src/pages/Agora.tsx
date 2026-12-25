import type { ReactNode } from 'react';
import { Layout } from '@/components/Layout';
import { Band, Heading, Panel, Pill, Pills, Shot, TextLink } from '@/components/site';
import { useSEO } from '@/hooks/useSEO';
import { useAgoraFeaturedCampaigns, MAX_FEATURED_CAMPAIGNS } from '@/hooks/useAgoraFeaturedCampaigns';
import { AgoraCampaignCard, AgoraCampaignCardSkeleton } from '@/components/agora/AgoraCampaignCard';
import { CrowdFinish } from '@/components/agora/CrowdFinish';
import { Gatekeepers } from '@/components/agora/Gatekeepers';
import { GiftGlobe } from '@/components/agora/GiftGlobe';
import { PowerSwitch } from '@/components/agora/PowerSwitch';
import { StreetOfLights } from '@/components/agora/StreetOfLights';

const DONATE = 'https://agora.spot/campaigns';
const START = 'https://agora.spot/campaigns/new';
const DONOR_GUIDE = 'https://agora.spot/help/donors';
const ACTIVIST_GUIDE = 'https://agora.spot/help/activists';
const FORBES = 'https://www.forbes.com/sites/digital-assets/2026/07/16/when-the-financial-system-cant-reach-people-in-crisis-bitcoin-can/';
const GAZA_POST = '/blog/gaza-families-bitcoin-crowdfunding-agora';

/** Real campaigns, with what each public address received by December 24, 2026, in dollars on the day of each gift. */
const reached = [
  { photo: '/assets/blog/soapbox-2026-year-in-review/agora/benin.webp', alt: 'Children at the Bon Arbre orphanage receiving bags of food', place: 'Benin', raised: '$2,993', what: 'Food for the children of the Bon Arbre orphanage' },
  { photo: '/assets/blog/soapbox-2026-year-in-review/agora/uganda.webp', alt: 'Dozens of children in front of an unfinished brick building', place: 'Uganda', raised: '$1,335', what: 'A home and school for orphans in Bugiri' },
  { photo: '/assets/blog/bitcoin-babies-kenya/cover.jpg', alt: 'A smiling woman outside a bright orange shop in Matangi, next to a painted Bitcoin Accepted Here sign', place: 'Kenya', raised: '$1,235', what: 'Mothers in Matangi earning and spending Bitcoin' },
  { photo: '/assets/blog/soapbox-2026-year-in-review/agora/venezuela.webp', alt: 'Young people lined up outside an election office, seen from behind', place: 'Venezuela', raised: '$700', what: 'Helping young people register to vote' },
];

const steps = [
  { title: 'Tell your story', body: 'Create an account in seconds. You need no bank, no paperwork, and no approval.' },
  { title: 'Share your campaign', body: 'Send a short link anywhere, or put a donation widget on your own website.' },
  { title: 'Receive gifts directly', body: 'Bitcoin arrives in a wallet only you control. Hold the money, move it, or spend it.' },
];

const facts: Array<{ name: string; value: ReactNode }> = [
  { name: 'Who holds the money', value: "The campaign's organizer. Bitcoin moves from the donor's wallet to the campaign's address, and Agora never holds or routes the gift. Payments can't be reversed or refunded." },
  { name: 'Fees', value: 'Agora takes nothing. Donors pay the Bitcoin network fee, which goes to miners.' },
  { name: 'Ways to give', value: 'Any Bitcoin wallet works, including Cash App, Coinbase, Strike, and hardware wallets. Some campaigns also accept USDT on the TRON network, a digital dollar whose issuer can freeze addresses.' },
  { name: 'Card payments', value: "Shared funds run by Agora also take cards through Stripe. Agora manages those funds and passes the money to several campaigns, so they aren't direct gifts." },
  { name: 'What the public can see', value: "Each Bitcoin gift's amount, time, and sending and receiving addresses are on the public blockchain. Giving from Agora's built-in wallet also publishes a receipt under your Agora account." },
  { name: 'What stays off the blockchain', value: "Your name and location aren't recorded there. The service where you bought Bitcoin may still know who you are, and other people may be able to link an address to you." },
  { name: 'Verified campaigns', value: "A verified badge shows who vouches for a campaign. Agora doesn't run background checks, and a badge is no guarantee, so read the story before you give." },
  { name: 'Your account', value: 'One secret key opens your account and your wallet, and nobody can reset a lost key. Save the key somewhere safe, along with your wallet\'s 24 backup words.' },
];

const guides = [
  {
    image: '/assets/agora/donor-guide-freedom-libertad.jpeg',
    alt: "Hooded protesters in a European city street at dusk, holding red flares and 'FREEDOM' and 'LIBERTAD' banners",
    title: 'For donors',
    body: 'Open a campaign, scan the code, and pay from any Bitcoin wallet you already have.',
    href: DONOR_GUIDE,
    label: 'Read the donor guide',
  },
  {
    image: '/assets/agora/activist-guide-unity.png',
    alt: "Thousands of protesters in a city square at night, seen from above, with 'UNITY IN DARKNESS' projected on a building",
    title: 'For activists',
    body: 'Learn how to receive gifts, protect your wallet, and turn Bitcoin into cash or groceries.',
    href: ACTIVIST_GUIDE,
    label: 'Read the activist guide',
  },
];

export default function Agora() {
  useSEO({
    title: 'Agora - Fundraising Without Borders | Soapbox',
    description:
      "Agora sends your help straight to families and activists around the world. Bitcoin goes from your wallet to theirs, with no platform fee and no company in between that can freeze the money.",
    image: '/assets/og/agora.jpg',
    type: 'website',
    keywords:
      'agora, agora.spot, bitcoin donations, bitcoin fundraising, gofundme alternative, censorship resistant fundraising, on-chain bitcoin, nostr, soapbox, activist funding, freedom tech, no custodian, gaza, venezuela, benin, kenya, uganda, nicaragua, zimbabwe',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Agora',
      description: "Fundraising for families and activists anywhere in the world. Bitcoin moves from the donor's wallet to the campaign's wallet, and Agora never holds the money. Built by Soapbox.",
      applicationCategory: 'Finance',
      operatingSystem: 'Web, iOS, Android',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      url: 'https://agora.spot',
      sameAs: ['https://gitlab.com/soapbox-pub/agora'],
      publisher: { '@type': 'Organization', name: 'Soapbox', url: 'https://soapbox.pub' },
    },
  });

  return (
    <Layout>
      <section className="overflow-hidden bg-soap-orange px-5 pb-10 pt-12 text-white sm:px-8 lg:py-6">
        <div className="mx-auto grid max-w-7xl items-center gap-x-10 gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
          <div>
            <h1 className="text-balance font-display text-[3.5rem] font-extrabold leading-[0.95] tracking-tight sm:text-7xl sm:leading-[0.93] xl:text-[5.5rem]">Your help gets there with&nbsp;Agora</h1>
            <p className="mt-6 max-w-xl text-pretty text-2xl font-medium leading-snug">
              Send Bitcoin straight to a family in Gaza, an orphanage in Benin, or an activist in Venezuela. No company can freeze your gift or take a cut.
            </p>
            <Pills>
              <Pill to={DONATE} look="yellow">Back a campaign</Pill>
              <Pill to={START} look="white">Start a campaign</Pill>
            </Pills>
          </div>
          <div>
            <GiftGlobe className="mx-auto aspect-square w-full max-w-[max(340px,min(100%,calc(100svh-150px)))]" />
            <p className="mx-auto max-w-xl text-center text-[1.2rem] font-bold leading-snug">
              Real gifts from May to December 2026, read from the Bitcoin blockchain. The donors are drawn, because Bitcoin never records where you live.
            </p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden bg-soap-cyan text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28"><div className="mx-auto max-w-7xl">
          <Heading title="Go around the gatekeepers" size="xl">
            <p>
              Banks freeze accounts. Card companies decline donations. Platforms shut campaigns down. With Agora, your Bitcoin goes from your wallet to theirs, and nobody in the middle can stop the gift.
            </p>
          </Heading>
        </div></div>
        <div className="mt-6 lg:mt-0"><Gatekeepers /></div>
      </section>

      <CampaignsBand />

      <section className="overflow-hidden bg-soap-violet text-white">
        <div className="px-5 pb-14 pt-20 sm:px-8 sm:pt-28"><div className="mx-auto max-w-7xl">
          <Heading title="Small gifts light up whole streets" size="xl" className="max-w-4xl">
            <p className="text-2xl leading-snug">
              More than half the gifts on Agora are $25 or less. Send what you can, and other donors join you until a family is fed or a school has a roof.
            </p>
          </Heading>
        </div></div>
        <StreetOfLights />
      </section>

      <Band tone="yellow">
        <div className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <Heading title="Sami's donations finally reach Sami" size="xl">
              <p>
                Sami Shannat raised more than £55,000 on GoFundMe to get his family out of Gaza. GoFundMe doesn't pay out in Gaza, so the money went to a beneficiary in the UK, who Sami says kept it.
              </p>
              <p className="mt-4">
                He started over on Agora, where gifts land in a wallet only he controls. Donors sent $3,100 by December, and <TextLink to={FORBES}>Forbes told his story</TextLink>.
              </p>
            </Heading>
            <Pills>
              <Pill to="https://agora.spot/sami/your-support-keeps-us-alive">Give to Sami's family</Pill>
              <Pill to={GAZA_POST} look="white">Read the full story</Pill>
            </Pills>
          </div>
          <figure>
            <Shot src="/assets/blog/sami-gaza-agora/agora-campaign-banner.jpg" alt="Sami Shannat's campaign banner, with the words Save Our Family over photos of him, his wife, and their two children in Gaza" />
            <blockquote className="mt-6 text-pretty font-display text-2xl font-bold leading-snug sm:text-3xl sm:leading-snug">
              "Every single donation, no matter how small, means the world to us and gives my children hope for a safer tomorrow."
            </blockquote>
            <figcaption className="mt-3 text-xl font-bold">Sami Shannat, on his Agora campaign</figcaption>
          </figure>
        </div>
        <ul className="mt-20 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {reached.map((r) => (
            <li key={r.place}>
              <img src={r.photo} alt={r.alt} loading="lazy" width={720} height={480} className="block aspect-[3/2] w-full rounded-[1.75rem] border-[8px] border-white object-cover" />
              <h3 className="mt-4 font-display text-3xl font-extrabold leading-tight">{r.place}</h3>
              <p className="font-display text-2xl font-bold tabular-nums">{r.raised} raised</p>
              <p className="mt-1 text-xl leading-snug">{r.what}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-3xl text-lg leading-relaxed">
          Each total is what one campaign's public Bitcoin address received through December 24, 2026, in dollars on the day each gift arrived.
        </p>
      </Band>

      <section className="overflow-hidden bg-soap-green text-soap-ink">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28"><div className="mx-auto max-w-7xl">
          <Heading title="Start a campaign, bring a crowd" size="xl" className="max-w-4xl">
            <p>
              Your cause doesn't need a bank's approval. Launch today, share your story, and let people around the world carry you over the finish line.
            </p>
          </Heading>
          <Pills><Pill to={START}>Start a campaign</Pill></Pills>
          <p className="mt-5 text-lg"><TextLink to="#safety" className="hover:decoration-soap-ink">High-risk activists: read the privacy guide first</TextLink></p>
        </div></div>
        <div className="mt-6"><CrowdFinish /></div>
        <div className="bg-soap-ink px-5 pb-20 pt-14 text-white sm:px-8 sm:pb-24"><div className="mx-auto max-w-7xl">
          <ol className="grid gap-x-12 gap-y-10 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-5 md:block">
                <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[6px] border-white bg-soap-orange font-display text-2xl font-extrabold">{i + 1}</span>
                <div className="min-w-0 md:mt-5">
                  <h3 className="font-display text-3xl font-bold leading-tight">{s.title}</h3>
                  <p className="mt-2 max-w-md text-xl leading-snug">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div></div>
      </section>

      <Band tone="blue">
        <Heading title="Turn off Agora, and gifts keep coming" size="xl" className="max-w-4xl">
          <p className="text-2xl leading-snug">
            Campaigns live on an open network called Nostr, and gifts travel on Bitcoin. If Agora ever shuts down, donors can still pay your address and find your campaign in other apps, such as <TextLink to="/ditto">Ditto</TextLink>.
          </p>
        </Heading>
        <div className="mt-12"><PowerSwitch /></div>
      </Band>

      <Band>
        <Heading title="Where your money goes" size="xl" />
        <dl className="mt-12 grid gap-x-14 gap-y-9 md:grid-cols-2">
          {facts.map((f) => (
            <div key={f.name} className="border-t-[4px] border-soap-ink pt-4">
              <dt className="font-display text-2xl font-bold">{f.name}</dt>
              <dd className="mt-1 text-lg leading-relaxed">{f.value}</dd>
            </div>
          ))}
        </dl>
        <Panel tone="yellow" className="mt-14 scroll-mt-24">
          <div id="safety" className="scroll-mt-28">
            <h3 className="font-display text-2xl font-bold">High-risk activists: read the privacy guide first</h3>
            <p className="mt-2 max-w-4xl text-lg leading-relaxed">
              We recommend Agora only for above-ground activism. If you or your donors require extreme
              privacy, including from state actors, read the <TextLink to={DONOR_GUIDE}>donor guide</TextLink>{' '}
              and the <TextLink to={ACTIVIST_GUIDE}>activist guide</TextLink> before you take part. There's
              more about this design, and why we chose it, in{' '}
              <TextLink to="https://agora.spot/help">Agora's help pages</TextLink>.
            </p>
          </div>
        </Panel>
        <div className="mt-14 grid gap-14 md:grid-cols-2 md:gap-10">
          {guides.map((g) => (
            <div key={g.title} className="flex flex-col items-start">
              <img src={g.image} alt={g.alt} loading="lazy" className="aspect-[16/9] w-full rounded-[1.75rem] object-cover" />
              <h3 className="mt-6 font-display text-3xl font-extrabold">{g.title}</h3>
              <p className="mb-6 mt-2 text-xl leading-snug">{g.body}</p>
              <Pill to={g.href} className="mt-auto">{g.label}</Pill>
            </div>
          ))}
        </div>
      </Band>

      <Band tone="night">
        <figure className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-16">
          <img
            src="/assets/agora/leopoldo-lopez.png"
            alt="Leopoldo López"
            loading="lazy"
            className="aspect-square w-56 rounded-full border-[12px] border-soap-orange object-cover object-top md:w-full"
          />
          <div>
            <blockquote className="text-pretty font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl lg:leading-[1.12]">
              "We are witnessing a coordinated assault on democratic principles. Agora is the infrastructure
              for an equally coordinated network of support going in the other direction."
            </blockquote>
            <figcaption className="mt-8 text-lg leading-relaxed">
              <span className="block font-display text-2xl font-bold">Leopoldo López</span>
              Venezuelan political leader and co-founder of the World Liberty Congress
            </figcaption>
          </div>
        </figure>
      </Band>

      <Band tone="orange">
        <Heading title="Be the help that gets there" size="xl">
          <p className="text-2xl leading-snug">
            Pick a campaign and send your first gift, or start one for someone you love. Agora is free, open source, and has no ads.
          </p>
        </Heading>
        <Pills>
          <Pill to={DONATE} look="yellow">Back a campaign</Pill>
          <Pill to={START} look="white">Start a campaign</Pill>
          <Pill to="/blog/agora-connecting-freedom-fighters" look="line">Read the launch story</Pill>
          <Pill to="https://gitlab.com/soapbox-pub/agora" look="line">View source</Pill>
        </Pills>
      </Band>
    </Layout>
  );
}

function CampaignsBand() {
  const { data: campaigns, isLoading } = useAgoraFeaturedCampaigns();
  const hasResults = Boolean(campaigns?.length);

  return (
    <Band id="campaigns">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
        <Heading title="Back a campaign today" size="xl">
          <p>
            These are real families and organizers raising money right now. Each campaign has a trusted verifier vouching for it, and you can give without an account.
          </p>
        </Heading>
        <Pill to={DONATE}>See all campaigns</Pill>
      </div>
      {hasResults || isLoading ? (
        <div className="-mx-5 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 max-sm:[&>*]:w-[84%] max-sm:[&>*]:shrink-0 max-sm:[&>*]:snap-center sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:p-0 lg:grid-cols-3">
          {hasResults
            ? campaigns!.map((c, i) => <AgoraCampaignCard key={c.aTag} campaign={c} lead={i === 0 && campaigns!.length % 3 === 2} />)
            : Array.from({ length: MAX_FEATURED_CAMPAIGNS }, (_, i) => <AgoraCampaignCardSkeleton key={i} lead={i === 0 && MAX_FEATURED_CAMPAIGNS % 3 === 2} />)}
        </div>
      ) : (
        <Panel className="mt-12">
          <h3 className="font-display text-2xl font-bold">Browse campaigns on Agora</h3>
          <p className="mt-2 text-lg">
            We couldn't load them here just now. They're all on <TextLink to={DONATE}>agora.spot</TextLink>.
          </p>
        </Panel>
      )}
    </Band>
  );
}
