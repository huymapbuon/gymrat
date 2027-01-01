// The numbers of lib/walk-club.ts as words, for the medals, the card in a workout and the year.
import { fmtNum } from './format.ts'
import { distUnitOf, fmtDist } from './distance.js'
import { tl } from './local-build.js'
import { heightOf, landmarksAt } from './walk-club.ts'

const BIG = { Mkm: '{0} million km', Bkm: '{0} billion km', ly: '{0} light years', Mly: '{0} million light years' }
export function fmtHeight(m) {
  const [n, unit] = heightOf(m)
  return BIG[unit] ? tl(BIG[unit], fmtNum(n)) : `${fmtNum(n)} ${unit}`
}
/** A distance to a tenth, whole from a hundred on. */
export const fmtKm = (S, km) => fmtDist(km >= 100 ? Math.round(km) : Math.round(km * 10) / 10, distUnitOf(S))

/** "Higher than X (262 m)" and what is left to the next one; `rate` metres a minute adds how long that takes. */
export function climbLines(up, rate = 0) {
  const { passed, next } = landmarksAt(up), left = next ? Math.ceil(next.m - up) : 0
  return {
    passed: passed && tl('Higher than {0} ({1})', tl(passed.name), fmtHeight(passed.m)),
    next: next && (rate > 0 ? tl('{0} more to {1}, about {2} min', fmtHeight(left), tl(next.name), fmtNum(Math.ceil(left / rate))) : tl('{0} more to {1}', fmtHeight(left), tl(next.name))),
  }
}
