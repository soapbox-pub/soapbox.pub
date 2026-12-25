import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

interface LaptopFilmProps {
  src: string;
  /** The film's first frame, so nothing jumps when playback starts. */
  poster: string;
  /** What readers see instead when they ask for less motion. */
  still: string;
  label: string;
  className?: string;
}

/** A silent, looping recording of Din, playing on a laptop. */
export function LaptopFilm({ src, poster, still, label, className }: LaptopFilmProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [calm, setCalm] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCalm(true);
      return;
    }
    // Only runs while it's on screen, and leaves a reader's own pause alone.
    const watch = new IntersectionObserver(([e]) => {
      if (v.dataset.paused) return;
      if (e.isIntersecting) void v.play().catch(() => {});
      else v.pause();
    });
    watch.observe(v);
    return () => watch.disconnect();
  }, []);

  // Some graphics chips drop the first attempt at decoding. One more try gets the film going.
  const retried = useRef(false);
  const retry = () => {
    const v = video.current;
    if (!v || retried.current) return;
    retried.current = true;
    v.load();
    if (!calm && !v.dataset.paused) void v.play().catch(() => {});
  };

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    setCalm(false);
    if (v.paused) {
      delete v.dataset.paused;
      void v.play().catch(() => {});
    } else {
      v.dataset.paused = "1";
      v.pause();
    }
  };

  return (
    <div className={cn("relative", className)}>
      {/* lid */}
      <div className="relative mx-[6%] rounded-t-[2.6%] bg-[#17131f] px-[1.3%] pb-[1.5%] pt-[2.3%] [border-radius:clamp(12px,2.2vw,30px)_clamp(12px,2.2vw,30px)_0_0]">
        <span aria-hidden="true" className="absolute left-1/2 top-[1.15%] h-[0.9%] w-[0.55%] -translate-x-1/2 rounded-full bg-[#4c4459]" />
        <video
          ref={video}
          src={src}
          poster={calm ? still : poster}
          width={1600}
          height={1000}
          muted
          loop
          playsInline
          preload="auto"
          aria-label={label}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={retry}
          className="block h-auto w-full rounded-[clamp(3px,0.5vw,8px)]"
        />
      </div>
      {/* keyboard deck, seen from the front */}
      <div aria-hidden="true" className="relative h-[clamp(10px,1.7vw,24px)] rounded-b-[clamp(8px,1.6vw,22px)] bg-gradient-to-b from-[#eef0f4] to-[#aab0bd]">
        <span className="absolute inset-x-0 top-0 h-px bg-white" />
        <span className="absolute left-1/2 top-0 h-[42%] w-[14%] -translate-x-1/2 rounded-b-[clamp(4px,0.7vw,10px)] bg-[#8f96a5]" />
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause video" : "Play video"}
        className="absolute -bottom-14 right-0 flex h-11 w-11 items-center justify-center rounded-full bg-soap-ink text-white outline-none transition-colors hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-soap-yellow"
      >
        {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
      </button>
    </div>
  );
}
