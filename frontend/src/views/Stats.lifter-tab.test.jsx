// @vitest-environment happy-dom
// The gymrat build keeps the lifter and the medals in a tab of their own, out of the long scroll.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import Stats from './Stats.jsx'

const mocks = vi.hoisted(() => ({ S: null }))
vi.mock('../lib/local-build.js', async orig => ({ ...await orig(), LOCAL: true }))
vi.mock('../store/useStore.js', () => ({ useStore: selector => selector({ S: mocks.S }) }))
vi.mock('react-router-dom', () => ({ useNavigate: () => () => {} }))
vi.mock('../components/GymRank.jsx', () => ({ GymRankCard: () => <div data-gym-rank /> }))
vi.mock('../components/LifterSheet.jsx', () => ({ LifterCard: () => <div data-lifter /> }))

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let root, host
afterEach(() => { act(() => root.unmount()); host.remove(); window.history.replaceState(null, '', '#/') })
function mount(hash, extra) {
  window.history.replaceState(null, '', hash)
  mocks.S = { body: 'male', effort: 'none', unit: 'kg', targetW: null, bodyweight: [], routines: [], exWeights: {}, workouts: [], ...extra }
  host = document.createElement('div'); document.body.appendChild(host)
  root = createRoot(host)
  act(() => root.render(<Stats />))
}
const tab = name => [...host.querySelectorAll('.stats-index .seg button')].find(b => b.textContent === name)
const has = sel => !!host.querySelector(sel)

it('shows the lifter and the medals alone, and goes back to a part of the scroll', () => {
  mount('#/stats')
  expect(has('[data-gym-rank]') || has('[data-lifter]')).toBe(false)
  act(() => tab('Lifter').click())
  expect(has('[data-gym-rank]') && has('[data-lifter]')).toBe(true)
  expect(has('.stats-sect')).toBe(false)
  expect(window.location.hash).toBe('#/stats?section=lifter')
  act(() => tab('Body').click())
  expect(has('[data-gym-rank]')).toBe(false)
  expect(tab('Body').getAttribute('aria-pressed')).toBe('true')
  expect(window.location.hash).toBe('#/stats?section=body')
})
it('opens on it from the address', () => {
  mount('#/stats?section=lifter')
  expect(has('[data-lifter]')).toBe(true)
  expect(tab('Lifter').getAttribute('aria-pressed')).toBe('true')
})
it('is not there with the strength module off', () => {
  mount('#/stats?section=lifter', { modules: { strength: false } })
  expect(tab('Lifter')).toBeUndefined()
  expect(has('#stats-overview')).toBe(true)
})
