import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { getProduct, type ProductId } from "@/lib/ecosystem";
import { DinFace } from "@/components/din/DinFace";
import { cn } from "@/lib/utils";

export interface FieldNode {
  id: string;
  /** Centre and radius, in the units of the field's width and height. */
  x: number;
  y: number;
  r: number;
  color?: string;
  /** Logo inside the circle. */
  icon?: string;
  /** Share of the circle the logo covers. 1 fills it edge to edge. */
  iconScale?: number;
  /** Photo that fills the circle. */
  photo?: string;
  /** object-position for the photo. */
  focus?: string;
  /** Name under the circle, and its accessible name. */
  label?: string;
  /** Accessible name for a linked circle that has no visible label. */
  title?: string;
  /** Text under the circle that can wrap, for photos. Always shown. */
  caption?: ReactNode;
  /** Anything else to draw inside the circle. */
  inside?: ReactNode;
  to?: string;
  href?: string;
  /** White rim. On by default for circles with something in them. */
  rim?: boolean;
}

export interface FieldEdge {
  a: string;
  b: string;
  /** Far lines are thinner and darker, for the dots in the distance. */
  far?: boolean;
}

/** A field node for one of our products, with its logo, colour, and link. */
export function productNode(id: ProductId, x: number, y: number, r: number, extra?: Partial<FieldNode>): FieldNode {
  const p = getProduct(id);
  return { id, x, y, r, color: p.color, icon: id === "din" ? undefined : p.icon, inside: id === "din" ? <DinFace /> : undefined, iconScale: p.iconScale, label: p.name, to: p.to, href: p.to ? undefined : p.href, ...extra };
}

interface NetworkFieldProps {
  width: number;
  height: number;
  nodes: FieldNode[];
  edges: FieldEdge[];
  /** Colour of the near lines. */
  line?: string;
  /** Colour of the rims and name tags. Same as the lines unless set. */
  rim?: string;
  /** Colour of the far lines. */
  farLine?: string;
  /** Colour of the lines touching the circle under the pointer. */
  activeLine?: string;
  /** Width of the near lines, in field units. */
  lineWidth?: number;
  /** Hang each name off the bottom of its circle. */
  labels?: boolean;
  labelClassName?: string;
  /** Makes circles into buttons. The chosen one keeps its lines lit. */
  selected?: string | null;
  onSelect?: (id: string) => void;
  /** Drift, and springs that let you pull the network around with a mouse. */
  lively?: boolean;
  /** Sends dots back and forth along the lines. Needs `lively`. */
  traffic?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Circles joined by thick lines: Soapbox's four-dot mark, drawn as big as you
 * like with anything inside the dots. With `lively`, the lines are springs.
 * Pull one circle and the ones it is tied to come along.
 */
export function NetworkField({
  width,
  height,
  nodes,
  edges,
  line = "#ffffff",
  rim: rimColor = line,
  farLine = "#0668c4",
  activeLine = "#ffd234",
  lineWidth = 34,
  labels = false,
  labelClassName,
  selected,
  onSelect,
  lively = false,
  traffic = false,
  className,
  style,
}: NetworkFieldProps) {
  const root = useRef<HTMLDivElement>(null);
  const nodeEls = useRef(new Map<string, HTMLElement>());
  const lineEls = useRef<Array<SVGPathElement | null>>([]);
  const dotEls = useRef<Array<SVGCircleElement | null>>([]);
  const drag = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const index = useMemo(() => new Map(nodes.map((n, i) => [n.id, i])), [nodes]);
  const lit = hovered ?? selected ?? null;

  useEffect(() => {
    const el = root.current;
    if (!lively || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const s = nodes.map((n, i) => ({ x: n.x, y: n.y, vx: 0, vy: 0, phase: i * 1.7, drift: n.icon || n.photo ? 5 : 9 }));
    const ties = edges.map((e) => [index.get(e.a)!, index.get(e.b)!] as const);
    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const held = drag.current?.moved ? index.get(drag.current.id) : undefined;

      s.forEach((p, i) => {
        if (i === held) return;
        const n = nodes[i];
        const hx = n.x + Math.sin(t * 0.5 + p.phase) * p.drift;
        const hy = n.y + Math.cos(t * 0.42 + p.phase * 1.3) * p.drift;
        p.vx += ((hx - p.x) * 26 - p.vx * 5) * dt;
        p.vy += ((hy - p.y) * 26 - p.vy * 5) * dt;
      });
      for (const [a, b] of ties) {
        // Each end pulls the other by however far it has strayed from home.
        const dx = s[b].x - nodes[b].x - (s[a].x - nodes[a].x);
        const dy = s[b].y - nodes[b].y - (s[a].y - nodes[a].y);
        if (a !== held) { s[a].vx += dx * 30 * dt; s[a].vy += dy * 30 * dt; }
        if (b !== held) { s[b].vx -= dx * 30 * dt; s[b].vy -= dy * 30 * dt; }
      }
      s.forEach((p, i) => {
        if (i === held) {
          p.x = drag.current!.x;
          p.y = drag.current!.y;
          p.vx = p.vy = 0;
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        const dx = ((p.x - nodes[i].x) / width) * 100;
        const dy = ((p.y - nodes[i].y) / width) * 100;
        nodeEls.current.get(nodes[i].id)?.style.setProperty("translate", `calc(-50% + ${dx.toFixed(3)}cqw) calc(-50% + ${dy.toFixed(3)}cqw)`);
      });
      ties.forEach(([a, b], i) => {
        lineEls.current[i]?.setAttribute("d", `M${s[a].x.toFixed(1)} ${s[a].y.toFixed(1)}L${s[b].x.toFixed(1)} ${s[b].y.toFixed(1)}`);
        const dot = dotEls.current[i];
        if (!dot) return;
        // Dots keep an even pace, and take turns going each way.
        const far = Math.hypot(s[b].x - s[a].x, s[b].y - s[a].y) || 1;
        const lap = ((t * width * 0.1) / far + i * 0.37) % 2;
        const k = lap < 1 ? lap : 2 - lap;
        dot.setAttribute("cx", (s[a].x + (s[b].x - s[a].x) * k).toFixed(1));
        dot.setAttribute("cy", (s[a].y + (s[b].y - s[a].y) * k).toFixed(1));
      });
      raf = requestAnimationFrame(frame);
    };

    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    watch.observe(el);

    const at = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      return { x: ((e.clientX - box.left) / box.width) * width, y: ((e.clientY - box.top) / box.height) * height };
    };
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const p = at(e);
      const n = nodes[index.get(d.id)!];
      if (!d.moved && Math.hypot(p.x - d.x, p.y - d.y) < width * 0.008) return;
      d.moved = true;
      // Far enough to feel it, never far enough to lose it.
      const reach = width * 0.14;
      const far = Math.max(1, Math.hypot(p.x - n.x, p.y - n.y) / reach);
      d.x = n.x + (p.x - n.x) / far;
      d.y = n.y + (p.y - n.y) / far;
    };
    // The click that ends a drag still needs to see `moved`, so clear it after.
    const up = () => setTimeout(() => { drag.current = null; }, 0);
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      const id = (e.target as HTMLElement).closest<HTMLElement>("[data-node]")?.dataset.node;
      if (id) drag.current = { id, ...at(e), moved: false };
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [lively, nodes, edges, index, width, height]);

  // Lit lines go on top of the others.
  const order = edges.map((e, i) => ({ e, i, on: lit !== null && (e.a === lit || e.b === lit) })).sort((p, q) => Number(p.on) - Number(q.on));
  const near = (id: string) => lit === null || id === lit || edges.some((e) => (e.a === lit && e.b === id) || (e.b === lit && e.a === id));

  return (
    <div
      ref={root}
      className={cn("relative select-none", className)}
      style={{ aspectRatio: `${width} / ${height}`, containerType: "inline-size", ...style }}
      onClickCapture={(e) => {
        if (drag.current?.moved) { e.preventDefault(); e.stopPropagation(); }
      }}
    >
      <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        {order.map(({ e, i, on }) => {
          const a = nodes[index.get(e.a)!];
          const b = nodes[index.get(e.b)!];
          return (
            <path
              key={`${e.a}-${e.b}`}
              ref={(el) => { lineEls.current[i] = el; }}
              d={`M${a.x} ${a.y}L${b.x} ${b.y}`}
              pathLength={1}
              fill="none"
              stroke={on ? activeLine : e.far ? farLine : line}
              strokeWidth={e.far && !on ? lineWidth * 0.76 : lineWidth}
              className="net-line-in"
              style={{ animationDelay: `${0.15 + i * 0.05}s`, transition: "stroke 0.2s" }}
            />
          );
        })}
        {lively && traffic && order.map(({ e, i, on }) => (
          <circle key={`dot-${e.a}-${e.b}`} ref={(el) => { dotEls.current[i] = el; }} cx={-99} cy={-99} r={lineWidth * (on ? 1.05 : 0.55)} fill={on ? "#ffffff" : "#8cc8fb"} />
        ))}
      </svg>

      {nodes.map((n, i) => {
        const rim = n.rim ?? Boolean(n.icon || n.photo || n.inside);
        const dim = onSelect && !near(n.id);
        const interactive = Boolean(onSelect || n.to || n.href);
        const body = (
          <span
            className="net-node-in relative block aspect-square w-full rounded-full"
            style={{ animationDelay: `${0.1 + i * 0.06}s` }}
          >
            <span
              className={cn(
                "flex h-full w-full items-center justify-center overflow-hidden rounded-full transition-transform duration-300 ease-out",
                interactive && "group-hover:scale-[1.07] group-focus-visible:scale-[1.07]",
              )}
              style={{
                backgroundColor: n.color,
                border: rim ? `${((Math.min(15, n.r * 0.13)) / width) * 100}cqw solid ${lit === n.id && onSelect ? activeLine : rimColor}` : undefined,
              }}
            >
              {n.photo && <img src={n.photo} alt="" draggable={false} className="h-full w-full object-cover" style={{ objectPosition: n.focus }} />}
              {n.icon && (
                <img
                  src={n.icon}
                  alt=""
                  draggable={false}
                  className={n.iconScale === 1 ? "h-full w-full object-cover" : "object-contain"}
                  style={n.iconScale === 1 ? undefined : { width: `${(n.iconScale ?? 0.6) * 100}%`, height: `${(n.iconScale ?? 0.6) * 100}%` }}
                />
              )}
              {n.inside}
            </span>
          </span>
        );
        const label = labels && n.label && (
          <span className={cn("pointer-events-none absolute left-1/2 top-full block -translate-x-1/2 -translate-y-[58%] whitespace-nowrap rounded-full px-[0.8em] py-[0.22em] text-center font-display font-bold leading-tight text-soap-ink", labelClassName)}
            style={{ backgroundColor: lit === n.id && onSelect ? activeLine : rimColor }}
          >
            {n.label}
          </span>
        );
        const caption = n.caption && (
          <span className="absolute left-1/2 top-full mt-3 block -translate-x-1/2 text-center" style={{ width: `${((n.r * 2.3) / width) * 100}cqw` }}>
            {n.caption}
          </span>
        );
        const shared = {
          "data-node": n.id,
          ref: (el: HTMLElement | null) => {
            if (el) nodeEls.current.set(n.id, el);
            else nodeEls.current.delete(n.id);
          },
          className: cn(
            "group absolute block rounded-full outline-none transition-transform duration-300 focus-visible:ring-4 focus-visible:ring-soap-yellow",
            dim && "scale-[0.8]",
            !interactive && "pointer-events-none",
          ),
          style: {
            left: `${(n.x / width) * 100}%`,
            top: `${(n.y / height) * 100}%`,
            width: `${((n.r * 2) / width) * 100}%`,
            translate: "-50% -50%",
          } as CSSProperties,
          onPointerEnter: (e: React.PointerEvent) => { if (interactive && e.pointerType === "mouse") setHovered(n.id); },
          onPointerLeave: () => setHovered(null),
          draggable: false,
        };
        const name = labels && n.label ? undefined : n.title ?? n.label;

        if (onSelect) {
          return (
            <button key={n.id} type="button" {...shared} aria-label={name} aria-pressed={selected === n.id} onClick={() => onSelect(n.id)}>
              {body}{label}{caption}
            </button>
          );
        }
        if (n.to) return <Link key={n.id} to={n.to} {...shared} aria-label={name}>{body}{label}{caption}</Link>;
        if (n.href) return <a key={n.id} href={n.href} target="_blank" rel="noopener noreferrer" {...shared} aria-label={name}>{body}{label}{caption}</a>;
        return <span key={n.id} {...shared} aria-hidden={(labels && n.label) || n.caption ? undefined : true}>{body}{label}{caption}</span>;
      })}
    </div>
  );
}
