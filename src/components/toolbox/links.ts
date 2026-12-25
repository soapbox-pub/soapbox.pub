import { tools, type RepoLink, type ShowcaseApp } from "@/lib/showcaseApps";

/** Our own pages open in this tab. */
export const localUrl = (url: string): string => url.replace(/^https:\/\/soapbox\.pub(?=\/)/, "");

export const reposOf = (t: ShowcaseApp): RepoLink[] => t.repos ?? (t.repo && t.repoHost ? [{ url: t.repo, host: t.repoHost }] : []);

/** Where each tool hangs on the wall. Anything not named here goes at the end. */
const order = ["MKStack", "npanel", "Ditto Relay", "Nostrify", "NostrHub", "Nostrbook", "Stacks", "Nostr WS Inspector", "Ditto Extension", "Mostr", "Mi", "Shakespeare", "Relay Kit"];
const place = (name: string) => (order.includes(name) ? order.indexOf(name) : order.length);
export const shelf: ShowcaseApp[] = [...tools].sort((a, b) => place(a.name) - place(b.name));
