import { describe, it, expect } from 'vitest'
import { tierStarts, scoreOf, rankFor, rankName, rankTable, rankOfLift, gymRanks, TIERS } from './gym-rank.js'
import { STANDARDS } from './strength-level.js'

const bench = STANDARDS.bench.m   // 0.5, 0.75, 1, 1.5, 2

describe('gym ranks', () => {
  it('every lift has ten tiers that only go up', () => {
    for (const { m, f } of Object.values(STANDARDS)) for (const th of [m, f]) {
      const s = tierStarts(th)
      expect(s).toHaveLength(TIERS.length)
      s.slice(1).forEach((x, i) => expect(x).toBeGreaterThan(s[i]))
    }
  })
  it('names the tier and the division', () => {
    const at = r => rankName(rankFor(scoreOf(r, bench)))
    expect(at(0)).toBe('Iron IV')
    expect(at(0.5)).toBe('Bronze IV')
    expect(at(0.875)).toBe('Gold IV')
    expect(at(0.99)).toBe('Gold I')
    expect(at(1)).toBe('Platinum IV')
    expect(at(1.8)).toBe('Master')
    expect(at(2)).toBe('Grandmaster')
    expect(at(9)).toBe('Challenger')
  })
  it('keeps LP between 0 and 99, and never drops as the lift goes up', () => {
    let last = -1
    for (let r = 0; r < 3; r += 0.003) {
      const s = scoreOf(r, bench), k = rankFor(s)
      expect(k.lp).toBeGreaterThanOrEqual(0)
      expect(k.lp).toBeLessThanOrEqual(99)
      expect(s).toBeGreaterThanOrEqual(last)
      last = s
    }
  })
  it('the table and the calculator agree', () => {
    for (const row of rankTable('bench', 94, { sex: 'male' })) expect(rankOfLift('bench', row.weight, 94, { sex: 'male' }).tier).toBe(row.tier)
  })
  it('averages the lifts it has, and needs a weigh-in', () => {
    const t = Date.parse('2026-12-20T12:00:00')
    const w = (id, kg) => ({ id, target: { mode: 'reps' }, sets: [{ w: kg, r: 1, done: true }] })
    const S = { unit: 'kg', workouts: [{ id: 'a', d: '2026-12-20', start: t, end: t + 1, entries: [w('0025', 100), w('0043', 125)] }], bodyweight: [{ d: '2026-12-20', t, w: 100 }] }
    const r = gymRanks(S)
    expect(r.counted).toBe(2)
    expect(r.lifts.map(l => [l.lift, rankName(l.rank)])).toEqual([['bench', 'Platinum IV'], ['squat', 'Silver IV']])
    expect(r.overall.tier).toBe('gold')
    expect(gymRanks({ ...S, bodyweight: [] })).toBe(null)
  })
})
