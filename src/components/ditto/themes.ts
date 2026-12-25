/* Real Ditto themes. Most ship with the app, and two were published by people who use Ditto. */

export interface DittoTheme {
  id: string;
  name: string;
  /** The theme's three colors, as Ditto stores them. */
  background: string;
  text: string;
  primary: string;
  /** Its font, and how much bigger or smaller that font runs than ours. */
  font: string;
  scale: number;
  /** The Blobbi that keeps this theme company. */
  pet: string;
}

const A = "/assets/ditto";

export const PLAIN: DittoTheme = { id: "ditto", name: "Ditto", background: "#ffffff", text: "#1d0f30", primary: "#7c52e0", font: "Outfit Variable", scale: 1, pet: "bloomi" };

export const themes: DittoTheme[] = [
  { id: "bubblegum", name: "Bubblegum", background: "#ffffff", text: "#573b63", primary: "#a600ff", font: "Barriecito", scale: 1.16, pet: "catti" },
  { id: "skater", name: "Skater", background: "#5e5e5e", text: "#ffffff", primary: "#aaff00", font: "Rubik Maps", scale: 1, pet: "froggi" },
  { id: "cherry-blossom", name: "Cherry Blossom", background: "#f7dee6", text: "#21121a", primary: "#e29cb9", font: "Pacifico", scale: 0.9, pet: "rosey" },
  { id: "gamer", name: "Gamer", background: "#041008", text: "#00ff00", primary: "#00bfff", font: "Press Start 2P", scale: 0.66, pet: "cacti" },
  { id: "retropop", name: "Retro Pop", background: "#d9d6ff", text: "#241c0f", primary: "#a38cd9", font: "Bungee Shade", scale: 0.8, pet: "crysti" },
  { id: "distant-worlds", name: "Distant Worlds", background: "#201f1f", text: "#98f7f4", primary: "#b162a1", font: "Silkscreen", scale: 0.88, pet: "droppi" },
  { id: "mspaint", name: "MS Paint", background: "#f0f3f5", text: "#1a1a1a", primary: "#0000ff", font: "Silkscreen", scale: 0.88, pet: "cloudi" },
  { id: "grunge", name: "Grunge", background: "#160c1d", text: "#bfbfbf", primary: "#ff1492", font: "Lacquer", scale: 1, pet: "flammi" },
];

export const wallpaper = (t: DittoTheme) => (t === PLAIN ? undefined : `${A}/themes/${t.id}.webp`);
export const swatch = (t: DittoTheme) => `${A}/themes/${t.id}-dot.webp`;
export const appShot = (t: DittoTheme, size: "wide" | "phone") => `${A}/app/${t.id}-${size}.webp`;
export const blobbi = (name: string) => `${A}/blobbi/${name}.svg`;

/** Black or white, whichever reads better on a color. */
export function inkOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 ? "#1d0f30" : "#ffffff";
}

const files: Record<string, string> = {
  Barriecito: "barriecito", "Rubik Maps": "rubik-maps", Pacifico: "pacifico", "Press Start 2P": "press-start-2p",
  "Bungee Shade": "bungee-shade", Silkscreen: "silkscreen", Lacquer: "lacquer",
};
const loading = new Map<string, Promise<unknown>>();

/** Fetches a theme's font the first time the theme is worn. The files hold only the letters in "fun". */
export function loadFont(family: string): Promise<unknown> {
  const file = files[family];
  if (!file || typeof FontFace === "undefined") return Promise.resolve();
  let p = loading.get(family);
  if (!p) {
    const face = new FontFace(family, `url(${A}/fonts/${file}.woff2) format("woff2")`);
    p = face.load().then((f) => document.fonts.add(f)).catch(() => undefined);
    loading.set(family, p);
  }
  return p;
}
