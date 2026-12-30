// @vitest-environment happy-dom
// The static build's optional sync: signing in and out never costs this device its own log.
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = { unit: 'kg', _ts: 5, workouts: [{ id: 'a', d: '2026-12-01', start: 1, end: 2, entries: [] }], routines: [], bodyweight: [] }
let server, calls

const boot = async () => {
  vi.resetModules()
  const { useStore } = await import('./useStore.js')
  await useStore.getState().boot()
  return useStore
}
const ids = store => store.getState().S.workouts.map(w => w.id)

beforeEach(() => {
  vi.stubEnv('VITE_LOCAL', '1')
  vi.stubEnv('VITE_SYNC_URL', 'https://sync.example/')
  localStorage.clear()
  localStorage.setItem('gym_state_v1', JSON.stringify(state))
  server = { state: null, rev: 0 }
  calls = []
  vi.stubGlobal('fetch', async (url, init = {}) => {
    const path = url.replace('https://sync.example', '')
    calls.push([init.method || 'GET', url, init.headers?.Authorization])
    const answer = b => new Response(JSON.stringify(b), { status: 200 })
    if (path === '/api/data' && init.method === 'PUT') {
      const raw = typeof init.body === 'string' ? init.body : await new Response(new Blob([init.body]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
      server = { state: JSON.parse(raw).state, rev: server.rev + 1 }
      return answer({ ok: true, rev: server.rev, wid: 'w' + server.rev })
    }
    if (path === '/api/data') return answer(server)
    return answer({ ok: true })
  })
})

describe('sync in the static build', () => {
  it('asks nobody while it is off', async () => {
    const store = await boot()
    expect(ids(store)).toEqual(['a'])
    expect(store.getState().isGuest()).toBe(true)
    expect(calls).toEqual([])
  })

  it('takes the log of an account from the old server version along into the new one', async () => {
    localStorage.setItem('gym_owner', 'old')
    localStorage.setItem('gym_user', '{"id":"old","name":"Old"}')
    const store = await boot()
    expect(store.getState().user).toBe(null)
    await store.getState().joinCloud({ user: { id: 'new', name: 'New' }, token: 'tok' }, () => true)
    expect(ids(store)).toEqual(['a'])
    expect(server.state.workouts.map(w => w.id)).toEqual(['a'])
    expect(calls.every(([, url, auth]) => url.startsWith('https://sync.example/api/') && auth === 'Bearer tok')).toBe(true)
  })

  it('keeps the log on the device when it is turned off, and stays off', async () => {
    let store = await boot()
    await store.getState().joinCloud({ user: { id: 'u', name: 'U' }, token: 'tok' }, () => true)
    await store.getState().leaveCloud()
    expect(ids(store)).toEqual(['a'])
    store = await boot()
    expect(ids(store)).toEqual(['a'])
    expect([store.getState().user, localStorage.getItem('gym_cloud_token'), localStorage.getItem('gym_owner')]).toEqual([null, null, null])
  })

  it('never calls a route the sync server lacks', async () => {
    await boot()
    const { api } = await import('../lib/api.js')
    await expect(api('/api/push/public-key')).rejects.toMatchObject({ status: 404 })
    expect(calls).toEqual([])
  })
})
