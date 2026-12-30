// Pen work for the fork's anime art, as SVG path strings: smooth outlines through a few points, limbs
// from their widths along the bone, lines that swell and taper like a brush, and pointed locks of hair.
export type P = [number, number]
const r1 = (n: number) => Math.round(n * 10) / 10
const at = (p: P) => `${r1(p[0])} ${r1(p[1])}`

/** Cubic segments through the points (Catmull-Rom), without the opening M. */
function through(p: P[]): string {
  let d = ''
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i]!, b = p[i]!, c = p[i + 1]!, e = p[i + 2] || c
    d += `C${at([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${at([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${at(c)}`
  }
  return d
}
/** A closed shape of one or more smooth runs of points, with a corner where two runs meet. */
export const outline = (...runs: P[][]): string => runs.map((r, i) => (i ? 'L' : 'M') + at(r[0]!) + through(r)).join('') + 'Z'
/** An open smooth line. */
export const curve = (p: P[]): string => 'M' + at(p[0]!) + through(p)
export const mirror = (p: P[]): P[] => p.map(([x, y]) => [-x, y])

/** Points along the smooth curve through `p`, `n` for each stretch. */
function sample(p: P[], n = 5): P[] {
  const out: P[] = []
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i]!, b = p[i]!, c = p[i + 1]!, e = p[i + 2] || c
    for (let k = 0; k < n; k++) {
      const t = k / n, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3)
      out.push([f(0), f(1)])
    }
  }
  return [...out, p[p.length - 1]!]
}
const normal = (p: P[], i: number): P => {
  const a = p[Math.max(0, i - 1)]!, b = p[Math.min(p.length - 1, i + 1)]!, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]
}
/** A brush stroke along the points: `w` at its thickest, which is at `peak` (0 to 1), pointed at both ends. */
export function brush(p: P[], w: number, peak = 0.5): string {
  const q = sample(p), n = q.length - 1
  const half = (i: number) => { const t = i / n; return w / 2 * Math.sin(Math.PI / 2 * (t < peak ? t / peak : (1 - t) / (1 - peak))) ** 0.7 }
  const side = (k: 1 | -1): P[] => q.map((c, i) => { const m = normal(q, i), h = half(i) || 0; return [c[0] + k * m[0] * h, c[1] + k * m[1] * h] })
  return outline(side(1), side(-1).reverse())
}

/** A limb: bone points with the width on each side, [x, y, a, b]. Going down, a is towards +x; going right, a is up. */
export function limb(s: [number, number, number, number][]): P[] {
  const c: P[] = s.map(v => [v[0], v[1]])
  const side = (k: 1 | -1): P[] => s.map((v, i) => { const m = normal(c, i), h = k > 0 ? v[3] : v[2]; return [v[0] + k * m[0] * h, v[1] + k * m[1] * h] })
  return [...side(-1), ...side(1).reverse()]
}

/** A lock of hair from its two root ends to a point. `bend` curves it to one side (0.2 is a soft curve). */
export function lock(ax: number, ay: number, bx: number, by: number, tx: number, ty: number, bend = 0.15): string {
  const q = (x: number, y: number) => at([(x + tx) / 2 - (ty - y) * bend, (y + ty) / 2 + (tx - x) * bend])
  return `M${ax} ${ay}Q${q(ax, ay)} ${tx} ${ty}Q${q(bx, by)} ${bx} ${by}Z`
}
