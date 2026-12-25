import { useEffect, useState } from "react";

/** True for readers who ask for less motion, so a page can leave out controls that only move a scene. */
export function useCalm(): boolean {
  const [calm, setCalm] = useState(false);
  useEffect(() => setCalm(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  return calm;
}
