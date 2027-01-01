import type { ReactNode } from 'react';
import type { BlogPostMeta } from '@/lib/blog/types';
import { FAQSection } from '@/components/blog/FAQSection';
import { Pill } from '@/components/site';

const ASSETS = '/assets/blog/ankh-new-key-hierarchy';
const ANKH = 'https://ankh.social';
const CODE = 'https://github.com/ankh-protocol/ankh';
const DITTO = 'https://ditto.pub';
const EXTENSION = 'https://chromewebstore.google.com/detail/ditto-extension/fbiegkepanmjielbemkhieckmlckiagi';
const NOTE = `${DITTO}/nevent1qqs025a365whevlxvw0padvt6cggtwleuf50697v6437m3d5st5k7ccpz4mhxue69uhhyetvv9ujuerfw36x7tnsw43qygqyv87tanzvxd6y8xfj66u0zynfendhejtn44a9pt3k9kcntfr5m50ml5eg`;
const VIDEO = 'https://blossom.ditto.pub/2fa6dff7124136b74a0d31e289a7301b248e65be11abdbf8f940b81fd6079a63.mp4';

export const meta: BlogPostMeta = {
  slug: 'ankh-new-key-hierarchy',
  title: 'Ankh: A New Key Hierarchy for Social Apps',
  excerpt:
    'Ankh stands for A New Key Hierarchy. One account works in every Ankh app, each device gets its own key, and you can remove a lost one. Try Ankh in Ditto.',
  coverImage: `${ASSETS}/cover.png`,
  date: '2027-01-01',
  author: {
    name: 'M. K. Fain',
    picture: '/assets/avatars/mk.jpg',
  },
  ogImage: {
    url: `${ASSETS}/cover.png`,
  },
  featured: true,
  tags: [
    'ankh protocol',
    'a new key hierarchy',
    'post-quantum social network',
    'post-quantum nostr',
    'nostr alternative',
    'nostr key rotation',
    'decentralized social media protocol',
    'quantum resistant',
    'alex gleason',
    'ditto',
    'nostr',
  ],
  keywords:
    'ankh protocol, a new key hierarchy, ankh social, ankh nostr, ankh vs nostr, post-quantum nostr, nostr successor, nostr alternative, post-quantum social network, quantum resistant social media, nostr key rotation, nostr stolen key, decentralized social media protocol, secp256k1 quantum, alex gleason ankh, ditto ankh',
  faq: [
    {
      question: 'What is the Ankh Protocol?',
      answer:
        'Ankh, short for A New Key Hierarchy, is an open protocol for social apps, created by Alex Gleason and announced on December 31, 2026. One root key is your account, and it issues a separate key to each device you use.',
    },
    {
      question: 'Is Ankh replacing Nostr?',
      answer:
        'Nostr keeps running, and Soapbox still supports Nostr. Ankh is a separate protocol that apps can add alongside Nostr. In Ditto, people on each network can already reply to posts from the other.',
    },
    {
      question: 'Can I keep my Nostr account if I join Ankh?',
      answer:
        'Yes. Ditto lets you link a Nostr account to your Ankh account and post to both at once. The link is public, so anyone can see that both accounts are yours.',
    },
    {
      question: 'Which apps support Ankh?',
      answer:
        'Ditto, a social app, and the Ditto browser extension, which logs you in to Ankh apps. Alex Gleason plans to add Ankh to the rest of the Nostr projects from Soapbox.',
    },
    {
      question: 'What happens if I lose my phone?',
      answer:
        'Remove the phone from your list of devices, and it can no longer post as you. Your account stays the same. If your secret code was saved on the phone, whoever has the phone can still log in with the code, and the code cannot be changed.',
    },
    {
      question: 'Is Ankh ready to use?',
      answer:
        'You can use Ankh today at ditto.pub, but the protocol is a draft and any part of it can still change. Developers should depend on an exact version of the npm package.',
    },
    {
      question: 'Is Ankh open source?',
      answer:
        'Yes. The specification, the TypeScript library, the relay, and the artwork are all in the public domain on GitHub.',
    },
  ],
  howTo: {
    name: 'How to try Ankh in Ditto',
    description: 'Create an Ankh account in your browser with Ditto, and link a Nostr account if you want to be on both networks.',
    steps: [
      {
        name: 'Open Ditto',
        text: 'Go to ditto.pub in your browser and press Sign up.',
        url: DITTO,
      },
      {
        name: 'Choose Ankh',
        text: 'Press Sign up with Ankh instead at the bottom of the window.',
      },
      {
        name: 'Set up your profile',
        text: 'Pick a theme and a name. If you want your posts on both networks, turn on the Nostr option.',
      },
      {
        name: 'Save your secret code',
        text: 'Keep the code in a password manager or on paper. Nobody can reset a lost code.',
      },
    ],
  },
};

const COMPARISON: [topic: string, nostr: string, ankh: string][] = [
  ['Your account', 'One key that signs posts and opens messages', 'An offline root key that issues a key for each device'],
  ['Cryptography', 'secp256k1, an elliptic curve', 'SLH-DSA, Falcon-512, and ML-KEM-1024, all post-quantum'],
  ['A stolen everyday key', 'The thief has your account for good', 'You revoke the key and keep the account'],
  ['Types of content', 'Numbers, coordinated in a shared repository', 'The hash of a definition that anyone can write'],
  ['Talking to relays', 'WebSockets', 'HTTP'],
  ['Search and counts', 'Optional for relays', 'Required of every relay that holds posts'],
  ['Where your posts live', 'Any number of relays', 'Up to three home relays, plus any others an app uses'],
  ['Maturity', 'Years of use and many apps', 'A draft, announced on December 31, 2026'],
];

const Out = ({ to, children }: { to: string; children: ReactNode }) =>
  <a href={to} target="_blank" rel="noopener noreferrer">{children}</a>;

const ISSUED: [x: number, name: string, status: string, fill: string][] = [
  [130, 'Lost phone', 'key revoked', '#e9f4ff'],
  [360, 'New phone', 'new key', '#2ee66b'],
  [590, 'Laptop', 'same key', '#19e0ea'],
];

/** What happens to an account's keys when a phone is lost. */
const LostPhone = () => (
  <figure>
    <svg
      viewBox="0 0 720 520"
      role="img"
      aria-label="An Ankh account after a phone is lost: the root key has cut off the lost phone's key and issued one to a new phone, and the laptop keeps its key"
      className="h-auto w-full rounded-[1.75rem] bg-soap-blue font-display"
      textAnchor="middle"
      fill="#1d0f30"
    >
      <g stroke="#fff" strokeWidth={14}>
        <line x1={360} y1={140} x2={130} y2={390} strokeDasharray="14 18" />
        <line x1={360} y1={140} x2={360} y2={390} />
        <line x1={360} y1={140} x2={590} y2={390} />
      </g>
      <circle cx={360} cy={140} r={112} fill="#ffd234" />
      <text x={360} y={138} fontSize={38} fontWeight={800}>Root key</text>
      <text x={360} y={174} fontSize={25} fontWeight={700}>your account</text>
      {ISSUED.map(([x, name, status, fill]) => (
        <g key={name}>
          <circle cx={x} cy={390} r={104} fill={fill} />
          <text x={x} y={388} fontSize={31} fontWeight={800}>{name}</text>
          <text x={x} y={421} fontSize={25} fontWeight={700}>{status}</text>
        </g>
      ))}
    </svg>
  </figure>
);

export default function AnkhNewKeyHierarchy() {
  return (
    <article className="prose prose-lg max-w-none">
      <p>
        <strong>Ankh stands for A New Key Hierarchy.</strong> It&apos;s a new open protocol for social apps, and the name
        describes the biggest change: one root key is your account, and it issues a separate key to each device you use.
        You can replace a device&apos;s key and keep your account, along with your name, posts, and followers.
      </p>
      <p>
        Soapbox founder Alex Gleason <Out to={NOTE}>announced Ankh on New Year&apos;s Eve</Out> as &ldquo;a new protocol
        for social networks you own, and a spiritual successor to Nostr.&rdquo; You can use Ankh today in{' '}
        <Out to={DITTO}>Ditto</Out>, next to everyone you already follow on Nostr.
      </p>

      <div className="not-prose my-8 flex flex-wrap gap-3">
        <Pill to={DITTO}>Try Ankh in Ditto</Pill>
        <Pill to={`${ANKH}/spec/`} look="line">Read the Ankh spec</Pill>
      </div>

      <h2>How the new key hierarchy works</h2>
      <p>
        On Nostr, a single secret key signs your posts and opens your messages. Anyone who gets hold of that key has your
        account for good, and every app you paste it into is another chance to lose it. Ankh gives each of those jobs its
        own key.
      </p>
      <p>
        The root key is your account, and you keep it offline, like the seed phrase of a hardware wallet. Each phone,
        laptop, or app gets a signing key that the root key has approved. Another key opens your private messages.
      </p>
      <p>
        If a device is lost or stolen, you revoke its key. You can also say when the theft happened, and relays (the
        servers that store your posts) will{' '}
        <Out to={`${ANKH}/spec/01-keys/#81-undoing-what-a-stolen-key-did`}>undo what the thief did after that</Out>, including
        anything they deleted in the last 30 days.
      </p>
      <LostPhone />
      <p>
        The root key itself can&apos;t be replaced, so store its secret code somewhere safe. Ditto keeps the code on any
        device where you sign up or type it in. On your other devices, log in with &ldquo;Use another device&rdquo; or a
        browser extension, and the code stays where it is.
      </p>

      <h2>What you can do with an Ankh account</h2>
      <ul>
        <li>Use the same account in any app that supports Ankh, with your profile and follows already there.</li>
        <li>See every device you&apos;re logged in on, and remove one you&apos;ve lost.</li>
        <li>Edit a post after you publish it.</li>
        <li>Follow and reply to people on Nostr, and link a Nostr account to post to both networks at once.</li>
        <li>Delete your account, and have your relays delete everything you published from any app.</li>
      </ul>

      <h2>Apps that support Ankh</h2>
      <p>
        <a href="/ditto">Ditto</a>, our social app, now runs on both Ankh and Nostr. Your feed, search, and notifications
        mix posts from the two networks. People on Nostr can comment on and react to your Ankh posts from the accounts they
        already have. Ankh profiles in Ditto have custom themes, too.
      </p>
      <p>
        The <Out to={EXTENSION}>Ditto browser extension</Out> holds your Ankh keys and logs you in to Ankh apps, so you
        don&apos;t have to paste a secret code into each website. Next, Alex plans to add Ankh to the rest of
        Soapbox&apos;s Nostr projects. &ldquo;We&apos;re not giving up on Nostr,&rdquo; he says in the announcement video.
      </p>

      <figure>
        <video
          src={VIDEO}
          poster={`${ASSETS}/video-poster.jpg`}
          controls
          playsInline
          preload="none"
          width={1920}
          height={1080}
          aria-label="Alex Gleason introduces the Ankh Protocol, an 18-minute video"
          className="aspect-video h-auto w-full rounded-[1.75rem]"
        />
        <figcaption>Alex Gleason introduces the Ankh Protocol (18 minutes)</figcaption>
      </figure>

      <h2>How to try Ankh</h2>
      <ol>
        <li>Open <Out to={DITTO}>ditto.pub</Out> in your browser, and press Sign up.</li>
        <li>Press &ldquo;Sign up with Ankh instead&rdquo; at the bottom of the window.</li>
        <li>Pick a theme and a name. If you want your posts on both networks, turn on the Nostr option.</li>
        <li>Save your secret code in a password manager or on paper. Nobody can reset a lost code.</li>
      </ol>

      <h2>Post-quantum cryptography for social media</h2>
      <p>
        On December 2, the US government called for a faster move to post-quantum cryptography. OpenAI and Anthropic then
        said that their researchers, testing unreleased AI models, had{' '}
        <Out to="https://openai.com/index/joint-statement-recent-advances-cryptography/">separately found weaknesses</Out>{' '}
        in some of the cryptography that protects the internet. On December 30,{' '}
        <Out to="https://www.nist.gov/news-events/news/2026/12/usg-follow-joint-statement-post-quantum-cryptography">federal agencies listed what to replace first</Out>.
        Their list covers the family of elliptic curves that includes secp256k1, the curve behind every Nostr account.
      </p>
      <p>
        Nobody has published a practical attack on secp256k1, and OpenAI and Anthropic say their findings aren&apos;t an
        immediate threat to the public. But your key is your identity on Nostr, so an account can&apos;t move to a different
        type of key and stay the same account. All of Ankh&apos;s keys are post-quantum, and if the type used for everyday
        signing is ever broken, the root key can issue a new type without changing your account.
      </p>

      <h2>Faster feeds from smarter relays</h2>
      <p>
        An Ankh app can ask a relay for the latest posts from everyone you follow in one request, without downloading your
        follow list first. Every relay that holds posts has to support search, counts, and filters, so apps can offer
        options like showing only posts with video.
      </p>
      <p>
        Your account names up to three home relays, and each one keeps a full copy of what you publish, so your phone
        doesn&apos;t have to connect to dozens of servers to fill a feed. Avatars are limited to 128 KB to save your data,
        because Alex found in testing that images and videos use more bandwidth than the larger post-quantum signatures
        do. Relays can also send push notifications, and they can ask for proof of work, which makes spam more expensive.
      </p>

      <h2>Ankh vs. Nostr</h2>
      <div className="not-prose my-8 overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-base">
          <thead>
            <tr className="bg-soap-mist">
              {['Feature', 'Nostr', 'Ankh'].map((h) => <th key={h} scope="col" className="border border-border px-4 py-3 text-left">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map(([topic, nostr, ankh]) => (
              <tr key={topic}>
                <th scope="row" className="border border-border px-4 py-3 text-left font-semibold">{topic}</th>
                <td className="border border-border px-4 py-3">{nostr}</td>
                <td className="border border-border px-4 py-3">{ankh}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Build an app on Ankh</h2>
      <p>
        Install the TypeScript library, and follow the{' '}
        <Out to={`${ANKH}/guides/typescript/`}>guide to building an app</Out>:
      </p>
      <pre><code>npm install --save-exact @ankh-protocol/ankh</code></pre>
      <p>
        If you already build on Nostr,{' '}
        <Out to={`${ANKH}/guides/from-nostr/`}>Coming from Nostr</Out> translates events, tags, and NIPs into their Ankh
        equivalents. The <Out to={CODE}>specification, library, and relay</Out> are all in the public domain.
      </p>
      <p>
        You can also create a new type of content without asking anyone for a number. You write a short definition, and its
        hash becomes the name. Apps send the definition along with each post, so a relay that has never seen that type of
        content still knows how to check it, store it, and search it.
      </p>
      <p>
        Ankh is still a draft, and any part of the protocol can change. Articles, large communities, and wallet connections
        aren&apos;t in the protocol yet. If you have opinions about how they should work, now is the time to{' '}
        <Out to={`${CODE}/issues`}>open an issue</Out> or <Out to={NOTE}>reply to Alex&apos;s announcement</Out>.
      </p>

      <FAQSection
        title="Questions about Ankh"
        items={(meta.faq ?? []).map(({ question, answer }) => ({ question, answer }))}
      />

      <h2>Related reading</h2>
      <ul>
        <li><a href="/blog/nostr101">Nostr 101: a beginner&apos;s guide</a></li>
        <li><a href="/blog/comparing-protocols">Nostr, the Fediverse, and Bluesky compared</a></li>
        <li><a href="/blog/managing-nostr-keys">How to manage your Nostr keys</a></li>
      </ul>
    </article>
  );
}
