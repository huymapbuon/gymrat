// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import Hundred from './Hundred.jsx'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let root, box
const S = () => useStore.getState().S
const seed = over => useStore.getState().update(s => { Object.assign(s, { hundred: null, programme: null, programmes: {}, routines: [], week: {}, workouts: [], bodyweight: [{ d: '2026-12-30', w: 94 }], sex: 'male', birthYear: 1998, heightCm: 175, activity: 'moderate', ...over }) })
const render = async over => { await act(async () => seed(over)); await act(async () => root.render(<MemoryRouter><Hundred /></MemoryRouter>)) }
const click = async el => { await act(async () => el.click()) }
const button = text => [...box.querySelectorAll('button')].find(b => b.textContent.includes(text))
beforeEach(() => { box = document.body.appendChild(document.createElement('div')); root = createRoot(box) })
afterEach(async () => { await act(async () => root.unmount()); box.remove() })

it('starts a cut on the days picked and shows day 1', async () => {
  await render()
  expect(button('Start day 1')).toBeUndefined()
  await click(button('CUT'))
  await click(button('6'))
  await click(button('Start day 1'))
  expect(S().hundred).toMatchObject({ mode: 'cut', startW: 94 })
  expect(Object.keys(S().week)).toHaveLength(6)
  expect(box.querySelectorAll('.hd-board i')).toHaveLength(100)
  expect(box.querySelector('.hd-stage b').textContent).toBe('1')
})
it('asks for the numbers it needs instead of guessing calories', async () => {
  await render({ heightCm: null })
  await click(button('BULK'))
  expect(button('Enter your numbers')).toBeTruthy()
})
it('offers no cut to an underweight profile', async () => {
  await render({ bodyweight: [{ d: '2026-12-30', w: 52 }] })
  expect(button('CUT').disabled).toBe(true)
  expect(button('BULK').disabled).toBe(false)
})
it('keeps your own schedule when asked to', async () => {
  await render({ routines: [{ id: 'mine', name: 'Mine', ex: [] }], week: { 2: ['mine'] } })
  await click(button('BULK'))
  await click(button('My plan'))
  await click(button('Start day 1'))
  expect(S().week).toEqual({ 2: ['mine'] })
  expect(S().routines).toHaveLength(1)
})
// The sheets live in the app shell, so the top one is drawn on its own here.
const inSheet = async fn => {
  const el = document.body.appendChild(document.createElement('div')), r = createRoot(el)
  await act(async () => r.render(<MemoryRouter>{useUI.getState().sheets.at(-1).render(() => {})}</MemoryRouter>))
  await fn(el)
  await act(async () => r.unmount()); el.remove()
}
const label = (el, text) => [...el.querySelectorAll('button')].find(b => b.getAttribute('aria-label')?.startsWith(text))
it('moves a suggested day before the start', async () => {
  await render()
  await click(button('CUT'))
  await click(button('3'))
  await click(label(box, 'Friday'))
  await inSheet(el => click(label(el, 'Sunday')))
  await click(button('Start day 1'))
  expect(Object.keys(S().week)).toEqual(['0', '1', '3'])
})
it('moves a day and adds a workout of your own while it runs', async () => {
  await render()
  await click(button('CUT'))
  await click(button('3'))
  await click(button('Start day 1'))
  await click(label(box, 'Monday'))
  await inSheet(el => click(label(el, 'Tuesday')))
  expect(Object.keys(S().week)).toEqual(['2', '3', '5'])
  await click(label(box, 'Sunday'))
  await inSheet(el => click([...el.querySelectorAll('.menu-item')].find(x => x.textContent.includes('Make a new workout'))))
  expect(S().routines.find(r => r.id === S().week[0][0])).toMatchObject({ folder: '100 ngày cut', ex: [] })
})
