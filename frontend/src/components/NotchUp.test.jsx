// @vitest-environment happy-dom
// The kilos opened mid-workout (components/NotchUp.jsx): shown once, on the last planned set.
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { DEF, useStore } from '../store/useStore.js'
import NotchUp from './NotchUp.jsx'

const BENCH = '0025'
const entry = (w, done) => ({ id: BENCH, target: { mode: 'reps', sets: 3, reps: 8 }, planned: { sets: 3, reps: 8 }, sets: [0, 1, 2].map(i => ({ w, r: 8, done: i < done })) })
const past = w => ({ id: 'w' + w, d: '2026-12-01', start: 1, end: 2, entries: [entry(w, 3)] })
let root, host
const set = (workouts, active) => act(() => useStore.setState({ S: { ...JSON.parse(JSON.stringify(DEF)), unit: 'kg', workouts, active } }))
const live = (w, done) => ({ start: 1000, entries: [entry(w, done)] })

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.useFakeTimers()
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); host.remove(); vi.useRealTimers() })

describe('a new notch', () => {
  it('shows on the last planned set, then goes by itself', () => {
    set([past(60)], live(62.5, 2))
    act(() => root.render(<NotchUp />))
    expect(host.textContent).toBe('')
    set([past(60)], live(62.5, 3))
    expect(host.querySelector('[role=status]').textContent).toMatch(/62.5 kg.*65 kg/)
    act(() => vi.advanceTimersByTime(5000))
    expect(host.textContent).toBe('')
    set([past(60)], live(62.5, 2))
    set([past(60)], live(62.5, 3))
    expect(host.textContent).toBe('')
  })
  it('stays quiet at a weight already opened, and after a reload', () => {
    set([past(60)], live(60, 2))
    act(() => root.render(<NotchUp />))
    set([past(60)], live(60, 3))
    expect(host.textContent).toBe('')
    set([past(60)], { ...live(65, 3), start: 2000 })
    expect(host.textContent).toBe('')
  })
})
