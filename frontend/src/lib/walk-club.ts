// Kilometres on foot, minutes and metres climbed, from the walks and treadmill sessions in the log,
// what that climb is worth, from a palm to Andromeda, and the trip from Saigon the kilometres make
// (components/WalkMedals.jsx, NotchUp.jsx, the year in lib/wrapped-cards.js).
import { kindOfEntry } from './cardio-goals.js'
import { distanceKmOf } from './distance.js'
import { exerciseOf } from './exercises.ts'
import { doneUnits, entryExcluded, workoutDay } from './history.ts'
import { isWarmupRow } from './workout-model.ts'
import { TIERS, type Tier } from './gym-rank.ts'
import type { Entry, State } from '../types/model.ts'

type S = Partial<State> | null | undefined
export interface Walk { min: number, km: number, up: number }

export interface Landmark { name: string, m: number }
const LIGHT_YEAR = 9.4607e15
/** What a climb passes, lowest first, in metres. The Eiffel Tower and Skytree as in the MIT
 *  tatemono-towers package, the other buildings from Wikipedia. Trees are the tallest their kind grows, the redwood the
 *  tallest living tree. Planets are as far as their orbit is from ours, the nearest they come on average. */
export const LANDMARKS: Landmark[] = [
  { name: 'Coconut palm', m: 30 }, { name: 'Eiffel Tower, first floor', m: 57 },
  { name: 'The tallest tree alive', m: 116 }, { name: 'Bitexco tower', m: 262 },
  { name: 'Top of the Eiffel Tower', m: 330 }, { name: 'Landmark 81', m: 461 },
  { name: 'Tokyo Skytree', m: 634 }, { name: 'Burj Khalifa', m: 828 },
  { name: 'Ba Den mountain', m: 986 }, { name: 'Langbiang', m: 2167 }, { name: 'Fansipan', m: 3147 },
  { name: 'Mount Fuji', m: 3776 }, { name: 'Everest', m: 8849 },
  { name: 'The edge of space', m: 1e5 }, { name: 'The space station', m: 4e5 },
  { name: 'The Moon', m: 3.844e8 }, { name: 'Venus', m: 4.14e10 }, { name: 'Mars', m: 7.83e10 }, { name: 'The Sun', m: 1.496e11 },
  { name: 'Jupiter', m: 6.287e11 }, { name: 'Saturn', m: 1.275e12 }, { name: 'Neptune', m: 4.351e12 },
  { name: 'Proxima Centauri', m: 4.2 * LIGHT_YEAR }, { name: 'The heart of the Milky Way', m: 26000 * LIGHT_YEAR }, { name: 'The Andromeda galaxy', m: 2.5e6 * LIGHT_YEAR },
]
/** A height as its number and the unit it reads best in. */
export function heightOf(m: number): [number, 'm' | 'km' | 'Mkm' | 'Bkm' | 'ly' | 'Mly'] {
  const ly = m / LIGHT_YEAR, tenth = (v: number) => Math.round(v * 10) / 10
  if (ly >= 1) return ly >= 1e6 ? [tenth(ly / 1e6), 'Mly'] : [ly < 100 ? tenth(ly) : Math.round(ly), 'ly']
  return m >= 1e12 ? [tenth(m / 1e12), 'Bkm'] : m >= 1e9 ? [Math.round(m / 1e9), 'Mkm'] : m >= 1e4 ? [Math.round(m / 1000), 'km'] : [Math.round(m), 'm']
}

/** The highest one a climb reaches and the one after it. */
export function landmarksAt(up: number): { passed: Landmark | null, next: Landmark | null } {
  const n = LANDMARKS.filter(l => up >= l.m).length
  return { passed: LANDMARKS[n - 1] ?? null, next: LANDMARKS[n] ?? null }
}

const ON_FOOT = /treadmill|đi bộ|chạy bộ/i
/** Every walk, and a run too when it is on a treadmill. */
export const isWalk = (s: S, e: Entry | null | undefined): boolean =>
  !!e?.id && (ON_FOOT.test(exerciseOf(e.id)?.n || '') || kindOfEntry(e, s) === 'walk')

/** Km/h for a walk that has its minutes and nothing else. */
const EASY = 4
/** What one entry's ticked sets add up to. The belt's distance runs along the slope, so the climb is its sine. */
export function walkOf(e: Entry | null | undefined): Walk {
  const sum = { min: 0, km: 0, up: 0 }
  for (const row of e?.sets || []) {
    if (isWarmupRow(row) || !doneUnits(row)) continue
    const km = distanceKmOf(row) || (Number(row.min) || 0) * EASY / 60, grade = Number((row as { incline?: number }).incline) || 0
    sum.min += Number(row.min) || 0
    sum.km += km
    sum.up += km * 1000 * Math.sin(Math.atan(grade / 100))
  }
  return sum
}

/** Everything walked in the log, the workout in progress left out; `best` is the highest climb in one workout, `n` how many had a walk. */
export function walkTotals(s: S, workouts = s?.workouts): Walk & { best: number, n: number } {
  const all = { min: 0, km: 0, up: 0, best: 0, n: 0 }
  for (const wo of workouts || []) {
    let up = 0, min = 0
    for (const e of wo.entries || []) {
      if (!isWalk(s, e) || entryExcluded(wo, e)) continue
      const w = walkOf(e)
      min += w.min; all.km += w.km; up += w.up
    }
    all.min += min; all.up += up
    if (min > 0) all.n++
    all.best = Math.max(all.best, up)
  }
  return all
}

// What each tier of a walking medal starts at, Iron to Challenger.
const STARTS = {
  min: [60, 150, 300, 600, 1200, 2400, 4000, 6000, 9000, 12000],
  km: [5, 10, 21, 42, 100, 200, 300, 500, 750, 1000],
  up: [57, 116, 262, 330, 461, 828, 3147, 8849, 2 * 8849, 3 * 8849],
}
export const walkTier = (what: keyof Walk, v: number): Tier => TIERS[STARTS[what].filter(from => v >= from).length]!

export type Scene = 'city' | 'river' | 'sea' | 'bridge' | 'peak' | 'pine' | 'gate'
export interface Place { id: string, name: string, km: number, scene: Scene }
/** Where a walk can go, by road from Saigon, nearest first: the order the app suggests them in. National Route 1's
 *  km posts for the cities on it, each place's own tourism pages for the others. */
export const PLACES: Place[] = [
  { id: 'binh-duong', name: 'Binh Duong', km: 30, scene: 'city' }, { id: 'my-tho', name: 'My Tho', km: 65, scene: 'river' },
  { id: 'vung-tau', name: 'Vung Tau', km: 100, scene: 'sea' }, { id: 'tay-ninh', name: 'Tay Ninh', km: 100, scene: 'peak' },
  { id: 'can-tho', name: 'Can Tho', km: 179, scene: 'river' }, { id: 'phan-thiet', name: 'Phan Thiet', km: 183, scene: 'sea' },
  { id: 'da-lat', name: 'Da Lat', km: 300, scene: 'pine' }, { id: 'nha-trang', name: 'Nha Trang', km: 439, scene: 'sea' },
  { id: 'da-nang', name: 'Da Nang', km: 960, scene: 'bridge' }, { id: 'hue', name: 'Hue', km: 1064, scene: 'gate' }, { id: 'ha-noi', name: 'Hanoi', km: 1719, scene: 'gate' },
]
/** The trip `km` on foot have come to: the places reached, the one ahead and how far along it is. What is left over on
 *  arrival goes to the next place: the ones picked (S.walkTo) in their order, then the suggested ones, round again at the end. */
export function tripAt(s: S, km: number): { been: Place[], to: Place, gone: number, left: number } {
  const picks = ((s?.walkTo as string[] | undefined) || []).map(id => PLACES.find(p => p.id === id)).filter(p => !!p)
  const route = [...picks, ...PLACES.filter(p => !picks.includes(p))], been: Place[] = []
  for (let gone = km + 1e-6; ;) {
    const to = route[been.length] || PLACES[(been.length - route.length) % PLACES.length]!
    if (gone < to.km) return { been, to, gone: Math.max(0, gone - 1e-6), left: to.km - gone }
    gone -= to.km
    been.push(to)
  }
}
/** S.walkTo with `id` as the place ahead; the kilometres of the trip under way go with it. */
export const headTo = (s: S, id: string): string[] => [...tripAt(s, walkTotals(s).km).been.map(p => p.id), id]

/** One calendar year on foot: its totals, and the places reached in it. Null without a walk. */
export function walkYear(s: S, year: number): (ReturnType<typeof walkTotals> & { been: Place[] }) | null {
  const upTo = (y: number) => (s?.workouts || []).filter(w => Number(workoutDay(w)?.slice(0, 4)) <= y)
  const before = walkTotals(s, upTo(year - 1)).km, all = walkTotals(s, upTo(year).filter(w => Number(workoutDay(w)?.slice(0, 4)) === year))
  return all.n ? { ...all, been: tripAt(s, before + all.km).been.slice(tripAt(s, before).been.length) } : null
}
