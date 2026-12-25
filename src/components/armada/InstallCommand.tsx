import { useState } from "react";
import { Check, Copy } from "lucide-react";

const COMMAND = "curl -fsSL https://armada.buzz/install.sh | sudo sh";

/** Copies Armada Stack's installer, the command the harbor scene types. The installer asks for a domain. */
export function InstallCommand() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(COMMAND);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // The self-hosting guide has the command too.
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      title={COMMAND}
      className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border-[3px] border-soap-ink bg-soap-ink px-6 font-display text-lg font-bold text-white outline-none transition-colors hover:border-soap-yellow hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-soap-yellow"
    >
      {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />}
      <span aria-live="polite">{copied ? "Command copied" : "Copy the install command"}</span>
    </button>
  );
}
