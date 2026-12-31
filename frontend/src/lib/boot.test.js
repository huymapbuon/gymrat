import { expect, it } from 'vitest'
import { bootWait } from './boot.js'

it('lets the lifters finish their poses before it goes', () => {
  expect(bootWait(100, false)).toBe(1150)
  expect(bootWait(1300, false)).toBe(0)
})

it('goes while a pose is held, and waits out the move once they hit it again', () => {
  expect(bootWait(1700, false)).toBe(850)
  expect(bootWait(1700 + 300, false)).toBe(550)
  expect(bootWait(1700 + 900, false)).toBe(0)
  expect(bootWait(1700 + 1600 * 3 + 800, false)).toBe(50)
})

it('goes at once with reduced motion or no timing to read', () => {
  expect(bootWait(300, true)).toBe(0)
  expect(bootWait(NaN, false)).toBe(0)
  expect(bootWait(-Infinity, false)).toBe(0)
})
