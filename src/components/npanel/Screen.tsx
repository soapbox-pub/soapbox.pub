import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

/** A flat dark window for terminals, files, and app mockups. */
export function Screen({ title, children, className, bodyClassName }: { title: ReactNode; children: ReactNode; className?: string; bodyClassName?: string }) {
  return (
    <div className={cn("min-w-0 overflow-hidden rounded-[1.75rem] bg-soap-night text-white", className)}>
      <div className="flex h-14 items-center gap-4 bg-white/10 px-5">
        <span className="flex shrink-0 gap-2" aria-hidden="true">
          <span className="h-3.5 w-3.5 rounded-full bg-soap-pink" />
          <span className="h-3.5 w-3.5 rounded-full bg-soap-yellow" />
          <span className="h-3.5 w-3.5 rounded-full bg-soap-lime" />
        </span>
        <div className="min-w-0 flex-1 truncate font-mono text-sm">{title}</div>
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}

/** The same window with an address bar. */
export function Browser({ url, onion = false, children, className }: { url: string; onion?: boolean; children: ReactNode; className?: string }) {
  return (
    <Screen
      className={className}
      title={
        <span className="flex h-9 min-w-0 items-center gap-2 rounded-full bg-soap-night px-3.5">
          {onion ? <Onion className="h-4 w-4 shrink-0" /> : <Lock className="h-3.5 w-3.5 shrink-0 text-soap-lime" aria-hidden="true" />}
          <span className="truncate">{url}</span>
        </span>
      }
    >
      {children}
    </Screen>
  );
}

/** Rings inside rings, for onion addresses. */
export function Onion({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <circle cx="10" cy="10" r="10" fill="#7c52e0" />
      <circle cx="10" cy="10" r="6.6" fill="#fff" />
      <circle cx="10" cy="10" r="3.4" fill="#7c52e0" />
    </svg>
  );
}

/** Terminal lines. Long ones scroll sideways inside the window. */
export function Lines({ lines, className }: { lines: Array<{ cmd?: boolean; text: string; className?: string }>; className?: string }) {
  return (
    <div className={cn("overflow-x-auto p-5 font-mono text-[15px] leading-8 sm:p-6", className)}>
      {lines.map((l, i) => (
        <p key={i} className={cn("whitespace-pre", l.className)}>
          {l.cmd && <span className="text-[#ff8a1f]">$ </span>}
          {l.text}
        </p>
      ))}
    </div>
  );
}
