import { useState } from "react";
import { cn } from "@/lib/utils";
import { Lines, Screen } from "./Screen";

type Line = { cmd?: boolean; text: string; className?: string };
const note = "text-white/70";

/** From npanel's README and docs/deployment.md, for version 0.7.3. */
const WAYS: Record<string, Line[]> = {
  "Debian and Ubuntu": [
    { cmd: true, text: "sudo curl -fsSL -o /etc/apt/sources.list.d/npanel.sources https://pkg.soapbox.pub/deb/soapbox.pub/npanel/source" },
    { cmd: true, text: "sudo apt update" },
    { cmd: true, text: "sudo apt install npanel" },
    { cmd: true, text: "sudo nano /etc/npanel/npanel.toml" },
    { cmd: true, text: "sudo systemctl edit npanel" },
    { text: "#   [Service]", className: note },
    { text: "#   AmbientCapabilities=CAP_NET_BIND_SERVICE", className: note },
    { cmd: true, text: "sudo -u npanel npanel make-admin npub1yourkeyhere" },
    { cmd: true, text: "sudo systemctl enable --now npanel" },
  ],
  "Fedora and RHEL": [
    { cmd: true, text: "sudo curl -fsSL -o /etc/yum.repos.d/npanel.repo https://pkg.soapbox.pub/rpm/soapbox.pub/npanel/repo" },
    { cmd: true, text: "sudo dnf install npanel" },
    { cmd: true, text: "sudo nano /etc/npanel/npanel.toml" },
    { cmd: true, text: "sudo systemctl edit npanel" },
    { text: "#   [Service]", className: note },
    { text: "#   AmbientCapabilities=CAP_NET_BIND_SERVICE", className: note },
    { cmd: true, text: "sudo -u npanel npanel make-admin npub1yourkeyhere" },
    { cmd: true, text: "sudo systemctl enable --now npanel" },
  ],
  Docker: [
    { cmd: true, text: "git clone https://github.com/soapbox-pub/npanel && cd npanel" },
    { cmd: true, text: "echo 'DASHBOARD_HOST=panel.example.com' > .env" },
    { cmd: true, text: "docker compose up -d" },
    { cmd: true, text: "docker compose exec npanel npanel make-admin npub1yourkeyhere" },
    { text: "# Compose builds npanel from source, and Caddy handles HTTPS.", className: note },
  ],
};

const CONFIG: Array<[string, string, string?]> = [
  ["dashboard_host", '"panel.example.com"', "where you log in"],
  ["data_dir", '"/var/lib/npanel"', "sites and database"],
  ["https_port", "443", "certificates included"],
  ["port", "80", "redirects to HTTPS"],
];

/** The commands that start npanel, and its config file. */
export function Install() {
  const [way, setWay] = useState("Debian and Ubuntu");
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap gap-2.5">
          {Object.keys(WAYS).map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={way === w}
              onClick={() => setWay(w)}
              className={cn(
                "min-h-[48px] rounded-full border-[3px] border-soap-ink px-5 font-display text-lg font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-blue",
                way === w ? "bg-soap-ink text-white" : "hover:bg-soap-yellow",
              )}
            >
              {w}
            </button>
          ))}
        </div>
        <Screen title="ssh you@your-server" className="flex-1">
          <Lines lines={WAYS[way]} className="min-h-[15rem]" />
        </Screen>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <p className="flex min-h-[48px] items-center font-display text-xl font-bold">Your whole config file</p>
        <Screen title="npanel.toml" className="flex-1">
          <div className="overflow-x-auto p-5 font-mono text-[15px] leading-8 sm:p-6">
            {CONFIG.map(([key, value, comment]) => (
              <div key={key}>
                <p className={cn("whitespace-pre", note)}># {comment}</p>
                <p className="whitespace-pre"><span className="text-soap-cyan">{key}</span> = <span className="text-soap-yellow">{value}</span></p>
              </div>
            ))}
          </div>
        </Screen>
      </div>
    </div>
  );
}
