/*
 * The Toolbox, drawn as real tools. Each picture is 120 wide and 150 tall and
 * hangs from a hook at (60, 10). They are strings so that the pegboard can show
 * them as images and the canvas scenes can draw them too.
 */

const K = "#1d0f30", W = "#ffffff";
const ring = `<circle cx="60" cy="13" r="8" fill="none" stroke="${K}" stroke-width="5"/>`;

const shapes: Record<string, string> = {
  // a drill
  MKStack: `<path d="M44 74h34l9 62a7 7 0 0 1-7 8H51a7 7 0 0 1-7-7z" fill="#0668c4"/><path d="M46 122h38l3 22H45z" fill="${K}"/><rect x="20" y="24" width="72" height="54" rx="18" fill="#0a8cf0"/><rect x="82" y="33" width="19" height="36" rx="5" fill="${K}"/><path d="M101 45l17 4v4l-17 4z" fill="#b9c6da"/><rect x="33" y="86" width="14" height="22" rx="6" fill="#ffd234" transform="rotate(8 40 97)" /><g fill="${W}"><circle cx="42" cy="43" r="5"/><circle cx="62" cy="43" r="5"/><circle cx="42" cy="60" r="5"/><circle cx="62" cy="60" r="5"/><path d="M42 43h20v17H42z" fill="none" stroke="${W}" stroke-width="3.4"/></g><path d="M60 13v14" stroke="${K}" stroke-width="5"/>${ring}`,
  // a stencil for tracing the same shape again and again
  Stacks: `${ring}<rect x="16" y="22" width="88" height="118" rx="14" fill="#5b4ff0"/><circle cx="60" cy="36" r="5" fill="#ffd234"/><path d="M60 52l6.500 13 14.500 2-10.500 10 2.500 14.500L60 84.500 47 91.500 49.500 77 39 67l14.500-2z" fill="#ffd234"/><circle cx="38" cy="114" r="13" fill="#ffd234"/><rect x="66" y="101" width="26" height="26" rx="5" fill="#ffd234"/>`,
  // an adjustable wrench
  Nostrify: `<rect x="47" y="58" width="26" height="86" rx="13" fill="#0fb3c4"/><rect x="55" y="74" width="10" height="44" rx="5" fill="#8ff3f8"/><circle cx="60" cy="130" r="6.500" fill="#ffd234"/><path d="M27 20q-14 32 8 48 24 16 48 0 24-18 10-48l-17-6-4 27q-12 11-24 0l-4-27z" fill="#0fb3c4"/><path d="M48 41q12 11 24 0l-2-13H50z" fill="none"/><circle cx="60" cy="60" r="8" fill="${K}"/><path d="M60 56v8M56 60h8" stroke="#8ff3f8" stroke-width="2.600"/>`,
  // a field manual on a loop
  Nostrbook: `${ring}<path d="M20 30a8 8 0 0 1 8-8h64a10 10 0 0 1 10 10v98a10 10 0 0 1-10 10H28a8 8 0 0 1-8-8z" fill="#ff4f98"/><path d="M20 30a8 8 0 0 1 8-8h9v118h-9a8 8 0 0 1-8-8z" fill="#c92f72"/><rect x="50" y="46" width="42" height="34" rx="9" fill="${W}"/><circle cx="63" cy="62" r="4.600" fill="${K}"/><circle cx="79" cy="62" r="4.600" fill="${K}"/><path d="M64 71q7 5 14 0" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M71 46v-9" stroke="${W}" stroke-width="4"/><circle cx="71" cy="35" r="4" fill="${W}"/><path d="M52 96h38M52 108h38M52 120h24" stroke="${W}" stroke-width="5" stroke-linecap="round"/>`,
  // a blueprint on a clipboard
  NostrHub: `<rect x="14" y="22" width="92" height="120" rx="11" fill="${K}"/><rect x="22" y="32" width="76" height="102" rx="4" fill="${W}"/><path d="M34 60h18M34 76h52M34 92h52M34 108h34" stroke="#0a8cf0" stroke-width="5" stroke-linecap="round"/><path d="M80 42L64 62h11l-4 16 17-22H76z" fill="#7c52e0"/><circle cx="82" cy="116" r="11" fill="#2ee66b"/><path d="M77 116l4 4 7-8" stroke="${K}" stroke-width="3.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="40" y="13" width="40" height="19" rx="7" fill="#ff8a1f"/><circle cx="60" cy="14" r="8" fill="#ff8a1f"/><circle cx="60" cy="13" r="3.500" fill="${K}"/>`,
  // a paintbrush
  Shakespeare: `${ring}<path d="M53 20h14l4 58H49z" fill="#14d1b2"/><rect x="43" y="74" width="34" height="22" rx="4" fill="#b9c6da"/><path d="M43 83h34" stroke="${K}" stroke-width="3"/><path d="M42 95h36q5 26-18 49-23-23-18-49z" fill="${K}"/><path d="M46 120q14-9 28 0-3 13-14 24-11-11-14-24z" fill="#ff4f98"/>`,
  // a switch box
  npanel: `${ring}<rect x="14" y="22" width="92" height="120" rx="14" fill="#ff8a1f"/><rect x="24" y="32" width="72" height="34" rx="7" fill="${K}"/><path d="M32 57l12-9 11 5 13-14 20 9" stroke="#2ee66b" stroke-width="4.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g fill="${K}"><rect x="26" y="78" width="30" height="16" rx="8"/><rect x="26" y="100" width="30" height="16" rx="8"/><rect x="26" y="122" width="30" height="13" rx="6.500"/></g><circle cx="48" cy="86" r="6" fill="#2ee66b"/><circle cx="48" cy="108" r="6" fill="#2ee66b"/><circle cx="34" cy="128.500" r="4.600" fill="${W}"/><path d="M70 122V92a14 14 0 0 1 24 0v30" stroke="${W}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  // a two-way radio
  "Ditto Relay": `<rect x="78" y="4" width="10" height="46" rx="5" fill="${K}"/><rect x="24" y="36" width="72" height="108" rx="16" fill="#4a2ba6"/><rect x="34" y="48" width="52" height="34" rx="8" fill="#19e0ea"/><circle cx="60" cy="65" r="9" fill="#4a2ba6"/><ellipse cx="60" cy="65" rx="18" ry="5" fill="none" stroke="#4a2ba6" stroke-width="3" transform="rotate(-18 60 65)"/><g stroke="#8f74e6" stroke-width="5" stroke-linecap="round"><path d="M40 98h40M40 109h40M40 120h40"/></g><circle cx="60" cy="133" r="4.500" fill="#ff4f98"/><path d="M42 36V24a9 9 0 0 1 9-9h9" fill="none" stroke="${K}" stroke-width="5"/><circle cx="60" cy="13" r="6" fill="${K}"/>`,
  // a kit in a case
  "Relay Kit": `<path d="M38 50V28a10 10 0 0 1 10-10h24a10 10 0 0 1 10 10v22" fill="none" stroke="${K}" stroke-width="8"/><rect x="8" y="46" width="104" height="90" rx="15" fill="#e8321f"/><path d="M8 82h104" stroke="${K}" stroke-width="5"/><rect x="48" y="74" width="24" height="17" rx="5" fill="#ffd234"/><g fill="${W}"><rect x="21" y="100" width="22" height="22" rx="5"/><rect x="77" y="100" width="22" height="22" rx="5"/><circle cx="60" cy="113" r="10"/></g><circle cx="60" cy="113" r="4" fill="#e8321f"/>`,
  // jumper cables, one clamp for each network
  Mostr: `<path d="M34 92C10 40 34 12 60 12s50 28 26 80" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round"/><g transform="translate(33 90) rotate(-8)"><path d="M-13 0h11v50l-9-6z" fill="#7c52e0"/><path d="M13 0H2v50l9-6z" fill="#a285f0"/><circle cy="10" r="6" fill="${W}"/></g><g transform="translate(87 90) rotate(8)"><path d="M-13 0h11v50l-9-6z" fill="#ff4f98"/><path d="M13 0H2v50l9-6z" fill="#ff8fbd"/><circle cy="10" r="6" fill="${W}"/></g>`,
  // a key
  "Ditto Extension": `<path d="M52 66h16v68l-8 8-8-8z" fill="${W}"/><path d="M68 98h15v11H68zM68 116h11v10H68z" fill="${W}"/><circle cx="60" cy="42" r="32" fill="#7c52e0"/><circle cx="60" cy="24" r="8" fill="#ffd234"/><circle cx="60" cy="50" r="10" fill="${W}"/><ellipse cx="60" cy="50" rx="20" ry="5.500" fill="none" stroke="${W}" stroke-width="3.400" transform="rotate(-18 60 50)"/><path d="M60 72v56" stroke="#cfc3f2" stroke-width="4"/>`,
  // a magnifying glass
  "Nostr WS Inspector": `<rect x="51" y="86" width="18" height="58" rx="9" fill="${K}"/><rect x="54" y="78" width="12" height="16" fill="#b9c6da"/><circle cx="60" cy="48" r="38" fill="#1ba34b"/><circle cx="60" cy="48" r="28" fill="#cffaff"/><path d="M42 49h8l5-13 9 25 6-12h9" stroke="${K}" stroke-width="4.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  // a jar of your own posts
  Mi: `<path d="M44 26V16a8 8 0 0 1 8-8h16a8 8 0 0 1 8 8v10" fill="none" stroke="${K}" stroke-width="5"/><rect x="24" y="24" width="72" height="21" rx="7" fill="${K}"/><path d="M28 45h64q14 10 14 26v55a16 16 0 0 1-16 16H30a16 16 0 0 1-16-16V71q0-16 14-26z" fill="#d6f9fb"/><g stroke="${K}" stroke-width="0"><rect x="26" y="98" width="34" height="26" rx="4" fill="#ff4f98" transform="rotate(-12 43 111)"/><rect x="56" y="104" width="34" height="26" rx="4" fill="#7c52e0" transform="rotate(9 73 117)"/><rect x="38" y="72" width="34" height="26" rx="4" fill="#ff8a1f" transform="rotate(14 55 85)"/><rect x="66" y="76" width="28" height="22" rx="4" fill="#2ee66b" transform="rotate(-9 80 87)"/></g>`,
};

/** The picture as an SVG file. */
export const toolSvg = (name: string): string | undefined => (shapes[name] ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150" width="240" height="300">${shapes[name]}</svg>` : undefined);

const cache = new Map<string, string>();
export function toolImage(name: string): string | undefined {
  const svg = toolSvg(name);
  if (!svg) return undefined;
  if (!cache.has(name)) cache.set(name, `data:image/svg+xml,${encodeURIComponent(svg)}`);
  return cache.get(name);
}

const loaded = new Map<string, HTMLImageElement>();
/** Draws a tool on a canvas, hanging from (px, py), `s` pixels tall. */
export function drawTool(x: CanvasRenderingContext2D, name: string, px: number, py: number, s: number) {
  let img = loaded.get(name);
  if (!img) { img = new Image(); img.src = toolImage(name) ?? ""; loaded.set(name, img); }
  if (img.complete && img.naturalWidth) x.drawImage(img, px - s * 0.4, py - (s * 10) / 150, s * 0.8, s);
}
/** Starts loading pictures before a scene needs them. */
export const preload = (names: string[]) => names.forEach((n) => { if (!loaded.has(n)) { const i = new Image(); i.src = toolImage(n) ?? ""; loaded.set(n, i); } });
