import { describe, it, expect } from 'vitest'
import { LANDMARKS, isWalk, landmarksAt, walkOf, walkTier, walkTotals } from './walk-club.ts'

const TREADMILL = '3666', WALK = '2258', BIKE = '2138', RUN = '0685', TREAD_RUN = '2197'
const walk = (id, ...sets) => ({ id, sets: sets.map(s => ({ done: true, ...s })) })
const S = (...entries) => ({ unit: 'kg', workouts: entries.map((e, i) => ({ id: 'w' + i, d: '2026-12-0' + (i + 1), start: 1, end: 2, entries: [e] })) })

describe('what a walk adds up to', () => {
  it('4 km/h at 12 % for half an hour is 2 km and 238 m: past the second floor of the Eiffel Tower, short of its top', () => {
    const w = walkOf(walk(TREADMILL, { min: 30, speed: 4, incline: 12 }))
    expect(w.km).toBeCloseTo(2)
    expect(Math.round(w.up)).toBe(238)
    expect(landmarksAt(w.up)).toEqual({ passed: LANDMARKS[1], next: LANDMARKS[2] })
  })
  it('at 4 miles an hour it does reach the top', () => {
    expect(landmarksAt(walkOf(walk(TREADMILL, { min: 30, speed: 6.437, incline: 12 })).up).passed.name).toBe('Top of the Eiffel Tower')
  })
  it('flat walking climbs nothing, and a set not ticked counts for nothing', () => {
    expect(walkOf(walk(TREADMILL, { min: 30, speed: 5 }, { min: 30, speed: 5, incline: 10, done: false }))).toEqual({ min: 30, km: 2.5, up: 0 })
  })
  it('a typed distance wins over the speed', () => {
    expect(walkOf(walk(WALK, { min: 60, speed: 5, km: 6 })).km).toBe(6)
  })
})

describe('the walking log', () => {
  it('takes walks and the treadmill, not a bike or a run outside', () => {
    expect([TREADMILL, WALK, TREAD_RUN, BIKE, RUN].map(id => isWalk({}, { id }))).toEqual([true, true, true, false, false])
  })
  it('sums every workout and keeps the highest climb', () => {
    const t = walkTotals(S(walk(TREADMILL, { min: 30, speed: 4, incline: 12 }), walk(WALK, { min: 60, speed: 5 }), walk(BIKE, { min: 60, speed: 20 })))
    expect(t).toMatchObject({ min: 90, km: 7 })
    expect(Math.round(t.best)).toBe(238)
    expect(walkTotals(null)).toEqual({ min: 0, km: 0, up: 0, best: 0 })
  })
  it('every landmark passed is a tier', () => {
    expect(['up', 'km', 'min'].map(k => walkTier(k, 0))).toEqual(['wood', 'wood', 'wood'])
    expect(walkTier('up', 330)).toBe('gold')
    expect(walkTier('km', 42)).toBe('gold')
    expect(walkTier('min', 99999)).toBe('challenger')
  })
})
