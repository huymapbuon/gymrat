// @vitest-environment happy-dom
// The bag of a finished day (components/MysteryBag.jsx): up by itself, saved on the tap, worn on request.
import React, { act } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { DEF, useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { todayISO } from '../lib/format.ts'
import { ANIME, drawItem, itemOf } from '../lib/wardrobe.ts'
import MysteryBag, { BagCard } from './MysteryBag.jsx'
import { WardrobeCard } from './Wardrobe.jsx'

vi.mock('../lib/confetti.ts', () => ({ throwPlates: async () => {} }))

const ids = ['0025', '0043'], sets = [{ w: 50, r: 8, done: true }]
const workout = n => ({ id: 'w1', d: todayISO(), start: 1, end: 2, routineId: 'r', entries: ids.slice(0, n).map(id => ({ id, sets })) })
const week = Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(d => [d, ['r']]))
// Weighing 40 kg, these lifts are enough for any clothes.
const weigh = kg => [{ d: todayISO(), w: kg }]
const set = (workouts, active = null) => act(() => useStore.setState({ S: { ...JSON.parse(JSON.stringify(DEF)), routines: [{ id: 'r', name: 'A', ex: ids.map(id => ({ id, sets: 1, reps: 8 })) }], week, workouts, active, bodyweight: weigh(40) } }))
const button = text => [...host.querySelectorAll('button')].find(b => b.textContent === text || b.getAttribute('aria-label') === text)
const S = () => useStore.getState().S
let root, host
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  act(() => useUI.setState({ bag: false }))
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); host.remove(); vi.useRealTimers() })

it('comes up after the workout that finishes the day, and dresses the lifter', () => {
  set([], { start: 1, entries: [] })
  act(() => root.render(<MysteryBag />))
  set([workout(2)])
  act(() => button('Tap to open').click())
  const id = S().bags[todayISO()].v   // saved before the show starts
  expect(itemOf(id)).not.toBeNull()
  for (let i = 0; i < 6; i++) act(() => vi.advanceTimersByTime(500))
  act(() => button('Put it on').click())
  expect(S().lifter[itemOf(id).slot]).toBe(id)
  expect(host.textContent).toBe('')
  act(() => useUI.setState({ bag: true }))
  expect(host.textContent).toBe('')   // one bag a day
})

it.each([['puts all of it on', 40], ['keeps it locked below the rank it asks for', 120]])('shows an outfit that is complete, and %s', (_, kg) => {
  const day = n => { const d = new Date(); d.setDate(d.getDate() - 20 - n); return d.toISOString().slice(0, 10) }
  const pool = Object.keys(ANIME).filter(id => !id.startsWith('magic'))
  // Everything but one piece is owned, so an anime bag holds that one; the workout id is the seed.
  const own = Object.fromEntries(pool.slice(1).map((v, i) => [day(i), { v, _ts: 1 }]))
  const id = Array.from({ length: 200 }, (_, i) => 'x' + i).find(x => drawItem(`${todayISO()}:${x}`, 'male', pool.slice(1)) === pool[0])
  set([{ ...workout(2), id }])
  act(() => useStore.setState({ S: { ...S(), bags: own, bodyweight: weigh(kg) } }))
  act(() => useUI.setState({ bag: true }))
  act(() => root.render(<MysteryBag />))
  act(() => button('Tap to open').click())
  for (let i = 0; i < 6; i++) act(() => vi.advanceTimersByTime(500))
  expect(host.textContent).toContain('Set complete')
  if (kg > 100) { expect(host.textContent).toContain('Needs Gold rank'); expect(button('Wear the set')).toBeUndefined(); return }
  act(() => button('Wear the set').click())
  expect(S().lifter).toMatchObject({ top: 'dojo-top', bottom: 'dojo-bottom', shoes: 'dojo-shoes', extra: 'dojo-extra' })
})

it('stays closed with an exercise left out, and for a workout that was imported', () => {
  set([], { start: 1, entries: [] })
  act(() => root.render(<MysteryBag />))
  set([workout(1)])
  expect(host.textContent).toBe('')
  set([])
  set([workout(2)])
  expect(host.textContent).toBe('')
})

it('waits on Home when put off', () => {
  set([], { start: 1, entries: [] })
  act(() => root.render(<Both />))
  set([workout(2)])
  act(() => button('Later').click())
  expect(S().bags).toBeUndefined()
  expect(host.querySelector('.bag-card').textContent).toContain('1 bag waiting')
})
const Both = () => { const s = useStore(x => x.S); return <><MysteryBag /><BagCard S={s} /></> }

it('counts the exercises of today on the wardrobe card', () => {
  set([workout(1)])
  act(() => root.render(<WardrobeCard S={S()} />))
  expect(host.querySelector('[role=img]').getAttribute('aria-label')).toBe('Exercises today: 1 of 2')
})
