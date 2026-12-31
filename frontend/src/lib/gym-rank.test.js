import { describe, it, expect } from 'vitest'
import { tierStarts, scoreOf, rankFor, rankName, rankTable, rankOfLift, gymRanks, rankUps, nextRank, tierFor, DIVISIONS, GROUPS, TIERS } from './gym-rank.ts'
import { STANDARDS } from './strength-level.js'

const bench = STANDARDS.bench.m   // 0.5, 0.75, 1, 1.5, 2

describe('gym ranks', () => {
  it('every lift has eleven tiers that only go up', () => {
    for (const { m, f } of Object.values(STANDARDS)) for (const th of [m, f]) {
      const s = tierStarts(th)
      expect(s).toHaveLength(TIERS.length)
      s.slice(1).forEach((x, i) => expect(x).toBeGreaterThan(s[i]))
    }
  })
  it('names the tier and the division', () => {
    const at = r => rankName(rankFor(scoreOf(r, bench)))
    expect(at(0)).toBe('Wood I')
    expect(at(0.499)).toBe('Wood V')
    expect(at(0.5)).toBe('Iron I')
    expect(at(0.75)).toBe('Silver I')
    expect(at(0.99)).toBe('Gold V')
    expect(at(1)).toBe('Platinum I')
    expect(at(1.5)).toBe('Ruby I')
    expect(at(1.99)).toBe('Diamond V')
    expect(at(2)).toBe('Challenger')
  })
  it('climbs I to V in every tier before the next one starts', () => {
    const seen = []
    for (let r = 0; r < 2.1; r += 0.001) { const n = rankName(rankFor(scoreOf(r, bench))); if (seen.at(-1) !== n) seen.push(n) }
    const names = TIERS.slice(0, -1).map(t => t[0].toUpperCase() + t.slice(1))
    expect(seen).toEqual([...names.flatMap(t => DIVISIONS.map(d => `${t} ${d}`)), 'Challenger'])
  })
  it('Challenger is points only, 100 for every 10% more', () => {
    const lp = r => rankFor(scoreOf(r, bench)).lp
    expect([lp(2), lp(2.2), lp(3)]).toEqual([0, 100, 500])
  })
  it('keeps LP between 0 and 99, and never drops as the lift goes up', () => {
    let last = -1
    for (let r = 0; r < 3; r += 0.003) {
      const s = scoreOf(r, bench), k = rankFor(s)
      expect(k.lp).toBeGreaterThanOrEqual(0)
      if (k.division) expect(k.lp).toBeLessThanOrEqual(99)
      expect(s).toBeGreaterThanOrEqual(last)
      last = s
    }
  })
  it('the table and the calculator agree', () => {
    const at = kg => rankOfLift('bench', kg, 94, { sex: 'male' })
    for (const row of rankTable('bench', 94, { sex: 'male' })) {
      expect(at(row.weight).tier).toBe(row.tier)
      row.levels.forEach((kg, i) => expect(at(kg)).toMatchObject({ tier: row.tier, division: DIVISIONS[i] }))
    }
  })
  it('averages the lifts it has, and needs a weigh-in', () => {
    const t = Date.parse('2026-12-20T12:00:00')
    const w = (id, kg) => ({ id, target: { mode: 'reps' }, sets: [{ w: kg, r: 1, done: true }] })
    const S = { unit: 'kg', workouts: [{ id: 'a', d: '2026-12-20', start: t, end: t + 1, entries: [w('0025', 100), w('0043', 125)] }], bodyweight: [{ d: '2026-12-20', t, w: 100 }] }
    const r = gymRanks(S)
    expect(r.counted).toBe(2)
    expect(r.lifts.map(l => [l.lift, rankName(l.rank)])).toEqual([['bench', 'Platinum I'], ['squat', 'Silver I']])
    expect(r.overall.tier).toBe('gold')
    expect(gymRanks({ ...S, bodyweight: [] })).toBe(null)
    // a muscle group is its best lift
    expect(r.groups.find(g => g.group === 'chest').best.lift).toBe('bench')
    expect(r.groups.find(g => g.group === 'back').best).toBe(null)
    // what the next step asks for, and what counts as moving up
    const n = nextRank(r.lifts[0])
    expect([rankName(n.rank), n.weight]).toEqual(['Platinum II', 103.5])
    expect(rankUps(null, r).map(l => l.lift)).toEqual(['bench', 'squat'])
    expect(rankUps(r, r)).toEqual([])
    const more = gymRanks({ ...S, workouts: [...S.workouts, { id: 'b', d: '2026-12-21', start: t + 9e7, end: t + 9e7 + 1, entries: [w('0025', 107.5)] }] })
    expect(rankUps(r, more).map(l => l.lift)).toEqual(['bench'])
  })
  it('every graded lift belongs to exactly one muscle group', () => {
    expect(Object.values(GROUPS).flatMap(g => g.lifts).sort()).toEqual(Object.keys(STANDARDS).sort())
  })
})

describe('the overall rank', () => {
  const t = Date.parse('2026-12-20T12:00:00')
  const S = (...lifts) => ({ unit: 'kg', bodyweight: [{ d: '2026-12-20', t, w: 100 }], workouts: [{ id: 'a', d: '2026-12-20', start: t, end: t + 1,
    entries: lifts.map(([id, kg]) => ({ id, target: { mode: 'reps' }, sets: [{ w: kg, r: 1, done: true }] })) }] })
  it('one freak lift does not carry the rest to Challenger', () => {
    expect(gymRanks(S(['0025', 400], ['0043', 150])).overall.tier).toBe('sapphire')
  })
  it('counts points once every lift is a Challenger', () => {
    expect(gymRanks(S(['0025', 220], ['0043', 275])).overall).toMatchObject({ tier: 'challenger', lp: 50 })
  })
})

describe('the colour of an exercise without a standard', () => {
  const ranks = { overall: { tier: 'gold' }, groups: [{ group: 'chest', best: { rank: { tier: 'ruby' } } }, { group: 'back', best: null }] }
  it("is its muscle's tier, then the overall one, then Wood", () => {
    expect(tierFor(ranks, 'pectorals')).toBe('ruby')
    expect(tierFor(ranks, 'lats')).toBe('gold')
    expect(tierFor(ranks, 'abs')).toBe('gold')
    expect(tierFor(null, 'pectorals')).toBe('wood')
  })
})
