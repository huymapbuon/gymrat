// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import Meals from './Meals.jsx'
import { DISHES } from '../lib/meals-data.ts'
import { dishesIn } from '../lib/meals.ts'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let root, box
const shown = () => DISHES.find(d => d.name === box.querySelector('.meal-name').textContent)
const click = async el => { await act(async () => el.click()); await act(async () => vi.advanceTimersByTime(2000)) }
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
  expect(box.querySelectorAll('.reel-tile')[14].textContent).toBe(shown().name)
  expect(box.querySelector('.meal').className).not.toContain('spin')
})
it('spins from the dish on screen and names the next one only when it stops', async () => {
  const names = () => [...box.querySelectorAll('.reel-tile')].map(e => e.textContent)
  for (let i = 0; i < 4; i++) {
    const before = shown(), was = names()
    await act(async () => box.querySelector('.btn.primary').click())
    expect(names().slice(0, 5)).toEqual(was.slice(12))
    expect(names()[2]).toBe(before.name)
    expect(shown()).toBe(before)
    await act(async () => vi.advanceTimersByTime(2000))
    expect(shown().name).toBe(names()[14])
    names().forEach((n, k, all) => k && expect(n).not.toBe(all[k - 1]))
  }
})
it('keeps to drinks once they are chosen', async () => {
  await click([...box.querySelectorAll('.chip')][1])
  for (let i = 0; i < 5; i++) { expect(shown().group).toBe('drink'); await click(box.querySelector('.btn.primary')) }
  expect(box.querySelectorAll('.meal-row').length).toBe(dishesIn('drink').length)
})
