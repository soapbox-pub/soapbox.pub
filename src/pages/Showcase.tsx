import { useState, useMemo, useEffect, type ReactNode } from "react";
import { Loader2, Plus, Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { nip19 } from "nostr-tools";
import { Layout } from "@/components/Layout";
import { Band, Heading, Pill, StepLine, type Tone } from "@/components/site";
import { PageHero } from "@/components/network/PageHero";
import { NetworkField, type FieldEdge, type FieldNode } from "@/components/network/NetworkField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AppSubmissionForm } from "@/components/AppSubmissionForm";
import { AppShowcaseCard } from "@/components/AppShowcaseCard";
import LoginDialog from "@/components/auth/LoginDialog";
import SignupDialog from "@/components/auth/SignupDialog";
import { useSEO } from "@/hooks/useSEO";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useAppSubmissions, type AppSubmission } from "@/hooks/useAppSubmissions";
import { useIsMobile } from "@/hooks/useIsMobile";
import { cn, httpUrl, shuffleArray } from "@/lib/utils";

const HALLOWEEN_TAG = "Halloween Hackathon 2025";
const MODERATOR_NPUB = "npub1jvnpg4c6ljadf5t6ry0w9q0rnm4mksde87kglkrc993z46c39axsgq89sc";
const MODERATOR_HEX = (() => {
  try {
    const decoded = nip19.decode(MODERATOR_NPUB);
    return decoded.type === "npub" ? decoded.data : "";
  } catch {
    return "";
  }
})();

/** An app's icon filling its circle, or its first letter when the image is gone. */
function AppIcon({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span className="font-display text-[5cqw] font-extrabold text-soap-ink">{name.trim().charAt(0).toUpperCase()}</span>;
  return <img src={src} alt="" draggable={false} onError={() => setFailed(true)} className="h-full w-full object-cover" />;
}

const spots: Array<[number, number, number, string]> = [
  [770, 165, 100, "#ffffff"],
  [180, 170, 92, "#ffd234"],
  [800, 520, 94, "#ff4f98"],
  [175, 610, 98, "#ffffff"],
  [500, 715, 72, "#ffd234"],
  [485, 80, 68, "#ff4f98"],
];

/** Community apps tied to the tools they were built with. */
function AppNetwork({ apps }: { apps: AppSubmission[] }) {
  const { nodes, edges } = useMemo(() => {
    const picks = apps.slice(0, spots.length);
    const nodes: FieldNode[] = [
      { id: "far-a", x: 960, y: 335, r: 62, color: "#ffd234" },
      { id: "far-b", x: 20, y: 390, r: 50, color: "#ff4f98" },
      ...spots.map(([x, y, r, color], i): FieldNode => {
        const app = picks[i];
        if (!app) return { id: `spot-${i}`, x, y, r, color };
        return {
          id: `spot-${i}`, x, y, r, color, label: app.appName, href: httpUrl(app.websiteUrl), rim: true,
          inside: <AppIcon key={app.id} src={httpUrl(app.appIconUrl) ?? (app.appIconUrl?.startsWith("/") ? app.appIconUrl : undefined)} name={app.appName} />,
        };
      }),
      { id: "soapbox", x: 475, y: 400, r: 165, color: "#0a8cf0", icon: "/assets/network/soapbox.svg", iconScale: 0.6 },
    ];
    const edges: FieldEdge[] = [
      { a: "far-a", b: "spot-0", far: true },
      { a: "far-b", b: "spot-1", far: true },
      ...spots.map((_, i) => ({ a: "soapbox", b: `spot-${i}` })),
    ];
    return { nodes, edges };
  }, [apps]);
  return <NetworkField width={940} height={800} nodes={nodes} edges={edges} farLine="rgba(29,15,48,0.22)" lineWidth={30} lively />;
}

/** A band of app cards. Long ones start short, with a button for the rest. */
function AppBand({ tone, title, children, apps, filtering, onEdit, isModerator }: {
  tone: Tone;
  title: string;
  children?: ReactNode;
  apps: AppSubmission[];
  /** A search is on, so show all the matches. */
  filtering: boolean;
  onEdit: (app: AppSubmission) => void;
  isModerator: boolean;
}) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  if (apps.length === 0) return null;
  const shown = open || filtering ? apps : apps.slice(0, isMobile ? 4 : 9);
  return (
    <Band tone={tone}>
      <Heading title={title}>{children}</Heading>
      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((app) => <AppShowcaseCard key={app.id} app={app} onEdit={onEdit} showModerationControls={isModerator} />)}
      </div>
      {shown.length < apps.length && (
        <Button size="lg" className={cn("mt-10", tone === "night" && "bg-white text-soap-ink")} onClick={() => setOpen(true)}>Show all {apps.length}</Button>
      )}
    </Band>
  );
}

export default function Showcase() {
  const { user } = useCurrentUser();
  const { data: submissions, isLoading } = useAppSubmissions();
  const isMobile = useIsMobile();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showSubmissionForm, setShowSubmissionForm] = useState(false);
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [showSignupDialog, setShowSignupDialog] = useState(false);
  const [editingApp, setEditingApp] = useState<AppSubmission | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showAllTags, setShowAllTags] = useState(false);

  useEffect(() => {
    const tagParam = searchParams.get("tag");
    if (tagParam) setSelectedTag(tagParam);
  }, [searchParams]);

  const isModerator = user?.pubkey === MODERATOR_HEX;

  // Sorted into groups and shuffled once per load, so cards hold still while you type.
  const groups = useMemo(() => {
    const all = submissions ?? [];
    const visible = all.filter((app) => !app.isHidden);
    const apps = visible.filter((app) => !app.appTags.includes("Template"));
    const regular = apps.filter((app) => !app.appTags.includes(HALLOWEEN_TAG));
    return {
      templates: shuffleArray(visible.filter((app) => app.appTags.includes("Template"))),
      halloween: shuffleArray(apps.filter((app) => app.appTags.includes(HALLOWEEN_TAG) && app.isFeatured)),
      featured: shuffleArray(regular.filter((app) => app.isFeatured)),
      approved: shuffleArray(regular.filter((app) => app.isApproved && !app.isFeatured)),
      pending: regular.filter((app) => !app.isApproved),
      hidden: all.filter((app) => app.isHidden),
    };
  }, [submissions]);

  const term = searchTerm.trim().toLowerCase();
  const filterApps = (apps: AppSubmission[]) => apps.filter((app) => {
    const matchesSearch = !term ||
      app.appName.toLowerCase().includes(term) ||
      app.description.toLowerCase().includes(term) ||
      app.appTags.some((tag) => tag.toLowerCase().includes(term));
    return matchesSearch && (!selectedTag || app.appTags.includes(selectedTag));
  });

  const templatesOnly = selectedTag === "Template";
  const featured = templatesOnly ? [] : filterApps(groups.featured);
  const halloween = templatesOnly ? [] : filterApps(groups.halloween);
  const approved = templatesOnly ? [] : filterApps(groups.approved);
  const templates = filterApps(groups.templates);
  // The moderator sees all pending apps. Everyone else sees their own.
  const pending = templatesOnly || !user ? [] : filterApps(isModerator ? groups.pending : groups.pending.filter((app) => app.pubkey === user.pubkey));
  const hidden = templatesOnly || !isModerator ? [] : filterApps(groups.hidden);
  const nothing = featured.length + halloween.length + approved.length + templates.length === 0;

  const filtering = Boolean(term || selectedTag);

  // Most used tags first, with Template at the front when there are any.
  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const app of [...groups.featured, ...groups.approved, ...groups.templates]) {
      for (const tag of app.appTags) {
        if (tag !== HALLOWEEN_TAG && tag !== "Template") counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    const sorted = [...counts].sort((a, b) => b[1] - a[1]).map(([tag]) => tag);
    return groups.templates.length > 0 ? ["Template", ...sorted] : sorted;
  }, [groups]);
  const firstTags = tags.slice(0, isMobile ? 4 : 7);
  // A tag chosen by URL stays in view even if it isn't a common one.
  if (selectedTag && !firstTags.includes(selectedTag)) firstTags.push(selectedTag);
  const tagsShown = showAllTags ? tags : firstTags;

  const handleSubmitClick = () => {
    if (user) setShowSubmissionForm(true);
    else setShowLoginDialog(true);
  };

  const handleEditApp = (app: AppSubmission) => {
    setEditingApp(app);
    setShowSubmissionForm(true);
  };

  const handleFormClose = () => {
    setShowSubmissionForm(false);
    setEditingApp(null);
  };

  const handleTagSelect = (tag: string | null) => {
    setSelectedTag(tag);
    const next = new URLSearchParams(searchParams);
    if (tag) next.set("tag", tag);
    else next.delete("tag");
    setSearchParams(next, { preventScrollReset: true });
  };

  useSEO({
    title: 'App Showcase - Community-Submitted Apps Built with Soapbox Tools | Soapbox',
    description: 'Discover and submit applications built with Soapbox tools. Browse community-submitted projects, games, social platforms, and business applications. Submit your own app to the showcase.',
    type: 'website',
    image: '/assets/og/showcase.jpg',
    keywords: 'soapbox apps, nostr applications, app showcase, submit app, community apps, decentralized apps, nostr showcase, soapbox tools, app directory',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "Soapbox App Showcase",
      "description": "Community-submitted applications built with Soapbox tools",
      "author": {
        "@type": "Organization",
        "name": "Soapbox"
      }
    }
  });

  const chip = (active: boolean) => cn(
    "min-h-[44px] rounded-full px-5 font-display text-lg font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-yellow",
    active ? "bg-soap-ink text-white" : "bg-soap-mist hover:bg-soap-yellow",
  );
  const cards = { onEdit: handleEditApp, isModerator, filtering };

  return (
    <Layout>
      <PageHero
        tone="cyan"
        title="App showcase"
        art={<AppNetwork apps={groups.featured} />}
        actions={
          <>
            <Button size="lg" onClick={handleSubmitClick}><Plus aria-hidden="true" /> Submit your app</Button>
            <Pill to="/tools" look="line">See our tools</Pill>
          </>
        }
      >
        <p>Apps, games, and websites people in our community built with Soapbox tools.</p>
      </PageHero>

      <Band className="py-12 sm:py-16">
        <label className="relative block max-w-3xl">
          <span className="sr-only">Search apps</span>
          <Search className="absolute left-6 top-1/2 h-6 w-6 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search apps"
            className="h-16 w-full rounded-full border-[4px] border-soap-ink bg-white pl-16 pr-6 text-xl font-medium outline-none placeholder:text-muted-foreground focus:border-soap-blue"
          />
        </label>
        {tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by tag">
            <button type="button" className={chip(!selectedTag)} aria-pressed={!selectedTag} onClick={() => handleTagSelect(null)}>All apps</button>
            {tagsShown.map((tag) => (
              <button key={tag} type="button" className={chip(selectedTag === tag)} aria-pressed={selectedTag === tag} onClick={() => handleTagSelect(selectedTag === tag ? null : tag)}>
                {tag === "Template" ? "Templates" : tag}
              </button>
            ))}
            {tags.length > firstTags.length && (
              <button type="button" className="min-h-[44px] px-4 font-display text-lg font-bold underline decoration-[3px] underline-offset-4 hover:decoration-soap-yellow" aria-expanded={showAllTags} onClick={() => setShowAllTags(!showAllTags)}>
                {showAllTags ? "Fewer tags" : `${tags.length - firstTags.length} more tags`}
              </button>
            )}
          </div>
        )}
      </Band>

      {isLoading ? (
        <Band tone="yellow">
          <p className="flex items-center gap-4 font-display text-3xl font-bold" role="status">
            <Loader2 className="h-9 w-9 animate-spin motion-reduce:animate-none" aria-hidden="true" /> Loading apps
          </p>
        </Band>
      ) : (
        <>
          <AppBand tone="yellow" title="Featured apps" apps={featured} {...cards}>
            <p>Picked by our team.</p>
          </AppBand>

          <AppBand tone="night" title={HALLOWEEN_TAG} apps={halloween} {...cards}>
            <p>Featured entries from our Halloween hackathon.</p>
          </AppBand>

          <AppBand tone="mist" title={filtering ? "More apps" : `${approved.length} more apps`} apps={approved} {...cards} />

          <AppBand tone="pink" title="Templates" apps={templates} {...cards}>
            <p>Finished sites you can copy and make your own.</p>
          </AppBand>

          <AppBand tone="cyan" title={isModerator ? `Waiting for approval (${pending.length})` : "Your pending apps"} apps={pending} {...cards}>
            {!isModerator && (
              <p>
                Our moderators are reviewing these. Once approved, they'll show up here for everyone. You can
                edit them while they're pending.
              </p>
            )}
          </AppBand>

          <AppBand tone="blue" title={`Hidden apps (${hidden.length})`} apps={hidden} {...cards}>
            <p className="text-2xl">Only moderators can see these.</p>
          </AppBand>

          {nothing && (
            <Band tone="yellow">
              <Heading title={templatesOnly ? "No templates found" : "No apps found"}>
                <p>{filtering ? "Nothing matches that search and tag." : "Be the first to submit an app to the showcase."}</p>
              </Heading>
              {filtering && (
                <Button size="lg" className="mt-8" onClick={() => { setSearchTerm(""); handleTagSelect(null); }}>Clear the search</Button>
              )}
            </Band>
          )}
        </>
      )}

      <Band tone="violet">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Heading title="Add your app" />
          <Button size="lg" onClick={handleSubmitClick} className="bg-soap-yellow text-soap-ink hover:bg-white">
            <Plus aria-hidden="true" /> Submit your app
          </Button>
        </div>
        <StepLine
          className="mt-14"
          steps={[
            { mark: "1", color: "#ff4f98", title: "Log in with Nostr", body: "Your submission is signed with your own key, so only you can edit it." },
            { mark: "2", color: "#0668c4", title: "Describe your app", body: "A link to the app, a link to its code, an icon, a screenshot, and a few tags." },
            { mark: "3", color: "#1d0f30", title: "Get reviewed and listed", body: "Once a moderator approves your app, it shows up on this page." },
          ]}
        />
      </Band>

      <Dialog open={showSubmissionForm} onOpenChange={(open) => (open ? setShowSubmissionForm(true) : handleFormClose())}>
        <DialogContent className="max-h-[90vh] w-[calc(100%-1.5rem)] max-w-4xl overflow-y-auto rounded-[2rem] border-0 p-6 text-soap-ink shadow-none sm:rounded-[2rem] sm:p-10">
          <DialogHeader className="pr-8 text-left">
            <DialogTitle className="font-display text-3xl font-extrabold sm:text-4xl">{editingApp ? "Edit your app" : "Submit your app"}</DialogTitle>
          </DialogHeader>
          <AppSubmissionForm key={editingApp?.id ?? "new"} editingApp={editingApp || undefined} onSuccess={handleFormClose} onCancel={handleFormClose} />
        </DialogContent>
      </Dialog>

      <LoginDialog
        isOpen={showLoginDialog}
        onClose={() => setShowLoginDialog(false)}
        onLogin={() => {
          setShowLoginDialog(false);
          setShowSubmissionForm(true);
        }}
        onSignup={() => {
          setShowLoginDialog(false);
          setShowSignupDialog(true);
        }}
      />
      <SignupDialog
        isOpen={showSignupDialog}
        onClose={() => {
          setShowSignupDialog(false);
          setShowSubmissionForm(true);
        }}
      />
    </Layout>
  );
}
