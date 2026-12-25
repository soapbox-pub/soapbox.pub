import { useEffect, useRef, useState } from "react";

interface Note {
  id: string;
  kind: number;
  pubkey: string;
  tags: string[][];
}

/**
 * Asks Ditto's public relay for the latest events of one kind, once, when
 * `active` turns on. Returns nothing while loading or when the relay is out of
 * reach, so callers need a version that works without it.
 */
export function useRelay(kind: number, active: boolean): Note[] {
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    if (!active) return;
    const found = new Map<string, Note>();
    let ws: WebSocket;
    try {
      ws = new WebSocket("wss://relay.ditto.pub");
    } catch {
      return;
    }
    const done = () => {
      window.clearTimeout(limit);
      ws.close();
      if (found.size) setNotes([...found.values()]);
    };
    const limit = window.setTimeout(done, 9000);
    ws.onopen = () => ws.send(JSON.stringify(["REQ", "toybox", { kinds: [kind], limit: 500 }]));
    ws.onmessage = ({ data }) => {
      try {
        const [type, , note] = JSON.parse(String(data)) as [string, string, Note];
        if (type === "EVENT" && note?.kind === kind && Array.isArray(note.tags)) {
          // Someone who edits an entry publishes the same `d` tag again.
          const d = note.tags.find((t) => t[0] === "d")?.[1];
          found.set(d === undefined ? note.id : `${note.pubkey}:${d}`, note);
        } else if (type === "EOSE" || type === "CLOSED") done();
      } catch {
        // a malformed message
      }
    };
    return () => {
      window.clearTimeout(limit);
      ws.onmessage = null;
      ws.close();
    };
  }, [kind, active]);

  return notes;
}

/** True once the element has come near the screen. */
export function useNear<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); watch.disconnect(); } }, { rootMargin: "400px" });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return [ref, near] as const;
}
