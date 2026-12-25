import { useEffect, useRef, useState } from "react";

/** The relays Soapbox runs. */
const RELAYS = ["wss://relay.mostr.pub", "wss://relay.ditto.pub"];

/**
 * Listens to everything that arrives on our relays from now on. `onEvent` gets
 * each event's kind and nothing else, so no one's words are ever shown.
 * The count is updated once a second, however fast the relays send.
 */
export function useRelayPulse(active: boolean, onEvent: (kind: number) => void): { live: boolean; count: number } {
  const [live, setLive] = useState(false);
  const [count, setCount] = useState(0);
  const handler = useRef(onEvent);
  useEffect(() => {
    handler.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    if (!active) return;
    let pending = 0;
    const seen = new Set<string>();
    const sockets: WebSocket[] = [];
    const gone = () => setLive(sockets.some((s) => s.readyState === WebSocket.OPEN));
    for (const url of RELAYS) {
      let ws: WebSocket;
      try {
        ws = new WebSocket(url);
      } catch {
        continue;
      }
      sockets.push(ws);
      ws.onopen = () => {
        setLive(true);
        // limit 0: only what arrives after this moment
        ws.send(JSON.stringify(["REQ", "soapbox-pulse", { limit: 0 }]));
      };
      ws.onclose = gone;
      ws.onmessage = ({ data }) => {
        if (typeof data !== "string" || !data.startsWith('["EVENT"')) return;
        try {
          const event = JSON.parse(data)[2] as { id: string; kind: number };
          // The same event can arrive on both relays.
          if (seen.has(event.id)) return;
          if (seen.size > 10000) seen.clear();
          seen.add(event.id);
          pending++;
          handler.current(event.kind);
        } catch {
          // a malformed message
        }
      };
    }
    const flush = window.setInterval(() => {
      const gained = pending;
      pending = 0;
      if (gained) setCount((c) => c + gained);
    }, 1000);
    return () => {
      window.clearInterval(flush);
      for (const ws of sockets) {
        ws.onclose = null;
        ws.close();
      }
    };
  }, [active]);

  return { live, count };
}
