import { useMemo, type ReactNode } from "react";
import { getConnections, getProduct, type ProductId } from "@/lib/ecosystem";
import { NetworkField, productNode, type FieldEdge, type FieldNode } from "./NetworkField";
import { toneClass, type Tone } from "@/components/site";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  tone: Tone;
  title: ReactNode;
  /** The opening paragraph. */
  children?: ReactNode;
  /** Buttons under it. */
  actions?: ReactNode;
  /** The drawing on the right: usually a NetworkField. */
  art?: ReactNode;
  className?: string;
}

/** The first screen of a page: one flat colour, a big title, and part of the network. */
export function PageHero({ tone, title, children, actions, art, className }: PageHeroProps) {
  return (
    <section className={cn("relative overflow-hidden px-5 sm:px-8", toneClass(tone), className)}>
      <div className={cn("relative mx-auto grid max-w-7xl items-center", art && "lg:min-h-[640px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]")}>
        <div className={cn("relative z-10 pt-14 sm:pt-20 lg:py-20", !art && "max-w-4xl pb-16 sm:pb-20")}>
          <h1
            className={cn(
              "text-balance font-display font-extrabold tracking-tight",
              // A product's name on its own gets to be bigger than a sentence.
              typeof title === "string" && !title.includes(" ") && title.length < 12
                ? "text-[clamp(3.5rem,16vw,8rem)] leading-[0.95] lg:text-[clamp(5rem,8vw,8.5rem)]"
                : "text-[3.25rem] leading-[0.95] sm:text-7xl sm:leading-[0.95] xl:text-[5.5rem]",
            )}
          >
            {title}
          </h1>
          {children && <div className="mt-6 max-w-xl text-pretty text-xl font-semibold leading-snug sm:text-2xl sm:font-medium sm:leading-snug">{children}</div>}
          {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
        </div>
        {art && <div className="relative -mx-5 mt-4 sm:-mx-8 lg:absolute lg:-right-24 lg:top-1/2 lg:mx-0 lg:mt-0 lg:w-[57%] lg:-translate-y-1/2">{art}</div>}
      </div>
    </section>
  );
}

const slots: Array<[number, number, number]> = [
  [745, 150, 96],
  [185, 175, 84],
  [790, 545, 88],
  [205, 610, 92],
  [505, 715, 62],
];
const dots: Array<[string, number, number, number, number, string]> = [
  // id, x, y, r, the slot it hangs from, colour
  ["d0", 960, 330, 74, 0, "#ffd234"],
  ["d1", 20, 330, 52, 1, "#19e0ea"],
  ["d2", 900, 760, 60, 2, "#ff4f98"],
  ["d3", 10, 790, 70, 3, "#ffd234"],
  ["d4", 470, 20, 44, 1, "#19e0ea"],
];

interface ProductHeroProps extends Omit<PageHeroProps, "art"> {
  product: ProductId;
  /** Which connected products to show around it. Defaults to the first five. */
  around?: ProductId[];
  /** Colour of the lines in the distance. */
  farLine?: string;
  /** Changes to the product's own circle, such as colours that stand out on this page. */
  lead?: Partial<FieldNode>;
}

/** A product page's hero: the product in the middle, tied to the ones it works with. */
export function ProductHero({ product, around, farLine = "rgba(0,0,0,0.28)", lead: look, tone, ...rest }: ProductHeroProps) {
  const { nodes, edges } = useMemo(() => {
    const ids = (around ?? getConnections(product).map((c) => c.product.id)).slice(0, slots.length);
    const lead = getProduct(product);
    // A dot the same colour as the page would vanish into it.
    const clash: Partial<Record<Tone, string>> = { yellow: "#ffd234", cyan: "#19e0ea", pink: "#ff4f98" };
    const nodes: FieldNode[] = [
      ...dots.filter((d) => d[4] < ids.length).map(([id, x, y, r, , color]) => ({ id, x, y, r, color: color === clash[tone] ? "#ffffff" : color })),
      ...ids.map((id, i) => productNode(id, ...slots[i])),
      { ...productNode(product, 470, 390, 172), to: undefined, href: undefined, color: lead.color, ...look },
    ];
    const edges: FieldEdge[] = [
      ...dots.filter((d) => d[4] < ids.length).map((d) => ({ a: d[0], b: ids[d[4]], far: true })),
      ...ids.map((id) => ({ a: product, b: id })),
    ];
    return { nodes, edges };
  }, [product, around, tone, look]);

  return (
    <PageHero
      tone={tone}
      {...rest}
      art={<NetworkField width={940} height={800} nodes={nodes} edges={edges} farLine={farLine} lineWidth={30} activeLine={tone === "yellow" ? "#0a8cf0" : "#ffd234"} lively labels labelClassName="text-sm sm:text-base" />}
    />
  );
}
