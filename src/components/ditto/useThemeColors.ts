import { useEffect, useState } from "react";

/** Accent colors of themes people published on Ditto, saved on December 25, 2026, for when the relay can't be reached. */
const SAVED = ["#ff094b", "#fcbf31", "#3acfff", "#8c42d7", "#ff7800", "#00ffc8", "#ff0099", "#ffd426", "#1da1f2", "#b4ef6c", "#f53d99", "#7c52e0", "#ffc600", "#04ff00", "#f4646f", "#00aaff", "#ff7edb", "#a6e22e", "#fe8019", "#8839ef", "#ffcc66", "#77ef6c", "#ff3d6a", "#61afef"];

const vivid = (hex: string) => {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const max = Math.max(...v);
  return max > 190 && (max - Math.min(...v)) / max > 0.5;
};

/**
 * Colors from the newest themes published on Ditto, and how many profiles wear
 * a theme of their own. Only colors are read, so no one's words or pictures
 * are shown. The count is null until the relay answers.
 */
export function useThemeColors(active: boolean): { colors: string[]; wearing: number | null } {
  const [colors, setColors] = useState(SAVED);
  const [wearing, setWearing] = useState<number | null>(null);

  useEffect(() => {
    if (!active) return;
    let ws: WebSocket;
    try {
      ws = new WebSocket("wss://relay.ditto.pub");
    } catch {
      return;
    }
    const found = new Set<string>();
    ws.onopen = () => {
      ws.send(JSON.stringify(["REQ", "themes", { kinds: [36767], limit: 150 }]));
      ws.send(JSON.stringify(["COUNT", "wearing", { kinds: [16767] }]));
    };
    ws.onmessage = ({ data }) => {
      try {
        const [type, , body] = JSON.parse(String(data));
        if (type === "EVENT") {
          const hex = (body.tags as string[][]).find((t) => t[0] === "c" && t[2] === "primary")?.[1]?.toLowerCase();
          if (hex && /^#[0-9a-f]{6}$/.test(hex) && vivid(hex)) found.add(hex);
        } else if (type === "EOSE") {
          if (found.size >= 12) setColors([...found]);
        } else if (type === "COUNT" && typeof body?.count === "number") {
          setWearing(body.count);
        }
      } catch {
        // a malformed message
      }
    };
    const timer = window.setTimeout(() => ws.close(), 12000);
    return () => {
      window.clearTimeout(timer);
      ws.onmessage = null;
      ws.close();
    };
  }, [active]);

  return { colors, wearing };
}
