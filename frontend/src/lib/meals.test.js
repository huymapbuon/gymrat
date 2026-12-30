// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { DISHES, TRAPS } from './meals-data.ts'
import { SLOTS, asOrdered, dayTotal, dishOf, dishTier, loadDay, pickDish, proteinGoal, rollDay, saveDay, spread, tierOf } from './meals.ts'

const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647

describe('dish data', () => {
  it('has unique ids', () => expect(new Set(DISHES.map(d => d.id)).size).toBe(DISHES.length))
  it.each(DISHES.map(d => [d.id, d]))('%s: kcal agree with the macros, before and after the order', (_, d) => {
    for (const [k, p, f, c] of [d.base, asOrdered(d)]) {
      expect(Math.abs(p * 4 + f * 9 + c * 4 - k) / k).toBeLessThan(.12)
    }
  })
  it.each(DISHES.map(d => [d.id, d]))('%s is worth suggesting once ordered that way', (_, d) => expect(dishTier(d)).not.toBe('heavy'))
  it.each(TRAPS.map(d => [d.name, d]))('%s is a trap', (_, d) => expect(tierOf(d.base)).toBe('heavy'))
})

describe('tiers', () => {
  it('needs protein, little fat and a sane size', () => {
    expect(tierOf([400, 35, 10, 40])).toBe('lean')
    expect(tierOf([400, 35, 10, 40], true)).toBe('ok')
    expect(tierOf([400, 26, 14, 40])).toBe('ok')
    expect(tierOf([400, 15, 5, 70])).toBe('heavy')
    expect(tierOf([900, 80, 20, 90])).toBe('heavy')
  })
  it('does not call a dish lean when sources disagree', () => {
    expect(dishTier(dishOf('bun-cha'))).toBe('ok')
    expect(dishTier(dishOf('mien-ga'))).toBe('ok')
  })
})

describe('the day', () => {
  it('never repeats a dish, never has two broths, and every dish suits its meal', () => {
    for (let n = 1; n <= 500; n++) {
      const ids = rollDay(seeded(n * 7919))
      expect(new Set(ids).size).toBe(3)
      expect(ids.filter(id => dishOf(id).soup).length).toBeLessThanOrEqual(1)
      ids.forEach((id, i) => expect(dishOf(id).slots).toContain(i + 1))
    }
  })
  it('swaps one meal for a different dish', () => {
    for (let n = 1; n <= 200; n++) {
      const day = rollDay(seeded(n * 31))
      for (const s of SLOTS) expect(day).not.toContain(pickDish(s, day, seeded(n)))
    }
  })
  it('adds up', () => expect(dayTotal(['pho-tron', 'pho-tron'])).toEqual([980, 84, 18, 122]))
})

describe('remembering the day', () => {
  beforeEach(() => localStorage.clear())
  it('keeps the same dishes all day and rolls again tomorrow', () => {
    const ids = ['pho-bo', 'com-ga-luoc', 'goi-cuon']
    saveDay('2026-01-05', ids)
    expect(loadDay('2026-01-05')).toEqual(ids)
    loadDay('2026-01-06')
    expect(JSON.parse(localStorage.getItem('gymrat_meals_v1')).d).toBe('2026-01-06')
  })
  it('rolls again when what is stored is no use', () => {
    localStorage.setItem('gymrat_meals_v1', '{"d":"2026-01-05","ids":["gone","x","y"]}')
    expect(loadDay('2026-01-05').every(id => dishOf(id))).toBe(true)
  })
})

it('works out a protein goal', () => {
  expect(proteinGoal(70, null)).toBe(110)
  expect(proteinGoal(80, 70)).toBe(140)
  expect(proteinGoal(60, 65)).toBe(95)
  expect(proteinGoal(null, null)).toBe(120)
})
it('shows a range', () => expect(spread(389, 50)).toEqual([300, 450]))
