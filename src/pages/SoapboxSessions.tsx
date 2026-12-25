import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Send } from "lucide-react";
import type { IconType } from "react-icons";
import { FaGlobe, FaMusic, FaPodcast, FaRss, FaSpotify, FaYoutube } from "react-icons/fa";
import { useNostr } from "@nostrify/react";
import { useNostrLogin, type NUser } from "@nostrify/react/login";
import { nip19 } from "nostr-tools";
import { Layout } from "@/components/Layout";
import { Band, Heading, Panel, Pill, Pills, TextLink } from "@/components/site";
import { PageHero } from "@/components/network/PageHero";
import { NetworkField, productNode, type FieldEdge, type FieldNode } from "@/components/network/NetworkField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { YouTubeEmbed } from "@/components/YouTubeEmbed";
import LoginDialog from "@/components/auth/LoginDialog";
import SignupDialog from "@/components/auth/SignupDialog";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useSEO } from "@/hooks/useSEO";
import { useToast } from "@/hooks/useToast";
import { httpUrl } from "@/lib/utils";

const SHOW = "https://sessions.soapbox.pub/";
const FEED = "https://sessions.soapbox.pub/rss.xml";
const YOUTUBE = "https://www.youtube.com/@SoapboxTechnology";

const places: Array<{ name: string; note: string; href: string; icon: IconType; color: string; x: number; y: number; r: number }> = [
  { name: "YouTube", note: "Full episodes on video", href: YOUTUBE, icon: FaYoutube, color: "#ed4c18", x: 820, y: 200, r: 84 },
  { name: "Spotify", note: "With the account you already have", href: "https://open.spotify.com/show/1uBFCX46GH0npKB46stxAO?si=3af5295a4f9a472a", icon: FaSpotify, color: "#a6db3c", x: 865, y: 490, r: 76 },
  { name: "Apple Podcasts", note: "On iPhone, iPad, and Mac", href: "https://podcasts.apple.com/us/podcast/soapbox-sessions/id1837576097", icon: FaPodcast, color: "#ff4f98", x: 690, y: 710, r: 72 },
  { name: "Fountain", note: "Listen and support the show", href: "https://fountain.fm/show/aq7IaS6bdQ6kF6NWDzzc", icon: FaMusic, color: "#ffd234", x: 390, y: 715, r: 66 },
  { name: "RSS feed", note: "For any podcast app", href: FEED, icon: FaRss, color: "#19e0ea", x: 120, y: 610, r: 70 },
];

const ownSite = { name: "Our own site", note: "Listen, and comment with a Nostr account", href: SHOW, icon: FaGlobe, color: "#ffffff" };

/** The two hosts, tied to each other and to the places their show goes out. */
const heroNodes: FieldNode[] = [
  ...places.map(({ name, href, icon: Icon, color, x, y, r }): FieldNode => ({
    id: name, x, y, r, color, href, label: name, rim: true,
    inside: <Icon className="h-[52%] w-[52%] text-soap-ink" aria-hidden="true" />,
  })),
  { id: "heather", x: 215, y: 235, r: 168, photo: "/assets/avatars/heather.jpg", focus: "50% 20%", label: "Heather Larson" },
  { id: "derek", x: 560, y: 405, r: 155, photo: "/assets/avatars/derek-headshot.jpg", focus: "38% 30%", label: "Derek Ross" },
];
const heroEdges: FieldEdge[] = [
  { a: "heather", b: "derek" },
  { a: "derek", b: "YouTube" }, { a: "derek", b: "Spotify" }, { a: "derek", b: "Apple Podcasts" },
  { a: "derek", b: "Fountain" }, { a: "heather", b: "RSS feed" },
];

const hosts = [
  {
    name: "Heather Larson",
    title: "Marketing Director",
    photo: "/assets/avatars/heather.jpg",
    focus: "50% 20%",
    bio: "Heather is Soapbox's Marketing Director and a champion of building without code. She brings a non-developer's view to the show, and demonstrates how people like her make websites and apps with tools like Shakespeare. She also helps organize events, from Austin conferences to independent music shows.",
  },
  {
    name: "Derek Ross",
    title: "Developer Relations",
    photo: "/assets/avatars/derek.jpg",
    focus: "50% 30%",
    bio: "Derek leads Developer Relations at Soapbox and is a long-time Nostr advocate. He's been around since before it was cool, going to conferences, \"purple pilling\" members of parliament, and building community platforms. He brings the technical side to the show.",
  },
];

/** MKStack made Podstr, and Podstr hosts the show. */
const madeNodes: FieldNode[] = [
  productNode("mkstack", 170, 200, 135),
  { id: "podstr", x: 500, y: 330, r: 128, color: "#ffd234", label: "Podstr", href: "https://podstr.org/", rim: true, inside: <FaPodcast className="h-1/2 w-1/2 text-soap-ink" aria-hidden="true" /> },
  { id: "sessions", x: 810, y: 175, r: 142, photo: "/assets/blog/announcing-soapbox-sessions-podcast/podcast-cover.png", focus: "50% 60%", label: "Soapbox Sessions", href: SHOW },
];
const madeEdges: FieldEdge[] = [{ a: "mkstack", b: "podstr" }, { a: "podstr", b: "sessions" }];

/** "01:07:21" as "67 minutes". */
function minutes(length: string): string {
  const seconds = length.split(":").reduce((total, part) => total * 60 + Number(part), 0);
  return seconds >= 60 ? `${Math.round(seconds / 60)} minutes` : "";
}

interface Episode {
  title: string;
  link: string;
  date: Date;
  length: string;
}

/** The show's most recent episodes, read from its public RSS feed. */
function useEpisodes(limit: number) {
  return useQuery<Episode[]>({
    queryKey: ["soapbox-sessions-episodes", limit],
    queryFn: async ({ signal }) => {
      const response = await fetch(FEED, { signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]) });
      if (!response.ok) throw new Error(`Feed answered ${response.status}`);
      const xml = new DOMParser().parseFromString(await response.text(), "text/xml");
      return [...xml.querySelectorAll("item")].slice(0, limit).flatMap((item) => {
        const text = (tag: string) => item.getElementsByTagName(tag)[0]?.textContent?.trim() ?? "";
        const link = httpUrl(text("link"));
        const date = new Date(text("pubDate"));
        return link && !isNaN(date.getTime()) ? [{ title: text("title"), link, date, length: text("itunes:duration") }] : [];
      });
    },
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });
}

export default function SoapboxSessions() {
  useSEO({
    title: 'Soapbox Sessions - Weekly Podcast on Nostr, AI & Decentralized Web',
    description: 'Join Derek Ross and Heather Larson for weekly insights on Nostr, AI, and the tools building the decentralized future. Listen on Podstr, Spotify, Apple Podcasts, or watch on YouTube.',
    image: '/assets/blog/announcing-soapbox-sessions-podcast/podcast-cover.png',
    type: 'website',
    keywords: 'soapbox sessions, nostr podcast, decentralized web, AI development, derek ross, heather larson, podstr, podcasting 2.0',
  });

  const { data: episodes } = useEpisodes(5);
  const [message, setMessage] = useState("");
  const [subject, setSubject] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [showSignupDialog, setShowSignupDialog] = useState(false);
  const { nostr } = useNostr();
  const { logins } = useNostrLogin();
  const { user } = useCurrentUser();
  const { toast } = useToast();

  const soapboxSessionsNpub = "npub1xxzpxp4xvueh8836reda2jyx674tuwvtla927837nuarqh375kqsw4dm62";

  // Decode the npub to get the hex pubkey
  const getSoapboxSessionsPubkey = () => {
    try {
      const decoded = nip19.decode(soapboxSessionsNpub);

      if (decoded.type === 'npub') {
        const hexPubkey = decoded.data as string;
        return hexPubkey;
      }
    } catch (error) {
      console.error("Failed to decode npub:", error);
    }
    return "";
  };

  const handleSubmitTip = async () => {
    if (!user) {
      setShowLoginDialog(true);
      return;
    }

    if (!message.trim()) {
      toast({
        title: "Message required",
        description: "Please enter a tip or question.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const recipientPubkey = getSoapboxSessionsPubkey();

      if (!recipientPubkey) {
        throw new Error("Invalid recipient pubkey");
      }

      // Get the current login to access private key
      const currentLogin = logins[0];

      if (!currentLogin) {
        throw new Error("No login found");
      }

      // Create the message content
      const fullMessage = subject
        ? `Subject: ${subject}\n\n${message}`
        : message;

      let eventToPublish;

      // Always try NIP-17 first if NIP-44 is available, otherwise fall back to NIP-04
      if (user?.signer?.nip44) {
        try {
          // Create proper NIP-17 DM following NIP-59 gift wrap protocol
          eventToPublish = await createNip17DM(user as NUser, recipientPubkey, fullMessage);
        } catch (nip17Error) {
          console.error("NIP-17 encryption failed, falling back to NIP-04:", nip17Error);
          // Fall back to NIP-04 encrypted kind 4 if NIP-17 fails
          eventToPublish = await createNip04DM(user as NUser, recipientPubkey, fullMessage);
        }
      } else if (user?.signer?.nip04) {
        // For signers without NIP-44, use NIP-04 encrypted kind 4 DM
        eventToPublish = await createNip04DM(user as NUser, recipientPubkey, fullMessage);
      } else {
        throw new Error('No encryption method available');
      }

      // Publish the event
      await nostr.event(eventToPublish, { signal: AbortSignal.timeout(10000) });

      toast({
        title: "Message sent",
        description: "Derek and Heather will see it in their messages.",
      });

      setMessage("");
      setSubject("");
    } catch (error) {
      console.error("Failed to send message:", error);

      toast({
        title: "Failed to send",
        description: `Error: ${error.message}`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper function to create proper NIP-17 DM following the universes pattern
  const createNip17DM = async (user: NUser, recipientPubkey: string, content: string) => {
    if (!user?.signer?.nip44) {
      throw new Error('NIP-44 encryption not available for NIP-17');
    }

    // Step 1: Create and sign the Kind 14 Private DM event
    const privateDM = await user.signer.signEvent({
      kind: 14,
      content: content,
      tags: [["p", recipientPubkey]],
      created_at: Math.floor(Date.now() / 1000),
    });

    // Step 2: Create Kind 13 Seal event (encrypted to recipient)
    const seal = await user.signer.signEvent({
      kind: 13,
      content: await user.signer.nip44.encrypt(recipientPubkey, JSON.stringify(privateDM)),
      tags: [], // Seal events have no tags
      created_at: Math.floor(Date.now() / 1000),
    });

    // Step 3: Create Kind 1059 Gift Wrap event (for recipient)
    const giftWrap = await user.signer.signEvent({
      kind: 1059, // Gift Wrap
      content: await user.signer.nip44.encrypt(recipientPubkey, JSON.stringify(seal)),
      tags: [["p", recipientPubkey]], // Recipient can find this via their pubkey
      created_at: Math.floor(Date.now() / 1000),
    });

    return giftWrap;
  };

  // Helper function to create NIP-04 encrypted kind 4 DM (fallback)
  const createNip04DM = async (user: NUser, recipientPubkey: string, content: string) => {
    if (!user?.signer?.nip04) {
      throw new Error('NIP-04 encryption not available');
    }

    // Use NIP-04 encryption for kind 4 DMs
    const encryptedContent = await user.signer.nip04.encrypt(recipientPubkey, content);

    const event = await user.signer.signEvent({
      kind: 4,
      content: encryptedContent,
      tags: [["p", recipientPubkey]],
      created_at: Math.floor(Date.now() / 1000),
    });

    return event;
  };

  const handleLogin = () => {
    setShowLoginDialog(false);
    toast({
      title: "Logged in",
      description: "You can now send tips and questions.",
    });
  };

  const handleSignup = () => {
    setShowLoginDialog(false);
    setShowSignupDialog(true);
  };

  return (
    <Layout>
      <PageHero
        tone="violet"
        title="Soapbox Sessions"
        actions={
          <>
            <Pill to={SHOW} look="yellow">Listen now <ArrowUpRight className="h-5 w-5" aria-hidden="true" /></Pill>
            <Pill to={YOUTUBE} look="white">Watch on YouTube</Pill>
          </>
        }
        art={<NetworkField width={960} height={800} nodes={heroNodes} edges={heroEdges} lineWidth={32} lively labels labelClassName="text-[0.7rem] sm:text-base" />}
      >
        <p>Our podcast about the decentralized web. Derek and Heather talk through what's new in Nostr, AI, and the tools people are building.</p>
      </PageHero>

      <Band tone="night">
        <Heading title="Watch the teaser" />
        <YouTubeEmbed src="https://www.youtube.com/embed/56NebbzJVjw?si=GEeJlrdcA4AJ9jJK" title="Soapbox Sessions Teaser" className="mb-0 mt-10" />
      </Band>

      <Band>
        <Heading title="Your hosts" />
        <div className="relative mt-12 grid gap-x-16 gap-y-14 md:grid-cols-2">
          {/* The hosts share a line on wide screens. */}
          <span aria-hidden="true" className="absolute left-32 top-[130px] hidden h-6 w-1/2 bg-soap-violet md:block" />
          {hosts.map((host) => (
            <div key={host.name} className="relative">
              <img src={host.photo} alt={host.name} loading="lazy" style={{ objectPosition: host.focus }} className="aspect-square w-60 rounded-full border-[12px] border-soap-violet object-cover md:w-[284px]" />
              <h3 className="mt-6 font-display text-3xl font-extrabold leading-tight sm:text-4xl">{host.name}</h3>
              <p className="mt-1 font-display text-xl font-bold">{host.title}</p>
              <p className="mt-4 max-w-xl text-lg leading-relaxed">{host.bio}</p>
            </div>
          ))}
        </div>
      </Band>

      {episodes && episodes.length > 0 && (
        <Band tone="yellow">
          <Heading title="Recent episodes" />
          <ol className="mt-10 border-b-[3px] border-soap-ink">
            {episodes.map((episode) => (
              <li key={episode.link} className="border-t-[3px] border-soap-ink">
                <a href={episode.link} target="_blank" rel="noopener noreferrer" className="group grid items-baseline gap-x-8 gap-y-1 py-5 outline-none md:grid-cols-[minmax(0,1fr)_10rem_7rem_auto]">
                  <span className="font-display text-2xl font-bold leading-tight group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4 group-focus-visible:underline sm:text-3xl">{episode.title}</span>
                  <span className="text-lg font-medium">{episode.date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</span>
                  <span className="text-lg font-medium">{minutes(episode.length)}</span>
                  <ArrowUpRight className="hidden h-7 w-7 self-center md:block" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
          <Pills><Pill to={SHOW} className="hover:border-white hover:bg-white">All episodes</Pill></Pills>
        </Band>
      )}

      <Band tone="mist">
        <Heading title="Where to listen" />
        <ul className="mt-12 grid gap-x-10 gap-y-5 md:grid-cols-2">
          {[ownSite, ...places].map(({ name, note, href, icon: Icon, color }) => (
            <li key={name}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-5 rounded-full bg-white p-3 pr-7 outline-none transition-colors hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-blue">
                <span className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: color === "#ffffff" ? "#e9f4ff" : color }}>
                  <Icon className="h-9 w-9" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-2xl font-bold leading-tight">{name}</span>
                  <span className="block text-lg leading-snug">{note}</span>
                </span>
                <ArrowUpRight className="h-7 w-7 shrink-0" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </Band>

      <Band tone="cyan">
        <div className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-2">
          <div>
            <Heading title="Hosted on Podstr, built with MKStack">
              <p>
                Soapbox Sessions is hosted on <TextLink to="https://podstr.org/">Podstr</TextLink>, a
                decentralized podcast platform that people who aren't developers built
                with <TextLink to="/mkstack">MKStack</TextLink>.
              </p>
              <p className="mt-4">
                Podstr is self-hosted, so the show isn't tied to one company's platform. It supports
                Podcasting 2.0: listeners can pay the show directly, and payments are split between
                contributors, even for just the part of an episode they were in.
              </p>
            </Heading>
            <Pills>
              <Pill to="https://podstr.org/">Visit Podstr</Pill>
              <Pill to={SHOW} look="line">Our show on Podstr</Pill>
            </Pills>
          </div>
          <NetworkField width={980} height={500} nodes={madeNodes} edges={madeEdges} lineWidth={30} lively labels labelClassName="text-xs sm:text-lg" className="-mx-2 sm:mx-0" />
        </div>
      </Band>

      <Band tone="pink">
        <div className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-2">
          <Heading title="Send us a tip or a question">
            <p>It goes to Derek and Heather as a private message on Nostr.</p>
          </Heading>
          <Panel tone="white">
            {user ? (
              <form onSubmit={(e) => { e.preventDefault(); handleSubmitTip(); }} className="space-y-6">
                <div>
                  <Label htmlFor="subject" className="mb-2 block font-display text-lg font-bold">Subject (optional)</Label>
                  <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="h-12 px-5 text-base md:text-base" />
                </div>
                <div>
                  <Label htmlFor="message" className="mb-2 block font-display text-lg font-bold">Your tip or question</Label>
                  <Textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} rows={5} className="rounded-3xl border-2 px-5 py-3 text-base" />
                </div>
                <Button type="submit" size="lg" disabled={isSubmitting || !message.trim()}>
                  <Send aria-hidden="true" /> {isSubmitting ? "Sending..." : "Send private message"}
                </Button>
                <p className="text-base">
                  Your message is encrypted with {user?.signer?.nip44 ? "NIP-17 gift wrap" : "NIP-04"}.
                </p>
              </form>
            ) : (
              <>
                <h3 className="font-display text-2xl font-bold">You'll need a Nostr account</h3>
                <p className="mt-2 text-lg leading-relaxed">It isn't run by any one company, and your data stays under your control.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button size="lg" onClick={() => setShowSignupDialog(true)}>Create account</Button>
                  <Button size="lg" variant="outline" onClick={() => setShowLoginDialog(true)}>Log in</Button>
                </div>
              </>
            )}
          </Panel>
        </div>
      </Band>

      <LoginDialog isOpen={showLoginDialog} onClose={() => setShowLoginDialog(false)} onLogin={handleLogin} onSignup={handleSignup} />
      <SignupDialog isOpen={showSignupDialog} onClose={() => setShowSignupDialog(false)} />
    </Layout>
  );
}
