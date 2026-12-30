// Your lifter: the anime character each person sets up (components/LifterSheet.jsx), and the body it
// has. The face, hair and clothes are picked; the body is not. Muscles come from the gym rank of
// each muscle group (lib/gym-rank.ts), the belly from body fat, so it only grows when its owner does.
import { gymRanks, type GymRanks } from './gym-rank.ts'
import { navyBodyFat } from './calculators.js'
import { bodyweightAt } from './bodyweight.js'
import { ageOf, sexOf } from './strength-level.js'

export const SKINS = ['#ffe0c7', '#ffd0a6', '#eeb27f', '#c98a5a', '#94603c', '#5f3d2a']
export const HAIR_COLORS = ['#2b2140', '#5a3420', '#a8622c', '#ff8a2a', '#ffd34d', '#e5192f', '#ff7fb5', '#7a5cff', '#2fb8ff', '#e9e6f6']
export const CLOTHES = ['#e5192f', '#3aa6ff', '#ffc928', '#2fc96b', '#7a5cff', '#ff7fb5', '#f4f2fc', '#3a3356']
export const HAIRS = ['spiky', 'twoblock', 'undercut', 'buzz', 'bald', 'curly', 'bob', 'long', 'ponytail', 'bun'] as const
export const EYES = ['bright', 'fierce', 'cool', 'happy'] as const
export const BEARDS = ['none', 'stubble', 'goatee', 'full'] as const
export const TOPS = ['tank', 'tee', 'bare'] as const
export const EXTRAS = ['none', 'headband', 'glasses'] as const

export interface Look {
  body: 'male' | 'female', skin: string, hair: typeof HAIRS[number], hairColor: string, eyes: typeof EYES[number]
  beard: typeof BEARDS[number], top: typeof TOPS[number], topColor: string, shorts: string, extra: typeof EXTRAS[number]
}
interface Profile { lifter?: Partial<Look> | null, sex?: string, body?: string, heightCm?: unknown, unit?: string, bodyweight?: unknown[], measurements?: Record<string, unknown>[] }

const pick = <T>(list: readonly T[], v: unknown, fallback: T): T => (list.includes(v as T) ? v as T : fallback)

/** The picked look, with anything missing or unknown (an older backup, a typo) replaced. */
export function lookOf(S: Profile): Look {
  const l = S.lifter || {}
  const body = pick(['male', 'female'] as const, l.body, (sexOf(S) || S.body) === 'female' ? 'female' : 'male')
  return {
    body, skin: pick(SKINS, l.skin, SKINS[1]!), hair: pick(HAIRS, l.hair, body === 'female' ? 'ponytail' : 'spiky'),
    hairColor: pick(HAIR_COLORS, l.hairColor, HAIR_COLORS[0]!), eyes: pick(EYES, l.eyes, 'bright'), beard: pick(BEARDS, l.beard, 'none'),
    top: pick(TOPS, l.top, 'tank'), topColor: pick(CLOTHES, l.topColor, CLOTHES[1]!), shorts: pick(CLOTHES, l.shorts, CLOTHES[7]!), extra: pick(EXTRAS, l.extra, 'none'),
  }
}

export type FatSource = 'logged' | 'tape' | 'bmi'
const num = (v: unknown) => (Number(v) > 0 ? Number(v) : 0)
const newest = (S: Profile, key: string): number =>
  num((S.measurements || []).filter(m => num(m[key])).reduce<Record<string, unknown> | null>((a, b) => (!a || String(b.d) > String(a.d) ? b : a), null)?.[key])

/** Body fat in percent and where it is from: logged, the tape (US Navy), or height, weight and age (Deurenberg 1991). */
export function bodyFatOf(S: Profile): { pct: number, source: FatSource } | null {
  const logged = newest(S, 'bodyFat')
  if (logged) return { pct: logged, source: 'logged' }
  const female = lookOf(S).body === 'female', heightCm = num(S.heightCm)
  if (!heightCm) return null
  const tape = navyBodyFat({ sex: female ? 'female' : 'male', heightCm, neckCm: newest(S, 'neck'), waistCm: newest(S, 'waist'), hipCm: newest(S, 'hips') } as object) as number | null
  if (tape && tape > 0) return { pct: Math.round(tape * 10) / 10, source: 'tape' }
  const w = num(bodyweightAt((S.bodyweight || []) as never, Date.now(), Infinity))
  if (!w) return null
  const bmi = w * (S.unit === 'lb' ? 0.45359237 : 1) / (heightCm / 100) ** 2
  const pct = 1.2 * bmi + 0.23 * (ageOf(S) ?? 25) - (female ? 0 : 10.8) - 5.4
  return { pct: Math.round(Math.min(60, Math.max(4, pct)) * 10) / 10, source: 'bmi' }
}

const MUSCLES = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves'] as const
export type Shape = Record<typeof MUSCLES[number] | 'fat', number>
const unit = (n: number) => Math.min(1, Math.max(0, n))
/** A rank score (0 Wood to 10 and up Challenger) as muscle size, 0 to 1. The first ranks show the most. */
export const muscleOf = (score: number): number => unit(score / 10) ** 0.8

/** The body: every muscle 0 to 1, and fat 0 (contest lean) to 1. A group without a rank follows the others, a little behind. */
export function shapeOf(S: Profile, ranks: GymRanks | null = gymRanks(S), fatPct: number | null = bodyFatOf(S)?.pct ?? null): Shape {
  const got = (ranks?.groups || []).filter(g => g.best).map(g => g.best!.score)
  const rest = got.length ? got.reduce((a, b) => a + b, 0) / got.length * 0.8 : 0
  const [lean, heavy] = lookOf(S).body === 'female' ? [16, 43] : [8, 35]
  return {
    ...Object.fromEntries(MUSCLES.map(m => [m, muscleOf(ranks?.groups.find(g => g.group === m)?.best?.score ?? rest)])),
    fat: fatPct == null ? 0.35 : unit((fatPct - lean) / (heavy - lean)),
  } as Shape
}

export interface Figure {
  neck: number, trap: number, shoulder: number, delt: number, chest: number, waist: number, hip: number, arm: number, elbow: number, fore: number, wrist: number
  thigh: number, knee: number, calf: number, leg: number, cheek: number, jaw: number, chin: number
}
/** The half-widths the character is drawn from, in its own 340 by 556 box: about six heads tall. */
export function figureOf(s: Shape, body: Look['body']): Figure {
  const f = s.fat, w = body === 'female', arms = (s.biceps + s.triceps) / 2, k = w ? 0.62 : 1
  const thigh = (w ? 20 : 18) + 12 * k * s.quads + 3 * s.hamstrings + 10 * f
  const hip = (w ? 38 : 34) + 6 * s.glutes + 14 * f
  return {
    neck: (w ? 10 : 13) + 8 * k * (s.back + s.shoulders) / 2 + 5 * f, trap: 13 * k * s.back,
    shoulder: (w ? 47 : 55) + 32 * k * s.shoulders + 6 * k * s.back + 6 * f, delt: (w ? 11.5 : 14) + 12 * k * s.shoulders + 4 * f,
    chest: (w ? 33 : 39) + 7 * k * s.chest + 16 * k * s.back + 10 * f, waist: (w ? 26 : 32) + 5 * k * s.back + 38 * f, hip,
    arm: (w ? 7.5 : 9) + 16 * k * arms + 7 * f, elbow: (w ? 6.5 : 7.5) + 3 * k * arms + 3 * f, fore: (w ? 7.5 : 8.5) + 10 * k * arms + 4 * f, wrist: (w ? 5 : 6) + 1.5 * k * arms + 1.5 * f,
    thigh, knee: 11 + 3 * k * s.quads + 3 * f, calf: 11.5 + 9 * k * s.calves + 4 * f, leg: Math.max(hip * 0.52, thigh * 0.92),
    cheek: (w ? 34 : 34.5) + 5 * f, jaw: (w ? 18 : 23) + 4 * k * (s.back + s.chest) / 2 + 8 * f, chin: (w ? 3.5 : 7) + 7 * f,
  }
}

/** `#rrggbb` darker (`by` below 0) or lighter, for the second cel tone. */
export function tone(hex: string, by: number): string {
  const to = by < 0 ? [60, 16, 70] : [255, 255, 255], p = Math.abs(by)
  return '#' + [1, 3, 5].map((i, k) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - p) + to[k]! * p).toString(16).padStart(2, '0')).join('')
}
