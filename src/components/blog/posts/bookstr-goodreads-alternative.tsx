import type { ReactNode } from 'react';
import type { BlogPostMeta } from '@/lib/blog/types';
import { FAQSection } from '@/components/blog/FAQSection';
import { Pill } from '@/components/site';

const ASSETS = '/assets/blog/bookstr-goodreads-alternative';
const BOOKSTR = 'https://bookstr.xyz';
const TAGS = 'utm_source=soapbox.pub&utm_campaign=bookstr-post';
const PLAY = `https://play.google.com/store/apps/details?id=pub.soapbox.books&referrer=${encodeURIComponent(`${TAGS}&utm_medium=blog`)}`;
const CODE = 'https://gitworkshop.dev/npub1jvnpg4c6ljadf5t6ry0w9q0rnm4mksde87kglkrc993z46c39axsgq89sc/bookstr';

export const meta: BlogPostMeta = {
  slug: 'bookstr-goodreads-alternative',
  title: 'Bookstr: An Open Source Goodreads Alternative for BookTok',
  excerpt:
    'Bookstr is a free, open source Goodreads alternative with book videos, reviews, shelves, and spoiler-free book clubs. Import your library on Android or the web.',
  coverImage: `${ASSETS}/cover.png`,
  date: '2026-12-31',
  author: {
    name: 'M. K. Fain',
    picture: '/assets/avatars/mk.jpg',
  },
  ogImage: {
    url: `${ASSETS}/cover.png`,
  },
  featured: false,
  tags: [
    'goodreads alternative',
    'open source goodreads alternative',
    'booktok app',
    'book tracking app',
    'online book club',
    'storygraph alternative',
    'goodreads import',
    'book review app',
    'bookstr',
    'nostr',
  ],
  keywords:
    'goodreads alternative, open source goodreads alternative, free goodreads alternative, goodreads alternative not owned by amazon, apps like goodreads, booktok app, book tracking app android, online book club app, spoiler free book club, import goodreads library, export goodreads library, storygraph alternative, book content warnings app, nostr book app, bookstr',
  faq: [
    {
      question: 'Is there an open source Goodreads alternative?',
      answer:
        'Yes. Bookstr and BookWyrm are both open source, and neither is owned by Amazon. Bookstr has book videos, reviews, shelves, and monthly book clubs, with an Android app and a website. BookWyrm is a network of independently run websites.',
    },
    {
      question: 'Is Bookstr free?',
      answer:
        'Yes. Bookstr has no ads and no paid plan. When you buy a book through a Bookshop.org link in Bookstr, Bookstr earns a commission.',
    },
    {
      question: 'Can I import my Goodreads library into Bookstr?',
      answer:
        'Yes. Export your library from Goodreads as a CSV file, then choose that file on the Import page in Bookstr. Your shelves, ratings, reviews, and finish dates come over. StoryGraph exports work the same way.',
    },
    {
      question: 'Is Bookstr available on iPhone and Android?',
      answer:
        'The Android app is on Google Play. On iPhone, use bookstr.xyz in Safari and add the site to your Home Screen. The iPhone app has been submitted to the App Store.',
    },
    {
      question: 'Can I move my BookTok videos to Bookstr?',
      answer:
        'Yes. Bookstr imports videos from TikTok with their captions and original dates, and helps match them to the books you talked about.',
    },
    {
      question: 'Are my shelves and reviews on Bookstr private?',
      answer:
        'No. Shelves, reviews, ratings, and reading goals on Bookstr are public. Your feed recommendations are worked out on your own device and are not shared.',
    },
  ],
  howTo: {
    name: 'How to move from Goodreads to Bookstr',
    description: 'Export your Goodreads library and import your shelves, ratings, reviews, and dates into Bookstr.',
    steps: [
      {
        name: 'Export your Goodreads library',
        text: 'On the Goodreads website, open Import and export, and press Export Library to download a CSV file.',
      },
      {
        name: 'Create a Bookstr account',
        text: 'Open bookstr.xyz or the Android app and sign up with any name. Save the key file you get, since nobody can recover a lost key.',
      },
      {
        name: 'Import the file',
        text: 'Open the Import page in Bookstr, press Choose the CSV file, and pick your Goodreads export.',
        url: `${BOOKSTR}/import`,
      },
      {
        name: 'Check your shelves',
        text: 'Bookstr shows how many books it found for each shelf before you import. Choose whether to post your ratings and reviews, then press Import.',
      },
    ],
  },
};

/** Prices and platforms agree across getendleaf.com, logfolio.co, and talemiapp.com, all checked in November or December 2026. */
const COMPARISON: [app: string, href: string, best: string, price: string, platforms: string, open: string][] = [
  ['Bookstr', `${BOOKSTR}/?${TAGS}`, 'Book videos and monthly clubs', 'Free', 'Web, Android', 'Yes'],
  ['StoryGraph', 'https://thestorygraph.com', 'Reading stats and picks by mood', 'Free, or Plus at $4.99 a month', 'Web, iOS, Android', 'No'],
  ['Hardcover', 'https://hardcover.app', 'A modern, social tracker', 'Free, or Supporter at $4.99 a month', 'Web, iOS, Android', 'No'],
  ['Fable', 'https://fable.co', 'Large, active book clubs', 'Free, or Plus at $5.99 a month', 'iOS, Android', 'No'],
  ['BookWyrm', 'https://joinbookwyrm.com', 'Small communities that run their own sites', 'Free, funded by donations', 'Web', 'Yes'],
];

const Out = ({ to, children }: { to: string; children: ReactNode }) =>
  <a href={to} target="_blank" rel="noopener noreferrer">{children}</a>;

const Picture = ({ name, alt }: { name: string; alt: string }) => (
  <figure>
    <img src={`${ASSETS}/${name}.webp`} alt={alt} width={1400} height={905} loading="lazy" className="w-full rounded-[1.75rem]" />
  </figure>
);

export default function BookstrGoodreadsAlternative() {
  return (
    <article className="prose prose-lg max-w-none">
      <p>
        Bookstr is a free, open source Goodreads alternative built around book videos. You can watch and film reviews,
        keep your shelves, and join a monthly book club where each chapter has its own discussion. The Android app is now{' '}
        <Out to={PLAY}>on Google Play</Out>, and the whole thing also runs in your browser at{' '}
        <Out to={`${BOOKSTR}/?${TAGS}`}>bookstr.xyz</Out>.
      </p>
      <p>
        I posted the first version of Bookstr in March 2025, and people asked for Goodreads import right away. This
        December we rebuilt the app. Now you can bring your library with you, and there are book clubs, book videos, and
        the real painted edges on special editions.
      </p>

      <div className="not-prose my-8 flex flex-wrap gap-3">
        <Pill to={PLAY}>Get Bookstr on Google Play</Pill>
        <Pill to={`${BOOKSTR}/?${TAGS}`} look="line">Open Bookstr in your browser</Pill>
      </div>

      <h2>Book videos and reviews in one BookTok feed</h2>
      <p>
        Each video on Bookstr has its book attached. When somebody convinces you to read a book, you add the title to your
        shelf from the video, without pausing to hunt for the name in the comments.
      </p>
      <Picture name="videos" alt="Bookstr on a phone: a BookTok video with its book attached, a Fourth Wing book page with painted edges, and the screen for filming a review" />
      <p>
        To film your own review, write a few notes first, and they scroll on the screen like a teleprompter while you
        record. Written reviews work too. If you already post on TikTok, you can import your videos with their captions and
        original dates. That&apos;s how 222 of my BookTok videos got there.
      </p>

      <h2>Spoiler-free online book clubs</h2>
      <p>
        Bookstr has 14 book clubs, one for each genre from horror to poetry, and each club reads a new book every month.
        January&apos;s picks start on January 1, 2027. The Fantasy club is reading <em>The Everlasting</em> by Alix E.
        Harrow, and the Sci-Fi club is reading <em>The Ministry of Time</em> by Kaliane Bradley.
      </p>
      <Picture name="clubs" alt="Bookstr book clubs on a phone: the list of monthly clubs, the Fantasy club's page for The Everlasting, and a separate discussion for each chapter" />
      <p>
        You mark chapters as you finish them, and the comments for a chapter stay covered until you&apos;ve read that far.
        You can also start a buddy read of any book with your friends. The monthly picks and discussion questions come from
        automated accounts called the Bookstr Hosts, which use AI. Everyone else in a club is a reader.{' '}
        <Out to={`${BOOKSTR}/clubs?${TAGS}`}>See January&apos;s book clubs</Out>.
      </p>

      <h2>Book tracking, content warnings, and series order</h2>
      <p>
        Bookstr keeps the shelves you&apos;d expect: want to read, reading, and finished. Scan a barcode to add a book, set
        a yearly goal, and see how many of an author&apos;s books you&apos;ve read. Series pages list the books
        in order and hide the description of any book past the one you&apos;re on.
      </p>
      <Picture name="library" alt="Book tracking in Bookstr: a want to read shelf, an author page, and book recommendations" />
      <p>
        Reviews can rate a book for spice, tears, and twists, along with content warnings for gore, sexual assault, and
        animal death (yes, including the dog). If nobody has rated a book for a warning, Bookstr tells you so, because a
        missing answer doesn&apos;t mean the book is free of it.
      </p>

      <h2>How to import your Goodreads library</h2>
      <ol>
        <li>On the Goodreads website, open <Out to="https://www.goodreads.com/review/import">Import and export</Out>, and press Export Library. You&apos;ll get a CSV file.</li>
        <li>Sign up on <Out to={`${BOOKSTR}/?${TAGS}`}>Bookstr</Out> with any name. You don&apos;t need an email address.</li>
        <li>Open Bookstr&apos;s <Out to={`${BOOKSTR}/import?${TAGS}`}>Import page</Out>, and choose the file.</li>
        <li>Check the count for each shelf, decide whether to post your ratings and reviews, and press Import.</li>
      </ol>
      <p>
        Your shelves, ratings, reviews, and finish dates come over. StoryGraph is the same, except that the export is under
        Manage Account. Exporting leaves your old account alone, so you can keep both while you decide.
      </p>

      <h2>A Goodreads alternative not owned by Amazon</h2>
      <p>
        Goodreads belongs to Amazon, and your account there lasts as long as Amazon wants it to. Bookstr runs on{' '}
        <a href="/blog/nostr101">Nostr</a>, an open network for social apps. Your account is a key that you hold, and your
        reviews and shelves are stored on servers run by different people. Other Nostr apps can read them, and no company,
        including ours, can take the account away. You can download your library as a spreadsheet whenever you want, and{' '}
        <Out to={CODE}>Bookstr&apos;s code is public</Out>.
      </p>
      <p>
        An account like that has two catches. Nobody can reset a lost key, so save the file you get at sign-up. Your
        shelves and reviews are also public, so leave out anything you&apos;d rather keep to yourself.
      </p>

      <h2>Goodreads alternatives compared</h2>
      <p>
        I make Bookstr, so weigh my opinion accordingly. Here are the other apps I&apos;d look at, with US prices from December
        2026. All five can import a Goodreads library.
      </p>
      <div className="not-prose my-8 overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-base">
          <thead>
            <tr className="bg-soap-mist">
              {['App', 'Best for', 'Price', 'Platforms', 'Open source'].map((h) => <th key={h} className="border border-border px-4 py-3 text-left">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map(([app, href, ...cells]) => (
              <tr key={app}>
                <td className="whitespace-nowrap border border-border px-4 py-3 font-semibold"><a href={href} target="_blank" rel="noopener noreferrer" className="text-soap-line underline underline-offset-2">{app}</a></td>
                {cells.map((cell, i) => <td key={i} className="border border-border px-4 py-3">{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        If you love charts about your reading, get StoryGraph. If you want a club with thousands of members today, Fable
        has those. Bookstr is new, and its clubs are small. Choose Bookstr if you want book videos and reviews in the same
        place, on an account that belongs to you.
      </p>

      <FAQSection
        title="Questions about Bookstr"
        items={(meta.faq ?? []).map(({ question, answer }) => ({ question, answer }))}
      />

      <h2>Related reading</h2>
      <ul>
        <li><a href="/blog/nostr101">Nostr 101: a beginner&apos;s guide</a></li>
        <li><a href="/blog/best-nostr-apps">The best Nostr apps for iOS, Android, and the web</a></li>
        <li><a href="/blog/managing-nostr-keys">How to manage your Nostr keys</a></li>
      </ul>

      <div className="not-prose my-10 flex flex-wrap gap-3">
        <Pill to={PLAY}>Get Bookstr on Google Play</Pill>
        <Pill to={`${BOOKSTR}/clubs?${TAGS}`} look="line">Join a January book club</Pill>
      </div>
    </article>
  );
}
