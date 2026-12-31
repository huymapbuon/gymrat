// The kilos on a lift's medal: a notch every 2.5 kg (5 lb). A notch opens the way a weight goes up
// in the app: every planned set done, each at the reps the plan asks for (progression.ts
// readSession, which the next weight is worked out from). A heavy single opens nothing.
import { bellsIn, dbLoadFor, dbLoadOf, isBellEx } from './dumbbells.ts'
import { isAssisted } from './exercises.ts'
import { entryExcluded } from './history.ts'
import { readSession } from './progression.ts'
import type { Entry, State } from '../types/model.ts'

export const NOTCH = { kg: 2.5, lb: 5 } as const

type S = Partial<State> | null | undefined
export const notchStep = (s: S): number => NOTCH[s?.unit === 'lb' ? 'lb' : 'kg']

/** `mark` is the notch opened (per bell for dumbbells), `next` the one after it, `reps` what every set takes. */
export interface Notch { id: string, mark: number, next: number, reps: number }

// An import carries no plan of its own: it is held to the routine that has the exercise now.
const planNow = (s: S, id: string) => {
  for (const r of s?.routines || []) for (const x of r.ex || []) if (x?.id === id) return x
  return null
}

/** The notch an entry opened, or null: a set missed, short of its reps, or no weight on it. */
export function entryNotch(s: S, entry: Entry | null | undefined): Notch | null {
  // Help from a machine goes down as you get stronger: no notch for less of it.
  if (!entry?.id || isAssisted(entry)) return null
  const read = readSession(entry, planNow(s, entry.id))
  if (read.mode !== 'reps' || !read.ok || !(read.weight > 0)) return null
  // A rep range climbs to its top before the weight goes up. Heavy and light days and the
  // training-max rules plan each day's reps themselves, so there the day's own target counts.
  const ownDay = entry.target?.dup != null || Number(entry.target?.tm) > 0
  const reps = Math.max(read.goal, ownDay ? 0 : Number(entry.planned?.reps) || 0)
  if ((read.low ?? 0) < reps) return null
  let load = read.weight
  if (isBellEx(entry.id)) {
    const cfg = { ...(entry.target || {}), id: entry.id }
    if ((dbLoadOf(entry.target?.dbLoad) || dbLoadFor(s, cfg)) === 'total') load /= bellsIn(cfg)
  }
  const step = notchStep(s), mark = Math.floor(load / step + 1e-6) * step
  return mark > 0 ? { id: entry.id, mark, next: mark + step, reps } : null
}

/** The highest notch ever opened on every exercise, or on `only`; the workout in progress left out. */
export function bestNotches(s: S, only?: string): Record<string, Notch> {
  const best: Record<string, Notch> = {}
  for (const wo of s?.workouts || []) for (const e of wo.entries || []) {
    if (!e?.id || (only && e.id !== only) || entryExcluded(wo, e)) continue
    const n = entryNotch(s, e)
    if (n && n.mark >= (best[e.id]?.mark ?? 0)) best[e.id] = n
  }
  return best
}
export const bestNotch = (s: S, id: string): Notch | null => bestNotches(s, id)[id] ?? null
