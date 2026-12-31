// Gym ranks: wood, then the metals, then the gems, five levels each (I up to V), and Challenger on
// top, where only points count. A game on top of lib/strength-level.js: the same published bodyweight ratios (by sex and
// age), cut into more steps. Only a lift strength-level.js has a standard for gets a rank, and a
// muscle group is as good as its best lift.
import { strengthLevels, thresholdsFor as standardFor } from './strength-level.js'
import { tl } from './local-build.js'

export const TIERS = ['wood', 'iron', 'bronze', 'silver', 'gold', 'platinum', 'emerald', 'sapphire', 'ruby', 'diamond', 'challenger'] as const
export type Tier = typeof TIERS[number]
const TIER_NAME: Record<Tier, string> = {
  wood: 'Wood', iron: 'Iron', bronze: 'Bronze', silver: 'Silver', gold: 'Gold', platinum: 'Platinum',
  emerald: 'Emerald', sapphire: 'Sapphire', ruby: 'Ruby', diamond: 'Diamond', challenger: 'Challenger',
}
export const tierName = (tier: Tier): string => tl(TIER_NAME[tier])
export const DIVISIONS = ['I', 'II', 'III', 'IV', 'V']
const TOP = TIERS.indexOf('challenger')   // no levels up here, only points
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
    0, beginner, (beginner + novice) / 2, novice, (novice + intermediate) / 2, intermediate,
    intermediate + (advanced - intermediate) / 3, advanced - (advanced - intermediate) / 3,
    advanced, (advanced + elite) / 2, elite,
  ]
}

/** A ratio as one number: the tier's index plus how far through it. Challenger has no end: 1 more for every 10% over its start. */
export function scoreOf(ratio: number, thresholds: number[]): number {
  const starts = tierStarts(thresholds)
  let i = 0
  while (i < starts.length - 1 && ratio >= starts[i + 1]! - 1e-9) i++
  const from = starts[i]!, to = starts[i + 1]
  if (to == null) return i + Math.max(0, ratio / from - 1) * 10
  return i + Math.min(0.999, Math.max(0, (ratio - from) / (to - from)))
}

/** A score as a rank: `lp` runs 0 to 99 through a level. Challenger has no `division`, and points without a limit. */
export function rankFor(score: number): Rank {
  if (score >= TOP) return { tier: 'challenger', index: TOP, division: '', lp: Math.floor((score - TOP) * 100 + 1e-6) }
  const index = Math.floor(score), at = Math.min(0.999, score - index) * DIVISIONS.length
  const step = Math.floor(at + 1e-9)
  return { tier: TIERS[index]!, index, division: DIVISIONS[step]!, lp: Math.max(0, Math.min(99, Math.floor((at - step) * 100 + 1e-6))) }
}

export const rankName = (r: Rank): string => tierName(r.tier) + (r.division ? ' ' + r.division : '')

/** Every graded lift's rank, best first, every muscle group's and the overall one; null without a graded lift. */
export function gymRanks(S: unknown): GymRanks | null {
  const lifts = (strengthLevels(S) as Level[])
    .map((lv): RankedLift => { const score = scoreOf(lv.e1rm / lv.bw, lv.thresholds); return { ...lv, score, rank: rankFor(score) } })
    .sort((a, b) => b.score - a.score)
  if (!lifts.length) return null
  const top = lifts.slice(0, TOP_LIFTS)
  const mean = (cap: number) => top.reduce((n, l) => n + Math.min(cap, l.score), 0) / top.length
  // One lift's Challenger points do not lift the others: they count once every lift is up there.
  const overall = mean(TOP) >= TOP ? mean(Infinity) : mean(TOP)
  return {
    lifts, counted: top.length, overall: rankFor(overall),
    groups: Object.entries(GROUPS).map(([group, g]) => ({ group, name: g.name, best: lifts.find(l => g.lifts.includes(l.lift)) || null })),
  }
}

// The catalogue's target muscle to a group above; abs and the like have none.
const GROUP_OF: Record<string, string> = {
  pectorals: 'chest', 'serratus anterior': 'chest', lats: 'back', 'upper back': 'back', traps: 'back', spine: 'back', 'levator scapulae': 'back',
  'front delts': 'shoulders', 'side delts': 'shoulders', 'rear delts': 'shoulders', biceps: 'biceps', forearms: 'biceps', triceps: 'triceps',
  quads: 'quads', adductors: 'quads', 'hip flexors': 'quads', hamstrings: 'hamstrings', glutes: 'glutes', abductors: 'glutes', calves: 'calves', shins: 'calves',
}
/** The tier a medal wears for an exercise without a standard of its own: its muscle's, else the overall one, else Wood. */
export const tierFor = (r: GymRanks | null, target: string | undefined): Tier =>
  (r?.groups.find(g => g.group === GROUP_OF[target || ''])?.best?.rank ?? r?.overall)?.tier ?? 'wood'

/** Levels from the bottom: Wood I is 0. */
const stepOf = (r: Rank): number => r.index * DIVISIONS.length + Math.max(0, DIVISIONS.indexOf(r.division))
/** The 1RM a score up to Challenger's start takes, to the half kilo or pound. */
function weightAt(score: number, starts: number[], bw: number): number {
  const i = Math.floor(score + 1e-9), from = starts[i]!
  return Math.ceil((from + (score - i) * ((starts[i + 1] ?? from) - from)) * bw * 2 - 1e-6) / 2
}

/** The next level or tier from a score, and the one-rep max it starts at; null for a Challenger. */
export function nextRank(l: Pick<RankedLift, 'score' | 'rank' | 'thresholds' | 'bw'>): { rank: Rank, weight: number } | null {
  if (l.rank.index >= TOP) return null
  const score = (stepOf(l.rank) + 1) / DIVISIONS.length
  return { rank: rankFor(score + 1e-9), weight: weightAt(score, tierStarts(l.thresholds), l.bw) }
}

/** The lifts in `now` that reached a higher tier or level than in `before`, best first. */
export function rankUps(before: GymRanks | null, now: GymRanks | null): RankedLift[] {
  const was = new Map((before?.lifts || []).map(l => [l.lift, stepOf(l.rank)]))
  return (now?.lifts || []).filter(l => stepOf(l.rank) > (was.get(l.lift) ?? -1))
}

/** The 1RM each tier starts at for a lift at body weight `bw`, Wood (from nothing) first, and in `levels` what I to V ask for. */
export function rankTable(lift: string, bw: number, who: Who): { tier: Tier, index: number, weight: number, levels: number[] }[] {
  const starts = tierStarts(thresholdsFor(lift, who))
  return TIERS.map((tier, index) => ({
    tier, index, weight: weightAt(index, starts, bw),
    levels: index < TOP ? DIVISIONS.map((_, i) => weightAt(index + i / DIVISIONS.length, starts, bw)) : [],
  }))
}

/** The rank a one-rep max gives at body weight `bw`. */
export const rankOfLift = (lift: string, e1rm: number, bw: number, who: Who): Rank => rankFor(scoreOf(e1rm / bw, thresholdsFor(lift, who)))
