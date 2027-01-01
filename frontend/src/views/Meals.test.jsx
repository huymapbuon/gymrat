// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import Meals from './Meals.jsx'
import { DISHES } from '../lib/meals-data.ts'
import { dishesIn, mapsUrl } from '../lib/meals.ts'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let root, box
const shown = () => DISHES.find(d => d.name === box.querySelector('.meal-name').textContent)
const click = async el => { await act(async () => el.click()); await act(async () => vi.advanceTimersByTime(5000)) }
beforeEach(async () => {
  vi.useFakeTimers()
  box = document.body.appendChild(document.createElement('div'))
  root = createRoot(box)
  await act(async () => root.render(<MemoryRouter><Meals /></MemoryRouter>))
})
afterEach(async () => { await act(async () => root.unmount()); box.remove(); vi.useRealTimers() })

it('suggests one dish with the line to say, and lists every food', () => {
  expect(shown().group).not.toBe('drink')
  expect(box.querySelector('.meal-say').textContent).toContain(shown().order)
  expect(box.querySelectorAll('.meal-row').length).toBe(dishesIn('food').length)
})
it('suggests another dish, and the strip stops on it', async () => {
  const before = shown()
  await click(box.querySelector('.btn.primary'))
  expect(shown()).not.toBe(before)
  expect(box.querySelectorAll('.reel-tile')[34].textContent).toBe(shown().name)
  expect(box.querySelector('.meal').className).not.toContain('spin')
})
it('spins from the dish on screen and names the next one only when it stops', async () => {
  const names = () => [...box.querySelectorAll('.reel-tile')].map(e => e.textContent)
  for (let i = 0; i < 4; i++) {
    const before = shown(), was = names()
    await act(async () => box.querySelector('.btn.primary').click())
    expect(names().slice(0, 5)).toEqual(was.slice(32))
    expect(names()[2]).toBe(before.name)
    expect(shown()).toBe(before)
    await act(async () => vi.advanceTimersByTime(5000))
    expect(shown().name).toBe(names()[34])
    names().forEach((n, k, all) => k && expect(n).not.toBe(all[k - 1]))
  }
})
it('shows the dish at once when the spin is skipped', async () => {
  const before = shown()
  const tap = () => act(async () => box.querySelector('.btn.primary').click())
  await tap()
  expect(shown()).toBe(before)
  await tap()
  expect(shown().name).toBe(box.querySelectorAll('.reel-tile')[34].textContent)
  expect(box.querySelector('.meal').className).not.toContain('spin')
})
it('keeps to drinks once they are chosen', async () => {
  await click([...box.querySelectorAll('.chip')][1])
  for (let i = 0; i < 5; i++) { expect(shown().group).toBe('drink'); await click(box.querySelector('.btn.primary')) }
  expect(box.querySelectorAll('.meal-row').length).toBe(dishesIn('drink').length)
})
it('keeps to one cuisine, and opens the map for the dish on screen', async () => {
  const open = vi.spyOn(window, 'open').mockReturnValue(null)
  await click([...box.querySelectorAll('.chip')].find(c => c.textContent === 'Japanese'))
  expect(shown().from).toBe('jp')
  expect(box.querySelectorAll('.meal-row').length).toBe(dishesIn('jp').length)
  await act(async () => box.querySelectorAll('.meal-links .btn')[1].click())
  expect(open.mock.calls[0][0]).toBe(new URL(mapsUrl(shown())).href)
  open.mockRestore()
})
