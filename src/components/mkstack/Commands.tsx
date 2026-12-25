import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/** Shell commands with one button that copies them all. */
export function Commands({ lines, name, className }: { lines: string[]; name: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // The commands can still be selected by hand.
    }
  };
  return (
    <div className={cn("relative z-10 flex min-w-0 items-start gap-3 rounded-[1.5rem] bg-soap-ink py-4 pl-5 pr-4 text-white sm:pl-6", className)}>
      <pre className="min-w-0 flex-1 whitespace-pre-wrap py-1.5 font-mono text-base leading-relaxed [overflow-wrap:anywhere] sm:text-lg sm:leading-relaxed">
        {lines.map((l) => <code key={l} className="block pl-[1.4em] -indent-[1.4em]"><span aria-hidden="true" className="select-none text-soap-pink">$ </span>{l}</code>)}
      </pre>
      <button type="button" onClick={copy} aria-label={copied ? `Copied: ${name}` : `Copy: ${name}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-soap-ink outline-none transition-colors hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-yellow">
        {copied ? <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" /> : <Copy className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />}
      </button>
    </div>
  );
}
