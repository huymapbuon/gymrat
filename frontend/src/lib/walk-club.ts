// Kilometres on foot, minutes and metres climbed, from the walks and treadmill sessions in the log,
// and the towers and peaks that climb is worth (components/WalkMedals.jsx, NotchUp.jsx).
import { kindOfEntry } from './cardio-goals.js'
import { distanceKmOf } from './distance.js'
import { exerciseOf } from './exercises.ts'
import { doneUnits, entryExcluded } from './history.ts'
import { isWarmupRow } from './workout-model.ts'
import { TIERS, type Tier } from './gym-rank.ts'
import type { Entry, State } from '../types/model.ts'

type S = Partial<State> | null | undefined
export interface Walk { min: number, km: number, up: number }

/** Heights in metres, rounded. The Eiffel Tower's top is its tip (330 m), not the last floor visitors reach (276 m). */
export const LANDMARKS: { name: string, m: number }[] = [
  { name: 'Eiffel Tower, first floor', m: 57 }, { name: 'Eiffel Tower, second floor', m: 115 }, { name: 'Bitexco tower', m: 262 },
  { name: 'Top of the Eiffel Tower', m: 330 }, { name: 'Landmark 81', m: 461 }, { name: 'Burj Khalifa', m: 828 },
  { name: 'Fansipan', m: 3147 }, { name: 'Everest', m: 8849 },
]
/** The highest one a climb reaches and the one after it. */
export function landmarksAt(up: number): { passed: typeof LANDMARKS[number] | null, next: typeof LANDMARKS[number] | null } {
  const n = LANDMARKS.filter(l => up >= l.m).length
  return { passed: LANDMARKS[n - 1] ?? null, next: LANDMARKS[n] ?? null }
}

const ON_FOOT = /treadmill|đi bộ|chạy bộ/i
/** Every walk, and a run too when it is on a treadmill. */
export const isWalk = (s: S, e: Entry | null | undefined): boolean =>
  !!e?.id && (ON_FOOT.test(exerciseOf(e.id)?.n || '') || kindOfEntry(e, s) === 'walk')

/** What one entry's ticked sets add up to. The belt's distance runs along the slope, so the climb is its sine. */
export function walkOf(e: Entry | null | undefined): Walk {
  const sum = { min: 0, km: 0, up: 0 }
  for (const row of e?.sets || []) {
    if (isWarmupRow(row) || !doneUnits(row)) continue
    const km = distanceKmOf(row), grade = Number((row as { incline?: number }).incline) || 0
    sum.min += Number(row.min) || 0
    sum.km += km
    sum.up += km * 1000 * Math.sin(Math.atan(grade / 100))
  }
  return sum
}

/** Everything walked in the log, the workout in progress left out; `best` is the highest climb in one workout. */
export function walkTotals(s: S): Walk & { best: number } {
  const all = { min: 0, km: 0, up: 0, best: 0 }
  for (const wo of s?.workouts || []) {
    let up = 0
    for (const e of wo.entries || []) {
      if (!isWalk(s, e) || entryExcluded(wo, e)) continue
      const w = walkOf(e)
      all.min += w.min; all.km += w.km; up += w.up
    }
    all.up += up
    all.best = Math.max(all.best, up)
  }
  return all
}

// What each tier of a walking medal starts at, Iron to Challenger.
const STARTS = {
  min: [60, 150, 300, 600, 1200, 2400, 4000, 6000, 9000, 12000],
  km: [5, 10, 21, 42, 100, 200, 300, 500, 750, 1000],
  up: [...LANDMARKS.map(l => l.m), 2 * 8849, 3 * 8849],
}
export const walkTier = (what: keyof Walk, v: number): Tier => TIERS[STARTS[what].filter(from => v >= from).length]!
