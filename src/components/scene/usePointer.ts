import { useEffect, useRef, type RefObject } from "react";

export interface Pointer {
  /** Where the pointer is, as a share of the scene's width and height. */
  x: number;
  y: number;
  over: boolean;
  down: boolean;
  /** Goes up by one with each press, so a scene can tell a new one from an old one. */
  presses: number;
}

/**
 * Follows the pointer over a scene. Give `shell` to an element wrapped around
 * the `Scene`, and read `pointer.current` while drawing. Pages still scroll
 * when a finger moves up or down.
 */
export function usePointer(): { shell: RefObject<HTMLDivElement>; pointer: RefObject<Pointer> } {
  const shell = useRef<HTMLDivElement>(null);
  const pointer = useRef<Pointer>({ x: 0.5, y: 0.5, over: false, down: false, presses: 0 });

  useEffect(() => {
    const el = shell.current, p = pointer.current;
    if (!el || !p) return;
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      p.x = (e.clientX - r.left) / r.width;
      p.y = (e.clientY - r.top) / r.height;
    };
    const move = (e: PointerEvent) => { if (p.down || p.over) at(e); };
    const enter = (e: PointerEvent) => { p.over = true; at(e); };
    const press = (e: PointerEvent) => { p.over = p.down = true; p.presses++; at(e); };
    const lift = (e: PointerEvent) => { p.down = false; if (e.pointerType !== "mouse") p.over = false; };
    const leave = () => { if (!p.down) p.over = false; };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerdown", press);
    el.addEventListener("pointerleave", leave);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", lift);
    window.addEventListener("pointercancel", lift);
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerdown", press);
      el.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", lift);
      window.removeEventListener("pointercancel", lift);
    };
  }, []);

  return { shell, pointer };
}
