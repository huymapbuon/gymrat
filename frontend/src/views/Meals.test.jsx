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
it('keeps to drinks once they are chosen', async () => {
  await click([...box.querySelectorAll('.chip')].at(-1))
  for (let i = 0; i < 5; i++) { expect(shown().group).toBe('drink'); await click(box.querySelector('.btn.primary')) }
  expect(box.querySelectorAll('.meal-row').length).toBe(dishesIn('drink').length)
})
