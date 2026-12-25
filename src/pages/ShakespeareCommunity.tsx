import { useState } from 'react';
import { ArrowUpRight, MapPin, Video } from 'lucide-react';
import { nip19 } from 'nostr-tools';
import type { NostrEvent } from '@nostrify/nostrify';
import { Layout } from '@/components/Layout';
import { Band, Heading, Panel, Pill, Pills, Shot } from '@/components/site';
import { PageHero } from '@/components/network/PageHero';
import { NetworkField, productNode, type FieldEdge, type FieldNode } from '@/components/network/NetworkField';
import { useSEO } from '@/hooks/useSEO';
import { useAuthor } from '@/hooks/useAuthor';
import {
  useShakespeareFeed,
  useCommunityEvents,
  extractCalendarEventData,
  formatEventDate,
  getTimeAgo,
  genUserName,
} from '@/hooks/useCommunity';
import { httpUrl } from '@/lib/utils';

const CHAT = 'https://app.flotilla.social/join?r=chat.shakespeare.diy&c=725J9PH4';
const WORKSHOPS = '/assets/blog/shakespeare-workshop-guide';

/** Shakespeare tied to people teaching and learning it at real workshops. */
const heroNodes: FieldNode[] = [
  { id: 'far-a', x: 960, y: 380, r: 60, color: '#ffd234' },
  { id: 'far-b', x: 25, y: 395, r: 52, color: '#19e0ea' },
  { id: 'far-c', x: 520, y: 20, r: 44, color: '#ffd234' },
  { id: 'derek', x: 765, y: 180, r: 138, photo: `${WORKSHOPS}/derek-shakespeare-workshop.jpeg`, focus: '32% 40%' },
  { id: 'attendee', x: 185, y: 185, r: 120, photo: `${WORKSHOPS}/alex-sam-workshop.jpeg`, focus: '62% 50%' },
  { id: 'alex', x: 200, y: 610, r: 132, photo: '/assets/press/satsconf-brazil-2025/alex-workshop.jpeg', focus: '50% 22%' },
  { id: 'room', x: 770, y: 610, r: 124, photo: `${WORKSHOPS}/shakespeare-workshop.jpeg`, focus: '60% 50%' },
  productNode('shakespeare', 480, 400, 150, { to: '/shakespeare', color: '#ffffff' }),
];
const heroEdges: FieldEdge[] = [
  { a: 'far-a', b: 'derek', far: true }, { a: 'far-b', b: 'alex', far: true }, { a: 'far-c', b: 'attendee', far: true },
  { a: 'shakespeare', b: 'derek' }, { a: 'shakespeare', b: 'attendee' }, { a: 'shakespeare', b: 'alex' }, { a: 'shakespeare', b: 'room' },
];

const ways = [
  {
    title: 'Join online',
    photo: `${WORKSHOPS}/chad-shakespeare-workshop.jpeg`,
    focus: '72% 50%',
    body: "Chat with other Shakespeare builders, get help with your projects, and share what you're making.",
    link: { to: CHAT, label: 'Join the chat' },
  },
  {
    title: 'Meet in person',
    photo: '/assets/press/satsconf-brazil-2025/shakespare-workshop.jpeg',
    focus: '45% 50%',
    body: 'Come to conferences, workshops, and meetups, and learn alongside other builders.',
    link: { to: '#events', label: 'See events' },
  },
  {
    title: 'Be an ambassador',
    photo: `${WORKSHOPS}/derek-shakespeare-presentation.jpg`,
    focus: '8% 50%',
    body: 'Host workshops in your city, teach people to build with Shakespeare, and get recognized for it.',
    link: { to: '#ambassador', label: 'About the program' },
  },
];

const channels = [
  { name: 'announcements', x: 200, y: 135, r: 118, color: '#ffd234', body: 'Updates from the team about features, releases, and other news.' },
  { name: 'support', x: 520, y: 105, r: 98, color: '#ff4f98', body: "Get help from the community when you're stuck or have a question." },
  { name: 'prompts', x: 800, y: 215, r: 100, color: '#ffffff', body: 'Trade prompts that worked for building projects with AI.' },
  { name: 'showcase', x: 810, y: 520, r: 110, color: '#a6db3c', body: 'Show off what you made and see what others have built.' },
  { name: 'feedback', x: 490, y: 640, r: 106, color: '#ffd234', body: 'Ideas and suggestions for improving Shakespeare.' },
  { name: 'git', x: 175, y: 525, r: 86, color: '#ffffff', body: "Commits and development activity on Shakespeare's code." },
];

const chatNodes: FieldNode[] = [
  ...channels.map((c): FieldNode => ({
    id: c.name, x: c.x, y: c.y, r: c.r, color: c.color, rim: true,
    // Long names get smaller type so they fit their circle.
    inside: <span className="font-display font-bold text-soap-ink" style={{ fontSize: `${c.name.length > 10 ? 2.5 : c.name.length > 6 ? 2.7 : 3}cqw` }}>#{c.name}</span>,
  })),
  productNode('shakespeare', 485, 370, 130, { to: undefined, href: CHAT, label: 'Shakespeare Chat' }),
];
const chatEdges: FieldEdge[] = channels.map((c) => ({ a: 'shakespeare', b: c.name }));

/** Someone's profile picture in a circle, or their initials. */
function Face({ picture, name }: { picture?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const src = httpUrl(picture);
  return (
    <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-[6px] border-white bg-soap-yellow font-display text-2xl font-extrabold text-soap-ink">
      {src && !failed ? <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" onError={() => setFailed(true)} /> : name.slice(0, 2).toUpperCase()}
    </span>
  );
}

function FeedPost({ event }: { event: NostrEvent }) {
  const { data: author } = useAuthor(event.pubkey);
  const displayName = author?.metadata?.name || genUserName(event.pubkey);
  const nevent = nip19.neventEncode({ id: event.id, author: event.pubkey });

  // The preview drops pictures and hashtags, and shortens links to their domain.
  const content = event.content
    .replace(/https?:\/\/\S+\.(?:jpe?g|png|gif|webp|mp4|mov|webm)\S*/gi, '')
    .replace(/https?:\/\/(?:www\.)?([^\s/]+)\S*/g, '$1')
    .replace(/nostr:\S+/g, '')
    .replace(/#\w+/g, '')
    .trim()
    .slice(0, 220);

  return (
    <li>
      <a href={`https://ditto.pub/${nevent}`} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col outline-none">
        <span className="flex items-center gap-4">
          <Face picture={author?.metadata?.picture} name={displayName} />
          <span className="min-w-0">
            <span className="block truncate font-display text-xl font-bold group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4 group-focus-visible:underline">{displayName}</span>
            <span className="block text-lg">{getTimeAgo(event.created_at)}</span>
          </span>
        </span>
        <span aria-hidden="true" className="-mt-1 ml-[35px] h-7 w-[10px] shrink-0 bg-white" />
        <span className="block flex-1 rounded-[2rem] bg-white p-6 text-lg leading-relaxed text-soap-ink transition-colors group-hover:bg-soap-yellow">
          <span className="line-clamp-5 [overflow-wrap:anywhere]">{content || 'See the post on Ditto'}</span>
        </span>
      </a>
    </li>
  );
}

function EventRow({ event }: { event: NostrEvent }) {
  const data = extractCalendarEventData(event);
  const image = httpUrl(data.image);
  const isVirtual = Boolean(httpUrl(data.location));
  const naddr = nip19.naddrEncode({ kind: event.kind, pubkey: event.pubkey, identifier: event.tags.find(([name]) => name === 'd')?.[1] || '' });
  const Place = isVirtual ? Video : MapPin;

  return (
    <li>
      <a href={`https://plektos.app/event/${naddr}`} target="_blank" rel="noopener noreferrer" className="group grid items-center gap-6 rounded-[2rem] bg-white p-4 outline-none focus-visible:ring-4 focus-visible:ring-soap-ink sm:p-5 md:grid-cols-[18rem_minmax(0,1fr)_auto]">
        {image ? (
          <img src={image} alt="" loading="lazy" className="aspect-video w-full rounded-3xl object-cover" />
        ) : (
          <span className="hidden aspect-video rounded-3xl bg-soap-pink md:block" />
        )}
        <span className="min-w-0 px-2">
          <span className="block font-display text-2xl font-bold leading-tight group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4 sm:text-3xl">{data.title}</span>
          <span className="mt-2 block text-lg font-bold">{formatEventDate(data.start, data.kind, data.startTzid)}</span>
          {data.location && (
            <span className="mt-1 flex items-center gap-2 text-lg">
              <Place className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="truncate">{isVirtual ? 'Online' : data.location}</span>
            </span>
          )}
          {data.summary && <span className="mt-2 line-clamp-2 text-lg leading-relaxed">{data.summary}</span>}
        </span>
        <ArrowUpRight className="hidden h-9 w-9 md:mr-4 md:block" aria-hidden="true" />
      </a>
    </li>
  );
}

export default function ShakespeareCommunity() {
  useSEO({
    title: 'Shakespeare Community | Soapbox',
    description: 'Join the Shakespeare community. Connect with builders, attend events, get help with your projects, and become an ambassador.',
    type: 'website',
    keywords: 'shakespeare community, shakespearediy, ai website builder community, nostr, workshops, events',
    image: '/assets/blog/shakespeare-workshop-guide/derek-shakespeare-workshop.jpeg',
  });

  const { data: feedPosts, isLoading: feedLoading } = useShakespeareFeed(6);
  const { data: events, isLoading: eventsLoading } = useCommunityEvents(4);

  return (
    <Layout>
      <PageHero
        tone="pink"
        title="Shakespeare community"
        actions={
          <>
            <Pill to={CHAT}>Join Shakespeare Chat <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
            <Pill to="#events" look="line">See events</Pill>
          </>
        }
        art={<NetworkField width={940} height={800} nodes={heroNodes} edges={heroEdges} farLine="rgba(29,15,48,0.22)" lineWidth={30} lively />}
      >
        <p>Meet other people building apps with Shakespeare, get help with your project, and show off what you made.</p>
      </PageHero>

      <Band id="community">
        <Heading title="Three ways to join" />
        <div className="relative mt-14">
          {/* One line through all three: it's the same community. */}
          <span aria-hidden="true" className="absolute left-[16%] right-[16%] top-[104px] hidden h-5 bg-soap-pink md:block lg:top-[132px]" />
          <ul className="grid gap-x-10 gap-y-14 md:grid-cols-3">
            {ways.map((way) => (
              <li key={way.title} className="flex flex-col items-start">
                <img src={way.photo} alt="" loading="lazy" style={{ objectPosition: way.focus }} className="relative aspect-square w-52 rounded-full border-[12px] border-soap-pink bg-soap-pink object-cover md:w-[228px] lg:w-[284px]" />
                <h3 className="mt-6 font-display text-3xl font-extrabold leading-tight">{way.title}</h3>
                <p className="mt-3 text-lg leading-relaxed">{way.body}</p>
                <Pill to={way.link.to} look="line" className="mt-6">{way.link.label}</Pill>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      <Band tone="violet">
        <Heading title="Latest community projects">
          <p>The latest Nostr posts tagged #ShakespeareDIY. Use the tag on your own post and it will show up here.</p>
        </Heading>
        {feedLoading ? (
          <p className="mt-12 font-display text-2xl font-bold" role="status">Loading posts...</p>
        ) : feedPosts && feedPosts.length > 0 ? (
          <ul className="mt-14 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {feedPosts.map((post) => <FeedPost key={post.id} event={post} />)}
          </ul>
        ) : (
          <p className="mt-12 font-display text-2xl font-bold">No posts yet. Yours could be the first.</p>
        )}
      </Band>

      <Band tone="yellow" id="events" className="scroll-mt-[72px]">
        <Heading title="Upcoming events">
          {eventsLoading ? (
            <p role="status">Looking for events...</p>
          ) : events && events.length > 0 ? (
            <p>Conferences, workshops, and meetups.</p>
          ) : (
            <p>There's nothing on the calendar right now. New conferences, workshops, and meetups will be listed here.</p>
          )}
        </Heading>
        {events && events.length > 0 ? (
          <ul className="mt-12 grid gap-5">{events.map((event) => <EventRow key={event.id} event={event} />)}</ul>
        ) : !eventsLoading && (
          <Pills><Pill to="/blog/shakespeare-workshop-guide">Host one yourself</Pill></Pills>
        )}
      </Band>

      <Band tone="mist" id="ambassador" className="scroll-mt-[72px]">
        <div className="grid items-center gap-x-16 gap-y-12 lg:grid-cols-2">
          <div>
            <Heading title="Shakespeare ambassadors">
              <p>Ambassadors host workshops in their own cities, teach people to build with Shakespeare, and help the community grow.</p>
            </Heading>
            <ul className="mt-8 max-w-xl font-display text-2xl font-bold leading-snug">
              {['Host local workshops and meetups', 'Try new features early', 'Earn free credits for teaching', 'Get recognized in the community'].map((perk) => (
                <li key={perk} className="border-t-[3px] border-soap-ink py-4 last:border-b-[3px]">{perk}</li>
              ))}
            </ul>
            <Pills><Pill to={CHAT}>Apply to be an ambassador <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill></Pills>
          </div>
          <div>
            <Shot src={`${WORKSHOPS}/alex-workshop-room.jpeg`} alt="Alex Gleason teaching a Shakespeare workshop in Brazil" />
            <Panel tone="white" className="mt-5">
              <h3 className="font-display text-2xl font-bold">Host a Shakespeare workshop</h3>
              <p className="mt-2 text-lg leading-relaxed">Host a workshop in your area. Our guide covers how to plan and run one.</p>
              <Pill to="/blog/shakespeare-workshop-guide" look="line" className="mt-5">Read the workshop guide</Pill>
            </Panel>
          </div>
        </div>
      </Band>

      <Band tone="cyan">
        <div className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          <NetworkField width={960} height={760} nodes={chatNodes} edges={chatEdges} lineWidth={28} lively className="-mx-3 sm:mx-0" />
          <div>
            <Heading title="Six channels, one chat" />
            <dl className="mt-8 grid gap-5 text-lg leading-snug">
              {channels.map((c) => (
                <div key={c.name}>
                  <dt className="font-display text-xl font-bold">#{c.name}</dt>
                  <dd className="mt-0.5">{c.body}</dd>
                </div>
              ))}
            </dl>
            <Pills><Pill to={CHAT}>Join Shakespeare Chat <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill></Pills>
          </div>
        </div>
      </Band>

      <Band tone="blue">
        <Heading title="Learning Shakespeare?" size="xl">
          <p className="text-2xl leading-snug sm:text-2xl sm:leading-snug">The resource center has answers to common questions, video tutorials, and guides.</p>
        </Heading>
        <Pills><Pill to="/shakespeare-resources" look="yellow">Visit the resource center</Pill></Pills>
      </Band>
    </Layout>
  );
}
