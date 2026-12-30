import { describe, it, expect } from 'vitest'
import { bestMark, entryMark, nextMeme, plateMark, weightAt } from './plate-club.ts'

const entry = (id, w, extra = {}) => ({ id, target: { mode: 'reps', sets: 1, reps: 5 }, sets: [{ w, r: 5, done: true, ...extra }] })
const BENCH = '0025', DB_BENCH = '0289', PULLDOWN = '0150'

describe('plate club', () => {
  it('counts full plates a side on a 20 kg bar', () => {
    const at = w => plateMark({ unit: 'kg' }, BENCH, w).level
    expect([20, 40, 59, 60, 70, 99, 100, 140, 180].map(at)).toEqual([0, 0, 0, 1, 1, 1, 2, 3, 4])
  })
  it('counts 45s in pounds', () => {
    const at = w => plateMark({ unit: 'lb' }, BENCH, w).level
    expect([45, 134, 135, 225, 315].map(at)).toEqual([0, 0, 1, 2, 3])
  })
  it('follows the bar this exercise is set to', () => {
    const S = { unit: 'kg', barWeights: { [BENCH]: 10 } }
    expect(plateMark(S, BENCH, 50).level).toBe(1)
    expect(weightAt(S, BENCH, 2)).toBe(90)
  })
  it('reads dumbbells by the bell', () => {
    const at = w => plateMark({ unit: 'kg' }, DB_BENCH, w)
    expect([18, 20, 28, 30, 40].map(w => at(w).level)).toEqual([0, 1, 1, 2, 3])
    expect(at(22)).toMatchObject({ bell: true, mark: 20, next: 30 })
    const both = { ...entry(DB_BENCH, 40), target: { mode: 'reps', dbLoad: 'total' } }
    expect(entryMark({ unit: 'kg' }, both)).toMatchObject({ level: 1, load: 20 })
  })
  it('has no plates for a cable stack', () => expect(plateMark({ unit: 'kg' }, PULLDOWN, 80)).toBeNull())
  it('takes ticked sets only, and the best of the history', () => {
    expect(entryMark({ unit: 'kg' }, entry(BENCH, 60, { done: false }))).toBeNull()
    const S = { unit: 'kg', workouts: [{ entries: [entry(BENCH, 100)] }, { entries: [entry(BENCH, 60)] }] }
    expect(bestMark(S, BENCH).level).toBe(2)
    expect(bestMark(S, '0043')).toBeNull()
  })
  it('shows any meme first, then never the last one again', () => {
    const rolls = [0, 0.3, 0.6, 0.99]
    expect(rolls.map(r => nextMeme(-1, 4, () => r))).toEqual([0, 1, 2, 3])
    expect(rolls.map(r => nextMeme(1, 4, () => r))).toEqual([0, 0, 2, 3])
    expect(rolls.map(r => nextMeme(3, 4, () => r))).toEqual([0, 0, 1, 2])
  })
})
