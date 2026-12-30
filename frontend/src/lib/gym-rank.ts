// Gym ranks, League of Legends style: Iron to Challenger, divisions IV to I and points to the next
// one. A game on top of lib/strength-level.js: the same published bodyweight ratios (by sex and
// age), cut into more steps. Only a lift strength-level.js has a standard for gets a rank, and a
// muscle group is as good as its best lift.
import { strengthLevels, thresholdsFor as standardFor } from './strength-level.js'

export const TIERS = ['iron', 'bronze', 'silver', 'gold', 'platinum', 'emerald', 'diamond', 'master', 'grandmaster', 'challenger'] as const
export type Tier = typeof TIERS[number]
export const TIER_NAME: Record<Tier, string> = {
  iron: 'Iron', bronze: 'Bronze', silver: 'Silver', gold: 'Gold', platinum: 'Platinum', emerald: 'Emerald',
  diamond: 'Diamond', master: 'Master', grandmaster: 'Grandmaster', challenger: 'Challenger',
}
const DIVISIONS = ['IV', 'III', 'II', 'I']
const FIRST_APEX = TIERS.indexOf('master')   // from here up there are no divisions
/** How many of the best lifts the overall rank averages. */
export const TOP_LIFTS = 3

/** The muscle groups with a medal, and the lifts that count for each. */
export const GROUPS: Record<string, { name: string, lifts: string[] }> = {
  chest: { name: 'Chest', lifts: ['bench', 'dbBench', 'incline', 'dbIncline', 'chestPress'] },
  back: { name: 'Back', lifts: ['row', 'latPulldown', 'cableRow', 'deadlift'] },
  shoulders: { name: 'Shoulders', lifts: ['press', 'dbPress', 'lateralRaise'] },
  biceps: { name: 'Biceps', lifts: ['curl', 'dbCurl'] },
  triceps: { name: 'Triceps', lifts: ['pushdown'] },
  quads: { name: 'Quads', lifts: ['squat', 'frontSquat', 'legPress', 'legExtension'] },
  hamstrings: { name: 'Hamstrings', lifts: ['rdl', 'lyingLegCurl', 'seatedLegCurl'] },
  glutes: { name: 'Glutes', lifts: ['hipThrust'] },
  calves: { name: 'Calves', lifts: ['calfRaise'] },
}

export interface Rank { tier: Tier, index: number, division: string, lp: number }
interface Who { sex?: string | null, age?: number | null }
const thresholdsFor = standardFor as (lift: string, who: Who) => number[]
interface Level { lift: string, id: string, ratio: number, e1rm: number, w: number, r: number, bw: number, currentBw: number, thresholds: number[], perBell: boolean }
export interface RankedLift extends Level { score: number, rank: Rank }
export interface RankedGroup { group: string, name: string, best: RankedLift | null }
export interface GymRanks { lifts: RankedLift[], groups: RankedGroup[], counted: number, overall: Rank }

/** The bodyweight ratio each tier starts at, from a lift's five strength-level thresholds. */
export function tierStarts([beginner = 0, novice = 0, intermediate = 0, advanced = 0, elite = 0]: number[]): number[] {
  return [
    0, beginner, novice, (novice + intermediate) / 2, intermediate, (intermediate + advanced) / 2,
    advanced, advanced + (elite - advanced) * 0.6, elite, elite * 1.1,
  ]
}

/** A ratio as one number: the tier's index plus how far through it (0 to 0.999). */
export function scoreOf(ratio: number, thresholds: number[]): number {
  const starts = tierStarts(thresholds)
  let i = 0
  while (i < starts.length - 1 && ratio >= starts[i + 1]! - 1e-9) i++
  const from = starts[i]!, to = starts[i + 1] ?? from * 1.1
  return i + Math.min(0.999, Math.max(0, (ratio - from) / (to - from)))
}

/** A score as a rank: `division` is '' from Master up, `lp` runs 0 to 99. */
export function rankFor(score: number): Rank {
  const index = Math.min(TIERS.length - 1, Math.floor(score))
  const within = Math.min(0.999, score - index)
  const steps = index < FIRST_APEX ? DIVISIONS.length : 1
  const step = Math.floor(within * steps + 1e-9)
  return {
    tier: TIERS[index]!, index, division: steps > 1 ? DIVISIONS[step]! : '',
    lp: Math.max(0, Math.min(99, Math.floor((within * steps - step) * 100 + 1e-6))),
  }
}

export const rankName = (r: Rank): string => TIER_NAME[r.tier] + (r.division ? ' ' + r.division : '')

/** Every graded lift's rank, best first, every muscle group's and the overall one; null without a graded lift. */
export function gymRanks(S: unknown): GymRanks | null {
  const lifts = (strengthLevels(S) as Level[])
    .map((lv): RankedLift => { const score = scoreOf(lv.e1rm / lv.bw, lv.thresholds); return { ...lv, score, rank: rankFor(score) } })
    .sort((a, b) => b.score - a.score)
  if (!lifts.length) return null
  const top = lifts.slice(0, TOP_LIFTS)
  return {
    lifts, counted: top.length, overall: rankFor(top.reduce((n, l) => n + l.score, 0) / top.length),
    groups: Object.entries(GROUPS).map(([group, g]) => ({ group, name: g.name, best: lifts.find(l => g.lifts.includes(l.lift)) || null })),
  }
}

/** The next division or tier from a score, and the one-rep max it starts at; null at the very top. */
export function nextRank(l: Pick<RankedLift, 'score' | 'rank' | 'thresholds' | 'bw'>): { rank: Rank, weight: number } | null {
  const steps = l.rank.index < FIRST_APEX ? DIVISIONS.length : 1
  const score = l.rank.index + (Math.floor((l.score - l.rank.index) * steps + 1e-9) + 1) / steps
  if (score >= TIERS.length) return null
  const starts = tierStarts(l.thresholds), i = Math.floor(score)
  const ratio = starts[i]! + (score - i) * ((starts[i + 1] ?? starts[i]!) - starts[i]!)
  return { rank: rankFor(score), weight: Math.ceil(ratio * l.bw * 2 - 1e-6) / 2 }
}

/** The lifts in `now` that reached a higher tier or division than in `before`, best first. */
export function rankUps(before: GymRanks | null, now: GymRanks | null): RankedLift[] {
  const step = (r: Rank) => r.index * 4 + Math.max(0, DIVISIONS.indexOf(r.division))
  const was = new Map((before?.lifts || []).map(l => [l.lift, step(l.rank)]))
  return (now?.lifts || []).filter(l => step(l.rank) > (was.get(l.lift) ?? -1))
}

/** The 1RM each tier starts at for a lift at body weight `bw`, Iron (from nothing) first. */
export function rankTable(lift: string, bw: number, who: Who): { tier: Tier, index: number, weight: number }[] {
  return tierStarts(thresholdsFor(lift, who)).map((ratio, index) => ({ tier: TIERS[index]!, index, weight: Math.ceil(ratio * bw * 2 - 1e-9) / 2 }))
}

/** The rank a one-rep max gives at body weight `bw`. */
export const rankOfLift = (lift: string, e1rm: number, bw: number, who: Who): Rank => rankFor(scoreOf(e1rm / bw, thresholdsFor(lift, who)))
