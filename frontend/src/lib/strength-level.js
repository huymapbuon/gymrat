// Strength level per lift: Beginner, Novice, Intermediate, Advanced or Elite, from your best
// estimated 1RM against your body weight (exercise details and a Stats card). Worked out on this
// device only, from data already in the profile; nothing is sent anywhere.
//
// THE STANDARDS are bodyweight ratios (1RM ÷ body weight) at the start of each level, per lift and
// sex, rounded from the widely published Strength Level tables (strengthlevel.com, "Strength
// Standards", bodyweight-ratio view, which grade one-rep maxes from millions of logged lifts:
// Beginner is stronger than about 5% of lifters, Novice 20%, Intermediate 50%, Advanced 80% and
// Elite 95%). Dumbbell lifts are per dumbbell. They are one population's numbers, a rough map and
// not a verdict, and they read most fairly with your sex set: without it the men's table is used,
// as those tables do, and the screen says so.
//
// AGE. From 40 on, each threshold is divided by the masters age coefficient for that age
// (McCulloch's coefficients, as used for masters powerlifting: 1.00 at 40, 1.13 at 50, 1.30 at
// 60, 1.59 at 70, 2.03 at 80, interpolated in between), so a 60-year-old's 1.3 × is graded like a
// 40-year-old's 1.69 ×. Under 40, no adjustment.
//
// THE NUMBERS. Every session's best estimated 1RM for the lift (onerm.js, the profile's formula;
// dumbbells read per bell) against the body weight of that day, and the session with the best
// ratio sets the level: what was lifted for the size you were then. The latest weigh-in against
// the best lift ever read too kind after a cut and too harsh after a bulk.
// The body weight of a session: the one checked in for it, else read off the weigh-in log
// (lib/bodyweight.js bodyweightAt: the line between the weigh-ins either side, else the nearest one,
// within BW_REACH_DAYS). A session with no weigh-in that near is left out. When none is near enough,
// the best lift is read against the weigh-in nearest it, however far, and `approx` says so.
// The next level's weight is for today: its ratio times the latest weigh-in.
// No weigh-in at all, no level: the screens hide it.
import { e1rmSeries, formulaOf } from './onerm.ts'
import { bodyweightAt } from './bodyweight.js'
import { currentDbLoad } from './dumbbells.ts'

/** How far a weigh-in may be from a session and still say what it weighed then. */
export const BW_REACH_DAYS = 30

export const LEVELS = ['beginner', 'novice', 'intermediate', 'advanced', 'elite']
// English keys for t(); "lifter" keeps "Advanced" apart from the settings word of the same name.
export const LEVEL_NAME = {
  beginner: 'Beginner lifter', novice: 'Novice lifter', intermediate: 'Intermediate lifter',
  advanced: 'Advanced lifter', elite: 'Elite lifter',
}

// Per lift: the catalogue ids it covers, whether it is per dumbbell, and [Beginner, Novice,
// Intermediate, Advanced, Elite] bodyweight ratios for men (m) and women (f).
export const STANDARDS = {
  squat: { ids: ['0043', '3593'], m: [0.75, 1.25, 1.5, 2.25, 2.75], f: [0.5, 0.75, 1.25, 1.5, 2] },
  bench: { ids: ['0025'], m: [0.5, 0.75, 1, 1.5, 2], f: [0.25, 0.5, 0.75, 1, 1.5] },
  deadlift: { ids: ['0032', '0117'], m: [1, 1.5, 2, 2.5, 3], f: [0.5, 1, 1.25, 1.75, 2.5] },
  press: { ids: ['1162'], m: [0.35, 0.55, 0.8, 1.05, 1.35], f: [0.2, 0.35, 0.5, 0.75, 1] },
  row: { ids: ['0027'], m: [0.5, 0.75, 1, 1.5, 1.75], f: [0.25, 0.4, 0.65, 0.9, 1.2] },
  frontSquat: { ids: ['0042'], m: [0.55, 0.8, 1.2, 1.6, 2], f: [0.35, 0.55, 0.85, 1.15, 1.5] },
  incline: { ids: ['0047'], m: [0.4, 0.65, 0.85, 1.2, 1.5], f: [0.2, 0.4, 0.6, 0.85, 1.1] },
  rdl: { ids: ['0085'], m: [0.6, 1, 1.4, 1.9, 2.4], f: [0.4, 0.65, 1, 1.4, 1.8] },
  hipThrust: { ids: ['1060'], m: [0.5, 1, 1.75, 2.5, 3.25], f: [0.5, 1, 1.5, 2.25, 3] },
  curl: { ids: ['0031'], m: [0.2, 0.4, 0.6, 0.85, 1.15], f: [0.1, 0.2, 0.4, 0.6, 0.85] },
  dbBench: { ids: ['0289'], perBell: true, m: [0.2, 0.35, 0.5, 0.75, 1], f: [0.1, 0.2, 0.35, 0.5, 0.7] },
  dbPress: { ids: ['0405'], perBell: true, m: [0.15, 0.25, 0.4, 0.6, 0.8], f: [0.1, 0.15, 0.25, 0.4, 0.55] },
  dbCurl: { ids: ['0294'], perBell: true, m: [0.1, 0.2, 0.3, 0.45, 0.6], f: [0.05, 0.1, 0.2, 0.3, 0.4] },
  // This fork's additions, same source: its by-bodyweight 1RM tables read at 180 lb (men) and 140 lb
  // (women). Machines differ from maker to maker, so these are rougher than the free-weight lifts.
  latPulldown: { ids: ['0150', '0197', '0198', '2330', '2291', '1870', '2665', '0579'], m: [0.59, 0.79, 1.05, 1.34, 1.64], f: [0.37, 0.54, 0.74, 0.97, 1.23] },
  cableRow: { ids: ['0861', '0180', '0239', '1238'], m: [0.59, 0.81, 1.08, 1.39, 1.73], f: [0.35, 0.52, 0.74, 1, 1.28] },
  legPress: { ids: ['0739', '1463', '1464', '2224', '3617'], m: [1.37, 2.03, 2.87, 3.84, 4.91], f: [0.82, 1.44, 2.29, 3.32, 4.49] },
  legExtension: { ids: ['0585', '1873', '3386', '7108'], m: [0.59, 0.9, 1.28, 1.74, 2.23], f: [0.36, 0.61, 0.96, 1.38, 1.85] },
  lyingLegCurl: { ids: ['0586'], m: [0.38, 0.57, 0.82, 1.12, 1.44], f: [0.25, 0.4, 0.59, 0.82, 1.08] },
  seatedLegCurl: { ids: ['0599', '8604'], m: [0.48, 0.73, 1.03, 1.39, 1.78], f: [0.31, 0.51, 0.76, 1.07, 1.41] },
  pushdown: { ids: ['0201', '0241', '1605', '2249'], m: [0.27, 0.46, 0.7, 0.99, 1.32], f: [0.15, 0.28, 0.46, 0.69, 0.95] },
  lateralRaise: { ids: ['0334', '0396', '2234'], perBell: true, m: [0.07, 0.12, 0.21, 0.31, 0.42], f: [0.05, 0.09, 0.14, 0.21, 0.28] },
  dbIncline: { ids: ['0314'], perBell: true, m: [0.27, 0.37, 0.49, 0.63, 0.77], f: [0.13, 0.2, 0.31, 0.43, 0.56] },
  chestPress: { ids: ['0577', '0576', '1455', '2277', '0671'], m: [0.49, 0.76, 1.11, 1.52, 1.98], f: [0.18, 0.34, 0.58, 0.87, 1.21] },
  calfRaise: { ids: ['0605'], m: [0.61, 1.1, 1.76, 2.57, 3.49], f: [0.36, 0.77, 1.38, 2.16, 3.07] },
}
const BY_ID = Object.fromEntries(Object.entries(STANDARDS).flatMap(([k, v]) => v.ids.map(id => [id, k])))

/** The lift an exercise is graded as, or null for one with no standard. */
export const liftOf = exId => BY_ID[exId] || null

// McCulloch's masters coefficients at the ages they are tabled, interpolated in between.
const AGE_COEF = [[40, 1], [45, 1.06], [50, 1.13], [55, 1.21], [60, 1.3], [65, 1.43], [70, 1.59], [75, 1.79], [80, 2.03]]
export function ageCoefficient(age) {
  const a = Number(age)
  if (!Number.isFinite(a) || a <= 40) return 1
  if (a >= 80) return 2.03
  for (let i = 1; i < AGE_COEF.length; i++) {
    const [a1, c1] = AGE_COEF[i]
    if (a <= a1) {
      const [a0, c0] = AGE_COEF[i - 1]
      return c0 + (c1 - c0) * (a - a0) / (a1 - a0)
    }
  }
  return 1
}

/** 'male', 'female' or null (not set). */
export const sexOf = S => (S?.sex === 'female' || S?.sex === 'male' ? S.sex : null)
/** Age in whole years this year, from the year of birth, or null. */
export function ageOf(S, year = new Date().getFullYear()) {
  const b = Math.round(Number(S?.birthYear))
  return b >= 1900 && b <= year ? year - b : null
}

/** The thresholds a lifter is graded against: the table for their sex, adjusted for their age. */
export function thresholdsFor(lift, { sex = null, age = null } = {}) {
  const st = STANDARDS[lift]
  if (!st) return null
  const k = ageCoefficient(age)
  return (sex === 'female' ? st.f : st.m).map(r => Math.round(r / k * 1000) / 1000)
}

/** The level index (0 Beginner … 4 Elite) a bodyweight ratio reaches. */
export function levelAt(ratio, thresholds) {
  let lv = 0
  thresholds.forEach((t, i) => { if (ratio >= t - 1e-9) lv = i })
  return lv
}

/**
 * The level of exercise `exId` for profile `S`, or null when it has no standard, no estimated 1RM
 * or no weigh-in. `{ lift, level, name, ratio, e1rm, bw, next, sex, age, perBell }`: `next` is the
 * level above and the 1RM that reaches it (null at Elite).
 */
export function strengthLevel(S, exId, { formula = formulaOf(S), now = Date.now() } = {}) {
  const lift = liftOf(exId)
  if (!lift) return null
  const log = Array.isArray(S?.bodyweight) ? S.bodyweight : []
  const st = STANDARDS[lift]
  const pts = e1rmSeries(S || {}, exId, formula, st.perBell ? 'each' : currentDbLoad(S || {}, exId)).filter(p => p.y > 0)
  if (!pts.length) return null
  let best = null
  for (const p of pts) {
    const bw = p.bw > 0 ? p.bw : bodyweightAt(log, p.t, BW_REACH_DAYS)
    if (!(bw > 0)) continue
    const ratio = p.y / bw
    if (!best || ratio > best.ratio || (ratio === best.ratio && p.t > best.p.t)) best = { p, bw, ratio }
  }
  let approx = false
  if (!best) {
    // No session has a weigh-in within reach: the best lift against the nearest weigh-in at all.
    const top = pts.reduce((a, b) => (b.y > a.y || (b.y === a.y && b.t > a.t) ? b : a))
    const bw = bodyweightAt(log, top.t, Infinity)
    if (!(bw > 0)) return null
    best = { p: top, bw, ratio: top.y / bw }
    approx = true
  }
  // Today's body weight for the next step: the latest weigh-in, else the one the level used.
  const current = bodyweightAt(log, now, Infinity) || best.bw
  const sex = sexOf(S), age = ageOf(S)
  const th = thresholdsFor(lift, { sex, age })
  const level = levelAt(best.ratio, th)
  const next = level < LEVELS.length - 1 ? { level: level + 1, name: LEVELS[level + 1], ratio: th[level + 1], weight: Math.ceil(th[level + 1] * current * 2) / 2 } : null
  return {
    lift, level, name: LEVELS[level], ratio: Math.round(best.ratio * 100) / 100,
    e1rm: best.p.y, w: best.p.w, r: best.p.r, d: best.p.d, bw: Math.round(best.bw * 10) / 10, approx, currentBw: current,
    next, sex, age, perBell: !!st.perBell, thresholds: th,
  }
}

/** Every graded lift the profile has a level for, strongest level first. */
export function strengthLevels(S) {
  const out = []
  for (const [lift, st] of Object.entries(STANDARDS)) {
    let best = null
    for (const id of st.ids) {
      const lv = strengthLevel(S, id)
      if (lv && (!best || lv.ratio > best.ratio)) best = { ...lv, id }
    }
    if (best) out.push(best)
  }
  return out.sort((a, b) => b.level - a.level || b.ratio - a.ratio || Object.keys(STANDARDS).indexOf(a.lift) - Object.keys(STANDARDS).indexOf(b.lift))
}
