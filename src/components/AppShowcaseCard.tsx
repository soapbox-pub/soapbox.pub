import React, { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle,
  Contact,
  Edit,
  Eye,
  EyeOff,
  GitBranch,
  Home,
  MoreVertical,
  Star,
  StarOff,
  User,
  XCircle,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Pill } from '@/components/site';
import type { AppSubmission } from '@/hooks/useAppSubmissions';
import { httpUrl } from '@/lib/utils';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useNostrPublish } from '@/hooks/useNostrPublish';
import { useNostr } from '@nostrify/react';
import type { NostrEvent } from '@nostrify/nostrify';
import { useAuthor } from '@/hooks/useAuthor';
import { nip19 } from 'nostr-tools';
import { toast } from '@/hooks/useToast';
import { useQueryClient } from '@tanstack/react-query';

// Stand-in colors for apps whose images are gone.
const plainColors = ['#19e0ea', '#ff4f98', '#a6db3c', '#ffd234'];

interface AppShowcaseCardProps {
  app: AppSubmission;
  onEdit?: (app: AppSubmission) => void;
  showModerationControls?: boolean;
  hideApprovalStatus?: boolean; // Hide pending/approval badges
}

/**
 * One community app: its screenshot, its icon tied to the person who made it,
 * and ways to open it. The card is white, so put it on a colored or mist band.
 */
export function AppShowcaseCard({ app, onEdit, showModerationControls, hideApprovalStatus }: AppShowcaseCardProps) {
  const { user } = useCurrentUser();
  const { nostr } = useNostr();
  const { mutate: publishEvent, isPending } = useNostrPublish();
  const queryClient = useQueryClient();
  const [imageError, setImageError] = useState(false);
  const [iconError, setIconError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  // Get author pubkey from authorNpub field
  const authorPubkey = React.useMemo(() => {
    if (!app.authorNpub) return app.pubkey; // Fallback to event pubkey

    try {
      // If it's already a hex key, use it directly
      if (app.authorNpub.length === 64 && /^[0-9a-f]+$/i.test(app.authorNpub)) {
        return app.authorNpub;
      }

      // Otherwise try to decode as npub
      const decoded = nip19.decode(app.authorNpub);
      return decoded.type === 'npub' ? decoded.data : app.pubkey;
    } catch {
      return app.pubkey; // Fallback to event pubkey if decode fails
    }
  }, [app.authorNpub, app.pubkey]);

  const { data: authorData } = useAuthor(authorPubkey);
  const isOwner = user?.pubkey === app.pubkey;
  const MODERATOR_NPUB = 'npub1jvnpg4c6ljadf5t6ry0w9q0rnm4mksde87kglkrc993z46c39axsgq89sc';
  const MODERATOR_HEX = (() => {
    try {
      const decoded = nip19.decode(MODERATOR_NPUB);
      return decoded.type === 'npub' ? decoded.data : '';
    } catch {
      return '';
    }
  })();
  const isModerator = user?.pubkey === MODERATOR_HEX;

  // Submissions come from anyone's events, so only link to http(s) URLs.
  const websiteUrl = httpUrl(app.websiteUrl);
  const repositoryUrl = httpUrl(app.repositoryUrl);

  // Check if this is a Halloween submission by looking for Halloween tags
  const isHalloweenSubmission = app.appTags.includes('Halloween Hackathon 2025');

  // Get contact info from Halloween submissions (these have lightning/email tags)
  const getContactInfo = () => {
    if (!isHalloweenSubmission) return null;

    // Look for lightning and email tags in the event tags
    const lightningTag = app.tags?.find((tag: string[]) => tag[0] === 'lightning')?.[1];
    const emailTag = app.tags?.find((tag: string[]) => tag[0] === 'email')?.[1];

    return { lightning: lightningTag, email: emailTag };
  };

  const handleCopyContactInfo = () => {
    const contactInfo = getContactInfo();
    if (!contactInfo) return;

    const info: string[] = [];
    if (contactInfo.lightning) info.push(`Lightning: ${contactInfo.lightning}`);
    if (contactInfo.email) info.push(`Email: ${contactInfo.email}`);

    const textToCopy = info.join('\n');
    navigator.clipboard.writeText(textToCopy);

    toast({
      title: 'Contact info copied',
      description: info.join(', ')
    });
  };

  const handleModerationAction = async (action: 'feature' | 'unfeature' | 'approve' | 'unapprove' | 'hide' | 'unhide' | 'homepage' | 'unhomepage') => {
    if (!isModerator || !user) return;

    const dTag = app.tags.find(tag => tag[0] === 'd')?.[1];
    if (!dTag) {
      toast({
        title: 'Error',
        description: 'Cannot perform moderation action: missing app identifier',
        variant: 'destructive'
      });
      return;
    }

    const appCoordinate = `${app.kind}:${app.pubkey}:${dTag}`;

    try {
      // Create abort controller for this action
      const abortController = new AbortController();
      const signal = AbortSignal.any([abortController.signal, AbortSignal.timeout(5000)]);

      if (action === 'homepage' || action === 'unhomepage') {
        // Get current homepage apps list
        const currentHomepageLists = await nostr.query([{
          kinds: [30267],
          authors: [MODERATOR_HEX],
          '#d': ['soapbox-homepage-apps'],
          limit: 1
        }], { signal });

        const currentHomepageList = currentHomepageLists.reduce((latest: NostrEvent | null, current: NostrEvent) =>
          !latest || current.created_at > latest.created_at ? current : latest,
          null as NostrEvent | null
        );

        // Get current homepage app coordinates
        const currentHomepageApps = new Set<string>();
        if (currentHomepageList) {
          currentHomepageList.tags
            .filter(tag => tag[0] === 'a')
            .forEach(tag => currentHomepageApps.add(tag[1]));
        }

        // Update the homepage set
        if (action === 'homepage') {
          currentHomepageApps.add(appCoordinate);
        } else {
          currentHomepageApps.delete(appCoordinate);
        }

        // Publish updated homepage apps list
        publishEvent({
          kind: 30267,
          content: 'Soapbox homepage apps curated by moderators',
          tags: [
            ['d', 'soapbox-homepage-apps'],
            ['title', 'Soapbox Homepage Apps'],
            ['description', 'Apps displayed on the Soapbox homepage'],
            ...Array.from(currentHomepageApps).map(coord => ['a', coord])
          ],
          created_at: Math.floor(Date.now() / 1000)
        });

        // If adding to homepage, also ensure it's approved
        if (action === 'homepage') {
          // Get current approved apps list
          const currentApprovedLists = await nostr.query([{
            kinds: [30267],
            authors: [MODERATOR_HEX],
            '#d': ['soapbox-approved-apps'],
            limit: 1
          }], { signal });

          const currentApprovedList = currentApprovedLists.reduce((latest: NostrEvent | null, current: NostrEvent) =>
            !latest || current.created_at > latest.created_at ? current : latest,
            null as NostrEvent | null
          );

          // Get current approved app coordinates
          const currentApprovedApps = new Set<string>();
          if (currentApprovedList) {
            currentApprovedList.tags
              .filter(tag => tag[0] === 'a')
              .forEach(tag => currentApprovedApps.add(tag[1]));
          }

          // Add to approved list if not already there
          currentApprovedApps.add(appCoordinate);

          // Publish updated approved apps list
          publishEvent({
            kind: 30267,
            content: 'Soapbox approved apps curated by moderators',
            tags: [
              ['d', 'soapbox-approved-apps'],
              ['title', 'Soapbox Approved Apps'],
              ['description', 'Apps approved for the Soapbox showcase'],
              ...Array.from(currentApprovedApps).map(coord => ['a', coord])
            ],
            created_at: Math.floor(Date.now() / 1000)
          });
        }

      } else if (action === 'feature' || action === 'unfeature') {
        // Get current featured apps list
        const currentFeaturedLists = await nostr.query([{
          kinds: [30267],
          authors: [MODERATOR_HEX],
          '#d': ['soapbox-featured-apps'],
          limit: 1
        }], { signal });

        const currentFeaturedList = currentFeaturedLists.reduce((latest: NostrEvent | null, current: NostrEvent) =>
          !latest || current.created_at > latest.created_at ? current : latest,
          null as NostrEvent | null
        );

        // Get current featured app coordinates
        const currentFeaturedApps = new Set<string>();
        if (currentFeaturedList) {
          currentFeaturedList.tags
            .filter(tag => tag[0] === 'a')
            .forEach(tag => currentFeaturedApps.add(tag[1]));
        }

        // Update the featured set
        if (action === 'feature') {
          currentFeaturedApps.add(appCoordinate);
        } else {
          currentFeaturedApps.delete(appCoordinate);
        }

        // Publish updated featured apps list
        publishEvent({
          kind: 30267,
          content: 'Soapbox featured apps curated by moderators',
          tags: [
            ['d', 'soapbox-featured-apps'],
            ['title', 'Soapbox Featured Apps'],
            ['description', 'Apps featured in the Soapbox showcase'],
            ...Array.from(currentFeaturedApps).map(coord => ['a', coord])
          ],
          created_at: Math.floor(Date.now() / 1000)
        });

        // If featuring an app, also ensure it's approved
        if (action === 'feature') {
          // Get current approved apps list
          const currentApprovedLists = await nostr.query([{
            kinds: [30267],
            authors: [MODERATOR_HEX],
            '#d': ['soapbox-approved-apps'],
            limit: 1
          }], { signal });

          const currentApprovedList = currentApprovedLists.reduce((latest: NostrEvent | null, current: NostrEvent) =>
            !latest || current.created_at > latest.created_at ? current : latest,
            null as NostrEvent | null
          );

          // Get current approved app coordinates
          const currentApprovedApps = new Set<string>();
          if (currentApprovedList) {
            currentApprovedList.tags
              .filter(tag => tag[0] === 'a')
              .forEach(tag => currentApprovedApps.add(tag[1]));
          }

          // Add to approved list if not already there
          currentApprovedApps.add(appCoordinate);

          // Publish updated approved apps list
          publishEvent({
            kind: 30267,
            content: 'Soapbox approved apps curated by moderators',
            tags: [
              ['d', 'soapbox-approved-apps'],
              ['title', 'Soapbox Approved Apps'],
              ['description', 'Apps approved for the Soapbox showcase'],
              ...Array.from(currentApprovedApps).map(coord => ['a', coord])
            ],
            created_at: Math.floor(Date.now() / 1000)
          });
        }

      } else if (action === 'approve' || action === 'unapprove') {
        // Get current approved apps list
        const currentApprovedLists = await nostr.query([{
          kinds: [30267],
          authors: [MODERATOR_HEX],
          '#d': ['soapbox-approved-apps'],
          limit: 1
        }], { signal });

        const currentApprovedList = currentApprovedLists.reduce((latest: NostrEvent | null, current: NostrEvent) =>
          !latest || current.created_at > latest.created_at ? current : latest,
          null as NostrEvent | null
        );

        // Get current approved app coordinates
        const currentApprovedApps = new Set<string>();
        if (currentApprovedList) {
          currentApprovedList.tags
            .filter(tag => tag[0] === 'a')
            .forEach(tag => currentApprovedApps.add(tag[1]));
        }

        // Update the approved set
        if (action === 'approve') {
          currentApprovedApps.add(appCoordinate);
        } else {
          currentApprovedApps.delete(appCoordinate);
        }

        // Publish updated approved apps list
        publishEvent({
          kind: 30267,
          content: 'Soapbox approved apps curated by moderators',
          tags: [
            ['d', 'soapbox-approved-apps'],
            ['title', 'Soapbox Approved Apps'],
            ['description', 'Apps approved for the Soapbox showcase'],
            ...Array.from(currentApprovedApps).map(coord => ['a', coord])
          ],
          created_at: Math.floor(Date.now() / 1000)
        });

      } else if (action === 'hide' || action === 'unhide') {
        // Get current hidden apps list
        const currentHiddenLists = await nostr.query([{
          kinds: [30267],
          authors: [MODERATOR_HEX],
          '#d': ['soapbox-hidden-apps'],
          limit: 1
        }], { signal });

        const currentHiddenList = currentHiddenLists.reduce((latest: NostrEvent | null, current: NostrEvent) =>
          !latest || current.created_at > latest.created_at ? current : latest,
          null as NostrEvent | null
        );

        // Get current hidden app coordinates
        const currentHiddenApps = new Set<string>();
        if (currentHiddenList) {
          currentHiddenList.tags
            .filter(tag => tag[0] === 'a')
            .forEach(tag => currentHiddenApps.add(tag[1]));
        }

        // Update the hidden set
        if (action === 'hide') {
          currentHiddenApps.add(appCoordinate);
        } else {
          currentHiddenApps.delete(appCoordinate);
        }

        // Publish updated hidden apps list
        publishEvent({
          kind: 30267,
          content: 'Soapbox hidden apps managed by moderators',
          tags: [
            ['d', 'soapbox-hidden-apps'],
            ['title', 'Soapbox Hidden Apps'],
            ['description', 'Apps hidden from public view in the Soapbox showcase'],
            ...Array.from(currentHiddenApps).map(coord => ['a', coord])
          ],
          created_at: Math.floor(Date.now() / 1000)
        });
      }

      // Invalidate queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['app-submissions'] });

      // If this is a Halloween app, also invalidate Halloween queries
      if (isHalloweenSubmission) {
        queryClient.invalidateQueries({ queryKey: ['halloween-submissions'] });
        queryClient.invalidateQueries({ queryKey: ['halloween-submissions-with-contacts'] });
      }

      toast({
        title: 'Done',
        description: `App "${app.appName}" ${action}d successfully`
      });

    } catch (error) {
      console.error('Moderation action failed:', error);
      toast({
        title: 'Error',
        description: `Failed to ${action} app "${app.appName}"`,
        variant: 'destructive'
      });
    }
  };

  const plainColor = plainColors[app.appName.length % plainColors.length];
  const authorName = authorData?.metadata?.name || authorData?.metadata?.display_name || 'Anonymous';
  const avatar = httpUrl(authorData?.metadata?.picture);
  const contact = getContactInfo();
  const roundButton = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-soap-ink text-soap-ink outline-none transition-colors hover:border-soap-yellow hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-yellow';

  return (
    <article className="flex h-full min-w-0 flex-col rounded-[2rem] bg-white p-2 text-soap-ink">
      <div className="relative">
        <a href={websiteUrl} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-[1.6rem] bg-soap-mist outline-none focus-visible:ring-4 focus-visible:ring-soap-yellow">
          {imageError || !app.screenshotUrl ? (
            <span aria-hidden="true" className="flex aspect-video w-full items-center px-7 pb-6 font-display text-4xl font-extrabold leading-none tracking-tight" style={{ backgroundColor: plainColor }}>
              <span className="line-clamp-2 [overflow-wrap:anywhere]">{app.appName}</span>
            </span>
          ) : (
            <img
              src={app.screenshotUrl}
              alt={`${app.appName} screenshot`}
              loading="lazy"
              className="aspect-video w-full object-cover object-top transition-opacity group-hover:opacity-90"
              onError={() => setImageError(true)}
            />
          )}
        </a>

        {/* Visitors only see that a submission is pending. The rest is for the moderator. */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5 font-display text-sm font-bold">
          {isModerator && app.isFeatured && <span className="rounded-full bg-soap-yellow px-3 py-1">Featured</span>}
          {isModerator && app.isHomepage && <span className="rounded-full bg-soap-cyan px-3 py-1">Homepage</span>}
          {!app.isApproved && !hideApprovalStatus && <span className="rounded-full bg-soap-ink px-3 py-1 text-white">Pending</span>}
        </div>

        {(isOwner || showModerationControls) && (
          <DropdownMenu>
            <DropdownMenuTrigger aria-label={`Manage ${app.appName}`} className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white outline-none transition-colors hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-yellow">
              <MoreVertical className="h-5 w-5" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {isOwner && (
                <DropdownMenuItem onClick={() => onEdit?.(app)}>
                  <Edit className="mr-2 h-4 w-4" /> Edit app
                </DropdownMenuItem>
              )}
              {showModerationControls && isModerator && (
                <>
                  {(contact?.lightning || contact?.email) && (
                    <DropdownMenuItem onClick={handleCopyContactInfo}>
                      <Contact className="mr-2 h-4 w-4" /> Copy contact info
                    </DropdownMenuItem>
                  )}
                  {!app.isApproved && (
                    <DropdownMenuItem onClick={() => handleModerationAction('approve')} disabled={isPending}>
                      <CheckCircle className="mr-2 h-4 w-4" /> Approve
                    </DropdownMenuItem>
                  )}
                  {app.isApproved && !app.isFeatured && (
                    <DropdownMenuItem onClick={() => handleModerationAction('unapprove')} disabled={isPending}>
                      <XCircle className="mr-2 h-4 w-4" /> Unapprove
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => handleModerationAction(app.isFeatured ? 'unfeature' : 'feature')} disabled={isPending}>
                    {app.isFeatured ? <><StarOff className="mr-2 h-4 w-4" /> Un-feature</> : <><Star className="mr-2 h-4 w-4" /> Feature</>}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleModerationAction(app.isHomepage ? 'unhomepage' : 'homepage')} disabled={isPending}>
                    <Home className="mr-2 h-4 w-4" /> {app.isHomepage ? 'Remove from homepage' : 'Add to homepage'}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleModerationAction(app.isHidden ? 'unhide' : 'hide')} disabled={isPending}>
                    {app.isHidden ? <><Eye className="mr-2 h-4 w-4" /> Unhide</> : <><EyeOff className="mr-2 h-4 w-4" /> Hide</>}
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <div className="flex flex-1 flex-col px-3 pb-3 sm:px-4 sm:pb-4">
        {/* The app and the person who made it, tied together. */}
        <div className="relative z-10 -mt-9 flex items-center" aria-hidden="true">
          <span className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-full border-[6px] border-white bg-soap-mist">
            {iconError || !app.appIconUrl ? (
              <span className="flex h-full w-full items-center justify-center bg-soap-ink font-display text-2xl font-extrabold text-white">{app.appName.trim().charAt(0).toUpperCase()}</span>
            ) : (
              <img src={app.appIconUrl} alt="" loading="lazy" className="h-full w-full object-cover" onError={() => setIconError(true)} />
            )}
          </span>
          <span className="-ml-1 h-2.5 w-8 bg-soap-blue" />
          <span className="-ml-1 flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-[5px] border-white bg-soap-cyan">
            {avatar && !avatarError ? (
              <img src={avatar} alt="" loading="lazy" className="h-full w-full object-cover" onError={() => setAvatarError(true)} />
            ) : (
              <User className="h-5 w-5" />
            )}
          </span>
        </div>

        <h3 className="mt-3 break-words font-display text-2xl font-bold leading-tight" title={app.appName}>
          {app.appName.length > 50 ? `${app.appName.slice(0, 50)}...` : app.appName}
        </h3>
        <p className="mt-1 truncate text-base font-medium">
          by{' '}
          <a
            href={`https://ditto.pub/${app.authorNpub || nip19.npubEncode(authorPubkey)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-soap-line underline decoration-2 underline-offset-4 hover:decoration-soap-yellow"
          >
            {authorName}
          </a>
        </p>
        <p className="mt-3 line-clamp-3 text-lg leading-snug">{app.description}</p>
        {app.appTags.length > 0 && (
          <p className="mt-3 text-base text-muted-foreground">
            {app.appTags.slice(0, 3).join(', ')}
            {app.appTags.length > 3 && `, and ${app.appTags.length - 3} more`}
          </p>
        )}

        <div className="mt-auto flex items-center gap-2 pt-5">
          <Pill to={`https://shakespeare.diy/clone?url=${encodeURIComponent(app.repositoryUrl)}`} size="sm" className="mr-auto min-w-0 shrink px-4">
            Edit in Shakespeare
          </Pill>
          {app.repositoryUrl.startsWith('nostr://') ? (
            <button
              type="button"
              className={roundButton}
              title="Copy Nostr git URL"
              aria-label="Copy Nostr git URL"
              onClick={() => {
                navigator.clipboard.writeText(app.repositoryUrl);
                toast({ title: 'Copied', description: 'Nostr git URL copied to clipboard' });
              }}
            >
              <GitBranch className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : repositoryUrl && (
            <a href={repositoryUrl} target="_blank" rel="noopener noreferrer" className={roundButton} title="View repository" aria-label={`${app.appName} source code`}>
              <GitBranch className="h-5 w-5" aria-hidden="true" />
            </a>
          )}
          {websiteUrl && (
            <a href={websiteUrl} target="_blank" rel="noopener noreferrer" className={roundButton} title="Visit app" aria-label={`Visit ${app.appName}`}>
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
