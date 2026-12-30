// Gym ranks, League of Legends style: Iron to Challenger, divisions IV to I and points to the next
// one. A game on top of lib/strength-level.js: the same published bodyweight ratios (by sex and
// age), cut into more steps. Only a lift strength-level.js has a standard for gets a rank.
import { strengthLevels, thresholdsFor } from './strength-level.js'

export const TIERS = ['iron', 'bronze', 'silver', 'gold', 'platinum', 'emerald', 'diamond', 'master', 'grandmaster', 'challenger']
export const TIER_NAME = {
  iron: 'Iron', bronze: 'Bronze', silver: 'Silver', gold: 'Gold', platinum: 'Platinum', emerald: 'Emerald',
  diamond: 'Diamond', master: 'Master', grandmaster: 'Grandmaster', challenger: 'Challenger',
}
const DIVISIONS = ['IV', 'III', 'II', 'I']
const FIRST_APEX = TIERS.indexOf('master')   // from here up there are no divisions
/** How many of the best lifts the overall rank averages. */
export const TOP_LIFTS = 3

/** The bodyweight ratio each tier starts at, from a lift's five strength-level thresholds. */
export function tierStarts([beginner, novice, intermediate, advanced, elite]) {
  return [
    0, beginner, novice, (novice + intermediate) / 2, intermediate, (intermediate + advanced) / 2,
    advanced, advanced + (elite - advanced) * 0.6, elite, elite * 1.1,
  ]
}

/** A ratio as one number: the tier's index plus how far through it (0 to 0.999). */
export function scoreOf(ratio, thresholds) {
  const starts = tierStarts(thresholds)
  let i = 0
  while (i < starts.length - 1 && ratio >= starts[i + 1] - 1e-9) i++
  const from = starts[i], to = starts[i + 1] ?? from * 1.1
  return i + Math.min(0.999, Math.max(0, (ratio - from) / (to - from)))
}

/** A score as a rank: { tier, index, division ('' from Master up), lp (0 to 99) }. */
export function rankFor(score) {
  const index = Math.min(TIERS.length - 1, Math.floor(score))
  const within = Math.min(0.999, score - index)
  const steps = index < FIRST_APEX ? DIVISIONS.length : 1
  const step = Math.floor(within * steps + 1e-9)
  return {
    tier: TIERS[index], index, division: steps > 1 ? DIVISIONS[step] : '',
    lp: Math.max(0, Math.min(99, Math.floor((within * steps - step) * 100 + 1e-6))),
  }
}

export const rankName = r => TIER_NAME[r.tier] + (r.division ? ' ' + r.division : '')

/** Every graded lift's rank, best first, and the overall one; null without a graded lift. */
export function gymRanks(S) {
  const lifts = strengthLevels(S)
    .map(lv => { const score = scoreOf(lv.e1rm / lv.bw, lv.thresholds); return { ...lv, score, rank: rankFor(score) } })
    .sort((a, b) => b.score - a.score)
  if (!lifts.length) return null
  const top = lifts.slice(0, TOP_LIFTS)
  return { lifts, counted: top.length, overall: rankFor(top.reduce((n, l) => n + l.score, 0) / top.length) }
}

/** The 1RM each tier starts at for a lift at body weight `bw`, Iron (from nothing) first. */
export function rankTable(lift, bw, who) {
  return tierStarts(thresholdsFor(lift, who)).map((ratio, index) => ({ tier: TIERS[index], index, weight: Math.ceil(ratio * bw * 2 - 1e-9) / 2 }))
}

/** The rank a one-rep max gives at body weight `bw`. */
export const rankOfLift = (lift, e1rm, bw, who) => rankFor(scoreOf(e1rm / bw, thresholdsFor(lift, who)))
