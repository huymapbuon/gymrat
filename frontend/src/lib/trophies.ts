// The trophy count of the Trophies tab: every medal there is to earn and the ones already won, the way
// a console counts them. One medal a muscle group, one a graded lift, a first plate (or pair of 20s) for
// each lift that takes plates or bells, and three for walking. Exercises without a strength standard
// have no fixed number of medals, so they are not in the total.
import { usesBar } from './bar.ts'
import { isBellEx } from './dumbbells.ts'
import { gymRanks, GROUPS, type RankedGroup, type RankedLift } from './gym-rank.ts'
import { bestMark, type PlateMark } from './plate-club.ts'
import { STANDARDS } from './strength-level.js'
import { walkTotals } from './walk-club.ts'
import type { State } from '../types/model.ts'

const LIFTS = Object.entries(STANDARDS as Record<string, { ids: string[] }>).map(([lift, { ids }]) => ({ lift, ids }))
const PLATED = LIFTS.filter(({ ids }) => usesBar(ids[0]!) || isBellEx(ids[0]!))
export const WALKS = ['min', 'km', 'up'] as const

export interface Trophies {
  muscles: RankedGroup[]
  lifts: { lift: string, id: string, best: RankedLift | null }[]
  plates: { lift: string, id: string, mark: PlateMark | null }[]
  got: number, total: number
}

export function trophiesOf(S: Partial<State>): Trophies {
  const r = gymRanks(S), walk = walkTotals(S)
  const muscles = r?.groups ?? Object.entries(GROUPS).map(([group, g]) => ({ group, name: g.name, best: null }))
  const lifts = LIFTS.map(({ lift, ids }) => { const best = r?.lifts.find(l => l.lift === lift) ?? null; return { lift, id: best?.id ?? ids[0]!, best } })
    .sort((a, b) => (b.best?.score ?? -1) - (a.best?.score ?? -1))
  const plates = PLATED.map(({ lift, ids }) => {
    const mark = ids.map(id => bestMark(S, id)).reduce((a, b) => (b && b.level > (a?.level ?? 0) ? b : a), null)
    return { lift, id: mark?.id ?? ids[0]!, mark: mark?.level ? mark : null }
  }).sort((a, b) => (b.mark?.level ?? 0) - (a.mark?.level ?? 0))
  const got = muscles.filter(m => m.best).length + lifts.filter(l => l.best).length + plates.filter(p => p.mark).length + WALKS.filter(k => walk[k] > 0).length
  return { muscles, lifts, plates, got, total: muscles.length + lifts.length + plates.length + WALKS.length }
}
