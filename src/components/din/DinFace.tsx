import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Din's mark: the emoticon :D stood upright. The colon is the eyes and the D is
 * an open mouth. The eyes follow the pointer, and it blinks. With `talking`,
 * the mouth moves. The still version is /assets/network/din.svg.
 */
export function DinFace({ talking = false, className }: { talking?: boolean; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const eyes = useRef<SVGGElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const look = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const box = svg.current?.getBoundingClientRect();
        if (!box || box.width === 0) return;
        const dx = e.clientX - (box.left + box.width / 2);
        const dy = e.clientY - (box.top + box.height * 0.3);
        const far = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, far / 220) * 6;
        eyes.current?.style.setProperty("transform", `translate(${(dx / far) * reach}px, ${(dy / far) * reach}px)`);
      });
    };
    window.addEventListener("pointermove", look, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", look);
    };
  }, []);

  return (
    <svg ref={svg} viewBox="0 0 100 100" className={cn("block h-full w-full", className)} aria-hidden="true">
      <g ref={eyes} style={{ transition: "transform 0.15s ease-out" }}>
        <g className="din-blink">
          <circle cx="35" cy="32" r="8.5" fill="#1d0f30" />
          <circle cx="65" cy="32" r="8.5" fill="#1d0f30" />
        </g>
      </g>
      <g className={talking ? "din-talk" : undefined} style={{ transformOrigin: "50px 49px" }}>
        <path d="M22 49H78A28 28 0 0 1 22 49Z" fill="#1d0f30" stroke="#1d0f30" strokeWidth="5" strokeLinejoin="round" />
        <path d="M35.6 73A16 16 0 0 1 64.4 73A28 28 0 0 1 35.6 73Z" fill="#ffd234" />
      </g>
    </svg>
  );
}
