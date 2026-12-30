import { describe, it, expect } from 'vitest'
import { brush, curve, limb, lock, mirror, outline } from './ink.ts'

const nums = d => d.match(/-?\d+(\.\d+)?/g).map(Number)

describe('the pen', () => {
  it('closes an outline and keeps the corner between two runs', () => {
    const d = outline([[0, 0], [10, 0]], [[10, 10], [0, 10]])
    expect(d).toMatch(/^M0 0C.*L10 10C.*Z$/)
  })
  it('goes through its points', () => {
    expect(curve([[0, 0], [5, 8], [10, 0]])).toMatch(/ 5 8C/)
  })
  it('draws a brush line as thick as asked and pointed at the ends', () => {
    const ys = nums(brush([[0, 0], [10, 0], [20, 0]], 4)).filter((_, i) => i % 2)
    expect(Math.max(...ys)).toBeCloseTo(2, 0)
    expect(brush([[0, 0], [20, 0]], 4)).toMatch(/^M0 0C/)
    expect(brush([[0, 0], [20, 0]], 4, 0.2)).not.toMatch(/NaN/)
  })
  it('gives a limb its width on each side of the bone', () => {
    const p = limb([[0, 0, 3, 5], [0, 10, 3, 5]])
    expect(p.map(q => q[0]).sort((a, b) => a - b)).toEqual([-5, -5, 3, 3])
  })
  it('ends a lock of hair in its tip', () => {
    expect(lock(0, 0, 10, 0, 5, 30)).toContain(' 5 30Q')
    expect(mirror([[3, 4]])).toEqual([[-3, 4]])
  })
})
