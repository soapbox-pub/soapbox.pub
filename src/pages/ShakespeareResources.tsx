import { Bot, CodeXml, FolderInput, GitBranch, KeyRound, Rocket, type LucideIcon } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Band, Heading, Pill, Pills } from '@/components/site';
import { PageHero } from '@/components/network/PageHero';
import { NetworkField, productNode, type FieldEdge, type FieldNode } from '@/components/network/NetworkField';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { BlogList } from '@/components/blog/BlogList';
import { ShakespeareMailchimpForm } from '@/components/ShakespeareMailchimpForm';
import { YouTubeEmbed } from '@/components/YouTubeEmbed';
import { useSEO } from '@/hooks/useSEO';
import { getAllPostsIncludingResources } from '@/lib/blog/utils';

/** What the videos cover, around Shakespeare. */
const topics: Array<{ id: string; label: string; icon: LucideIcon; x: number; y: number; r: number; color: string }> = [
  { id: 'import', label: 'Importing projects', icon: FolderInput, x: 185, y: 185, r: 98, color: '#19e0ea' },
  { id: 'git', label: 'Version control', icon: GitBranch, x: 480, y: 95, r: 80, color: '#ffffff' },
  { id: 'code', label: 'Editing code', icon: CodeXml, x: 780, y: 185, r: 102, color: '#a6db3c' },
  { id: 'deploy', label: 'Deploying', icon: Rocket, x: 795, y: 555, r: 104, color: '#19e0ea' },
  { id: 'models', label: 'AI models', icon: Bot, x: 485, y: 690, r: 80, color: '#ffffff' },
  { id: 'providers', label: 'AI providers', icon: KeyRound, x: 180, y: 575, r: 100, color: '#a6db3c' },
];
const topicNodes: FieldNode[] = [
  ...topics.map(({ id, label, icon: Icon, x, y, r, color }): FieldNode => ({
    id, label, x, y, r, color, rim: true,
    inside: <Icon className="h-[46%] w-[46%] text-soap-ink" strokeWidth={2} aria-hidden="true" />,
  })),
  productNode('shakespeare', 480, 385, 158, { to: '/shakespeare', label: undefined }),
];
const topicEdges: FieldEdge[] = topics.map((t) => ({ a: 'shakespeare', b: t.id }));

const faqData = [
  {
    question: "What is Shakespeare?",
    answer: "Shakespeare is an AI-powered website builder that runs directly in your web browser. Describe the website you want, and Shakespeare builds it while you watch a live preview. You can view and edit the code, and share your site with a unique URL."
  },
  {
    question: "Do I need coding experience to use Shakespeare?",
    answer: "No. Shakespeare is for beginners and experienced developers alike. Describe your app in the chat, and Shakespeare writes the code. Developers can also view and edit the code directly."
  },
  {
    question: "How much does Shakespeare cost?",
    answer: "Shakespeare itself is free. It's a tool for using AI models, and the models charge by usage. Some are practically free (Google's Gemini Flash, for example) and others cost more (Claude Sonnet 4, for example). We can't change their pricing, but you can choose which model to use and configure your own providers. If you don't want to set up a provider, we offer a default one with several price points."
  },
  {
    question: "What types of websites can I build with Shakespeare?",
    answer: "Most kinds: portfolios, business sites, e-commerce stores, blogs, dashboards, social media apps, and more. It can make a simple landing page or a complex web app. Shakespeare is especially good at Nostr sites, including clients, explorers, and other tools that use the protocol."
  },
  {
    question: "What can't I build with Shakespeare?",
    answer: "Shakespeare only builds sites that run in the browser. You can't build backend services, mobile apps, or desktop apps with it. We also don't recommend it for sites that handle sensitive or private user data."
  },
  {
    question: "What AI providers does Shakespeare support?",
    answer: "Shakespeare supports OpenRouter, OpenAI, Anthropic, xAI, PayPerQ, Z.ai, Moonshot, and custom providers that you add. There's also a default provider if you don't want to set one up."
  },
  {
    question: "Can I import existing projects into Shakespeare?",
    answer: "Yes. Shakespeare can import code from GitHub, GitLab, Nostr repositories, and .zip files. You can work on existing projects with AI and submit pull requests back to the original repositories."
  },
  {
    question: "Can I download my website's source code?",
    answer: "Yes. You can download all of the source code as a ZIP file, deploy it wherever you want, or keep working on it on your own computer. You can also sync it with your GitHub or GitLab account for version control and collaboration."
  },
  {
    question: "Where is my data stored?",
    answer: "Shakespeare runs entirely in your web browser, so your data is stored locally on your device. We don't store your personal data or website content on our servers. If you choose to sign in with a Nostr key, your Nostr events will be submitted to relays."
  },
  {
    question: "What makes Shakespeare different from other website builders?",
    answer: "You aren't locked into a platform, your data stays yours, and you can choose between competing AI providers. Shakespeare is also open source, and it's built to work with decentralized, censorship-resistant systems."
  }
];

const community = ['Live chat with builders', 'Workshops and events', 'The #ShakespeareDIY feed', 'The ambassador program', 'Channels by topic'];

export default function ShakespeareResources() {
  useSEO({
    title: 'Shakespeare Resources - FAQ & Guides | Soapbox',
    description: 'Complete resource hub for Shakespeare AI website builder. Find answers to frequently asked questions and explore tutorials on how to make the most of Shakespeare.',
    type: 'website',
    keywords: 'shakespeare resources, shakespeare faq, shakespeare blog, ai website builder help, shakespeare tutorials',
    image: '/assets/images/shakespeare-screenshots/resrouce-center.png',
  });

  const shakespearePosts = getAllPostsIncludingResources().filter((post) => post.tags?.includes('shakespeare-resource'));

  return (
    <Layout>
      <PageHero
        tone="yellow"
        title="Shakespeare resources"
        actions={
          <>
            <Pill to="#videos" className="hover:border-white hover:bg-white">Watch the videos</Pill>
            <Pill to="#faq" look="line" className="hover:border-white hover:bg-white">Questions</Pill>
            <Pill to="#guides" look="line" className="hover:border-white hover:bg-white">Guides</Pill>
          </>
        }
        art={<NetworkField width={960} height={800} nodes={topicNodes} edges={topicEdges} lineWidth={30} activeLine="#0a8cf0" lively labels labelClassName="text-xs sm:text-base" />}
      >
        <p>A resource hub for our AI app builder: videos, written guides, and answers to common questions.</p>
      </PageHero>

      <Band tone="night" id="videos" className="scroll-mt-[72px]">
        <Heading title="Video tutorials">
          <p>One playlist covers importing projects, version control, editing code, deploying, and choosing AI models and providers.</p>
        </Heading>
        <YouTubeEmbed
          src="https://www.youtube.com/embed/videoseries?si=NoONPhl3VGl5cEOX&list=PLPVwsk16NNURX_8MJxm5luRZpGVoZ7Qba"
          title="Shakespeare Tutorial Playlist - Complete Guide Series"
          className="mb-0 mt-12"
        />
      </Band>

      <Band tone="mist" id="faq" className="scroll-mt-[72px] overflow-visible">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <Heading title="Frequently asked questions" className="self-start lg:sticky lg:top-[120px]" />
          <Accordion type="single" collapsible className="w-full border-t-[3px] border-soap-ink">
            {faqData.map((faq, index) => (
              <AccordionItem key={faq.question} value={`item-${index}`} className="border-soap-ink">
                <AccordionTrigger className="gap-4 py-5 text-left text-xl leading-snug sm:text-2xl sm:leading-snug">{faq.question}</AccordionTrigger>
                <AccordionContent className="max-w-2xl pb-7">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Band>

      <Band id="guides" className="scroll-mt-[72px]">
        <Heading title="Shakespeare guides and tutorials" className="mb-12" />
        {shakespearePosts.length > 0 ? (
          <BlogList posts={shakespearePosts} />
        ) : (
          <p className="text-lg">There aren't any guides here yet.</p>
        )}
      </Band>

      <Band tone="pink">
        <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-2">
          <div>
            <Heading title="Join the community">
              <p>Talk with other people building with Shakespeare, and get help with your project.</p>
            </Heading>
            <Pills><Pill to="/shakespeare-community">Visit the community</Pill></Pills>
          </div>
          {/* What the community page has, hung on one line. */}
          <ul className="relative grid gap-5">
            <span aria-hidden="true" className="absolute bottom-6 left-[18px] top-6 w-3 bg-white" />
            {community.map((item) => (
              <li key={item} className="relative flex items-center gap-5 font-display text-2xl font-bold leading-tight sm:text-3xl">
                <span aria-hidden="true" className="h-12 w-12 shrink-0 rounded-full border-[8px] border-white bg-soap-yellow" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Band>

      <Band tone="violet">
        <div className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-2">
          <Heading title="Hear about new features" />
          <ShakespeareMailchimpForm className="bg-white" />
        </div>
      </Band>
    </Layout>
  );
}
