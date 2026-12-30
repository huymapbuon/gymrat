import { describe, it, expect } from 'vitest'
import { BONE, FLOOR, MOVES, PLATE, lengthOf, phase } from './moves.ts'

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const steps = [0, 0.25, 0.5, 0.75, 1]

describe('the exercises from the side', () => {
  it('keeps the legs their length all the way through', () => {
    for (const m of Object.values(MOVES)) for (const s of steps) {
      const p = m.pose(s)
      expect(dist(p.ankle, p.knee)).toBeCloseTo(BONE.shin, 0)
      expect(dist(p.knee, p.hip)).toBeCloseTo(BONE.thigh, 0)
    }
  })
  it('squats with the bar over the foot, down to parallel', () => {
    const xs = steps.map(s => MOVES.squat.pose(s).bar[0])
    expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(10)
    const low = MOVES.squat.pose(1)
    expect(low.hip[1]).toBeGreaterThanOrEqual(low.knee[1])
  })
  it('pulls the bar straight up from plates that stand on the floor', () => {
    const low = MOVES.deadlift.pose(1), top = MOVES.deadlift.pose(0)
    expect(low.bar[1]).toBeCloseTo(FLOOR - PLATE, 0)
    expect(Math.abs(low.bar[0] - top.bar[0])).toBeLessThan(6)
    expect(low.hip[1]).toBeLessThan(low.knee[1])
    expect(top.lean).toBeLessThan(6)
  })
  it('loops', () => {
    const m = MOVES.bench
    expect(phase(m, 0)).toBe(0)
    expect(phase(m, m.down + 0.1)).toBe(1)
    expect(phase(m, lengthOf(m) + 0.5)).toBeCloseTo(phase(m, 0.5), 6)
  })
})
