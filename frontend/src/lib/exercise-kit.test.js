import { describe, it, expect } from 'vitest'
import { EXDB, EXIDX } from './exercises.ts'
import { KITS, kitFor } from './exercise-kit.ts'

const kit = id => kitFor(EXIDX[id])
const cable = n => kitFor({ n, eq: 'cable' })

describe('the kit an exercise is done with', () => {
  it('every catalogue exercise has equipment with a drawing, and every drawing is used', () => {
    const plain = EXDB.filter(e => kitFor(e) === 'plate' && !['weight plate', 'weighted'].includes(e.eq))
    expect(plain.map(e => e.eq)).toEqual([])
    expect([...new Set(EXDB.map(kitFor))].sort()).toEqual([...KITS].sort())
  })
  it('the main lifts', () => {
    expect(['0043', '0025', '0047', '0032', '0027', '1162', '1060', '0031'].map(kit)).toEqual(['rack', 'bench', 'incline', 'floor', 'floor', 'bar', 'bar', 'bar'])
    expect(['0289', '0405', '0334', '0739', '0585'].map(kit)).toEqual(['bells', 'bell', 'hand', 'sled', 'stack'])
    expect(['0150', '0861', '0201'].map(kit)).toEqual(['latbar', 'grip', 'rope'])
  })
  it('a cable exercise shows its attachment', () => {
    expect(cable('cable standing face pull')).toBe('rope')
    expect(cable('cable triceps pushdown (v bar)')).toBe('grip')
    expect(cable('cable one arm lateral raise')).toBe('handle')
    expect(cable('cable standing hip abduction v. 3')).toBe('cuff')
    expect(cable('cable curl')).toBe('straight')
  })
  it('walking has a treadmill or a shoe', () => {
    expect(['3666', '2197', '2258'].map(kit)).toEqual(['treadmill', 'treadmill', 'shoe'])
  })
  it("an exercise of one's own without known equipment gets a plate", () => {
    expect(kitFor({ n: 'my lift', eq: 'constructor' })).toBe('plate')
    expect(kitFor(null)).toBe('plate')
  })
})
