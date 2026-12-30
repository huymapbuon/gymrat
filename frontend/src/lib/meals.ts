// Three meals out a day for someone who lifts: which dishes, how lean each is once ordered the way
// lib/meals-data.ts says, and how much protein is still missing at the end of the day.
import { DISHES, PARTS, type Dish, type Macros, type Slot } from './meals-data.ts'

export const SLOTS: Slot[] = [1, 2, 3]
export type Tier = 'lean' | 'ok' | 'heavy'

const byId = new Map(DISHES.map(d => [d.id, d]))
export const dishOf = (id: string): Dish | undefined => byId.get(id)

/** The dish as ordered: the usual serving plus what each request changes. */
export function asOrdered(d: Dish): Macros {
  const m = [...d.base] as [number, number, number, number]
  for (const w of d.tweaks) if (w.part) PARTS[w.part].forEach((v, i) => { m[i]! += v })
  return m
}

/** Lean: 25% of the energy from protein, at most 30% from fat, 30 g protein, 550 kcal. OK: 20%, 35%,
 *  25 g, 650 kcal. The 20% is the EU's "high protein" line; the rest is our own cut. */
export function tierOf([kcal, p, f]: Macros, unsure = false): Tier {
  const pe = p * 4 / kcal, fe = f * 9 / kcal
  if (!unsure && pe >= .25 && fe <= .30 && p >= 30 && kcal <= 550) return 'lean'
  return pe >= .20 && fe <= .35 && p >= 25 && kcal <= 650 ? 'ok' : 'heavy'
}

/** Sources that disagree nearly two to one, or on the protein, cost a dish its "lean". */
export const isUnsure = (d: Dish) => !!d.unsure || d.range[1] / d.range[0] > 1.75
export const dishTier = (d: Dish) => tierOf(asOrdered(d), isUnsure(d))

/** An estimate as a range, 20% either way, rounded to `step`. */
export const spread = (v: number, step: number): [number, number] =>
  [Math.round(v * .8 / step) * step, Math.round(v * 1.2 / step) * step]

type Rand = () => number
const pickFrom = <T>(list: T[], rand: Rand) => list[Math.floor(rand() * list.length)]!

/** Another dish for one meal: not the current one, not one already in the day, and no second bowl of
 *  broth, which alone holds most of a day's salt. */
export function pickDish(slot: Slot, day: (string | null)[], rand: Rand = Math.random): string {
  const others = day.filter((_, i) => i !== slot - 1)
  const soup = others.some(id => id && dishOf(id)?.soup)
  const fits = DISHES.filter(d => d.slots.includes(slot) && !day.includes(d.id) && !(soup && d.soup))
  return pickFrom(fits, rand).id
}

export function rollDay(rand: Rand = Math.random): string[] {
  const day: (string | null)[] = [null, null, null]
  for (const s of SLOTS) day[s - 1] = pickDish(s, day, rand)
  return day as string[]
}

export function dayTotal(ids: string[]): Macros {
  const sum: [number, number, number, number] = [0, 0, 0, 0]
  for (const id of ids) { const d = dishOf(id); if (d) asOrdered(d).forEach((v, i) => { sum[i]! += v }) }
  return sum
}

/** Grams of protein a day: 1.6 g per kg, or 2 g per kg of the goal weight when losing weight to it.
 *  Without a weigh-in, 40 g a meal. */
export function proteinGoal(kg: number | null, goalKg: number | null): number {
  if (!kg) return 120
  const cutting = !!goalKg && goalKg < kg
  return Math.round((cutting ? goalKg * 2 : kg * 1.6) / 5) * 5
}

const KEY = 'gymrat_meals_v1'
/** Today's three dishes, the same ones all day; a new day rolls new ones. */
export function loadDay(today: string): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (v?.d === today && v.ids?.length === 3 && v.ids.every((id: string) => byId.has(id))) return v.ids
  } catch { /* unreadable: roll again */ }
  const ids = rollDay()
  saveDay(today, ids)
  return ids
}
export function saveDay(today: string, ids: string[]) {
  try { localStorage.setItem(KEY, JSON.stringify({ d: today, ids })) } catch { /* storage full or off */ }
}
