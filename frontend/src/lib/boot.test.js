import { expect, it } from 'vitest'
import { bootWait } from './boot.js'

it('lets the logo finish building before it goes', () => {
  expect(bootWait(100, false)).toBe(900)
  expect(bootWait(1020, false)).toBe(0)
})

it('waits for the end of a flex once the lifters are moving', () => {
  expect(bootWait(1050, false)).toBe(0)
  expect(bootWait(1050 + 300, false)).toBe(1100)
  expect(bootWait(1050 + 1400 * 3 + 1350, false)).toBe(50)
})

it('goes at once with reduced motion or no timing to read', () => {
  expect(bootWait(300, true)).toBe(0)
  expect(bootWait(NaN, false)).toBe(0)
})
