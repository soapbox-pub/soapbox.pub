import { repoIcons } from "@/lib/repoIcons";
import { statusLabels, type RepoLink, type ShowcaseApp } from "@/lib/showcaseApps";
import { Pill } from "@/components/site";

// These logos carry their own background, so they fill the circle.
const fullBleed = /rangerstar|birdstar|clawstr|surveil|polaroids|bookstr|nostrdamus|plektos|podstr|zaptrax|relaying|colorslide|mkstack|ws-inspector|stacks|ditto-relay|npanel/;

/** One of our small apps or tools: its screenshot, logo, and links. */
export function AppCard({ app }: { app: ShowcaseApp }) {
  const repos: RepoLink[] = app.repos ?? (app.repo && app.repoHost ? [{ url: app.repo, host: app.repoHost }] : []);
  const icon = app.hasIcon !== false && app.icon;
  const full = icon && fullBleed.test(app.icon);
  // Our own pages open here; the rest open in a new tab.
  const url = app.url?.replace(/^https:\/\/soapbox\.pub(?=\/)/, "");

  return (
    <article className="flex h-full flex-col">
      <a
        href={url}
        target={url?.startsWith("/") ? undefined : "_blank"}
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden="true"
        className="block overflow-hidden rounded-[1.75rem] border-[8px] border-soap-ink bg-soap-ink transition-colors hover:border-soap-blue"
      >
        <img src={app.screenshot} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-[1.1rem] object-cover object-top" style={{ objectPosition: app.screenshotPosition }} />
      </a>
      <div className="relative flex flex-1 flex-col px-2">
        <div className="flex items-end gap-4">
          {icon && (
            <span className="-mt-9 ml-2 flex h-[84px] w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-full border-[7px] border-soap-ink bg-white">
              <img src={icon} alt="" loading="lazy" className={full ? "h-full w-full object-cover" : "h-[72%] w-[72%] object-contain"} />
            </span>
          )}
          <h3 className={icon ? "pb-1 font-display text-3xl font-extrabold leading-none" : "mt-5 font-display text-3xl font-extrabold leading-none"}>{app.name}</h3>
        </div>
        <p className="mt-4 text-lg leading-relaxed">{app.tagline}</p>
        <p className="mb-5 mt-3 leading-relaxed text-soap-ink/80">
          {statusLabels[app.status]}
          {app.pill && ", works inside Ditto"}
          {app.builder && <>. Made by {app.builder}.</>}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2">
          {url && <Pill to={url} size="sm">{app.ctaLabel ?? "Open app"}</Pill>}
          {app.googlePlay && <Pill to={app.googlePlay} size="sm" look="line">Google Play</Pill>}
          {repos.map((r) => {
            const Icon = repoIcons[r.host];
            return (
              <Pill key={r.url} to={r.url} size="sm" look="line" className={r.label ? undefined : "w-11 px-0"}>
                <Icon className="h-5 w-5" aria-hidden="true" />
                {r.label ?? <span className="sr-only">Source code for {app.name}</span>}
              </Pill>
            );
          })}
        </div>
      </div>
    </article>
  );
}
