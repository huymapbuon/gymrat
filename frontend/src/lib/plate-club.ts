// The plate club: the first full plate on each side of the bar, then the second, the third. In kg a
// plate is 20 kg a side (60 kg on a 20 kg bar), in lb 45 (135 lb); a gym that loads 25s gets there
// too. Dumbbells count by the bell: every ten kilos from the 20s on, every twenty-five pounds from
// the 45s. What was moved is read off ticked sets only.
import { barWeightFor, plateSplit, usesBar } from './bar.ts'
import { bellsIn, dbLoadFor, dbLoadOf, isBellEx } from './dumbbells.ts'
import { metricRowsForEntry } from './history.ts'
import type { Entry, State } from '../types/model.ts'

export const PLATE = { kg: 20, lb: 45 } as const
export const BELL_STEP = { kg: { from: 20, step: 10 }, lb: { from: 45, step: 25 } } as const

type S = Partial<State> | null | undefined
const unitOf = (s: S): 'kg' | 'lb' => (s?.unit === 'lb' ? 'lb' : 'kg')

/** `level` 0 is none yet; `mark` is what one side, or one bell, weighs at that level. */
export interface PlateMark { id: string, bell: boolean, level: number, w: number, load: number, mark: number, next: number }

/** What weighs `level` a side (bar) or a bell. */
const markAt = (s: S, bell: boolean, level: number): number => {
  const u = unitOf(s)
  return bell ? BELL_STEP[u].from + (level - 1) * BELL_STEP[u].step : PLATE[u] * level
}

/** The logged weight that reaches `level` on this exercise: the whole bar, or one bell. */
export const weightAt = (s: S, id: string, level: number): number =>
  (isBellEx(id) ? markAt(s, true, level) : (barWeightFor(s, id) || 0) + 2 * markAt(s, false, level))

/** The mark a logged weight reaches; null for an exercise without a bar or bells. */
export function plateMark(s: S, id: string, w: number, entry?: Entry): PlateMark | null {
  const bell = isBellEx(id)
  if (!bell && !usesBar(id)) return null
  const u = unitOf(s)
  let load = 0
  if (bell) {
    const cfg = { ...(entry?.target || {}), id }
    const mode = dbLoadOf(entry?.target?.dbLoad) || dbLoadFor(s, cfg)
    load = mode === 'total' ? w / bellsIn(cfg) : w
  } else load = plateSplit(w, barWeightFor(s, id)) || 0
  const level = bell
    ? Math.max(0, Math.floor((load - BELL_STEP[u].from) / BELL_STEP[u].step + 1e-9) + 1)
    : Math.floor(load / PLATE[u] + 1e-9)
  return { id, bell, level, w, load, mark: level ? markAt(s, bell, level) : 0, next: weightAt(s, id, level + 1) }
}

/** The best mark among an entry's ticked sets. */
export function entryMark(s: S, entry: Entry | null | undefined): PlateMark | null {
  if (!entry?.id) return null
  let best: PlateMark | null = null
  for (const row of metricRowsForEntry(entry, 'reps') as { w?: unknown, sides?: Record<string, { w?: unknown, done?: boolean }> }[]) {
    for (const set of row.sides ? Object.values(row.sides).filter(x => x?.done) : [row]) {
      const m = Number(set.w) > 0 ? plateMark(s, entry.id, Number(set.w), entry) : null
      if (m && (!best || m.load > best.load)) best = m
    }
  }
  return best
}

/** The best mark ever saved for an exercise, the workout in progress left out. */
export function bestMark(s: S, id: string): PlateMark | null {
  let best: PlateMark | null = null
  for (const wo of s?.workouts || []) for (const e of wo.entries || []) if (e?.id === id) {
    const m = entryMark(s, e)
    if (m && (!best || m.load > best.load)) best = m
  }
  return best
}

/** Which of `n` memes to show next: any but the one shown last (`last`, -1 for none yet). */
export function nextMeme(last: number, n: number, random: () => number = Math.random): number {
  const i = Math.floor(random() * (last < 0 ? n : n - 1))
  return last >= 0 && i >= last ? i + 1 : i
}
