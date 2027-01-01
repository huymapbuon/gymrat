import { describe, it, expect } from 'vitest'
import maps from './park-maps.json'
import { PARKS } from './parks.ts'
import { SIGHTS, marksAt } from './sights.ts'

describe('parks', () => {
  it('each has its own id and a map with a lap that closes', () => {
    expect(PARKS.map(p => p[1]).sort()).toEqual(Object.keys(maps).sort())
    for (const [, id, , , km] of PARKS) {
      const { loop } = maps[id]
      expect(km, id).toBeGreaterThan(0.2)
      expect(loop.length, id).toBeGreaterThan(7)
      expect(Math.hypot(loop[0] - loop.at(-2), loop[1] - loop.at(-1)), id).toBeLessThan(12)
    }
  })
})
describe('the 50 m marks', () => {
  it('open one sight each, until there are none left', () => {
    expect(marksAt(0)).toEqual({ n: 0, mark: 0, next: 50, left: 50, open: 0 })
    expect(marksAt(238)).toEqual({ n: 4, mark: 200, next: 250, left: 12, open: 4 })
    expect(marksAt(250)).toMatchObject({ n: 5, left: 50 })
    expect(marksAt(99999).open).toBe(SIGHTS.length)
  })
})
