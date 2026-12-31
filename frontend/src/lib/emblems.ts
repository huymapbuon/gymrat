// What a rank medal is made of (components/RankMedal.jsx): the kit each lift is done with, the
// muscles each group lights up, and the anime parts drawn from numbers: a flame aura, jagged bolts,
// speed lines.

/** The kit on a lift's medal. */
export type Kit = 'rack' | 'bench' | 'floor' | 'bar' | 'ez' | 'bell' | 'bells' | 'hand' | 'latbar' | 'rope' | 'grip' | 'sled' | 'stack'
const KIT: Record<string, Kit> = {
  squat: 'rack', frontSquat: 'rack', bench: 'bench', incline: 'bench', deadlift: 'floor', rdl: 'floor', row: 'floor',
  press: 'bar', hipThrust: 'bar', curl: 'ez', dbBench: 'bells', dbIncline: 'bells', dbPress: 'bell', dbCurl: 'bell', lateralRaise: 'hand',
  latPulldown: 'latbar', cableRow: 'grip', pushdown: 'rope', legPress: 'sled',
}
export const kitOf = (lift: string): Kit => KIT[lift] || 'stack'

/** Plates a side by tier, Wood to Challenger: the higher the rank, the fuller the bar. */
export const PLATES_BY_TIER = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6]
/** Kilos between two slabs of a cable machine's stack, by tier. */
export const STACK_STEP = [5, 5, 5, 10, 10, 10, 15, 15, 15, 20, 20]

/** The fire behind a medal by tier: its longest tongue, how far it stands off the plate, and its coats of colour. Slow at first, then a blaze. */
export function auraOf(rank: number): { reach: number, spread: number, coats: number } {
  const k = Math.max(0, rank - 1) / 9
  return { reach: 20 + 95 * k ** 1.4, spread: 4 + 24 * k ** 1.4, coats: rank < 2 ? 1 : rank < 4 ? 2 : 3 }
}

// The same numbers every time: a drawing that changed between two renders would flicker.
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
const f = (n: number) => n.toFixed(1)

/**
 * A flame aura as one path: tongues that all lean up, off an egg of half width `rx` and half height
 * `ry` round (cx, cy). `reach` is the longest tongue. Another `frame`, another drawing of the same fire.
 */
export function auraPath(cx: number, cy: number, rx: number, ry: number, reach: number, frame = 0, tongues = 13): string {
  const rnd = seeded(97 + frame * 131)
  // Clockwise from the bottom, over the top, back to the bottom.
  const at = (t: number): [number, number] => [cx - Math.sin(t) * rx, cy + Math.cos(t) * ry]
  const step = (Math.PI * 2) / tongues
  const shift = (frame % 3) * step * 0.3
  let d = ''
  for (let i = 0; i < tongues; i++) {
    const a = i * step + shift, b = a + step, mid = a + step * 0.5
    const [x0, y0] = at(a), [x1, y1] = at(b), [mx, my] = at(mid)
    const top = (1 - Math.cos(mid)) / 2   // 0 at the feet, 1 overhead
    const len = reach * (0.25 + 0.75 * top) * (0.55 + 0.45 * rnd()) * (i % 2 ? 0.72 : 1)
    const side = -Math.sin(mid)
    const tx = mx + side * len * 0.42 + (rnd() - 0.5) * 8, ty = my - len
    if (!i) d = `M${f(x0)} ${f(y0)}`
    const left = side < 0
    // The outer edge bellies out, the inner one is cut in: the S of a drawn flame.
    d += left
      ? `Q${f(x0 + side * len * 0.55)} ${f(y0 - len * 0.35)} ${f(tx)} ${f(ty)}Q${f(tx + 4)} ${f((ty + y1) / 2 + len * 0.18)} ${f(x1)} ${f(y1)}`
      : `Q${f(tx - 4)} ${f((ty + y0) / 2 + len * 0.18)} ${f(tx)} ${f(ty)}Q${f(x1 + side * len * 0.55)} ${f(y1 - len * 0.35)} ${f(x1)} ${f(y1)}`
  }
  return d + 'Z'
}

/** A jagged bolt from (x, y) down `h`, as polygon points: two cut-outs and a needle end. */
export const boltPoints = (x: number, y: number, h: number, flip = 1): string =>
  [[0, 0], [15, 0], [5, 0.38], [17, 0.36], [-9, 1], [0, 0.55], [-12, 0.57]]
    .map(([dx, dy]) => `${f(x + dx! * flip * (h / 60))},${f(y + dy! * h)}`).join(' ')

/** Manga speed lines: `n` wedges from the rim of a `size` square in towards its middle. */
export function speedLines(n: number, size: number, hole: number, frame = 0): string {
  const rnd = seeded(41 + frame * 77), c = size / 2, R = size * 0.75
  let d = ''
  for (let i = 0; i < n; i++) {
    const a = ((i + rnd() * 0.8) / n) * Math.PI * 2, w = 0.006 + rnd() * 0.02, r = hole * (0.85 + rnd() * 0.6)
    const p = (ang: number, k: number) => `${f(c + Math.cos(ang) * k)} ${f(c + Math.sin(ang) * k)}`
    d += `M${p(a - w, R)}L${p(a, r)}L${p(a + w, R)}Z`
  }
  return d
}

/** The body map's regions (lib/body-geometry.js) that wear a group's colour. */
export const GROUP_SLUGS: Record<string, string[]> = {
  chest: ['chest'], back: ['lats', 'upper-back', 'trapezius', 'lower-back'], shoulders: ['front-delts', 'rear-delts'],
  biceps: ['biceps'], triceps: ['triceps'], quads: ['quadriceps'], hamstrings: ['hamstring'], glutes: ['gluteal'], calves: ['calves'],
}

/** The cut of the body map a group's medal shows; the arms have a drawing of their own (RankMedal.jsx). */
export const GROUP_VIEW: Record<string, { side: 'front' | 'back', box: string }> = {
  chest: { side: 'front', box: '214 236 300 300' },
  back: { side: 'back', box: '903 270 360 360' },
  shoulders: { side: 'front', box: '124 190 480 480' },
  quads: { side: 'front', box: '199 640 330 330' },
  hamstrings: { side: 'back', box: '920 700 330 330' },
  glutes: { side: 'back', box: '933 540 300 300' },
  calves: { side: 'back', box: '920 950 330 330' },
}
