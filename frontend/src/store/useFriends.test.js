// @vitest-environment happy-dom
import { beforeEach, expect, it, vi } from 'vitest'

let calls, friends
const load = async () => {
  vi.resetModules()
  const { useStore } = await import('./useStore.js')
  return { useStore, ...(await import('./useFriends.ts')) }
}
beforeEach(() => {
  vi.stubEnv('VITE_LOCAL', '1')
  vi.stubEnv('VITE_SYNC_URL', 'https://sync.example')
  localStorage.clear()
  localStorage.setItem('gym_cloud_token', 'tok')
  localStorage.setItem('gym_user', '{"id":"me","name":"Me"}')
  localStorage.setItem('gym_state_v1', JSON.stringify({ unit: 'kg', _ts: 5, workouts: [{ id: 'a', d: '2026-12-01', start: 1, end: 2, entries: [{ id: '0025', sets: [{ w: 50, r: 5, done: true }] }] }], routines: [], bodyweight: [] }))
  calls = []; friends = [{ id: 'f', name: 'An', since: 1, at: 2, card: null }]
  vi.stubGlobal('fetch', async (url, init = {}) => { calls.push([init.method || 'GET', url, init.headers?.Authorization]); return new Response(JSON.stringify(url.endsWith('/friends') ? { friends } : { ok: true }), { status: 200 }) })
})

it('asks the sync server even before the app has started up, and keeps the list', async () => {
  const { useStore, useFriends } = await load()
  useStore.setState({ user: { id: 'me', name: 'Me' } })
  await useFriends.getState().load()
  expect(calls).toEqual([['GET', 'https://sync.example/api/friends', 'Bearer tok']])
  expect((await load()).useFriends.getState().list.map(f => f.name)).toEqual(['An'])
})

it('sends the card once, and again only when it changed', async () => {
  const { useStore, sendCard } = await load()
  useStore.setState({ user: { id: 'me', name: 'Me' } })
  await sendCard(); await sendCard()
  expect(calls).toHaveLength(1)
  useStore.setState(s => ({ S: { ...s.S, lifter: { hair: 'bald' } } }))
  await sendCard()
  expect(calls).toHaveLength(2)
})

it('sends nothing without an account', async () => {
  const { useStore, sendCard, useFriends } = await load()
  useStore.setState({ user: null })
  await sendCard(); await useFriends.getState().load()
  expect(calls).toEqual([])
})
