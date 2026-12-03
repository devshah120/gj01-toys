/** Organic outlines in unit space (0..1), generated once and shared by clip-paths and strokes. */
type Pt = [number, number];
const TAU = Math.PI * 2;
const toPath = (pts: Pt[]) => 'M' + pts.map(([x, y]) => `${x.toFixed(4)} ${y.toFixed(4)}`).join('L') + 'Z';
const polar = (f: (a: number) => number, n = 220) =>
  toPath(Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU - Math.PI / 2; const r = f(a); return [0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r] as Pt; }));

const scallop = (n: number, amp: number, phase = 0) => polar((a) => 0.5 - amp + amp * Math.abs(Math.sin((a * n) / 2 + phase)));
const ripple = (n: number, amp: number) => polar((a) => 0.5 - amp + amp * Math.cos(a * n));
const blob = (w: [number, number, number][], base = 0.44) => polar((a) => base + w.reduce((s, [k, amp, ph]) => s + amp * Math.cos(a * k + ph), 0));

/** Rectangle with a hand-cut wavy border. */
function wavyRect(nx: number, ny: number, ax: number, ay: number): string {
  const pts: Pt[] = [];
  const S = 64;
  const wob = (t: number, n: number, seed: number) => 0.5 + 0.5 * Math.cos(t * n * TAU) * (0.8 + 0.2 * Math.sin(t * 5 + seed));
  for (let i = 0; i < S; i++) pts.push([ax + (i / S) * (1 - 2 * ax), ay * (1 - wob(i / S, nx, 0))]);
  for (let i = 0; i < S; i++) pts.push([1 - ax * (1 - wob(i / S, ny, 1)), ay + (i / S) * (1 - 2 * ay)]);
  for (let i = 0; i < S; i++) pts.push([1 - ax - (i / S) * (1 - 2 * ax), 1 - ay * (1 - wob(i / S, nx, 2))]);
  for (let i = 0; i < S; i++) pts.push([ax * (1 - wob(i / S, ny, 3)), 1 - ay - (i / S) * (1 - 2 * ay)]);
  return toPath(pts);
}

function superellipse(n: number): string {
  return polar((a) => 0.5 / Math.pow(Math.pow(Math.abs(Math.cos(a)), n) + Math.pow(Math.abs(Math.sin(a)), n), 1 / n));
}

export const SHAPES = {
  wavy: wavyRect(8, 8, 0.022, 0.022),
  wavyWide: wavyRect(16, 8, 0.011, 0.022),
  wavyTall: wavyRect(7, 10, 0.024, 0.016),
  scallop: scallop(18, 0.028),
  flower: scallop(8, 0.075, Math.PI / 2),
  cookie: ripple(12, 0.022),
  sun: ripple(20, 0.026),
  squircle: superellipse(3.4),
  pebble: blob([[2, 0.028, 0.6], [3, 0.022, 1.9]], 0.45),
  bean: blob([[2, 0.04, 2.2], [3, 0.018, 0.2], [5, 0.008, 1]], 0.435),
  splat: blob([[5, 0.034, 0.3], [2, 0.014, 1]], 0.452),
  clover: polar((a) => 0.425 + 0.075 * Math.cos(a * 4 + Math.PI)),
  arch: toPath([...Array.from({ length: 50 }, (_, i) => { const a = Math.PI + (i / 49) * Math.PI; return [0.5 + Math.cos(a) * 0.5, 0.42 + Math.sin(a) * 0.42] as Pt; }),
    ...Array.from({ length: 14 }, (_, i) => { const a = (i / 13) * (Math.PI / 2); return [0.9 + Math.cos(a) * 0.1, 0.92 + Math.sin(a) * 0.08] as Pt; }),
    ...Array.from({ length: 14 }, (_, i) => { const a = Math.PI / 2 + (i / 13) * (Math.PI / 2); return [0.1 + Math.cos(a) * 0.1, 0.92 + Math.sin(a) * 0.08] as Pt; })]),
} as const;
export type ShapeName = keyof typeof SHAPES;

/* ---------- section edges, drawn in a 1600 x 100 box, filled below the line ---------- */
function cloudLine(widths: number[], heights: number[]): string {
  const total = widths.reduce((a, b) => a + b, 0);
  let d = 'M0 78';
  let acc = 0;
  let y = 78;
  widths.forEach((w, i) => {
    const px = (w / total) * 1600;
    const next = 62 + ((i * 37) % 30);
    d += ` C${acc + px * 0.12} ${y - heights[i]} ${acc + px * 0.88} ${next - heights[i]} ${acc + px} ${next}`;
    acc += px;
    y = next;
  });
  return d;
}
const wave = (n: number, amp: number, mid: number, ph = 0) =>
  'M' + Array.from({ length: 161 }, (_, i) => `${i * 10} ${(mid + Math.sin((i / 160) * TAU * n + ph) * amp + Math.sin((i / 160) * TAU * n * 0.37) * amp * 0.5).toFixed(1)}`).join('L');
const bumps = (n: number, h: number) => { const w = 1600 / n; return `M0 ${h + 12}` + Array.from({ length: n }, () => ` a${w / 2} ${h} 0 0 1 ${w} 0`).join(''); };

export const EDGES = {
  cloud: cloudLine([3, 4.4, 2.6, 5, 3.4, 4, 2.8, 4.6, 3.2], [52, 66, 46, 72, 58, 64, 48, 70, 54]),
  puffy: cloudLine([5, 3, 6, 3.6, 5.4, 4], [64, 44, 78, 50, 70, 54]),
  wave: wave(3, 22, 46),
  ripple: wave(9, 12, 34, 1),
  scallop: bumps(16, 46),
} as const;
export type EdgeName = keyof typeof EDGES;
