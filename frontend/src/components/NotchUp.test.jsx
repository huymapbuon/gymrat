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
  it('tells a walk on a slope as what it climbed, and a flat one by its distance', () => {
    const walk = (incline, done) => ({ start: 3000, entries: [{ id: '3666', sets: [{ min: 30, speed: 4, incline, done }] }] })
    set([], walk(12, false))
    act(() => root.render(<NotchUp />))
    set([], walk(12, true))
    expect(host.querySelector('[role=status]').textContent).toMatch(/238 m.*Bạc Liêu.*206 m.*12 m.*250 m mark/)
    act(() => vi.advanceTimersByTime(5000))
    expect(host.textContent).toBe('')
    set([], null)
    set([], walk(0, false))
    set([], walk(0, true))
    expect(host.querySelector('[role=status]').textContent).toMatch(/30 min.*2 km/)
    act(() => vi.advanceTimersByTime(5000))
    set([], { start: 4000, entries: [] })
    set([], { start: 4000, entries: [{ id: '3666', sets: [{ min: 300, km: 31, done: true }] }] })
    expect(host.querySelector('[role=status]').textContent).toMatch(/made it to Binh Duong.*64 km.*My Tho/)
  })
})
