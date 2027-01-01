import { describe, expect, it } from 'vitest'
import { DISHES, TRAPS } from './meals-data.ts'
import { hasPicture } from '../components/DishArt.jsx'
import { asOrdered, dishTier, dishesIn, kcalText, mapsUrl, pickDish, spread, tierOf } from './meals.ts'

const by = id => DISHES.find(d => d.id === id)

describe('dish data', () => {
  it('has about a hundred dishes, each once, drinks among them', () => {
    expect(DISHES.length).toBeGreaterThanOrEqual(100)
    expect(new Set(DISHES.map(d => d.id)).size).toBe(DISHES.length)
    expect(new Set(DISHES.map(d => d.name)).size).toBe(DISHES.length)
    expect(dishesIn('drink').length).toBeGreaterThanOrEqual(20)
    expect(dishesIn('food').length + dishesIn('drink').length).toBe(DISHES.length)
  })
  it.each(dishesIn('food').map(d => [d.id, d]))('%s: kcal agree with the macros, before and after the order', (_, d) => {
    for (const [k, p, f, c] of [d.base, asOrdered(d)]) expect(Math.abs(p * 4 + f * 9 + c * 4 - k)).toBeLessThan(Math.max(10, k * .12))
  })
  it.each(DISHES.map(d => [d.id, d]))('%s is worth suggesting once ordered that way', (_, d) => {
    expect(dishTier(d)).not.toBe('heavy')
    expect(d.tweaks.length).toBeGreaterThan(0)
  })
  it('has a picture for every dish, none like another in the same group', () => {
    for (const d of DISHES) for (const name of d.art.split(' ').slice(1)) expect(hasPicture(name), `${d.id}: ${name}`).toBe(true)
    expect(new Set(DISHES.map(d => d.group + d.art + d.tint)).size).toBe(DISHES.length)
  })
  it.each(TRAPS.map(d => [d.name, d]))('%s is a trap', (_, d) => expect(tierOf(d.base, d.group)).toBe('heavy'))
})

describe('tiers', () => {
  it('a meal needs protein, little fat and a sane size', () => {
    expect(tierOf([400, 35, 10, 40], 'rice')).toBe('lean')
    expect(tierOf([400, 35, 10, 40], 'rice', true)).toBe('ok')
    expect(tierOf([400, 26, 14, 40], 'soup')).toBe('ok')
    expect(tierOf([400, 15, 5, 70], 'soup')).toBe('heavy')
    expect(tierOf([900, 80, 20, 90], 'rice')).toBe('heavy')
  })
  it('a dish to share may be small, a drink goes by its kcal', () => {
    expect(tierOf([95, 17, 1, 5], 'protein')).toBe('lean')
    expect(tierOf([134, 12, 9, 1], 'light')).toBe('ok')
    expect([5, 80, 269].map(k => tierOf([k, 0, 0, 0], 'drink'))).toEqual(['lean', 'ok', 'heavy'])
  })
  it('does not call a dish lean when sources disagree', () => {
    expect(dishTier(by('bun-cha'))).toBe('ok')
    expect(dishTier(by('mien-ga'))).toBe('ok')
  })
})

it('keeps to the filter and does not come back to a dish just shown', () => {
  for (const f of ['food', 'vn', 'th', 'jp', 'in', 'west', 'soup', 'rice', 'protein', 'light', 'drink']) {
    const seen = []
    for (let i = 0; i < 60; i++) {
      const d = pickDish(f, seen)
      expect(dishesIn(f)).toContain(d)
      expect(seen.slice(-3)).not.toContain(d.id)
      seen.push(d.id)
    }
  }
})
it('splits the food by cuisine, drinks apart', () => {
  const cuisines = ['vn', 'th', 'jp', 'in', 'west'].map(dishesIn)
  for (const c of cuisines) expect(c.length).toBeGreaterThanOrEqual(7)
  expect(cuisines.flat().length).toBe(dishesIn('food').length)
  expect(cuisines.flat().some(d => d.group === 'drink')).toBe(false)
})
it('looks for a place by the dish, or by what to look for, and sends no position', () => {
  const query = id => new URL(mapsUrl(by(id))).searchParams.get('query')
  expect(['goi-cuon', 'bo-luc-lac', 'com-bo-nam', 'tom-hap', 'sushi-tom', 'dal'].map(query))
    .toEqual(['Gỏi cuốn tôm thịt', 'Bò lúc lắc', 'quán cơm', 'Tôm hấp', 'sushi', 'nhà hàng Ấn Độ'])
  for (const d of dishesIn('food')) expect([...new URL(mapsUrl(d)).searchParams.keys()]).toEqual(['api', 'query'])
})
it('shows a range, or a bound for next to nothing', () => {
  expect(spread(389, 50)).toEqual([300, 450])
  expect([5, 20, 80, 389].map(kcalText)).toEqual(['< 10 kcal', '~20 kcal', '60–100 kcal', '300–450 kcal'])
})
