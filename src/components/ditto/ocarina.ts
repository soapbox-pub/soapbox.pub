/* Plays a post as an ocarina song, the way Ditto does: the same words always give the same notes. */

export interface Note {
  /** One of the ocarina's five holes, lowest to highest. */
  hole: number;
  beats: number;
}

/** The five holes as MIDI notes: D5 F5 A5 B5 D6. */
const HOLES = [74, 77, 81, 83, 86];

// Song shapes and their rhythms, from Ditto's src/lib/ocarinaSong.ts. Each letter is a hole.
const SHAPES: Array<[string, number[][]]> = [
  ["abcabc", [[2, 1, 3, 2, 1, 3], [1, 1, 2, 1, 1, 3], [1.5, 0.5, 2, 1.5, 0.5, 3]]],
  ["abcabd", [[2, 1, 3, 2, 1, 3], [1, 1, 2, 1, 1, 3]]],
  ["abacba", [[1, 1, 1, 1, 1, 3], [1.5, 0.5, 1, 1.5, 0.5, 3]]],
  ["ababca", [[1, 1, 1, 1, 2, 3], [0.5, 0.5, 0.5, 0.5, 1, 3]]],
  ["abcbad", [[1, 1, 2, 1, 1, 3]]],
  ["ababcbcb", [[1, 0.5, 1, 0.5, 1, 0.5, 1, 3], [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 3]]],
  ["abccd", [[1, 1, 1.5, 0.5, 4], [2, 1, 1, 2, 4]]],
  ["abbcabd", [[1, 0.5, 0.5, 2, 1, 1, 3]]],
  ["abcabcba", [[1, 1, 1, 1, 1, 1, 1, 3], [1, 0.5, 0.5, 1, 0.5, 0.5, 1, 3]]],
  ["ababcdc", [[0.5, 0.5, 0.5, 0.5, 1, 1, 3]]],
  ["abacade", [[1, 1, 1, 1, 1, 1, 3]]],
];

export function songOf(words: string): { notes: Note[]; bpm: number } {
  let hash = 0x811c9dc5;
  for (const c of words.trim()) hash = Math.imul(hash ^ c.charCodeAt(0), 0x01000193);
  let state = hash >>> 0;
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const [shape, rhythms] = SHAPES[Math.floor(random() * SHAPES.length)];
  const rhythm = rhythms[Math.floor(random() * rhythms.length)];
  const deck = [0, 1, 2, 3, 4];
  for (let i = 4; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return { notes: [...shape].map((l, i) => ({ hole: deck[l.charCodeAt(0) - 97], beats: rhythm[i] })), bpm: 96 + Math.floor(random() * 40) };
}

let ctx: AudioContext | null = null;

/** Starts a song. `onNote` hears which note is sounding, then -1 at the end. Returns a way to stop. */
export function play(notes: Note[], bpm: number, onNote: (i: number) => void): () => void {
  const beat = 60 / bpm;
  const timers: number[] = [];
  const sources: OscillatorNode[] = [];
  let master: GainNode | null = null;
  try {
    ctx ??= new AudioContext();
    void ctx.resume().catch(() => {});
    master = ctx.createGain();
    master.gain.value = 0.2;
    const echo = ctx.createDelay(1), back = ctx.createGain();
    echo.delayTime.value = 0.23;
    back.gain.value = 0.34;
    master.connect(ctx.destination);
    master.connect(echo).connect(back).connect(echo);
    back.connect(ctx.destination);
  } catch {
    // No sound here. The notes still light up.
  }
  let at = 0.08;
  notes.forEach((n, i) => {
    const length = n.beats * beat;
    timers.push(window.setTimeout(() => onNote(i), at * 1000));
    if (ctx && master) {
      const from = ctx.currentTime + at, freq = 440 * 2 ** ((HOLES[n.hole] - 69) / 12);
      const osc = ctx.createOscillator(), gain = ctx.createGain(), wobble = ctx.createOscillator(), depth = ctx.createGain();
      osc.frequency.setValueAtTime(freq * 0.985, from);
      osc.frequency.exponentialRampToValueAtTime(freq, from + 0.06);
      wobble.frequency.value = 5.2;
      depth.gain.setValueAtTime(0, from + 0.2);
      depth.gain.linearRampToValueAtTime(freq * 0.006, from + 0.55);
      wobble.connect(depth).connect(osc.frequency);
      gain.gain.setValueAtTime(0.0001, from);
      gain.gain.linearRampToValueAtTime(0.7, from + 0.035);
      gain.gain.setValueAtTime(0.55, from + length - 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, from + length + 0.16);
      osc.connect(gain).connect(master);
      for (const o of [osc, wobble]) {
        o.start(from);
        o.stop(from + length + 0.2);
        sources.push(o);
      }
    }
    at += length;
  });
  timers.push(window.setTimeout(() => onNote(-1), at * 1000));
  return () => {
    timers.forEach((id) => window.clearTimeout(id));
    master?.gain.setTargetAtTime(0, ctx?.currentTime ?? 0, 0.03);
    sources.forEach((o) => {
      try {
        o.stop((ctx?.currentTime ?? 0) + 0.15);
      } catch {
        // already over
      }
    });
  };
}
