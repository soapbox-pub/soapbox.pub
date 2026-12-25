import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { connections, getConnections, getProduct, type ProductId } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";
import { NetworkField, productNode, type FieldEdge, type FieldNode } from "./NetworkField";
import { ProductDot, ProductLink } from "./Connections";

type Place = [ProductId, number, number, number];

// Worked out by a small optimizer so that no line passes behind a circle it
// isn't tied to. If you add a product or a connection, check that again.
const wide: Place[] = [
  ["toybox", 151, 72, 62], ["din", 384, 231, 98], ["ditto", 621, 157, 88], ["armada", 840, 88, 80], ["agora", 1015, 232, 78],
  ["nostrbook", 74, 479, 54], ["mkstack", 167, 319, 66], ["nostrhub", 271, 477, 56], ["shakespeare", 1004, 476, 58],
  ["npanel", 420, 582, 76], ["ditto-relay", 583, 697, 70], ["nostrify", 810, 600, 70], ["mostr", 1000, 713, 60],
];
const tall: Place[] = [
  ["agora", 77, 211, 48], ["armada", 113, 86, 48], ["ditto", 250, 83, 54], ["din", 351, 186, 60], ["toybox", 534, 166, 42],
  ["shakespeare", 80, 449, 40], ["mkstack", 418, 306, 45], ["nostrhub", 522, 441, 40], ["nostrbook", 534, 329, 40],
  ["mostr", 98, 636, 42], ["nostrify", 215, 588, 46], ["ditto-relay", 325, 685, 46], ["npanel", 383, 579, 48],
];

function build(places: Place[]): { nodes: FieldNode[]; edges: FieldEdge[] } {
  const shown = new Set(places.map((p) => p[0]));
  return {
    nodes: places.map(([id, x, y, r]) => productNode(id, x, y, r)),
    edges: connections.filter((c) => shown.has(c.between[0]) && shown.has(c.between[1])).map((c) => ({ a: c.between[0], b: c.between[1] })),
  };
}

/** The order the map introduces products in, until someone picks one. */
const tour: ProductId[] = ["din", "npanel", "ditto", "armada", "agora", "toybox", "mostr", "ditto-relay", "nostrify", "mkstack", "nostrhub", "nostrbook"];

/** The whole network. Choose a circle to see what it is tied to and why. */
export function EcosystemMap({ initial = "din", className }: { initial?: ProductId; className?: string }) {
  const [id, setId] = useState<ProductId>(initial);
  const [guided, setGuided] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const choose = (next: ProductId) => { setGuided(false); setId(next); };

  // Wide screens get a tour. On phones the text under the map would push the page around.
  useEffect(() => {
    const el = root.current;
    if (!guided || !el || !window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches) return;
    let timer = 0;
    const watch = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(() => setId((now) => tour[(tour.indexOf(now) + 1) % tour.length]), 4200);
    }, { threshold: 0.4 });
    watch.observe(el);
    return () => { window.clearInterval(timer); watch.disconnect(); };
  }, [guided]);

  const big = useMemo(() => build(wide), []);
  const small = useMemo(() => build(tall), []);
  const product = getProduct(id);
  const links = getConnections(id).filter((c) => wide.some((p) => p[0] === c.product.id));
  const Arrow = product.to ? ArrowRight : ArrowUpRight;

  const field = {
    line: "#0668c4",
    rim: "#ffffff",
    activeLine: "#ffd234",
    labels: true,
    selected: id,
    onSelect: (next: string) => choose(next as ProductId),
    lively: true,
    traffic: true,
  };

  return (
    <div ref={root} onPointerEnter={(e) => { if (e.pointerType === "mouse") setGuided(false); }} className={cn("grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]", className)}>
      <div className="flex flex-col justify-center rounded-[2rem] bg-soap-blue px-2 pb-10 pt-6 text-white sm:px-6 sm:pb-12">
        <NetworkField {...field} {...big} width={1120} height={800} lineWidth={12} labelClassName="text-[13px] xl:text-[15px]" className="hidden md:block" />
        <NetworkField {...field} {...small} width={600} height={760} lineWidth={9} labelClassName="text-[10.5px] min-[400px]:text-[11.5px] sm:text-sm" className="md:hidden" />
      </div>

      <div className="rounded-[2rem] bg-soap-mist p-6 sm:p-8 lg:h-0 lg:min-h-full lg:overflow-y-auto" aria-live={guided ? "off" : "polite"}>
        <div className="flex items-center gap-4">
          <ProductDot product={product} size={76} rim="#ffd234" />
          <div className="min-w-0">
            <h3 className="font-display text-3xl font-extrabold leading-none">{product.name}</h3>
            <p className="mt-1.5 font-semibold leading-snug">{product.what}</p>
          </div>
        </div>
        <p className="mt-5 text-lg leading-relaxed">{product.about}</p>
        <ProductLink product={product} className="mt-3 inline-flex items-center gap-1.5 font-display text-lg font-bold text-soap-line underline decoration-[3px] underline-offset-4 hover:text-soap-ink">
          {product.to ? `More about ${product.name}` : `Open ${product.name}`} <Arrow className="h-5 w-5" aria-hidden="true" />
        </ProductLink>
        <ul className="mt-7">
          {links.map((c) => (
            <li key={c.product.id} className="relative pb-6 pl-14 last:pb-0">
              <span aria-hidden="true" className="absolute bottom-0 left-[17px] top-0 w-[6px] bg-soap-yellow" />
              <button type="button" onClick={() => choose(c.product.id)} className="group text-left outline-none">
                <ProductDot product={c.product} size={40} rim="#ffd234" className="absolute left-0 top-0 transition-transform group-hover:scale-110" />
                <span className="font-display text-lg font-bold group-hover:underline group-focus-visible:underline">{c.product.name}</span>
              </button>
              <p className="leading-relaxed">{c.how}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
