// The exercises the lifter can show from the side: where every joint is at any moment of a rep, worked
// out from the lift itself (bar over midfoot, bar path, joint angles). Drawn by components/Move.jsx.
// The figure faces right; angles are in degrees from upright, forward positive; y grows downwards.
import type { P } from './ink.ts'

export const BONE = { thigh: 104, shin: 102, torso: 118, upper: 77, fore: 69 }
export const FLOOR = 372
export const PLATE = 53
export interface Pose {
  ankle: P, knee: P, hip: P, lean: number, shoulder: P, elbow: P, hand: P, head: number
  bar: P, bench?: { x1: number, x2: number, y: number }
}
export interface Move { kg: 'plate' | 'bell', hot: string[], down: number, up: number, view: [number, number, number, number], pose: (s: number) => Pose }

const rad = (d: number) => d * Math.PI / 180
const go = (p: P, len: number, deg: number): P => [p[0] + len * Math.sin(rad(deg)), p[1] - len * Math.cos(rad(deg))]
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const mixP = (a: P, b: P, t: number): P => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
/** The middle joint between two points, bent to one side. */
export function joint(a: P, b: P, l1: number, l2: number, bend: 1 | -1): P {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01)
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), u = dx / (Math.hypot(dx, dy) || 1), v = dy / (Math.hypot(dx, dy) || 1)
  return [a[0] + u * x - v * h * bend, a[1] + v * x + u * h * bend]
}
const legs = (shin: number, thigh: number): { ankle: P, knee: P, hip: P } => {
  const ankle: P = [150, FLOOR - 14], knee = go(ankle, BONE.shin, shin)
  return { ankle, knee, hip: go(knee, BONE.thigh, -thigh) }
}
const MID = 168   // over the middle of the foot
/** The lean that puts a point `along` the torso and `off` behind it over the middle of the foot. */
function leanFor(hip: P, x: number, along: number, off: number): number {
  let lo = -20, hi = 89
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (hip[0] + along * Math.sin(rad(m)) - off * Math.cos(rad(m)) < x) lo = m; else hi = m }
  return (lo + hi) / 2
}

export const MOVES: Record<'squat' | 'bench' | 'deadlift' | 'curl', Move> = {
  /** s 0 standing, 1 at the bottom, hips just under the knees. */
  squat: { kg: 'plate', hot: ['thigh', 'glute'], down: 1.5, up: 1.1, view: [-24, -122, 368, 514], pose: s => {
    const l = legs(5 + 26 * s, 97 * s - 4), lean = leanFor(l.hip, MID - 8 * (1 - s) - 2, BONE.torso * 0.96, 24), shoulder = go(l.hip, BONE.torso, lean)
    const bar: P = [l.hip[0] + BONE.torso * 0.96 * Math.sin(rad(lean)) - 24 * Math.cos(rad(lean)), l.hip[1] - BONE.torso * 0.96 * Math.cos(rad(lean)) - 24 * Math.sin(rad(lean))]
    // The hand is on the bar beside the shoulder, the elbow under it.
    const hand: P = [bar[0] + 13, bar[1] + 1]
    return { ...l, lean, shoulder, hand, elbow: [shoulder[0] - 14 - 12 * s, shoulder[1] + 54 - 4 * s], bar, head: lean * 0.45 }
  } },
  /** s 0 arms straight, 1 bar on the chest. */
  bench: { kg: 'plate', hot: ['chest', 'triceps'], down: 1.5, up: 1, view: [-60, 34, 424, 356], pose: s => {
    const y = 268, hip: P = [212, y], shoulder: P = [hip[0] - BONE.torso, y - 2], ankle: P = [292, FLOOR - 14]
    const bar = mixP([shoulder[0] + 4, shoulder[1] - BONE.upper - BONE.fore + 4], [shoulder[0] + 37, shoulder[1] - 49], s)
    const elbow = mixP([shoulder[0] + 2, shoulder[1] - BONE.upper + 2], [shoulder[0] + 33, shoulder[1] + 20], s)
    return { hip, shoulder, ankle, knee: joint(hip, ankle, BONE.thigh, BONE.shin, -1), lean: -90, elbow, hand: bar, bar, head: -90, bench: { x1: 34, x2: 236, y: y + 24 } }
  } },
  /** s 0 standing tall, 1 plates on the floor. */
  deadlift: { kg: 'plate', hot: ['glute', 'ham', 'back'], down: 1.4, up: 1.2, view: [-24, -122, 368, 514], pose: s => {
    const reach = BONE.upper + BONE.fore, shin = 4 + 7 * s ** 1.6, at = (thigh: number) => {
      const l = legs(shin, thigh), lean = leanFor(l.hip, MID + 7 * s - 12 * (1 - s), BONE.torso, 0), shoulder = go(l.hip, BONE.torso, lean)
      const bar: P = [MID + 3 * (1 - s), 0]; bar[1] = shoulder[1] + Math.sqrt(reach ** 2 - (bar[0] - shoulder[0]) ** 2)
      return { ...l, lean, shoulder, bar }
    }
    const top = at(-3).bar[1], want = mix(legs(4, -3).hip[1] + 6, FLOOR - PLATE, s)
    let lo = -3, hi = 89
    if (want > top) for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (at(m).bar[1] < want) lo = m; else hi = m }
    const p = at(want > top ? (lo + hi) / 2 : -3)
    return { ...p, elbow: joint(p.shoulder, p.bar, BONE.upper, BONE.fore, 1), hand: p.bar, head: p.lean * 0.55 }
  } },
  /** s 0 arm down, 1 curled. */
  curl: { kg: 'bell', hot: ['biceps'], down: 1.3, up: 0.9, view: [-24, -122, 368, 514], pose: s => {
    const l = legs(3, -2), lean = 1 - 3 * s, shoulder = go(l.hip, BONE.torso, lean), elbow = go(shoulder, BONE.upper, 180 - 3 - 7 * s)
    const hand = go(elbow, BONE.fore, 172 - 134 * s)
    return { ...l, lean, shoulder, elbow, hand, bar: hand, head: 4 }
  } },
}

/** How far into the rep at `t` seconds: down, a moment at the bottom, up, a breath. */
export function phase(m: Move, t: number): number {
  const hold = 0.25, rest = 0.45, all = m.down + hold + m.up + rest, ease = (x: number) => x * x * (3 - 2 * x)
  let x = ((t % all) + all) % all
  if (x < m.down) return ease(x / m.down)
  if ((x -= m.down) < hold) return 1
  if ((x -= hold) < m.up) return 1 - ease(x / m.up)
  return 0
}
export const lengthOf = (m: Move): number => m.down + 0.25 + m.up + 0.45
