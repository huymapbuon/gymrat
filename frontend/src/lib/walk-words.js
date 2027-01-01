// The numbers of lib/walk-club.ts as words, for the medals, the card in a workout and the year.
import { fmtNum } from './format.ts'
import { distUnitOf, fmtDist } from './distance.js'
import { tl } from './local-build.js'
import { heightOf, landmarksAt } from './walk-club.ts'
import { SIGHTS, marksAt } from './sights.ts'

const BIG = { Mkm: '{0} million km', Bkm: '{0} billion km', ly: '{0} light years', Mly: '{0} million light years' }
export function fmtHeight(m) {
  const [n, unit] = heightOf(m)
  return BIG[unit] ? tl(BIG[unit], fmtNum(n)) : `${fmtNum(n)} ${unit}`
}
/** A distance to a tenth, whole from a hundred on. */
export const fmtKm = (S, km) => fmtDist(km >= 100 ? Math.round(km) : Math.round(km * 10) / 10, distUnitOf(S))

/** "Higher than X (262 m)" and what is left to the next one. */
export function climbLines(up) {
  const { passed, next } = landmarksAt(up), left = next ? Math.ceil(next.m - up) : 0
  return {
    passed: passed && tl('Higher than {0} ({1})', tl(passed.name), fmtHeight(passed.m)),
    next: next && tl('{0} more to {1}', fmtHeight(left), tl(next.name)),
  }
}
/** What is left to the next 50 m mark; `rate` metres a minute adds how long that takes. */
export function markLine(up, rate = 0) {
  const { next, left } = marksAt(up), m = `${fmtNum(Math.ceil(left))} m`, mark = tl('the {0} mark', `${fmtNum(next)} m`)
  return rate > 0 ? tl('{0} more to {1}, about {2} min', m, mark, fmtNum(Math.ceil(left / rate))) : tl('{0} more to {1}', m, mark)
}
/** The newest sight a climb has opened, the first one before that; past the last sight, the landmark it is higher than. */
export const climbPicture = up => { const { n, open } = marksAt(up); return n > SIGHTS.length ? landmarksAt(up).passed.name : SIGHTS[Math.max(0, open - 1)].name }

export const tripTitle = to => (to.group === 'city' ? tl('Saigon to {0}', tl(to.name)) : to.name)
export const arrivedAt = p => (p.group === 'city' ? tl('You made it to {0}!', tl(p.name)) : tl('All the way round {0}!', p.name))
export const tripLeft = (S, { to, left }) => (to.group === 'city' ? tl('{0} more to {1}', fmtKm(S, left), tl(to.name)) : tl('{0} more to get round {1}', fmtKm(S, left), to.name))
/** The places reached, each once, the last six of them. */
export const beenNames = been => { const names = [...new Set(been.map(p => tl(p.name)).reverse())].reverse(); return (names.length > 6 ? '… ' : '') + names.slice(-6).join(', ') }
