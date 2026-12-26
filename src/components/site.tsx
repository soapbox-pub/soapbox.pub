import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/* The pieces every page is built from. DESIGN.md explains when to use which. */

export type Tone = "white" | "mist" | "blue" | "yellow" | "green" | "pink" | "cyan" | "violet" | "orange" | "lime" | "amber" | "magenta" | "ink" | "night";

const tones: Record<Tone, string> = {
  white: "bg-white text-soap-ink",
  mist: "bg-soap-mist text-soap-ink",
  blue: "bg-soap-blue text-white",
  yellow: "bg-soap-yellow text-soap-ink",
  green: "bg-soap-green text-soap-ink",
  pink: "bg-soap-pink text-soap-ink",
  cyan: "bg-soap-cyan text-soap-ink",
  violet: "bg-soap-violet text-white",
  orange: "bg-soap-orange text-white",
  lime: "bg-soap-lime text-soap-ink",
  amber: "bg-soap-amber text-soap-ink",
  magenta: "bg-soap-magenta text-white",
  ink: "bg-soap-ink text-white",
  night: "bg-soap-night text-white",
};

export function toneClass(tone: Tone): string {
  return tones[tone];
}

/** A full-width block of one flat colour, with its content on the page grid. */
export function Band({
  tone = "white",
  children,
  className,
  inner,
  id,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
  /** Classes for the centred column inside. */
  inner?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("relative overflow-hidden px-5 py-20 sm:px-8 sm:py-28", tones[tone], className)}>
      <div className={cn("relative mx-auto max-w-7xl", inner)}>{children}</div>
    </section>
  );
}

/** Section heading with an optional opening paragraph. */
export function Heading({
  title,
  children,
  as: Tag = "h2",
  size = "lg",
  className,
}: {
  title: ReactNode;
  children?: ReactNode;
  as?: "h1" | "h2" | "h3";
  size?: "xl" | "lg" | "md";
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <Tag
        className={cn(
          "text-balance font-display font-extrabold tracking-tight",
          size === "xl" && "text-5xl leading-[0.98] sm:text-7xl",
          size === "lg" && "text-4xl leading-[1.02] sm:text-6xl",
          size === "md" && "text-3xl leading-[1.08] sm:text-4xl",
        )}
      >
        {title}
      </Tag>
      {children && <div className={cn("mt-5 max-w-2xl text-pretty font-medium leading-relaxed", size === "md" ? "text-lg" : "text-lg sm:text-xl")}>{children}</div>}
    </div>
  );
}

const pills = {
  ink: "border-soap-ink bg-soap-ink text-white hover:border-soap-yellow hover:bg-soap-yellow hover:text-soap-ink",
  white: "border-white bg-white text-soap-ink hover:border-soap-yellow hover:bg-soap-yellow",
  yellow: "border-soap-yellow bg-soap-yellow text-soap-ink hover:border-white hover:bg-white",
  line: "border-current hover:border-soap-yellow hover:bg-soap-yellow hover:text-soap-ink",
};

/** A link shaped like a stretched dot. Internal paths use the router; the rest open in a new tab. */
export function Pill({
  to,
  look = "ink",
  size = "md",
  className,
  children,
}: {
  to: string;
  look?: keyof typeof pills;
  size?: "md" | "sm";
  className?: string;
  children: ReactNode;
}) {
  const cls = cn(
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border-[3px] font-display font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-yellow",
    size === "md" ? "min-h-[52px] px-6 text-lg" : "min-h-[44px] px-5 text-base",
    pills[look],
    className,
  );
  if (to.startsWith("/")) return <Link to={to} className={cls}>{children}</Link>;
  if (/^(mailto:|bitcoin:|#)/.test(to)) return <a href={to} className={cls}>{children}</a>;
  return <a href={to} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>;
}

/** A row of pills. */
export function Pills({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mt-8 flex flex-wrap gap-3", className)}>{children}</div>;
}

/** Inline text link. Works on any band, since it takes the text's colour. */
export function TextLink({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
  const cls = cn("font-bold underline decoration-[3px] underline-offset-4 transition-colors hover:decoration-soap-yellow", className);
  if (to.startsWith("/")) return <Link to={to} className={cls}>{children}</Link>;
  if (/^(mailto:|bitcoin:|#)/.test(to)) return <a href={to} className={cls}>{children}</a>;
  return <a href={to} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>;
}

/** A flat, round-cornered block for grouping things inside a band. */
export function Panel({ tone = "mist", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return <div className={cn("min-w-0 rounded-[2rem] p-6 sm:p-8", tones[tone], className)}>{children}</div>;
}

export interface Step {
  title: ReactNode;
  body?: ReactNode;
  /** Goes in the circle: a number, an icon, an image. */
  mark: ReactNode;
  /** Colour of the circle. */
  color?: string;
}

/**
 * Things that happen in order, as circles on a line. It runs across on wide
 * screens (up to four steps) unless `down` is set, and down the side on phones.
 */
export function StepLine({ steps, down = false, line = "#ffffff", className }: { steps: Step[]; down?: boolean; line?: string; className?: string }) {
  const across = !down;
  return (
    <ol
      className={cn("grid", across && "md:grid-cols-[repeat(var(--steps),minmax(0,1fr))]", className)}
      style={{ "--steps": steps.length } as React.CSSProperties}
    >
      {steps.map((s, i) => (
        <li key={i} className={cn("relative grid grid-cols-[72px_minmax(0,1fr)] gap-x-5 pb-10 last:pb-0", across && "md:block md:pb-0 md:pr-6")}>
          {i < steps.length - 1 && (
            <span
              aria-hidden="true"
              className={cn("absolute bottom-0 left-[31px] top-9 w-[10px]", across && "md:bottom-auto md:left-9 md:right-0 md:top-[31px] md:h-[10px] md:w-auto")}
              style={{ backgroundColor: line }}
            />
          )}
          <span
            className="relative flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-full border-[6px] font-display text-2xl font-extrabold"
            style={{ borderColor: line, backgroundColor: s.color }}
          >
            {s.mark}
          </span>
          <div className={cn("min-w-0 pt-2", across && "md:pt-5")}>
            <h3 className="font-display text-2xl font-bold leading-tight">{s.title}</h3>
            {s.body && <div className="mt-2 text-lg leading-relaxed">{s.body}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** A big screenshot with a plain rim, like a node that got stretched. */
export function Shot({ src, alt, className, imgClassName, eager }: { src: string; alt: string; className?: string; imgClassName?: string; eager?: boolean }) {
  return (
    <div className={cn("overflow-hidden rounded-[1.75rem] border-[8px] border-white bg-white", className)}>
      <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} className={cn("block h-auto w-full rounded-[1.1rem]", imgClassName)} />
    </div>
  );
}
