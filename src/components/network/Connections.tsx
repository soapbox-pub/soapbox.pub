import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getConnections, getProduct, type Product, type ProductId } from "@/lib/ecosystem";
import { cn } from "@/lib/utils";
import { Band, Heading, TextLink, type Tone } from "@/components/site";

/** One product as a circle with its logo. */
export function ProductDot({ product, size = 72, rim = "#ffffff", className }: { product: Product; size?: number; rim?: string; className?: string }) {
  const full = product.iconScale === 1;
  return (
    <span
      className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-full", className)}
      style={{ width: size, height: size, backgroundColor: product.color, border: `${Math.max(3, Math.round(size / 13))}px solid ${rim}` }}
    >
      <img src={product.icon} alt="" className={full ? "h-full w-full object-cover" : "object-contain"} style={full ? undefined : { width: `${product.iconScale * 100}%`, height: `${product.iconScale * 100}%` }} />
    </span>
  );
}

/** Wraps children in the product's page link, or its live site when it has no page here. */
export function ProductLink({ product, children, className }: { product: Product; children: React.ReactNode; className?: string }) {
  if (product.to) return <Link to={product.to} className={className}>{children}</Link>;
  return <a href={product.href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
}

/** What one product does for each of the others it is tied to, hung on a line. */
export function ConnectionList({ id, line = "#ffffff", className }: { id: ProductId; line?: string; className?: string }) {
  const links = getConnections(id);
  return (
    <ul className={cn("grid gap-x-12 md:grid-cols-2", className)}>
      {links.map(({ product, how }, i) => {
        const Arrow = product.to ? ArrowRight : ArrowUpRight;
        return (
          <li key={product.id} className="relative pb-9 pl-24">
            {/* The line stops at the last circle: one of them on phones, one in each column otherwise. */}
            {i < links.length - 1 && (
              <span aria-hidden="true" className={cn("absolute -bottom-2 left-8 top-2 w-[9px]", i === links.length - 2 && "md:hidden")} style={{ backgroundColor: line }} />
            )}
            <ProductLink product={product} className="group outline-none">
              <ProductDot product={product} rim={line} className="absolute left-0 top-0 transition-transform group-hover:scale-110" />
              <span className="inline-flex items-center gap-1.5 font-display text-2xl font-bold group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4 group-focus-visible:underline">
                {product.name}
                <Arrow className="h-5 w-5" aria-hidden="true" />
              </span>
            </ProductLink>
            <p className="mt-1 text-lg leading-relaxed">{how}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** The section each product page has: what it is tied to, and what that gets you. */
export function ConnectsTo({ id, tone = "blue", line, children }: { id: ProductId; tone?: Tone; line?: string; children?: React.ReactNode }) {
  const product = getProduct(id);
  const onLight = tone === "white" || tone === "mist";
  return (
    <Band tone={tone} id="connections">
      <Heading title={`${product.name} integrations`}>
        {children ?? (
          <p>
            {product.name} shares accounts, code, and servers with our other projects. <TextLink to="/ecosystem">Open the ecosystem map</TextLink>.
          </p>
        )}
      </Heading>
      <ConnectionList id={id} line={line ?? (onLight ? "#0a8cf0" : "#ffffff")} className="mt-14" />
    </Band>
  );
}
