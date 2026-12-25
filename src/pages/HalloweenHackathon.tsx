import { Loader2 } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Band, Heading, Pill } from '@/components/site';
import { PageHero } from '@/components/network/PageHero';
import { NetworkField, productNode, type FieldEdge, type FieldNode } from '@/components/network/NetworkField';
import { AppShowcaseCard } from '@/components/AppShowcaseCard';
import { HalloweenSubmissionForm } from '@/components/HalloweenSubmissionForm';
import { SEO } from '@/components/SEO';
import { useHalloweenSubmissions, useHalloweenSubmissionsWithContacts, type HalloweenSubmission } from '@/hooks/useHalloweenSubmissions';
import type { AppSubmission } from '@/hooks/useAppSubmissions';

const prizes = [
  { id: 'design', name: 'Design Excellence', what: 'The best-looking Halloween design', color: '#ed4c18' },
  { id: 'function', name: 'Functional Innovation', what: 'The best technical work', color: '#7c52e0' },
  { id: 'judges-choice', name: "Judge's Choice", what: 'The overall favorite', color: '#0668c4' },
];

const prizeText = (
  <span className="text-center font-gothic leading-[0.95] text-white">
    <span className="block text-[8cqw]">87,000</span>
    <span className="block text-[5cqw]">sats</span>
  </span>
);

/** Three prizes, all for apps built with Shakespeare. */
const prizeNodes: FieldNode[] = [
  { id: 'far-a', x: 20, y: 470, r: 54, color: '#ffd234' },
  { id: 'far-b', x: 950, y: 420, r: 62, color: '#ed4c18' },
  { id: 'design', x: 250, y: 205, r: 158, color: prizes[0].color, label: prizes[0].name, rim: true, inside: prizeText },
  { id: 'function', x: 740, y: 200, r: 152, color: prizes[1].color, label: prizes[1].name, rim: true, inside: prizeText },
  { id: 'judges-choice', x: 700, y: 625, r: 150, color: prizes[2].color, label: prizes[2].name, rim: true, inside: prizeText },
  productNode('shakespeare', 370, 545, 122),
];
const prizeEdges: FieldEdge[] = [
  { a: 'far-a', b: 'shakespeare', far: true },
  { a: 'far-b', b: 'function', far: true },
  ...prizes.map((p) => ({ a: 'shakespeare', b: p.id })),
];

function Cards({ apps, moderator, hideStatus = true }: { apps: AppSubmission[]; moderator: boolean; hideStatus?: boolean }) {
  return (
    <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {apps.map((app) => <AppShowcaseCard key={app.id} app={app} showModerationControls={moderator} hideApprovalStatus={hideStatus} />)}
    </div>
  );
}

export default function HalloweenHackathon() {
  const { data: submissions, isLoading } = useHalloweenSubmissions();
  const { data: submissionsWithContacts, isModerator } = useHalloweenSubmissionsWithContacts();

  const scrollToSubmissions = () => {
    document.getElementById('submissions-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // The card treats winners as featured apps.
  const toAppSubmission = (submission: HalloweenSubmission): AppSubmission => ({
    ...submission,
    isFeatured: submission.isWinner,
    isHomepage: false,
  });

  const visible = submissions?.filter((s) => !s.isHidden) ?? [];
  const winners = visible.filter((s) => s.isWinner);
  const others = visible.filter((s) => !s.isWinner).map(toAppSubmission);
  const hidden = isModerator ? submissionsWithContacts?.filter((s) => s.isHidden).map(toAppSubmission) ?? [] : [];

  return (
    <Layout>
      <SEO
        title="Halloween Hackathon 2025 - Soapbox"
        description="Build spooky apps with Shakespeare and win 87k sats per category in our Halloween theme challenge!"
        keywords="Halloween, hackathon, Shakespeare, Soapbox, coding contest, Bitcoin, Lightning"
        image="/assets/halloween/Halloween-cover.png"
      />

      <PageHero
        tone="night"
        title={<span className="font-gothic text-[4.25rem] font-normal tracking-wide text-[#ff7a2f] sm:text-8xl xl:text-[7rem]">Halloween Hackathon</span>}
        actions={<><Pill to="#submissions-section" look="yellow">See the apps</Pill><Pill to="/shakespeare" look="white">About Shakespeare</Pill></>}
        art={<NetworkField width={960} height={800} nodes={prizeNodes} edges={prizeEdges} farLine="#4a3a5c" lineWidth={28} lively labels labelClassName="text-xs sm:text-base" />}
      >
        <p>In 2025 we asked people to build spooky apps with Shakespeare, with a prize of 87,000 sats (Bitcoin's smallest unit) in each of three categories.</p>
      </PageHero>

      <div id="submissions-section" className="scroll-mt-[72px]">
        {isLoading ? (
          <Band tone="yellow">
            <p className="flex items-center gap-4 font-display text-3xl font-bold" role="status">
              <Loader2 className="h-9 w-9 animate-spin motion-reduce:animate-none" aria-hidden="true" /> Loading the apps
            </p>
          </Band>
        ) : (
          <>
            {winners.length > 0 && (
              <Band tone="orange">
                <Heading title="The winners" />
                {prizes.map((prize) => {
                  const apps = winners.filter((w) => w.winnerCategory === prize.id).map(toAppSubmission);
                  if (apps.length === 0) return null;
                  return (
                    <div key={prize.id} className="mt-14">
                      <h3 className="font-display text-3xl font-extrabold sm:text-4xl">{prize.name}</h3>
                      <p className="mt-1 text-2xl font-medium">{prize.what}</p>
                      <Cards apps={apps} moderator={isModerator} />
                    </div>
                  );
                })}
              </Band>
            )}

            {others.length > 0 && (
              <Band tone="yellow">
                <Heading title={winners.length > 0 ? 'The other entries' : `${others.length} spooky apps`} />
                <Cards apps={others} moderator={isModerator} />
              </Band>
            )}

            {visible.length === 0 && (
              <Band tone="yellow">
                <Heading title="No apps to show">
                  <p>We couldn't find any entries on this relay right now.</p>
                </Heading>
              </Band>
            )}

            {hidden.length > 0 && (
              <Band tone="mist">
                <Heading title={`Hidden apps (${hidden.length})`}>
                  <p>Only moderators can see these. You can unhide them from a card's menu.</p>
                </Heading>
                <Cards apps={hidden} moderator hideStatus={false} />
              </Band>
            )}
          </>
        )}
      </div>

      <Band tone="violet">
        <HalloweenSubmissionForm onSuccess={scrollToSubmissions} />
      </Band>
    </Layout>
  );
}
