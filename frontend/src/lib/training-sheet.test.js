import { describe, it, expect } from 'vitest'
import { groupSets, remarksOf, thinned, rankOfExercise } from './training-sheet.ts'

const sets = n => Array.from({ length: n }, () => ({ w: 60, r: 8, done: true }))
const entry = (id, n) => ({ id, target: { mode: 'reps' }, sets: sets(n) })

describe('the one-page report', () => {
  it('counts sets a week and puts them in a range', () => {
    // Two weeks, 24 bench sets: 12 a week for the chest, nothing for the legs.
    const g = groupSets([{ id: 'a', entries: [entry('0025', 12)] }, { id: 'b', entries: [entry('0025', 12)] }], 14)
    expect(g.find(x => x.name === 'Chest')).toEqual({ name: 'Chest', perWeek: 12, zone: 'mid' })
    expect(g.find(x => x.name === 'Quads')).toMatchObject({ perWeek: 0, zone: 'low' })
  })
  it('counts an exercise once for a group, however many of its muscles it hits', () => {
    const back = groupSets([{ id: 'a', entries: [entry('0027', 10)] }], 7).find(x => x.name === 'Back')
    expect(back.perWeek).toBeLessThanOrEqual(10)
    expect(back.perWeek).toBeGreaterThan(0)
  })
  it('does not blow up a stretch shorter than a week', () => {
    expect(groupSets([{ id: 'a', entries: [entry('0025', 5)] }], 1)[0].perWeek).toBe(5)
  })
  it('thins a long line to seven points and keeps the last', () => {
    const pts = Array.from({ length: 40 }, (_, i) => ({ t: i, d: '' + i, y: i % 5 }))
    expect(thinned(pts)).toHaveLength(7)
    expect(thinned(pts).at(-1)).toBe(pts[39])
    expect(thinned(pts, true).every(p => p.y === 4)).toBe(true)
    expect(thinned(pts.slice(0, 5))).toHaveLength(5)
  })
  it('says what is short, what moved most and the weight', () => {
    const groups = [{ name: 'Chest', perWeek: 12, zone: 'mid' }, { name: 'Quads', perWeek: 6, zone: 'low' }, { name: 'Abs', perWeek: 2, zone: 'low' }]
    expect(remarksOf({ groups, lifts: [{ id: 'x', change: 2 }, { id: 'y', change: -5 }, { id: 'z', change: null }], weightChange: -1.2 })).toEqual([
      { kind: 'low', names: ['Abs', 'Quads'] }, { kind: 'lift', id: 'y', change: -5 }, { kind: 'weight', change: -1.2 }])
    expect(remarksOf({ groups: groups.slice(0, 1), lifts: [], weightChange: null })).toEqual([{ kind: 'even' }])
  })
  it('finds the rank of the lift an exercise counts for', () => {
    const bench = { lift: 'bench' }
    expect(rankOfExercise({ lifts: [bench] }, '0025')).toBe(bench)
    expect(rankOfExercise({ lifts: [bench] }, '0043')).toBe(null)
    expect(rankOfExercise(null, '0025')).toBe(null)
  })
})
