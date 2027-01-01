// Your lifter: the character each person sets up (components/LifterSheet.jsx), and the body it
// has. The hair and clothes are picked; the body is not. Muscles come from the gym rank of
// each muscle group (lib/gym-rank.ts), the belly from body fat, so it only grows when its owner does.
import { gymRanks, type GymRanks } from './gym-rank.ts'
import { navyBodyFat } from './calculators.js'
import { bodyweightAt } from './bodyweight.js'
import { ageOf, sexOf } from './strength-level.js'
import { emptyMeasurement } from './measurements.js'
import { todayISO } from './format.ts'
import { itemOf, type Slot } from './wardrobe.ts'

export const HAIRS = ['spiky', 'quiff', 'twoblock', 'undercut', 'buzz', 'bald', 'curly', 'sidepart', 'mullet', 'dreads', 'cap', 'beanie', 'manbun', 'ponytail', 'long', 'wavy', 'bob', 'bun', 'lowbun', 'braid', 'pigtails', 'pixie', 'twobuns', 'afro', 'feathered', 'longblond'] as const
export const FACES = ['smile', 'calm', 'happy', 'focus'] as const
export const BEARDS = ['none', 'stubble', 'goatee', 'moustache', 'full'] as const
export const TOPS = ['tank', 'vest', 'stringer', 'tee', 'blacktee', 'striped', 'hoodie', 'bare'] as const
export const BOTTOMS = ['shorts', 'whiteshorts', 'joggers', 'blackjoggers', 'leggings'] as const
export const SHOES = ['classic'] as const
export const EXTRAS = ['none', 'headband', 'glasses', 'headphones', 'towel', 'belt'] as const

export interface Look {
  body: 'male' | 'female', hair: typeof HAIRS[number], face: typeof FACES[number], beard: typeof BEARDS[number]
  /** One of the lists above, or the id of an item from a bag (lib/wardrobe.ts). */
  top: string, bottom: string, shoes: string, extra: string
}
interface Profile { lifter?: Partial<Look> | null, sex?: string, body?: string, heightCm?: unknown, unit?: string, bodyweight?: unknown[], measurements?: Record<string, unknown>[] }

const pick = <T>(list: readonly T[], v: unknown, fallback: T): T => (list.includes(v as T) ? v as T : fallback)

/** The picked look, with anything missing or unknown (an older backup, a typo) replaced. */
export function lookOf(S: Profile): Look {
  const l = S.lifter || {}, body = pick(['male', 'female'] as const, l.body, (sexOf(S) || S.body) === 'female' ? 'female' : 'male')
  const wear = (slot: Slot, free: readonly string[], fallback: string) => (itemOf(l[slot], body)?.slot === slot ? l[slot]! : pick(free, l[slot], fallback))
  return {
    body, hair: pick(HAIRS, l.hair, body === 'female' ? 'ponytail' : 'spiky'), face: pick(FACES, l.face, 'smile'), beard: pick(BEARDS, l.beard, 'none'),
    top: wear('top', TOPS, 'tank'), bottom: wear('bottom', BOTTOMS, body === 'female' ? 'leggings' : 'shorts'), shoes: wear('shoes', SHOES, 'classic'), extra: wear('extra', EXTRAS, 'none'),
  }
}

export type FatSource = 'logged' | 'tape' | 'waist' | 'bmi'
const num = (v: unknown) => (Number(v) > 0 ? Number(v) : 0)
export const newest = (S: Profile, key: string): number =>
  num((S.measurements || []).filter(m => num(m[key])).reduce<Record<string, unknown> | null>((a, b) => (!a || String(b.d) > String(a.d) ? b : a), null)?.[key])

function bmiOf(S: Profile): number {
  const w = num(bodyweightAt((S.bodyweight || []) as never, Date.now(), Infinity)), h = num(S.heightCm)
  return w && h ? w * (S.unit === 'lb' ? 0.45359237 : 1) / (h / 100) ** 2 : 0
}
/** Body fat in percent and where it is from: logged, the tape (US Navy), the waist alone, or height, weight and age,
 *  which cannot tell a belly from muscle. The last is fitted on 1,217 people in Ho Chi Minh City (Ho-Pham 2015, DXA).
 *  The waist is Relative Fat Mass (Woolcott and Bergman 2018: 64 and 76) brought onto that same scale: it reads 0.8
 *  (men) and 2.6 (women) higher at the average size of 248 Vietnamese adults (Vo 2025), much as it does in Koreans. */
export function bodyFatOf(S: Profile): { pct: number, source: FatSource } | null {
  const logged = newest(S, 'bodyFat')
  if (logged) return { pct: logged, source: 'logged' }
  const female = lookOf(S).body === 'female', heightCm = num(S.heightCm)
  if (!heightCm) return null
  const tape = navyBodyFat({ sex: female ? 'female' : 'male', heightCm, neckCm: newest(S, 'neck'), waistCm: newest(S, 'waist'), hipCm: newest(S, 'hips') } as object) as number | null
  if (tape && tape > 0) return { pct: Math.round(tape * 10) / 10, source: 'tape' }
  const waist = newest(S, 'waist')
  if (waist) return { pct: Math.round(Math.min(60, Math.max(4, (female ? 73.4 : 63.2) - 20 * heightCm / waist)) * 10) / 10, source: 'waist' }
  const bmi = bmiOf(S)
  if (!bmi) return null
  const b = Math.min(34, bmi)   // the curve tops out there
  const pct = 3.473 * b - 0.051 * b * b + 0.044 * (ageOf(S) ?? 25) - (female ? 0 : 10.9) - 18.9
  return { pct: Math.round(Math.min(60, Math.max(4, pct)) * 10) / 10, source: 'bmi' }
}

const MUSCLES = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves'] as const
/** `taper`: a V that no training here gives: 0 or left out is the plain body, about 2 the widest back on the smallest waist. */
export type Shape = Record<typeof MUSCLES[number] | 'fat' | 'mass', number> & { taper?: number }
const unit = (n: number) => Math.min(1, Math.max(0, n))
/** A rank score (0 Wood to 10 and up Challenger) as muscle size, 0 to 1. The first ranks show the most. */
export const muscleOf = (score: number): number => unit(score / 10) ** 0.8

/** Puts a waist (cm) or a body fat (%) into today's check-in. */
export function logBody(s: { measurements?: Record<string, unknown>[], customMeasurements?: unknown[] }, patch: { waist?: number, bodyFat?: number }): void {
  const d = todayISO(), list = s.measurements || (s.measurements = [])
  let e = list.find(m => m.d === d)
  if (!e) { e = emptyMeasurement(d, s.customMeasurements as never) as Record<string, unknown>; list.push(e) }
  Object.assign(e, patch, { t: Date.now() })
}

/** Which build the numbers describe. Null while body fat is only a guess from the weight. */
export type BodyType = 'thin' | 'skinnyfat' | 'slim' | 'even' | 'fit' | 'muscular' | 'shredded' | 'big' | 'heavy'
/**
 * From body fat and the lean mass for the height, against the Vietnamese average (Ho-Pham 2015): 24.2% fat and
 * 17.2 kg/m² lean in men, 34.7% and 14.6 in women. Skinny fat is more fat and less lean than that, trim is a
 * standard deviation less fat, heavy from 30% and 40%, where that study puts obesity. The other lean steps are
 * 0.5, 2 and 3 standard deviations up (1.7 and 1.4, Singapore Chinese, Wang 2026).
 */
export function bodyTypeOf(S: Profile, fat = bodyFatOf(S)): BodyType | null {
  const bmi = bmiOf(S)
  if (!fat || fat.source === 'bmi' || !bmi) return null
  const p = fat.pct, lean = bmi * (1 - p / 100), w = lookOf(S).body === 'female'
  const [low, mid, high, obese] = w ? [18, 29.5, 34.7, 40] as const : [10, 18.4, 24.2, 30] as const
  const [little, some, lots, huge] = w ? [14.6, 15.3, 17.4, 18.8] as const : [17.2, 18, 20.6, 22.3] as const
  if (p >= high) return lean < little && bmi < 25 ? 'skinnyfat' : p < obese && lean >= huge ? 'big' : bmi >= 25 ? 'heavy' : 'even'
  if (lean >= lots) return p < low ? 'shredded' : p < mid ? 'muscular' : 'big'
  if (bmi < 18.5) return 'thin'
  return p >= mid ? 'even' : lean >= some ? 'fit' : 'slim'
}

/** The body: every muscle 0 to 1, and fat twice, 0 (contest lean) to 1: `fat` by its share of the weight, which
 *  hides the muscle, `mass` by its kilos for the height, which fills the body out. High share and few kilos is skinny fat. A group without a rank follows the others, a little behind.
 *  With body fat measured, the lean mass counts as much as the ranks, and alone when there are none. */
export function shapeOf(S: Profile, ranks: GymRanks | null = gymRanks(S), fatPct: number | null = bodyFatOf(S)?.pct ?? null, measured = bodyFatOf(S)?.source !== 'bmi'): Shape {
  const got = (ranks?.groups || []).filter(g => g.best).map(g => g.best!.score)
  const rest = got.length ? got.reduce((a, b) => a + b, 0) / got.length * 0.8 : 0
  const w = lookOf(S).body === 'female', [lean, heavy] = w ? [16, 43] : [8, 35]
  const fat = fatPct == null ? 0.35 : unit((fatPct - lean) / (heavy - lean)), bmi = bmiOf(S), [few, many] = w ? [3, 13] : [1.5, 10.5]
  const built = bmi && fatPct != null && measured ? unit((bmi * (1 - fatPct / 100) - (w ? 12.7 : 14.8)) / 8.5) : null
  const size = (score: number) => (built == null ? muscleOf(score) : got.length ? (muscleOf(score) + built) / 2 : built)
  return {
    ...Object.fromEntries(MUSCLES.map(m => [m, size(ranks?.groups.find(g => g.group === m)?.best?.score ?? rest)])),
    fat, mass: bmi && fatPct != null ? unit((bmi * fatPct / 100 - few) / (many - few)) : fat * 0.85,
  } as Shape
}

const champion = (muscle: number, taper: number, more: Partial<Shape> = {}): Shape =>
  ({ ...Object.fromEntries(MUSCLES.map(m => [m, muscle])), glutes: 1, fat: 0.05, mass: 0.05, taper, ...more }) as Shape
/** The body of whoever wears a whole outfit of these, past what ranks build (1): a full anime set, S+ and SS+. */
export const CHAMPION = { anime: champion(1.1, 0.8), pro: champion(1.3, 1.2), secret: champion(1.25, 1.8), huge: champion(1.6, 1.1, { fat: 0.08, mass: 0.1 }) }

export interface Build {
  sh: number, aw: number, fw: number, wr: number, ch: number, wa: number, be: number, hi: number, nk: number, trap: number, th: number, kn: number, calf: number, cut: number
}
/**
 * The half-widths the character is drawn from (components/Lifter.jsx), about six heads tall: shoulder,
 * upper arm, forearm, wrist, chest, waist, belly, hip, neck, thigh, knee and calf. Men carry fat on the
 * belly, women on hips, thighs and upper arms; on the skinny fat it is nearly all belly. `cut` is how much of the muscle shows, 1 to 0: abs go
 * between about 12 and 20% body fat in men, 18 and 26% in women.
 */
export function buildOf(s: Shape, body: Look['body']): Build {
  const w = body === 'female', f = s.fat, v = s.mass, soft = Math.max(0, f - v), arm = (s.biceps + s.triceps) / 2
  const fade = unit(w ? (f - 0.06) / 0.3 : (f - 0.14) / 0.32), hips = (s.glutes + s.quads) / 2, t = s.taper || 0
  return {
    sh: (w ? 46 : 52) + (w ? 17 : 24) * (0.75 * s.shoulders + 0.25 * s.back) + 14 * v - 10 * soft + 9 * t, aw: (w ? 7.5 : 9) + (w ? 7 : 10) * arm + (w ? 9.5 : 8.5) * v,
    fw: (w ? 6.2 : 7.6) + (w ? 2.6 : 5) * arm + 4.5 * v, wr: (w ? 4.8 : 6) + 1.2 * arm + 2 * v,
    ch: (w ? 33 : 38) + (w ? 8 : 15) * (s.chest + s.back) / 2 + (w ? 13 : 15) * v + 9 * t, wa: (w ? 27 : 33) + (w ? 2 : 4) * s.back + (w ? 32 : 37) * v + (w ? 18 : 24) * soft - (w ? 3 : 9) * t,
    be: 35 + (w ? 1 : 3) * s.back + (w ? 33 : 42) * v + (w ? 42 : 62) * soft - (w ? 6 : 8) * t, hi: (w ? 43 : 38) + (w ? 6 : 5) * s.glutes + (w ? 32 : 25) * v + (w ? 22 : 16) * soft - 4 * t,
    nk: (w ? 10 : 13) + (w ? 2 : 8) * s.back + 6 * v, trap: (w ? 1 : 3) + (w ? 4 : 11) * s.back + 3 * v,
    th: (w ? 22 : 20) + (w ? 7 : 9) * (0.6 * hips + 0.4 * s.hamstrings) + (w ? 17 : 12) * v, kn: 13 + 2.5 * s.quads + 5 * v, calf: (w ? 12 : 12.5) + (w ? 4 : 6) * s.calves + 5 * v,
    cut: 1 - fade * fade * (3 - 2 * fade),
  }
}

/** `#rrggbb` darker (`by` below 0) or lighter, for a second cel tone. */
export function tone(hex: string, by: number): string {
  const to = by < 0 ? [60, 16, 70] : [255, 255, 255], p = Math.abs(by)
  return '#' + [1, 3, 5].map((i, k) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - p) + to[k]! * p).toString(16).padStart(2, '0')).join('')
}
