import { expect, it } from 'vitest'
import { trophiesOf } from './trophies.ts'
import { GROUPS } from './gym-rank.ts'
import { STANDARDS } from './strength-level.js'

const day = Date.UTC(2026, 11, 20, 10)
const S = workouts => ({ unit: 'kg', sex: 'male', bodyweight: [{ d: '2026-12-20', t: day, w: 75 }], workouts })
const wo = (...entries) => ({ id: 'w', d: '2026-12-20', start: day, end: day + 36e5, entries })
const bench = { id: '0025', target: { id: '0025', sets: 1, reps: 5 }, sets: [{ w: 60, r: 5, done: true }] }
const walk = { id: '3666', target: { id: '3666', mode: 'cardio' }, sets: [{ min: 30, km: 2.5, done: true }] }

it('counts nothing for an empty log, and every medal in the total', () => {
  const t = trophiesOf(S([]))
  expect(t.got).toBe(0)
  expect(t.muscles).toHaveLength(Object.keys(GROUPS).length)
  expect(t.lifts).toHaveLength(Object.keys(STANDARDS).length)
  expect(t.total).toBe(t.muscles.length + t.lifts.length + t.plates.length + 3)
  expect(t.plates.map(p => p.lift)).toContain('dbBench')
  expect(t.plates.map(p => p.lift)).not.toContain('latPulldown')
})
it('a 60 kg bench wins its lift, its muscle and the first plate; a flat walk two of the three', () => {
  const t = trophiesOf(S([wo(bench, walk)]))
  expect(t.got).toBe(5)
  expect(t.lifts[0]).toMatchObject({ lift: 'bench', id: '0025' })
  expect(t.plates[0].mark.level).toBe(1)
})
it('the plate counts without a weigh-in, the rank does not', () => {
  expect(trophiesOf({ ...S([wo(bench)]), bodyweight: [] }).got).toBe(1)
})
