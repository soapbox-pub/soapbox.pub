import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface Frame {
  x: CanvasRenderingContext2D;
  /** Size of the drawing in canvas pixels. */
  w: number;
  h: number;
  /** Seconds since the scene started, and since the last frame. */
  t: number;
  dt: number;
}

/**
 * A drawing that moves. `start` returns the function that draws each frame.
 * Scenes run only on screen, and show one frame (at `still` seconds) for
 * readers who ask for less motion.
 */
export function Scene({ start, still = 2, label, className }: { start: () => (f: Frame) => void; still?: number; label: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current;
    const x = c?.getContext("2d");
    if (!c || !x) return;
    let draw = start();
    let raf = 0, last = 0, t = 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paint = (dt: number) => {
      t += dt;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalAlpha = 1;
      draw({ x, w: c.width, h: c.height, t, dt });
    };
    const holdStill = () => {
      draw = start();
      t = 0;
      while (t < still) paint(1 / 30);
    };
    const size = () => {
      const k = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.max(1, Math.round(c.clientWidth * k));
      c.height = Math.max(1, Math.round(c.clientHeight * k));
      if (calm) holdStill();
    };
    const loop = (now: number) => {
      paint(Math.min(0.05, last ? (now - last) / 1000 : 0));
      last = now;
      raf = requestAnimationFrame(loop);
    };
    const resize = new ResizeObserver(size);
    resize.observe(c);
    size();
    // A still is drawn once, so draw it again when the lettering and pictures have arrived.
    let late = 0;
    if (calm) void document.fonts?.load('800 20px "Outfit Variable"').then(() => { late = window.setTimeout(holdStill, 600); }).catch(() => {});
    const watch = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e.isIntersecting && !calm) raf = requestAnimationFrame(loop);
    });
    watch.observe(c);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(late);
      resize.disconnect();
      watch.disconnect();
    };
  }, [start, still]);

  return <canvas ref={canvas} role="img" aria-label={label} className={cn("block w-full", className)} />;
}
