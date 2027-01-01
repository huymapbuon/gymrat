import { describe, it, expect } from 'vitest'
import { bodyFatOf, bodyTypeOf, buildOf, lookOf, muscleOf, shapeOf, HAIRS } from './lifter.ts'
import { GROUPS } from './gym-rank.ts'

const ranks = scores => ({ groups: Object.keys(GROUPS).map(group => ({ group, best: scores[group] == null ? null : { score: scores[group] } })) })

describe('your lifter', () => {
  it('fills in a look that is missing or from another version', () => {
    expect(lookOf({}).hair).toBe('spiky')
    expect(lookOf({ sex: 'female' }).body).toBe('female')
    const l = lookOf({ lifter: { hair: 'mohawk', top: 'tee', shorts: '#3a3356' } })
    expect(HAIRS).toContain(l.hair)
    expect(l.top).toBe('tee')
    expect(l.bottom).toBe('shorts')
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
    expect(kg.pct).toBeCloseTo(27.2, 0) // Ho-Pham 2015, table 5: 26.9 at BMI 25 and age 40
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
  it('reads a belly from the waist, and calls it only when measured', () => {
    const S = { sex: 'male', heightCm: 170, unit: 'kg', bodyweight: [{ d: '2026-12-01', w: 62, t: 1 }] }
    expect(bodyTypeOf(S)).toBeNull()
    const waist = { ...S, measurements: [{ d: '2026-12-01', waist: 90 }] }
    expect(bodyFatOf(waist)).toEqual({ pct: 25.4, source: 'waist' })
    expect(bodyTypeOf(waist)).toBe('skinnyfat')
    expect(bodyTypeOf({ ...S, measurements: [{ d: '2026-12-01', bodyFat: 13 }] })).toBe('fit')
    expect(bodyTypeOf({ ...S, bodyweight: [{ d: '2026-12-01', w: 80, t: 1 }], measurements: [{ d: '2026-12-01', bodyFat: 9 }] })).toBe('shredded')
    expect(bodyTypeOf({ ...S, sex: 'female', measurements: [{ d: '2026-12-01', bodyFat: 36 }] })).toBe('skinnyfat')
    expect(bodyTypeOf({ ...S, sex: 'female', bodyweight: [{ d: '2026-12-01', w: 98, t: 1 }], measurements: [{ d: '2026-12-01', bodyFat: 43 }] })).toBe('heavy')
  })
  it('gives the Vietnamese averages it is fitted on', () => {
    const at = (sex, heightCm, w, more = {}) => bodyFatOf({ sex, heightCm, birthYear: new Date().getFullYear() - 40, unit: 'kg', bodyweight: [{ d: '2026-12-01', w, t: 1 }], ...more }).pct
    expect(at('male', 165.1, 25 * 1.651 ** 2)).toBeCloseTo(26.9, 0)
    expect(at('female', 153.3, 25 * 1.533 ** 2)).toBeCloseTo(37.7, 0)
    expect(at('male', 170, 160)).toBeGreaterThan(at('male', 170, 85))
    for (const [sex, h, w, waist] of [['male', 167.1, 68.2, 90.2], ['female', 154.3, 53.6, 80.7]]) expect(Math.abs(at(sex, h, w) - at(sex, h, w, { measurements: [{ d: '2026-12-01', waist }] }))).toBeLessThan(1)
  })
  it('puts the same share of fat on the belly of the light, and all over the heavy', () => {
    const b = w => buildOf(shapeOf({ sex: 'male', heightCm: 170, unit: 'kg', bodyweight: [{ d: '2026-12-01', w, t: 1 }] }, null, 26, false), 'male')
    expect(b(60).be / b(60).ch).toBeGreaterThan(b(100).be / b(100).ch)
    expect(b(100).aw).toBeGreaterThan(b(60).aw * 1.15)
  })
  it('shows lean mass as muscle once fat is measured, ranks or not', () => {
    const S = (w, bodyFat) => ({ sex: 'male', heightCm: 170, unit: 'kg', bodyweight: [{ d: '2026-12-01', w, t: 1 }], measurements: [{ d: '2026-12-01', bodyFat }] })
    expect(shapeOf(S(75, 10), null).chest).toBeGreaterThan(shapeOf(S(62, 10), null).chest)
    expect(shapeOf(S(75, 10), ranks({ chest: 9 })).chest).toBeGreaterThan(shapeOf(S(75, 10), ranks({ chest: 2 })).chest)
  })
  it('shows no rank as a beginner, not as an error', () => {
    expect(shapeOf({}, null, null).chest).toBe(0)
  })
  it('widens arms with muscle and the waist with fat', () => {
    const f = (score, fat, body = 'male') => buildOf(shapeOf({ lifter: { body } }, ranks(Object.fromEntries(Object.keys(GROUPS).map(g => [g, score]))), fat), body)
    expect(f(8, 15).aw).toBeGreaterThan(f(1, 15).aw * 1.4)
    expect(f(3, 35).wa).toBeGreaterThan(f(3, 10).wa * 1.5)
    expect(f(8, 10).sh).toBeGreaterThan(f(8, 10).wa * 1.7)
  })
  it('shows muscle lines on the lean only, however strong the rest are', () => {
    const cut = (pct, body) => buildOf(shapeOf({ lifter: { body } }, ranks({ chest: 9, back: 9 }), pct), body).cut
    expect(cut(10, 'male')).toBe(1)
    expect(cut(16, 'male')).toBeGreaterThan(0.3)
    expect(cut(21, 'male')).toBe(0)
    expect(cut(17, 'female')).toBe(1)
    expect(cut(27, 'female')).toBe(0)
  })
})
