import { Scene, type Frame } from "@/components/scene/Scene";
import { box, C, clamp, confetti, din, spring, text } from "@/components/scene/draw";

/* A week of chores as falling blocks. Each row that fills up clears, and the board is empty by noon. */

const COLS = 10, ROWS = 9;
// name, colour, left column, width, row from the bottom
const jobs: Array<[string, string, number, number]> = [
  ["Email", C.cyan, 0, 4], ["Invoices", C.pink, 4, 6],
  ["Taxes", C.yellow, 6, 4], ["Budget", C.amber, 0, 6],
  ["Client report", C.violet, 0, 7], ["Bills", C.green, 7, 3],
  ["Slides", C.pink, 0, 3], ["Job applications", C.cyan, 3, 7],
  ["Website", C.amber, 5, 5], ["Meetings", C.yellow, 0, 5],
  ["Expense report", C.green, 0, 6], ["Research", C.pink, 6, 4],
  ["Travel plans", C.cyan, 4, 6], ["Follow-ups", C.violet, 0, 4],
];
const LOOP = 10;

function start() {
  const paper = confetti(9);
  // Each job drops a little sooner than the one before.
  const lands: number[] = [];
  let at = 0.75, gap = 0.62;
  for (let i = 0; i < jobs.length; i++) {
    lands.push(at);
    at += gap;
    gap = Math.max(0.2, gap * 0.87);
  }
  const end = lands[lands.length - 1], full = jobs.length / 2;
  // The first rows clear one by one. The last four go down together at the finish.
  const clearAt = (row: number) => (row < full - 4 ? lands[row * 2 + 5] : end + 0.35 + (row - full + 4) * 0.13);
  const done = end + 1.15;
  let round = -1, cleared = 0, won = false, shake = 0;

  return ({ x, w, h, t, dt }: Frame) => {
    const now = t % LOOP;
    if (Math.floor(t / LOOP) !== round) {
      round = Math.floor(t / LOOP);
      cleared = 0;
      won = false;
    }
    x.clearRect(0, 0, w, h);
    const wide = w > h * 1.35;
    const cell = wide ? Math.min((h * 0.94) / ROWS, (w * 0.46) / COLS) : Math.min(w / (COLS + 0.6), (h * 0.7) / ROWS);
    const bw = cell * COLS, bh = cell * ROWS;
    const left = wide ? w - bw - cell * 0.3 : (w - bw) / 2, top = wide ? (h - bh) / 2 : h - bh - cell * 0.3;
    x.save();
    if (shake > 0) {
      x.translate(Math.sin(t * 90) * shake * cell * 0.16, shake * cell * 0.14);
      shake -= dt * 5;
    }
    box(x, left - cell * 0.22, top - cell * 0.22, bw + cell * 0.44, bh + cell * 0.44, cell * 0.5, C.ink);

    // the pile, one row for each pair of jobs, three rows deep before the first clears
    for (let i = 0; i < jobs.length; i++) {
      const [name, color, col, span] = jobs[i];
      const row = Math.floor(i / 2), full = clearAt(row), fall = 0.42;
      const k = (now - (lands[i] - fall)) / fall;
      if (k <= 0) continue;
      const gone = clamp((now - full - 0.06) / 0.2);
      if (gone >= 1) continue;
      // how many full rows still sit under this one, easing down as they clear
      let under = 0;
      for (let q = 0; q < row; q++) under += 1 - clamp((now - clearAt(q) - 0.2) / 0.12);
      const rest = (ROWS - 1 - under) * cell;
      const y = top + rest * Math.min(1, k * k);
      x.save();
      x.globalAlpha = 1 - gone;
      const flash = now > full && Math.floor((now - full) * 26) % 2 === 0;
      const inset = cell * 0.05;
      box(x, left + col * cell + inset, y + inset, span * cell - inset * 2, cell - inset * 2, cell * 0.24, flash ? C.white : color);
      text(x, name, left + (col + span / 2) * cell, y + cell * 0.53, cell * 0.38, color === C.violet && !flash ? C.white : C.ink);
      x.restore();
    }
    // land and clear
    const rows = Array.from({ length: jobs.length / 2 }, (_, q) => q).filter((q) => now >= clearAt(q)).length;
    if (rows > cleared) {
      cleared = rows;
      shake = 1;
      for (let i = 0; i < 4; i++) paper.burst(left + bw * (0.14 + i * 0.24), top + bh - cell * 0.5, 9, bw * 0.42);
    }
    const over = now - done;
    if (over > 0) {
      if (!won) {
        won = true;
        shake = 1.2;
        for (let i = 0; i < 6; i++) paper.burst(left + bw * (0.08 + i * 0.17), top + bh * 0.5, 22, bw * 0.75);
      }
      const s = spring(clamp(over * 3));
      din(x, left + bw / 2, top + bh * 0.36, bh * 0.2 * s, 1);
      text(x, "Week cleared", left + bw / 2, top + bh * 0.76, cell * 1.12 * s, C.white);
    }
    x.restore();
    paper.draw(x, dt, cell * 0.12, h * 1.2);

    // the clock runs from nine to noon
    const u = clamp(now / done), mins = Math.round(u * 180);
    const clock = `${((8 + Math.floor(mins / 60)) % 12) + 1}:${String(mins % 60).padStart(2, "0")}`;
    const jobsDone = Math.min(jobs.length, lands.filter((l) => now >= l).length);
    if (wide) {
      const cx = (left - cell * 0.22) / 2;
      const size = Math.min(cell * 1.95, cx * 0.55);
      text(x, clock, cx, h * 0.46, size, C.ink);
      text(x, u >= 1 ? "noon on Monday" : "Monday morning", cx, h * 0.46 + size * 0.72, size * 0.24, C.ink, "center", 700);
      text(x, String(jobsDone), cx, h * 0.77, size, C.ink);
      text(x, "jobs finished", cx, h * 0.77 + size * 0.72, size * 0.24, C.ink, "center", 700);
    } else {
      const y = (top - cell * 0.22) / 2;
      text(x, clock, w * 0.27, y - cell * 0.25, cell * 1.7, C.ink);
      text(x, u >= 1 ? "noon on Monday" : "Monday morning", w * 0.27, y + cell * 0.95, cell * 0.5, C.ink, "center", 700);
      text(x, String(jobsDone), w * 0.75, y - cell * 0.25, cell * 1.7, C.ink);
      text(x, "jobs finished", w * 0.75, y + cell * 0.95, cell * 0.5, C.ink, "center", 700);
    }
  };
}

export function WorkBlocks() {
  return <Scene start={start} still={7.6} label="A week of chores drops like blocks in an arcade game. Each row clears, and the board is empty by noon on Monday." className="aspect-[4/5] sm:aspect-[2/1]" />;
}
