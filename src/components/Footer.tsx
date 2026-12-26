import { Link } from "react-router-dom";
import { FaXTwitter, FaInstagram, FaTiktok, FaGitlab } from "react-icons/fa6";
import { SoapboxLogo } from "@/components/SoapboxLogo";
import { EmailSignupForm } from "@/components/EmailSignupForm";
import { RelaySelector } from "@/components/RelaySelector";
import { UserFooterSection } from "@/components/UserFooterSection";
import { ProductDot, ProductLink } from "@/components/network/Connections";
import { getProduct, type ProductId } from "@/lib/ecosystem";

type SocialLink = {
  label: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  image?: string;
};

const socialLinks: SocialLink[] = [
  { label: "Nostr (on Ditto)", href: "https://ditto.pub/soapbox@ditto.pub", image: "/assets/network/ditto.svg" },
  { label: "X (Twitter)", href: "https://x.com/SoapboxTech", icon: FaXTwitter },
  { label: "Instagram", href: "https://www.instagram.com/team_soapbox/", icon: FaInstagram },
  { label: "TikTok", href: "https://www.tiktok.com/@teamsoapbox", icon: FaTiktok },
  { label: "GitLab", href: "https://gitlab.com/soapbox-pub", icon: FaGitlab },
];

const strip: ProductId[] = ["din", "npanel", "ditto", "armada", "agora", "shakespeare", "mkstack", "nostrhub", "nostrbook", "nostrify", "ditto-relay", "mostr", "toybox"];

const columns: Array<{ title: string; links: Array<{ label: string; to: string }> }> = [
  {
    title: "Apps",
    links: [
      { label: "DinOS", to: "/din" },
      { label: "npanel", to: "/npanel" },
      { label: "Ditto", to: "/ditto" },
      { label: "Armada", to: "/armada" },
      { label: "Agora", to: "/agora" },
      { label: "Shakespeare", to: "/shakespeare" },
      { label: "Mostr", to: "https://mostr.pub" },
      { label: "Toybox", to: "/toybox" },
    ],
  },
  {
    title: "Developer tools",
    links: [
      { label: "Toolbox", to: "/toolbox" },
      { label: "MKStack", to: "/mkstack" },
      { label: "NostrHub", to: "/tools/nostrhub" },
      { label: "Nostrbook", to: "/tools/nostrbook" },
      { label: "Nostrify", to: "/tools/nostrify" },
      { label: "Stacks", to: "/tools/stacks" },
      { label: "Ditto Relay", to: "https://relay.ditto.pub/" },
      { label: "Ditto Extension", to: "https://chromewebstore.google.com/detail/ditto-extension/fbiegkepanmjielbemkhieckmlckiagi" },
    ],
  },
  {
    title: "Learn and make",
    links: [
      { label: "Ecosystem", to: "/ecosystem" },
      { label: "Blog", to: "/blog" },
      { label: "Showcase", to: "/showcase" },
      { label: "Shakespeare guides", to: "/shakespeare-resources" },
      { label: "Shakespeare community", to: "/shakespeare-community" },
      { label: "Soapbox Sessions podcast", to: "/soapbox-sessions" },
    ],
  },
  {
    title: "About us",
    links: [
      { label: "About Soapbox", to: "/about" },
      { label: "Get involved", to: "/get-involved" },
      { label: "Donate", to: "/donate" },
      { label: "Ethics pledge", to: "/ethics" },
      { label: "Transparency", to: "/transparency" },
      { label: "Security", to: "/security" },
      { label: "Media kit", to: "/media-kit" },
    ],
  },
];

export function Footer() {
  const linkClass = "inline-block py-1.5 text-white/85 transition-colors hover:text-soap-yellow";

  return (
    <footer className="overflow-hidden bg-soap-ink px-5 pb-12 pt-16 text-white sm:px-8" data-print-hide>
      <div className="mx-auto max-w-7xl">
        {/* Every product on one line */}
        <ul className="relative flex flex-wrap justify-between gap-x-3 gap-y-8 max-xl:justify-start max-xl:gap-x-6">
          <li aria-hidden="true" className="absolute -left-[50vw] -right-[50vw] top-[29px] hidden h-[9px] bg-soap-blue xl:block" />
          {strip.map((id) => {
            const p = getProduct(id);
            return (
              <li key={id} className="relative w-[84px]">
                <ProductLink product={p} className="group flex flex-col items-center gap-2 outline-none">
                  <ProductDot product={p} size={66} rim="#0a8cf0" className="transition-transform group-hover:scale-110 group-focus-visible:scale-110" />
                  <span className="whitespace-nowrap font-display text-sm font-bold group-hover:text-soap-yellow">{p.name}</span>
                </ProductLink>
              </li>
            );
          })}
        </ul>

        <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,2.75fr)]">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <SoapboxLogo size={40} />
              <span className="font-display text-3xl font-extrabold tracking-tight">Soapbox</span>
            </div>
            <p className="mt-3 text-lg text-white/85">Free, open source software that works together.</p>

            <h2 className="mt-8 font-display text-lg font-bold">Get our newsletter</h2>
            <EmailSignupForm tags={['Soapbox']} className="mt-2" />

            <ul className="mt-8 flex gap-2.5">
              {socialLinks.map(({ label, href, icon: Icon, image }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="flex h-11 w-11 items-center justify-center rounded-full bg-soap-blue text-white transition-colors hover:bg-soap-pink">
                    {image ? <img src={image} alt="" className="h-8 w-8 object-contain" /> : Icon && <Icon className="h-5 w-5" />}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
            {columns.map((c) => (
              <div key={c.title}>
                <h2 className="mb-2 font-display text-lg font-bold text-soap-yellow">{c.title}</h2>
                <ul>
                  {c.links.map((l) => (
                    <li key={l.to}>
                      {l.to.startsWith("/")
                        ? <Link to={l.to} className={linkClass}>{l.label}</Link>
                        : <a href={l.to} target="_blank" rel="noopener noreferrer" className={linkClass}>{l.label}</a>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-6 border-t-[3px] border-white/20 pt-8 md:flex-row md:items-end md:justify-between">
          <p className="text-white/85">
            ♡{new Date().getFullYear()} Soapbox Technology. Please{' '}
            <a className="font-bold underline underline-offset-4 hover:text-soap-yellow" href="https://gitworkshop.dev/soapbox.pub/soapbox-pub" target="_blank" rel="noopener noreferrer">copy and share</a>.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="sm:w-56">
              <h2 className="mb-2 font-display text-base font-bold">Relay</h2>
              <RelaySelector className="w-full bg-white text-soap-ink" />
            </div>
            <div className="sm:w-56"><UserFooterSection /></div>
          </div>
        </div>
      </div>
    </footer>
  );
}
