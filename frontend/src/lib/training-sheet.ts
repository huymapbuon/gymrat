// The numbers on the one-page report (lib/training-sheet-print.jsx), laid out like an InBody result:
// where each value stands against a range, and the last readings as a line.
import { loadOfWorkouts } from './muscles.ts'
import { STANDARDS } from './strength-level.js'

import type { GymRanks, RankedLift } from './gym-rank.ts'
import type { Workout } from '../types/model.ts'

/** Hard sets a week for a muscle: under the first is low, over the second is high. */
export const SET_RANGE = [10, 20] as const
/** Fewer readings than this are a number, not a line. */
export const MIN_POINTS = 3
/** Readings on one line: each carries its own value, so more would not be readable. */
const MAX_POINTS = 7

export const MUSCLE_GROUPS: { name: string, muscles: string[] }[] = [
  { name: 'Chest', muscles: ['chest'] },
  { name: 'Back', muscles: ['lats', 'upper-back', 'trapezius'] },
  { name: 'Shoulders', muscles: ['deltoids', 'front-delts', 'side-delts', 'rear-delts'] },
  { name: 'Biceps', muscles: ['biceps'] },
  { name: 'Triceps', muscles: ['triceps'] },
  { name: 'Quads', muscles: ['quadriceps'] },
  { name: 'Hamstrings & glutes', muscles: ['hamstring', 'gluteal'] },
  { name: 'Abs', muscles: ['abs', 'obliques'] },
]

export type Zone = 'low' | 'mid' | 'high'
export interface GroupSets { name: string, perWeek: number, zone: Zone }

/**
 * Sets a week for each group. An exercise counts once for a group, at its share for the group's
 * most worked muscle, so a row is not three back sets because it hits three back muscles.
 */
export function groupSets(workouts: Workout[], days: number): GroupSets[] {
  const totals = MUSCLE_GROUPS.map(() => 0)
  for (const w of workouts) for (const e of w.entries || []) {
    const load = loadOfWorkouts([{ ...w, entries: [e] }]) as Record<string, number>
    MUSCLE_GROUPS.forEach((g, i) => { totals[i]! += Math.max(...g.muscles.map(m => load[m] || 0)) })
  }
  return MUSCLE_GROUPS.map(({ name }, i) => {
    const perWeek = Math.round((totals[i]! / Math.max(1, days / 7)) * 10) / 10
    return { name, perWeek, zone: perWeek < SET_RANGE[0] ? 'low' : perWeek > SET_RANGE[1] ? 'high' : 'mid' }
  })
}

export interface Point { t: number, d: string, y: number }

/** At most seven points over the stretch, the last reading (or the `best`) of each equal part. */
export function thinned<P extends Point>(points: P[], best = false): P[] {
  if (points.length <= MAX_POINTS) return points
  const t0 = points[0]!.t, span = points.at(-1)!.t - t0 || 1
  const parts: P[] = []
  for (const p of points) {
    const i = Math.min(MAX_POINTS - 1, Math.floor(((p.t - t0) / span) * MAX_POINTS))
    if (!parts[i] || !best || p.y >= parts[i]!.y) parts[i] = p
  }
  return parts.filter(Boolean)
}

/** The rank of the graded lift an exercise counts for, if it has one. */
export function rankOfExercise(ranks: GymRanks | null, id: string): RankedLift | null {
  const lift = Object.entries(STANDARDS as unknown as Record<string, { ids: string[] }>).find(([, st]) => st.ids.includes(id))?.[0]
  return ranks?.lifts.find(l => l.lift === lift) || null
}

export type Remark = { kind: 'low', names: string[] } | { kind: 'lift', id: string, change: number } | { kind: 'weight', change: number } | { kind: 'even' }

/** Two or three things the page shows, said in words: what is short, what moved most, body weight. */
export function remarksOf({ groups, lifts, weightChange }: { groups: GroupSets[], lifts: { id: string, change: number | null }[], weightChange: number | null }): Remark[] {
  const out: Remark[] = []
  const low = groups.filter(g => g.zone === 'low').sort((a, b) => a.perWeek - b.perWeek)
  out.push(low.length ? { kind: 'low', names: low.slice(0, 3).map(g => g.name) } : { kind: 'even' })
  const top = lifts.filter(l => l.change).sort((a, b) => Math.abs(b.change!) - Math.abs(a.change!))[0]
  if (top) out.push({ kind: 'lift', id: top.id, change: top.change! })
  if (weightChange) out.push({ kind: 'weight', change: weightChange })
  return out
}
