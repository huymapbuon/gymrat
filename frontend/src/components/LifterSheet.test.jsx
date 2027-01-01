// @vitest-environment happy-dom
// Edit lifter (components/LifterSheet.jsx) with clothes from the blind bags on.
import React, { act } from 'react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { createRoot } from 'react-dom/client'
import { DEF, useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { lifterSheet } from './LifterSheet.jsx'

const real = useUI.getState().openSheet
const button = text => [...host.querySelectorAll('button')].find(b => b.textContent === text)
let root, host
const open = lifter => {
  useStore.setState({ S: { ...JSON.parse(JSON.stringify(DEF)), lifter, bags: Object.fromEntries(Object.values(lifter).map((v, i) => ['2026-01-0' + (i + 1), { v, _ts: 1 }])) } })
  useUI.setState({ openSheet: render => act(() => root.render(render(() => {}))) })
  lifterSheet()
}
beforeEach(() => { globalThis.IS_REACT_ACT_ENVIRONMENT = true; host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host) })
afterEach(() => { act(() => root.unmount()); host.remove(); useUI.setState({ openSheet: real }) })

it('keeps a suit on for another face, and offers it again after something else was tried', () => {
  open({ body: 'male', top: 'mechanic' })   // no rank at all: worn from before, but locked
  act(() => button('Calm').click())
  act(() => button('Hoodie').click())
  act(() => button('Gym owner and mechanic').click())
  act(() => button('Save').click())
  expect(useStore.getState().S.lifter).toMatchObject({ top: 'mechanic', face: 'calm' })
})

it.each([['female', 'magic-shoes', 'magic-bottom', 'Male'], ['female', 'maryjane.plain.pink', 'skort.plain.pink', 'Male'], ['male', 'classic', 'breeches.plain.black', 'Female']])('takes off what the other body cannot wear: %s in %s and %s', (body, shoes, bottom, to) => {
  open({ body, shoes, bottom })
  act(() => button(to).click())
  act(() => button('Save').click())
  expect(useStore.getState().S.lifter).toMatchObject({ body: to.toLowerCase(), shoes: 'classic', bottom: to === 'Male' ? 'shorts' : 'leggings' })
})
