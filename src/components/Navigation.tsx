import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, ChevronDown, Menu, Search, X } from "lucide-react";
import { SoapboxLogo } from "@/components/SoapboxLogo";
import { SearchDropdown } from "@/components/SearchDropdown";
import { ProductDot, ProductLink } from "@/components/network/Connections";
import { getProduct, type ProductId } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";

interface Group {
  label: string;
  products: ProductId[];
  more: Array<{ label: string; to: string }>;
}

const groups: Group[] = [
  {
    label: "Apps",
    products: ["din", "npanel", "ditto", "armada", "agora", "mostr"],
    more: [
      { label: "Toybox, our small apps", to: "/toybox" },
      { label: "Showcase, made by the community", to: "/showcase" },
    ],
  },
  {
    label: "Build",
    products: ["shakespeare", "mkstack", "nostrhub", "nostrbook", "nostrify", "stacks"],
    more: [
      { label: "Toolbox, all our developer tools", to: "/toolbox" },
      { label: "Shakespeare guides", to: "/shakespeare-resources" },
    ],
  },
];

const links = [
  { label: "Ecosystem", to: "/ecosystem" },
  { label: "Blog", to: "/blog" },
  { label: "About", to: "/about" },
];

const aboutLinks = [
  { label: "How we're funded", to: "/transparency" },
  { label: "Donate", to: "/donate" },
  { label: "Ethics pledge", to: "/ethics" },
  { label: "Get involved", to: "/get-involved" },
  { label: "Media kit", to: "/media-kit" },
];

export function Navigation() {
  const [open, setOpen] = useState<string | null>(null); // a group's label, "menu", or "search"
  const [query, setQuery] = useState("");
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const nav = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const close = () => setOpen(null);
  const toggle = (name: string) => setOpen((now) => (now === name ? null : name));

  useEffect(() => setOpen(null), [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((now) => (now === "search" ? null : "search"));
      }
      if (e.key === "Escape") setOpen(null);
    };
    const onDown = (e: MouseEvent) => {
      if (!nav.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  useEffect(() => {
    if (open === "search") input.current?.focus();
    else setQuery("");
  }, [open]);

  const active = (to: string) => pathname === to || pathname.startsWith(`${to}/`);
  const bar = "inline-flex h-11 items-center gap-1 rounded-full px-4 font-display text-[1.05rem] font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-soap-yellow";

  const productRow = (id: ProductId) => {
    const p = getProduct(id);
    return (
      <li key={id}>
        <ProductLink product={p} className="group flex items-center gap-3 rounded-full p-1.5 pr-5 outline-none transition-colors hover:bg-soap-yellow focus-visible:bg-soap-yellow">
          <ProductDot product={p} size={52} rim={p.color === "#ffffff" ? "#0a8cf0" : "#ffffff"} />
          <span className="min-w-0">
            <span className="flex items-center gap-1 font-display text-lg font-bold leading-tight">
              {p.name}
              {!p.to && <ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
            </span>
            <span className="block text-[0.95rem] leading-tight text-soap-ink/75">{p.what}</span>
          </span>
        </ProductLink>
      </li>
    );
  };

  const group = groups.find((g) => g.label === open);

  return (
    <nav ref={nav} aria-label="Main" className="sticky top-0 z-50 bg-white px-5 text-soap-ink sm:px-8" data-print-hide>
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-2">
        <Link to="/" className="mr-auto flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-soap-yellow">
          <SoapboxLogo size={38} />
          <span className="font-display text-[1.65rem] font-extrabold tracking-tight">Soapbox</span>
        </Link>

        <div className="hidden items-center lg:flex">
          {groups.map((g) => (
            <button key={g.label} type="button" aria-expanded={open === g.label} onClick={() => toggle(g.label)} className={cn(bar, open === g.label ? "bg-soap-yellow" : "hover:bg-soap-mist")}>
              {g.label}
              <ChevronDown className={cn("h-4 w-4 transition-transform", open === g.label && "rotate-180")} strokeWidth={3} aria-hidden="true" />
            </button>
          ))}
          {links.map((l) => (
            <Link key={l.to} to={l.to} aria-current={active(l.to) ? "page" : undefined} className={cn(bar, active(l.to) ? "bg-soap-mist" : "hover:bg-soap-mist")}>
              {l.label}
            </Link>
          ))}
        </div>

        <button type="button" aria-label="Search" aria-expanded={open === "search"} onClick={() => toggle("search")} className={cn(bar, "w-11 justify-center px-0", open === "search" ? "bg-soap-yellow" : "hover:bg-soap-mist")}>
          <Search className="h-5 w-5" strokeWidth={3} />
        </button>
        <Link to="/din" className={cn(bar, "hidden bg-soap-ink px-5 text-white hover:bg-soap-yellow hover:text-soap-ink sm:inline-flex")}>
          Try DinOS
        </Link>
        <button type="button" aria-label="Menu" aria-expanded={open === "menu"} onClick={() => toggle("menu")} className={cn(bar, "w-11 justify-center bg-soap-mist px-0 lg:hidden", open === "menu" && "bg-soap-yellow")}>
          {open === "menu" ? <X className="h-6 w-6" strokeWidth={3} /> : <Menu className="h-6 w-6" strokeWidth={3} />}
        </button>
      </div>

      {group && (
        <div className="absolute inset-x-0 top-full hidden border-t-[6px] border-soap-yellow bg-white px-8 lg:block">
          <div className="mx-auto max-w-7xl pb-9 pt-7">
            <ul className="grid grid-cols-3 gap-x-8 gap-y-3">{group.products.map(productRow)}</ul>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t-[3px] border-soap-mist pt-5">
              {group.more.map((m) => (
                <Link key={m.to} to={m.to} className="font-bold underline decoration-soap-blue decoration-[3px] underline-offset-4 hover:decoration-soap-yellow">{m.label}</Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {open === "search" && (
        <div className="absolute inset-x-0 top-full border-t-[6px] border-soap-yellow bg-white">
          <div className="mx-auto max-w-3xl px-5 py-6 sm:px-8">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const q = query.trim();
                if (!q) return;
                close();
                navigate(`/search?q=${encodeURIComponent(q)}`);
              }}
              className="flex items-center gap-3 rounded-full border-[3px] border-soap-ink px-5"
            >
              <Search className="h-5 w-5 shrink-0" strokeWidth={3} aria-hidden="true" />
              <input
                ref={input}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search the site"
                aria-label="Search the site"
                className="h-12 w-full min-w-0 bg-transparent text-lg font-medium outline-none placeholder:text-soap-ink/60"
              />
            </form>
            <SearchDropdown query={query} onClose={close} />
          </div>
        </div>
      )}

      {open === "menu" && (
        <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-72px)] overflow-y-auto border-t-[6px] border-soap-yellow bg-white lg:hidden">
          <div className="grid gap-8 px-4 pb-10 pt-6 sm:grid-cols-2 sm:px-8">
            {groups.map((g) => (
              <div key={g.label}>
                <h2 className="mb-2 px-1.5 font-display text-2xl font-extrabold">{g.label}</h2>
                <ul className="grid gap-1">{g.products.map(productRow)}</ul>
                <div className="mt-3 grid gap-2 px-1.5">
                  {g.more.map((m) => (
                    <Link key={m.to} to={m.to} className="py-1 font-bold underline decoration-soap-blue decoration-[3px] underline-offset-4">{m.label}</Link>
                  ))}
                </div>
              </div>
            ))}
            <div className="sm:col-span-2">
              <h2 className="mb-2 px-1.5 font-display text-2xl font-extrabold">Soapbox</h2>
              <ul className="grid grid-cols-2 gap-x-4 px-1.5">
                {[...links, ...aboutLinks].map((l) => (
                  <li key={l.to}><Link to={l.to} className="block py-2.5 text-lg font-bold">{l.label}</Link></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
