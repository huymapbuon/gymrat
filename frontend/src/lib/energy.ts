// What a body burns in a day, from the numbers people know by heart. Kept on the profile, next to
// what was there already: S.sex, S.birthYear, S.heightCm, the last weigh-in in S.bodyweight, and
// S.activity (ACTIVITY below). Everything here is worked out from those, nothing is stored twice.
import { bmi } from './calculators.js'
import { ageOf, sexOf } from './strength-level.js'

export type Activity = 'none' | 'light' | 'moderate' | 'high'
/** By workouts a week, with the usual multipliers on the resting burn. */
export const ACTIVITY: readonly { id: Activity, factor: number, sessions: string }[] = [
  { id: 'none', factor: 1.2, sessions: '0' },
  { id: 'light', factor: 1.375, sessions: '1–2' },
  { id: 'moderate', factor: 1.55, sessions: '3–5' },
  { id: 'high', factor: 1.725, sessions: '6–7' },
]
export const ADULT = 18

interface Profile { sex?: string | null, birthYear?: unknown, heightCm?: unknown, activity?: unknown, unit?: string, bodyweight?: { w?: unknown }[] }
type Missing = 'sex' | 'age' | 'height' | 'weight' | 'activity'
export interface BodyNumbers {
  sex: 'male' | 'female' | null, age: number | null, heightCm: number | null, weightKg: number | null, activity: Activity | null
  /** A side number: it cannot tell muscle from fat. */
  bmi: number | null
  /** kcal a day at rest, and with the training counted in (to the nearest 10). Null under 18. */
  bmr: number | null, tdee: number | null
  minor: boolean, missing: Missing[]
}

const within = (v: unknown, lo: number, hi: number): number | null => { const n = Number(v); return n >= lo && n <= hi ? n : null }

/** Mifflin and St Jeor, 1990: for adults, and within about a tenth of the measured burn for most. */
export const restingKcal = (sex: 'male' | 'female', kg: number, cm: number, age: number): number =>
  Math.round(10 * kg + 6.25 * cm - 5 * age + (sex === 'male' ? 5 : -161))

export function bodyNumbers(S: Profile, year?: number): BodyNumbers {
  const sex = sexOf(S) as BodyNumbers['sex'], age = within(ageOf(S, year), 10, 100)
  const heightCm = within(S.heightCm, 100, 250)
  const weightKg = within(Number(S.bodyweight?.at(-1)?.w) * (S.unit === 'lb' ? 0.45359237 : 1), 25, 350)
  const level = ACTIVITY.find(a => a.id === S.activity) || null
  const minor = age != null && age < ADULT
  const bmr = sex && age && heightCm && weightKg && !minor ? restingKcal(sex, weightKg, heightCm, age) : null
  const have = { sex, age, height: heightCm, weight: weightKg, activity: level }
  return {
    sex, age, heightCm, weightKg, activity: level?.id ?? null, minor,
    bmi: heightCm && weightKg ? bmi(weightKg, heightCm) : null,
    bmr, tdee: bmr && level ? Math.round(bmr * level.factor / 10) * 10 : null,
    missing: (Object.keys(have) as Missing[]).filter(k => !have[k]),
  }
}
