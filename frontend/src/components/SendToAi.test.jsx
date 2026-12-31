// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { DEF, useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { sendToAiSheet } from './SendToAi.jsx'
import { EXDB } from '../lib/exercises-data.js'

const bench = EXDB.find(e => e.eq === 'barbell').id
const w = { id: 'w1', d: '2026-12-30', start: 1, end: 3600001, name: 'Push', entries: [{ id: bench, target: { mode: 'reps' }, sets: [{ w: 80, r: 5, done: true }] }] }
const CHAT = 'https://gemini.google.com/app/abc123'
let root, host, toast, followed

const open = (aiChat) => {
  useStore.setState({ S: { ...JSON.parse(JSON.stringify(DEF)), unit: 'kg', workouts: [w], ...(aiChat ? { aiChat } : {}) } })
  sendToAiSheet(w)
  const sheet = useUI.getState().sheets.at(-1)
  root = createRoot(host)
  act(() => root.render(sheet.render(() => {})))
}
const button = text => [...host.querySelectorAll('button')].find(b => b.textContent.trim() === text)
const type = v => act(() => {
  const i = host.querySelector('input')
  Object.getOwnPropertyDescriptor(i.constructor.prototype, 'value').set.call(i, v)
  i.dispatchEvent(new Event('input', { bubbles: true }))
})

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  document.body.innerHTML = ''
  host = document.body.appendChild(document.createElement('div'))
  toast = vi.fn()
  useUI.setState({ sheets: [], toast })
})
afterEach(() => { act(() => root.unmount()); vi.unstubAllGlobals(); delete document.execCommand })

it('asks for the conversation once and keeps it', () => {
  open()
  expect(host.querySelector('a')).toBeNull()
  type('https://gemini.google.com/share/x')
  act(() => button('Save').click())
  expect(host.querySelector('[role="alert"]').textContent).toContain('share link')
  expect(useStore.getState().S.aiChat).toBeUndefined()
  type(CHAT)
  act(() => button('Save').click())
  expect(useStore.getState().S.aiChat).toBe(CHAT)
  expect(host.querySelector('a').getAttribute('href')).toBe(CHAT)
})

it('copies before the link is followed', () => {
  let copied = ''
  document.execCommand = () => { copied = document.querySelector('body > textarea').value; return true }
  open(CHAT)
  document.addEventListener('click', e => { followed = !e.defaultPrevented; e.preventDefault() }, { once: true })
  const click = new MouseEvent('click', { bubbles: true, cancelable: true })
  act(() => { host.querySelector('a').dispatchEvent(click) })
  expect(copied).toContain('80 kg × 5')
  expect(followed).toBe(true)
})

it('stays here and says so when nothing could be copied', async () => {
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: () => Promise.reject(new Error('no')) } })
  document.execCommand = () => false
  open(CHAT)
  document.addEventListener('click', e => { followed = !e.defaultPrevented; e.preventDefault() }, { once: true })
  const click = new MouseEvent('click', { bubbles: true, cancelable: true })
  await act(async () => { host.querySelector('a').dispatchEvent(click) })
  expect(followed).toBe(false)
  expect(toast).toHaveBeenCalledWith('Could not copy')
})

it('shares the text through the share sheet', async () => {
  const share = vi.fn(() => Promise.resolve())
  vi.stubGlobal('navigator', { ...navigator, share })
  open()
  await act(async () => { button('Pick an app to share to').click() })
  expect(share.mock.calls[0][0].text).toContain('80 kg × 5')
})

it('never links to an address a restored backup made up', () => {
  open('javascript:alert(1)')
  expect(host.querySelector('a')).toBeNull()
})

it('forgets the conversation', () => {
  open(CHAT)
  act(() => button('Change conversation').click())
  type('')
  act(() => button('Save').click())
  expect(useStore.getState().S.aiChat).toBeUndefined()
})
