import { describe, it, expect } from 'vitest'
import { EXDB } from './exercises.ts'
import { bestNotch, entryNotch } from './weight-notch.ts'

const BENCH = '0025', DB_BENCH = '0289'
const kg = { unit: 'kg' }
/** One entry: `reps` done in each set, against a plan of `sets` × `goal`. */
const entry = (w, reps, { id = BENCH, goal = 8, sets = 3, target = {}, planned = {}, ...rest } = {}) => ({
  id, target: { mode: 'reps', sets, reps: goal, ...target }, planned: { sets, reps: goal, ...planned },
  sets: reps.map(r => ({ w, r, done: true })), ...rest,
})

describe('weight notches', () => {
  it('opens a notch when every planned set gets its reps', () => {
    expect(entryNotch(kg, entry(60, [8, 8, 8]))).toEqual({ id: BENCH, mark: 60, next: 62.5, reps: 8 })
    expect(entryNotch(kg, entry(62.5, [9, 8, 8])).mark).toBe(62.5)
  })
  it('stays shut when a set is short, missing or not ticked', () => {
    expect(entryNotch(kg, entry(60, [8, 8, 7]))).toBeNull()
    expect(entryNotch(kg, entry(60, [8, 8]))).toBeNull()
    const open = entry(60, [8, 8, 8])
    open.sets[2].done = false
    expect(entryNotch(kg, open)).toBeNull()
    expect(entryNotch(kg, entry(0, [8, 8, 8]))).toBeNull()
  })
  it('a warm-up neither opens nor blocks one', () => {
    const e = entry(60, [8, 8, 8])
    e.sets.unshift({ w: 80, r: 1, done: false, warm: true, warmup: true, type: 'warmup', phase: 'warmup' })
    expect(entryNotch(kg, e).mark).toBe(60)
  })
  it('goes down to the notch below, and by 5 in pounds', () => {
    expect(entryNotch(kg, entry(61.2, [8, 8, 8]))).toMatchObject({ mark: 60, next: 62.5 })
    expect(entryNotch({ unit: 'lb' }, entry(138, [8, 8, 8]))).toMatchObject({ mark: 135, next: 140 })
  })
  it('help from an assisted machine is no weight lifted', () => {
    expect(entryNotch(kg, entry(20, [8, 8, 8], { id: EXDB.find(e => /assisted.*chin-up/.test(e.n) && e.eq === 'leverage machine').id }))).toBeNull()
  })
  it('a rep range has to reach its top', () => {
    const range = { target: { reps: 9, repsMin: 8 }, planned: { reps: 12, repsMin: 8 } }
    expect(entryNotch(kg, entry(60, [9, 9, 9], range))).toBeNull()
    expect(entryNotch(kg, entry(60, [12, 12, 12], range))).toMatchObject({ mark: 60, reps: 12 })
  })
  it('a heavy day counts at its own reps', () => {
    expect(entryNotch(kg, entry(80, [5, 5, 5], { target: { reps: 5, dup: 1 } }))).toMatchObject({ mark: 80, reps: 5 })
  })
  it('counts dumbbells by the bell', () => {
    expect(entryNotch(kg, entry(20, [8, 8, 8], { id: DB_BENCH, target: { dbLoad: 'each' } })).mark).toBe(20)
    expect(entryNotch(kg, entry(40, [8, 8, 8], { id: DB_BENCH, target: { dbLoad: 'total' } })).mark).toBe(20)
  })
  it('holds a session without a plan to the routine of today', () => {
    const e = { id: BENCH, sets: [8, 8, 8].map(r => ({ w: 60, r, done: true })) }
    expect(entryNotch(kg, e)).toBeNull()
    expect(entryNotch({ ...kg, routines: [{ id: 'r', ex: [{ id: BENCH, sets: 3, reps: 8 }] }] }, e).mark).toBe(60)
  })
  it('keeps the best of the history, sessions left out of progression aside', () => {
    const S = { ...kg, workouts: [{ entries: [entry(65, [8, 8, 8])] }, { entries: [entry(70, [8, 6, 5])] }, { entries: [entry(60, [8, 8, 8])] }, { entries: [entry(90, [8, 8, 8], { noProg: true })] }] }
    expect(bestNotch(S, BENCH)).toMatchObject({ mark: 65, next: 67.5 })
    expect(bestNotch(S, DB_BENCH)).toBeNull()
  })
})
