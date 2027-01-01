// What to eat or drink out for someone who lifts: which dishes, and how lean each is once ordered the
// way lib/meals-data.ts says.
import { DISHES, PARTS, type Cuisine, type Dish, type Group, type Macros } from './meals-data.ts'

export type Tier = 'lean' | 'ok' | 'heavy'
export type Filter = Group | Cuisine | 'food' | 'vn'

/** The dish as ordered: the usual serving plus what each request changes. */
export function asOrdered(d: Dish): Macros {
  const m = [...d.base] as [number, number, number, number]
  for (const w of d.tweaks) if (w.part) PARTS[w.part].forEach((v, i) => { m[i]! += v })
  return m
}

/** A dish on its own (soup, rice). Lean: 25% of the energy from protein, at most 30% from fat, 30 g
 *  protein, 550 kcal. OK: 20%, 35%, 20 g, 650 kcal. The 20% is the EU's "high protein" line; the rest
 *  is our own cut. Dishes to share and light bites go by the percentages alone, a bite of 200 kcal is
 *  OK with any fat, and a drink goes by its kcal. */
export function tierOf([kcal, p, f]: Macros, group: Group, unsure = false): Tier {
  if (group === 'drink') return kcal <= 30 ? 'lean' : kcal <= 130 ? 'ok' : 'heavy'
  const pe = p * 4 / kcal, fe = f * 9 / kcal
  const meal = group === 'soup' || group === 'rice'
  if (!unsure && pe >= .25 && fe <= .30 && (!meal || (p >= 30 && kcal <= 550))) return 'lean'
  if (group === 'light' && kcal <= 200 && pe >= .20) return 'ok'
  return pe >= .20 && fe <= .35 && (!meal || (p >= 20 && kcal <= 650)) ? 'ok' : 'heavy'
}

/** Sources that disagree nearly two to one, or on the protein, cost a dish its "lean". */
export const isUnsure = (d: Dish) => !!d.unsure || (d.range[0] > 30 && d.range[1] / d.range[0] > 1.75)
export const dishTier = (d: Dish) => tierOf(asOrdered(d), d.group, isUnsure(d))

/** An estimate as a range, 20% either way, rounded to `step`. */
export const spread = (v: number, step: number): [number, number] =>
  [Math.round(v * .8 / step) * step, Math.round(v * 1.2 / step) * step]
/** The kcal to show: steps of 50 for a meal, of 10 for a bite, one number for a small drink. */
export function kcalText(kcal: number): string {
  if (kcal <= 10) return '< 10 kcal'
  if (kcal <= 40) return `~${kcal} kcal`
  return spread(kcal, kcal < 200 ? 10 : 50).join('–') + ' kcal'
}

/** 'food' is everything but the drinks; a cuisine has no drinks either. */
export const inFilter = (d: { group: Group; from?: Cuisine }, f: Filter): boolean =>
  d.group === f || (d.group !== 'drink' && (f === 'food' || (d.from ?? 'vn') === f))
export const dishesIn = (f: Filter): Dish[] => DISHES.filter(d => inFilter(d, f))

/** Google Maps with places that serve the dish. No position in the link: Maps looks around where the
 *  person is by itself, so the app never asks for the GPS. */
const PLACES: Record<Cuisine, string> = { th: 'nhà hàng Thái', jp: 'nhà hàng Nhật', in: 'nhà hàng Ấn Độ', west: 'nhà hàng món Âu' }
export const mapsUrl = (d: Dish): string => 'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(d.find ?? (d.from ? PLACES[d.from] : d.name.replace(/ \(.*|,.*/, '')))

/** Another dish from the filter, not one of the last ones shown while there are others left. */
export function pickDish(f: Filter, seen: string[] = [], rand: () => number = Math.random): Dish {
  const all = dishesIn(f)
  const recent = seen.slice(-Math.floor(all.length / 2))
  const fits = all.filter(d => !recent.includes(d.id))
  return fits[Math.floor(rand() * fits.length)]!
}
