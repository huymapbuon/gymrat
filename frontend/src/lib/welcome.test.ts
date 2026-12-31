// @vitest-environment happy-dom
import { beforeEach, expect, it } from 'vitest'
import { firstOpen, markWelcomed } from './welcome.ts'

const fresh = { workouts: [], routines: [], bodyweight: [], active: null }
beforeEach(() => localStorage.clear())

it('greets a new browser once', () => {
  expect(firstOpen(fresh)).toBe(true)
  markWelcomed()
  expect(firstOpen(fresh)).toBe(false)
})

it('never stands in front of someone who already uses the app', () => {
  expect(firstOpen({ ...fresh, workouts: [{}] as never })).toBe(false)
  expect(firstOpen({ ...fresh, routines: [{}] as never })).toBe(false)
  expect(firstOpen({ ...fresh, bodyweight: [{}] as never })).toBe(false)
  expect(firstOpen({ ...fresh, active: {} })).toBe(false)
  expect(firstOpen(fresh, { offered: 1 })).toBe(false)
  expect(firstOpen(null)).toBe(false)
})
