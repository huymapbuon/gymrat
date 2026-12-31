import { expect, it } from 'vitest'
import { bootWait } from './boot.js'

it('lets the lifters finish their poses before it goes', () => {
  expect(bootWait(100, false)).toBe(1400)
  expect(bootWait(1500, false)).toBe(0)
  expect(bootWait(6200, false)).toBe(0)
})

it('goes at once with reduced motion or no timing to read', () => {
  expect(bootWait(300, true)).toBe(0)
  expect(bootWait(NaN, false)).toBe(0)
})
