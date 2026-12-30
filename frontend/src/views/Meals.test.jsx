// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import Meals from './Meals.jsx'
import { todayISO } from '../lib/format.ts'
import { dishOf, saveDay } from '../lib/meals.ts'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let root, box
const names = () => [...box.querySelectorAll('.meal-name')].map(n => n.textContent)
beforeEach(async () => {
  vi.useFakeTimers()
  localStorage.clear()
  saveDay(todayISO(), ['pho-bo', 'com-ga-luoc', 'goi-cuon'])
  box = document.body.appendChild(document.createElement('div'))
  root = createRoot(box)
  await act(async () => root.render(<MemoryRouter><Meals /></MemoryRouter>))
})
afterEach(async () => { await act(async () => root.unmount()); box.remove(); vi.useRealTimers() })

it('shows the three meals with the line to say', () => {
  expect(names()).toEqual(['Phở bò tái', 'Cơm gà luộc', 'Gỏi cuốn tôm thịt (4 cuốn)'])
  expect(box.textContent).toContain(dishOf('com-ga-luoc').order)
})
it('swaps one meal, leaves the others, and remembers it', async () => {
  await act(async () => box.querySelectorAll('.meal')[1].querySelector('button').click())
  await act(async () => vi.advanceTimersByTime(1500))
  const after = names()
  expect(after[0]).toBe('Phở bò tái')
  expect(after[1]).not.toBe('Cơm gà luộc')
  expect(after[2]).toBe('Gỏi cuốn tôm thịt (4 cuốn)')
  expect(dishOf(JSON.parse(localStorage.getItem('gymrat_meals_v1')).ids[1]).name).toBe(after[1])
})
