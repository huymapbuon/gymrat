import { describe, it, expect } from 'vitest'
import { bodyFatOf, figureOf, limb, lookOf, muscleOf, shapeOf, HAIRS } from './lifter.ts'
import { GROUPS } from './gym-rank.ts'

const ranks = scores => ({ groups: Object.keys(GROUPS).map(group => ({ group, best: scores[group] == null ? null : { score: scores[group] } })) })

describe('your lifter', () => {
  it('fills in a look that is missing or from another version', () => {
    expect(lookOf({}).hair).toBe('spiky')
    expect(lookOf({ sex: 'female' }).body).toBe('female')
    const l = lookOf({ lifter: { hair: 'mohawk', skin: 'red;x', eyes: 'cool' } })
    expect(HAIRS).toContain(l.hair)
    expect(l.skin).toMatch(/^#[0-9a-f]{6}$/)
    expect(l.eyes).toBe('cool')
  })
  it('takes the newest logged body fat over the tape and the guess', () => {
    const S = { heightCm: 175, bodyweight: [{ d: '2026-12-01', w: 80, t: 1 }], unit: 'kg', measurements: [{ d: '2026-11-01', bodyFat: 25 }, { d: '2026-12-01', bodyFat: 18 }, { d: '2026-12-02', waist: 85, neck: 38 }] }
    expect(bodyFatOf(S)).toEqual({ pct: 18, source: 'logged' })
    expect(bodyFatOf({ ...S, measurements: S.measurements.slice(2) }).source).toBe('tape')
  })
  it('guesses from height, weight and age, in either unit, and not without a height', () => {
    const kg = bodyFatOf({ sex: 'male', heightCm: 175, unit: 'kg', bodyweight: [{ d: '2026-12-01', w: 80, t: 1 }] })
    const lb = bodyFatOf({ sex: 'male', heightCm: 175, unit: 'lb', bodyweight: [{ d: '2026-12-01', w: 176.4, t: 1 }] })
    expect(kg.source).toBe('bmi')
    expect(kg.pct).toBeCloseTo(1.2 * 26.12 + 0.23 * 25 - 16.2, 0)
    expect(lb.pct).toBeCloseTo(kg.pct, 1)
    expect(bodyFatOf({ bodyweight: [{ d: '2026-12-01', w: 80, t: 1 }] })).toBeNull()
  })
  it('grows the muscle whose rank went up, and only that one', () => {
    const before = shapeOf({}, ranks({ chest: 3, back: 3 }), 20), after = shapeOf({}, ranks({ chest: 5, back: 3 }), 20)
    expect(after.chest).toBeGreaterThan(before.chest)
    expect(after.back).toBe(before.back)
    expect(muscleOf(0)).toBe(0)
    expect(muscleOf(12)).toBe(1)
  })
  it('shows no rank as a beginner, not as an error', () => {
    expect(shapeOf({}, null, null).chest).toBe(0)
  })
  it('widens arms with muscle and the waist with fat', () => {
    const f = (score, fat) => figureOf(shapeOf({}, ranks(Object.fromEntries(Object.keys(GROUPS).map(g => [g, score]))), fat), 'male')
    expect(f(8, 15).arm).toBeGreaterThan(f(1, 15).arm * 1.4)
    expect(f(3, 35).waist).toBeGreaterThan(f(3, 10).waist * 1.5)
    expect(f(8, 10).shoulder).toBeGreaterThan(f(8, 10).waist * 1.7)
  })
  it('draws a limb without holes even when one end swallows the other', () => {
    expect(limb(0, 0, 40, 0, 10, 5)).not.toMatch(/NaN/)
  })
})
