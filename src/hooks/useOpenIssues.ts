import { useQuery } from "@tanstack/react-query";
import { useNostr } from "@nostrify/react";
import type { NostrEvent } from "@nostrify/nostrify";
import { nip19 } from "nostr-tools";
import type { ProductId } from "@/lib/ecosystem";

export type IssueKind = "bug" | "feature" | "design";

export interface OpenIssue {
  id: string;
  project: ProductId;
  title: string;
  kind: IssueKind;
  /** Unix time. */
  opened: number;
  href: string;
}

/** Soapbox's account, which owns the repositories on Nostr. */
const SOAPBOX = "781a1527055f74c1f70230f10384609b34548f8ab6a0a6caa74025827f9fdae5";
const ARMADA = `30617:${SOAPBOX}:armada`;
const RELAYS = ["wss://relay.ngit.dev", "wss://relay.ditto.pub"];

/**
 * Anyone can open an issue, and this page shows titles without a person reading
 * them first. So new issues come only from people who have already filed good
 * ones, and the rest of the board is picked by hand.
 */
const REPORTERS = [
  "8ae2236d6dbfa670698709dfda039c1efc2886b9113b485e1177221a9673a781",
  "a105ca629630725deb7c6dac241b17e2c93b123da39a167089659d354a6296e5",
  "1b7ad8651de4539524b014106166c06bd8c309d1c6c66da7b3ed83566c02a51b",
  "619af6a60b3fe4c733aaca061c522cc9c7cf1d87ef4c908facc5ed936d3bdf23",
  "e853a2c2b2ea93489b63e539d60b61033fb1d1f9b9a9611f32a02132d8db0a73",
  "3e73858d13be37b0eb2fce3500c6184d76c81e77ab2c509814bde1ccc8a4f007",
  "f5c22b18c3b40e3d207ebf445524b307f01b28499c25117d4694cb9c344c21fc",
  "d7cb200eb7a4c3d638ca616e04f01b12286648063c121dcd0eb78ee5b93f9ec3",
  "c4645157d9772a56c7779035ab59f234008265bd2dcb378e85ba702168fb7ef4",
  "90d8d48925ea3fbb2e3310775268d1581f4d01d7a3348ca8ca415d632bd2a1d1",
];

const armadaLink = (id: string) => `https://gitworkshop.dev/soapbox.pub/armada/issues/${nip19.neventEncode({ id, relays: ["wss://relay.ngit.dev"] })}`;

/** Issues that were open on December 25, 2026, for when a tracker can't be reached. */
const saved: Record<"armada" | "gitlab", OpenIssue[]> = {
  armada: ([
    ["3fb4148202a05b7ce0c1b8a266f1b31c045b7bc834647e36ad1738ad92502d43", "Support for spoilering media embeds", "feature", 1796082457],
    ["a213e1973f115d54cfc20eb6588448ef9a95a4f7db91165da4ab831735f8b525", "Keyboard shortcut for search", "feature", 1796081967],
    ["ed0678dcdcfc6be5949aa4a59932c9886322c0b21ebec0ff4f53c3bdd7f9eab2", "Receive notifications from all accounts on device", "feature", 1795546939],
    ["fe91b4127465cd2d4647078c9450651bf6046cfbc2e6e7bcd31d90a216d61371", "Allow speaker selection in Firefox", "feature", 1795483582],
    ["1a529a1cc9e1f39d56c3f89ad8ff0606ca357253735d54ba1f6e0f067a5276c1", "Show deleted users as deleted", "feature", 1795438211],
    ["152f2d9786fa3939d56472de888a5694cb53c46327a40f9a27eac79b4e43f1ee", "Reaction shows then disappear when we scroll", "bug", 1795188338],
    ["92a42753cb018c498c943183024b9027c8b485c13b41fd929f3d0cf969c537b1", "If someone reacts to an old message, there's no indication of it", "design", 1791303723],
    ["ee547648bd87bb9ccc92e051bec5367539258905a25dcd888633c71fffabefb8", "Make the messages panel resizable/hideable", "design", 1790237634],
    ["1ffbf1d74a3bb929c1dd98ef427abd6b0c2de0a1a118c720d08d44f9d9bf5589", "Message time formatting", "design", 1789421570],
    ["8d63da05f1a00d1169e55c32195d49231ea3f0496206fdd3032913d00dc99564", "Math formula rendering (KaTeX)", "feature", 1787437958],
    ["d65d0594b2c34c30a7e51bdf5abb969bac0d945233dd529f5d1e745e99bfcad6", "Nsec login field has autoComplete=off, blocking Safari/iOS password manager", "bug", 1784852574],
  ] as Array<[string, string, IssueKind, number]>).map(([id, title, kind, opened]) => ({ id, project: "armada", title, kind, opened, href: armadaLink(id) })),
  gitlab: ([
    ["ditto", "ditto", 341, "Bookmark folders", "feature", "2026-12-18"],
    ["ditto", "ditto", 340, "Support nsite:// links in the profile website field", "feature", "2026-11-26"],
    ["ditto", "ditto", 338, "Uploads fail on slow connections and on older iOS", "bug", "2026-11-13"],
    ["shakespeare", "shakespeare", 75, "Add way to clear preview iframe cookies/site data", "feature", "2026-07-19"],
    ["shakespeare", "shakespeare", 73, "AI task list (.git/ai/TODO) persists across new chat sessions", "bug", "2026-07-19"],
    ["mkstack", "mkstack", 18, "Overhaul sign-up flow to be more like Ditto", "design", "2025-09-21"],
    ["extension", "ditto-extension", 2, "Optional PIN/passphrase or Windows Hello (WebAuthn) lock, with auto-lock", "feature", "2026-10-29"],
  ] as Array<[ProductId, string, number, string, IssueKind, string]>).map(([project, repo, n, title, kind, day]) => ({ id: `${repo}#${n}`, project, title, kind, opened: Date.parse(day) / 1000, href: `https://gitlab.com/soapbox-pub/${repo}/-/issues/${n}` })),
};

const tidy = (title: string) => {
  const t = title.replace(/^\s*(?:\[[^\]]*\]|(?:bug|feat|feature|feature request|fr|ui\/ux|enhancement)\s*:)\s*/i, "").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

function parse(e: NostrEvent): OpenIssue | null {
  const subject = e.tags.find(([n]) => n === "subject")?.[1]?.trim();
  if (!subject) return null;
  const title = tidy(subject), labels = e.tags.filter(([n]) => n === "t").map(([, v]) => v?.toLowerCase());
  if (title.length < 12 || title.length > 100) return null;
  const kind: IssueKind = labels.includes("bug") || /^\s*bug\b|\b(?:fails?|broken|missing|crash|doesn't|can't)\b/i.test(subject) ? "bug" : labels.some((l) => l === "ui" || l === "ux") || /^\s*ui|\b(?:padding|spacing|gap|align|overlap|formatting|resizable)/i.test(subject) ? "design" : "feature";
  return { id: e.id, project: "armada", title, kind, opened: e.created_at, href: armadaLink(e.id) };
}

/**
 * Open issues from Armada's tracker on Nostr and our GitLab projects. Each
 * tracker falls back to its saved list, and `live` says whether either answered.
 */
export function useOpenIssues(): { issues: OpenIssue[]; live: boolean } {
  const { nostr } = useNostr();

  const armada = useQuery({
    queryKey: ["open-issues", "armada"],
    staleTime: 10 * 60_000,
    retry: false,
    queryFn: async ({ signal }) => {
      const relays = nostr.group(RELAYS), wait = () => AbortSignal.any([signal, AbortSignal.timeout(8000)]);
      const events = await relays.query([{ kinds: [1621], "#a": [ARMADA], authors: REPORTERS, limit: 150 }], { signal: wait() });
      const found = events.filter((e) => e.kind === 1621 && REPORTERS.includes(e.pubkey)).map(parse).filter((i): i is OpenIssue => !!i);
      if (!found.length) throw new Error("No issues");
      const statuses = await relays.query([{ kinds: [1630, 1631, 1632, 1633], "#e": found.map((i) => i.id), limit: 500 }], { signal: wait() });
      const last = new Map<string, NostrEvent>();
      for (const s of statuses) for (const [n, id] of s.tags) if (n === "e" && (last.get(id)?.created_at ?? 0) < s.created_at) last.set(id, s);
      const open = found.filter((i) => (last.get(i.id)?.kind ?? 1630) === 1630);
      if (!open.length) throw new Error("No open issues");
      return [...new Map(open.sort((a, b) => b.opened - a.opened).map((i) => [i.title, i])).values()];
    },
  });

  const gitlab = useQuery({
    queryKey: ["open-issues", "gitlab"],
    staleTime: 10 * 60_000,
    retry: false,
    queryFn: async ({ signal }) => {
      const repos = [...new Set(saved.gitlab.map((i) => i.id.split("#")[0]))];
      const open = await Promise.all(repos.map(async (repo) => {
        const ids = saved.gitlab.filter((i) => i.id.startsWith(`${repo}#`)).map((i) => `iids[]=${i.id.split("#")[1]}`).join("&");
        const res = await fetch(`https://gitlab.com/api/v4/projects/soapbox-pub%2F${repo}/issues?state=opened&${ids}`, { signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]) });
        if (!res.ok) throw new Error(`GitLab answered ${res.status}`);
        return ((await res.json()) as Array<{ iid: number }>).map((i) => `${repo}#${i.iid}`);
      }));
      return saved.gitlab.filter((i) => open.flat().includes(i.id));
    },
  });

  const a = armada.data ?? saved.armada, g = gitlab.data ?? saved.gitlab, issues: OpenIssue[] = [];
  // Mix the trackers, so the first notes come from several projects.
  for (let i = 0; i < Math.max(a.length, g.length); i++) issues.push(...a.slice(i * 2, i * 2 + 2), ...g.slice(i, i + 1));
  return { issues, live: !!(armada.data || gitlab.data) };
}
