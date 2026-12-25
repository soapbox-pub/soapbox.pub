/* A small rigid-body engine for the toy box: convex shapes that fall, bump, roll, and pile up. */

type Point = readonly [number, number];

export interface Body {
  x: number;
  y: number;
  /** Turn, in radians. */
  a: number;
  vx: number;
  vy: number;
  spin: number;
  /** Corners around the middle of the shape, in order. */
  shape: readonly Point[];
  /** One over the mass and the turning weight. Zero never moves. */
  im: number;
  ii: number;
  /** Distance from the middle to the farthest corner. */
  reach: number;
  bounce: number;
  /** Passes through others for now, such as a toy on its way out of the chest. */
  ghost: boolean;
  /** Corners and edge directions where the body is now. */
  at: number[][];
  out: number[][];
}

interface Contact {
  a: Body | null;
  b: Body;
  x: number;
  y: number;
  nx: number;
  ny: number;
  depth: number;
  push: number;
  drag: number;
  want: number;
}

/** A regular shape with many sides, for balls. */
export const round = (r: number, sides = 14): Point[] => Array.from({ length: sides }, (_, i) => [Math.cos((i / sides) * Math.PI * 2) * r, Math.sin((i / sides) * Math.PI * 2) * r] as const);
/** A box with its corners shaved, so it slides off others instead of catching. */
export const brick = (w: number, h: number, cut = 6): Point[] => {
  const l = w / 2, t = h / 2;
  return [[-l + cut, -t], [l - cut, -t], [l, -t + cut], [l, t - cut], [l - cut, t], [-l + cut, t], [-l, t - cut], [-l, -t + cut]];
};

export function body(x: number, y: number, shape: readonly Point[], fixed = false, bounce = 0.28): Body {
  const reach = Math.max(...shape.map(([px, py]) => Math.hypot(px, py)));
  let area = 0;
  shape.forEach(([ax, ay], i) => {
    const [bx, by] = shape[(i + 1) % shape.length];
    area += Math.abs(ax * by - bx * ay) / 2;
  });
  const mass = area / 1000;
  return { x, y, a: 0, vx: 0, vy: 0, spin: 0, shape, im: fixed ? 0 : 1 / mass, ii: fixed ? 0 : 1 / (mass * reach * reach * 0.42), reach, bounce, ghost: false, at: [], out: [] };
}

function place(b: Body) {
  const c = Math.cos(b.a), s = Math.sin(b.a);
  b.at = b.shape.map(([px, py]) => [b.x + px * c - py * s, b.y + px * s + py * c]);
  b.out = b.at.map((p, i) => {
    const q = b.at[(i + 1) % b.at.length];
    const nx = q[1] - p[1], ny = p[0] - q[0], len = Math.hypot(nx, ny) || 1;
    const side = nx * (p[0] - b.x) + ny * (p[1] - b.y) < 0 ? -1 : 1;
    return [(nx / len) * side, (ny / len) * side];
  });
}

/** The edge of `a` that `b` is farthest out from, and by how much. */
function gap(a: Body, b: Body): [number, number] {
  let best = -1e9, edge = 0;
  for (let i = 0; i < a.at.length; i++) {
    const [nx, ny] = a.out[i], [px, py] = a.at[i];
    let near = 1e9;
    for (const [qx, qy] of b.at) near = Math.min(near, nx * (qx - px) + ny * (qy - py));
    if (near > best) { best = near; edge = i; }
  }
  return [best, edge];
}

function touch(a: Body, b: Body, found: Contact[]) {
  const [da, ea] = gap(a, b);
  if (da > 0) return;
  const [db, eb] = gap(b, a);
  if (db > 0) return;
  const flip = db > da + 0.4, one = flip ? b : a, two = flip ? a : b, e = flip ? eb : ea;
  const [nx, ny] = one.out[e], p = one.at[e], q = one.at[(e + 1) % one.at.length];
  // the edge of the other body that faces this one most squarely
  let face = 0, least = 1e9;
  two.out.forEach(([mx, my], i) => { const d = mx * nx + my * ny; if (d < least) { least = d; face = i; } });
  let u = two.at[face], v = two.at[(face + 1) % two.at.length];
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, tx = (q[0] - p[0]) / len, ty = (q[1] - p[1]) / len;
  for (const [ox, oy, sx, sy] of [[p[0], p[1], tx, ty], [q[0], q[1], -tx, -ty]]) {
    const du = (u[0] - ox) * sx + (u[1] - oy) * sy, dv = (v[0] - ox) * sx + (v[1] - oy) * sy;
    if (du < 0 && dv < 0) return;
    if (du < 0) u = [u[0] + ((v[0] - u[0]) * du) / (du - dv), u[1] + ((v[1] - u[1]) * du) / (du - dv)];
    else if (dv < 0) v = [v[0] + ((u[0] - v[0]) * dv) / (dv - du), v[1] + ((u[1] - v[1]) * dv) / (dv - du)];
  }
  const s = flip ? -1 : 1;
  for (const [x, y] of [u, v]) {
    const depth = -(nx * (x - p[0]) + ny * (y - p[1]));
    if (depth >= 0) found.push({ a, b, x, y, nx: nx * s, ny: ny * s, depth, push: 0, drag: 0, want: 0 });
  }
}

export interface Room {
  left: number;
  right: number;
  floor: number;
  gravity: number;
}

/** Moves everything on by `dt` seconds. */
export function step(bodies: Body[], room: Room, dt: number, held?: { body: Body; x: number; y: number } | null) {
  const parts = 3, h = dt / parts;
  if (h <= 0) return;
  for (let part = 0; part < parts; part++) {
    for (const b of bodies) {
      if (!b.im) { place(b); continue; }
      b.vy += room.gravity * h;
      if (held?.body === b) {
        const reach = Math.max(1, Math.hypot(held.x - b.x, held.y - b.y) / 160);
        b.vx = ((held.x - b.x) / reach) * 16;
        b.vy = ((held.y - b.y) / reach) * 16;
        b.spin *= 1 - 5 * h;
      }
      b.vx *= 1 - 0.12 * h;
      b.spin *= 1 - 0.9 * h;
      place(b);
    }
    const found: Contact[] = [];
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      if (b.im) {
        for (const [x, y] of b.at) {
          if (y > room.floor) found.push({ a: null, b, x, y, nx: 0, ny: -1, depth: y - room.floor, push: 0, drag: 0, want: 0 });
          if (x < room.left) found.push({ a: null, b, x, y, nx: 1, ny: 0, depth: room.left - x, push: 0, drag: 0, want: 0 });
          if (x > room.right) found.push({ a: null, b, x, y, nx: -1, ny: 0, depth: x - room.right, push: 0, drag: 0, want: 0 });
        }
      }
      for (let j = i + 1; j < bodies.length; j++) {
        const c = bodies[j];
        if ((!b.im && !c.im) || b.ghost || c.ghost || Math.hypot(b.x - c.x, b.y - c.y) > b.reach + c.reach) continue;
        touch(b, c, found);
      }
    }
    const speed = (k: Contact, nx: number, ny: number) => {
      const { a, b } = k;
      let vx = b.vx - b.spin * (k.y - b.y), vy = b.vy + b.spin * (k.x - b.x);
      if (a) { vx -= a.vx - a.spin * (k.y - a.y); vy -= a.vy + a.spin * (k.x - a.x); }
      return vx * nx + vy * ny;
    };
    const weight = (k: Contact, nx: number, ny: number) => {
      const { a, b } = k, rb = (k.x - b.x) * ny - (k.y - b.y) * nx;
      let sum = b.im + rb * rb * b.ii;
      if (a) { const ra = (k.x - a.x) * ny - (k.y - a.y) * nx; sum += a.im + ra * ra * a.ii; }
      return 1 / sum;
    };
    const shove = (k: Contact, jx: number, jy: number) => {
      const { a, b } = k;
      b.vx += jx * b.im; b.vy += jy * b.im;
      b.spin += ((k.x - b.x) * jy - (k.y - b.y) * jx) * b.ii;
      if (a) { a.vx -= jx * a.im; a.vy -= jy * a.im; a.spin -= ((k.x - a.x) * jy - (k.y - a.y) * jx) * a.ii; }
    };
    for (const k of found) {
      const into = speed(k, k.nx, k.ny);
      const spring = into < -140 ? -into * Math.max(k.b.bounce, k.a?.im ? k.a.bounce : 0) : 0;
      k.want = Math.max(spring, Math.min(260, Math.max(0, k.depth - 0.6) * 0.16 / h));
    }
    for (let round = 0; round < 9; round++) {
      for (const k of found) {
        const more = Math.max(-k.push, (k.want - speed(k, k.nx, k.ny)) * weight(k, k.nx, k.ny));
        k.push += more;
        shove(k, k.nx * more, k.ny * more);
        const tx = -k.ny, ty = k.nx, limit = k.push * 0.5;
        const drag = Math.max(-limit, Math.min(limit, k.drag - speed(k, tx, ty) * weight(k, tx, ty)));
        shove(k, tx * (drag - k.drag), ty * (drag - k.drag));
        k.drag = drag;
      }
    }
    for (const b of bodies) {
      if (!b.im) continue;
      b.spin = Math.max(-14, Math.min(14, b.spin));
      b.x += b.vx * h;
      b.y += b.vy * h;
      b.a += b.spin * h;
    }
  }
}
