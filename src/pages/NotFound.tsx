import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Pill } from "@/components/site";
import { NetworkField, productNode, type FieldEdge, type FieldNode } from "@/components/network/NetworkField";
import { useSEO } from "@/hooks/useSEO";

// The missing page is the dot nothing connects to.
const nodes: FieldNode[] = [
  { id: "404", x: 235, y: 250, r: 165, color: "#0668c4", inside: <span className="font-display text-[13cqw] font-extrabold text-white">404</span> },
  productNode("ditto", 560, 130, 96),
  productNode("din", 830, 210, 96),
  productNode("npanel", 560, 470, 90),
  productNode("armada", 830, 560, 92),
];
const edges: FieldEdge[] = [
  { a: "ditto", b: "din" },
  { a: "npanel", b: "armada" },
  { a: "din", b: "npanel" },
  { a: "ditto", b: "npanel" },
];

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  useSEO({
    title: "Page Not Found - Soapbox",
    description: "The page you're looking for doesn't exist. Search the site or head back to the Soapbox home page.",
  });

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <Layout>
      <section className="overflow-hidden bg-soap-blue px-5 py-16 text-white sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <h1 className="text-balance font-display text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-7xl">Page not found</h1>
            <p className="mt-6 max-w-lg text-2xl font-semibold leading-snug">
              The link may be broken, or the page may have moved.
            </p>
            <form onSubmit={handleSearch} className="mt-8 flex max-w-lg gap-2">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search the site"
                aria-label="Search the site"
                className="h-[52px] w-full min-w-0 rounded-full bg-white px-6 text-lg font-medium text-soap-ink outline-none placeholder:text-soap-ink/60 focus-visible:ring-4 focus-visible:ring-soap-yellow"
              />
              <button type="submit" aria-label="Search" className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-soap-ink transition-colors hover:bg-soap-yellow hover:text-soap-ink">
                <Search className="h-5 w-5" strokeWidth={3} />
              </button>
            </form>
            <div className="mt-5 flex flex-wrap gap-3">
              <Pill to="/" look="white">Home</Pill>
              <Pill to="/blog" look="line">Blog</Pill>
              <Pill to="/ecosystem" look="line">Ecosystem</Pill>
            </div>
          </div>
          <NetworkField width={960} height={700} nodes={nodes} edges={edges} lineWidth={28} lively labels labelClassName="text-sm sm:text-base" />
        </div>
      </section>
    </Layout>
  );
};

export default NotFound;
