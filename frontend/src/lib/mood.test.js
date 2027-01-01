import { describe, it, expect } from 'vitest'
import { moodOf, MOOD_TEXT } from './mood.ts'

const now = new Date(2026, 11, 16, 15, 0), at = (daysAgo, h = 10) => new Date(2026, 11, 16 - daysAgo, h, 0).getTime()
const done = n => Array.from({ length: n }, () => ({ w: 60, r: 8, done: true }))
const workout = (daysAgo, id, more = {}) => ({ id: 'w' + daysAgo, start: at(daysAgo), end: at(daysAgo) + 36e5, d: '2026-12-' + (16 - daysAgo), entries: [{ id, sets: done(5) }], ...more })
const squat = '0043', bench = '0025'
const clock = h => new Date(2026, 11, 16, h, 0)

describe('the lifter\'s mood', () => {
  it('has none on an empty log in the afternoon', () => expect(moodOf({}, now)).toBeNull())
  it('puts a workout in progress above the clock', () => {
    expect(moodOf({ active: {} }, clock(23))).toBe('train')
    expect(moodOf({}, clock(23))).toBe('sleep')
    expect(moodOf({}, clock(4))).toBe('sleep')
  })
  it('knows a workout today, and a record in it', () => {
    expect(moodOf({ workouts: [workout(0, bench)] }, now)).toBe('pumped')
    expect(moodOf({ workouts: [workout(0, bench, { prs: [bench] })] }, now)).toBe('proud')
  })
  it('feels legs for two days, and not after a chest day', () => {
    expect(moodOf({ workouts: [workout(1, squat)] }, now)).toBe('sore')
    expect(moodOf({ workouts: [workout(2, squat)] }, now)).toBe('sore')
    expect(moodOf({ workouts: [workout(3, squat)] }, now)).toBeNull()
    expect(moodOf({ workouts: [workout(1, bench)] }, now)).toBeNull()
  })
  it('misses you after five days, unless the day is excused', () => {
    expect(moodOf({ workouts: [workout(4, bench)] }, now)).toBeNull()
    expect(moodOf({ workouts: [workout(5, bench)] }, now)).toBe('miss')
    expect(moodOf({ workouts: [workout(5, bench)], dayNotes: { '2026-12-14': { tag: 'sick', _ts: 1 } } }, now)).toBeNull()
  })
  it('gets hungry at meal times and hears music in headphones', () => {
    expect(moodOf({}, clock(12))).toBe('hungry')
    expect(moodOf({ lifter: { extra: 'headphones' } }, now)).toBe('music')
    expect(Object.keys(MOOD_TEXT)).toHaveLength(8)
  })
})
