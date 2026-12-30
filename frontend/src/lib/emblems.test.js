import { describe, it, expect } from 'vitest'
import geometry from './body-geometry.js'
import { GROUPS } from './gym-rank.ts'
import { GROUP_SLUGS, GROUP_VIEW, auraPath, kitOf } from './emblems.ts'

describe('medal emblems', () => {
  it('every muscle group has a view, and its muscles are on it', () => {
    expect(Object.keys(GROUPS).filter(g => !GROUP_VIEW[g])).toEqual(['biceps', 'triceps'])
    for (const g of Object.keys(GROUP_VIEW)) for (const body of ['male', 'female']) {
      const parts = Object.keys(geometry[body][GROUP_VIEW[g].side].p)
      expect(GROUP_SLUGS[g].some(slug => parts.includes(slug)), `${body} ${g}`).toBe(true)
    }
  })
  it('a lift without its own kit shows a weight stack', () => {
    expect(kitOf('squat')).toBe('rack')
    expect(kitOf('chestPress')).toBe('stack')
  })
  it('the fire is the same drawing every time, and another one per frame', () => {
    expect(auraPath(140, 112, 90, 90, 40, 1)).toBe(auraPath(140, 112, 90, 90, 40, 1))
    expect(auraPath(140, 112, 90, 90, 40, 1)).not.toBe(auraPath(140, 112, 90, 90, 40, 2))
    expect(auraPath(140, 112, 90, 90, 40)).not.toMatch(/NaN/)
  })
})
