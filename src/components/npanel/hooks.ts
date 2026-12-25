import { useEffect, useRef, useState, type RefObject } from "react";

/** True for people who ask their system for less motion. */
export function useCalm(): boolean {
  const [calm] = useState(() => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  return Boolean(calm);
}

/**
 * Counts up while `active`. With reduced motion it stays at `still`, which
 * should be a tick where the demo shows its finished state.
 */
export function useTicker(intervalMs: number, active: boolean, still: number): number {
  const calm = useCalm();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!active || calm) return;
    const id = setInterval(() => setTick((v) => v + 1), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, active, calm]);
  return calm ? still : tick;
}

/** Whether an element is on screen now, so demos can pause when it isn't. */
export function useOnScreen<T extends Element>(): [RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setOn(true);
      return;
    }
    const watch = new IntersectionObserver(([entry]) => setOn(Boolean(entry?.isIntersecting)));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [ref, on];
}

/** Repeatable noise in [0, 1), for example charts. */
export function noise(n: number): number {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** An SVG path for values drawn in a box 100 wide and `height` tall. */
export function chartPath(values: number[], height: number, close = false): string {
  if (values.length < 2) return "";
  const max = Math.max(...values, 1);
  const step = 100 / (values.length - 1);
  const points = values.map((v, i) => `${(i * step).toFixed(2)},${(height - (v / max) * (height - 2) - 1).toFixed(2)}`);
  const line = `M${points.join(" L")}`;
  return close ? `${line} L100,${height} L0,${height} Z` : line;
}
