// node --test cloudflare/dia-chi-cu.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import worker from './dia-chi-cu.js'

const OLD = 'https://old.example.workers.dev'
const run = async (path, init) => {
  const calls = [], real = globalThis.fetch
  globalThis.fetch = async (url, opts) => { calls.push({ url, ...opts }); return new Response('ok') }
  try { return { res: await worker.fetch(new Request(OLD + path, init)), calls } } finally { globalThis.fetch = real }
}

test('serves the app from GitHub Pages, path and query kept', async () => {
  assert.equal((await run('/')).calls[0].url, 'https://huymapbuon.github.io/gymrat/')
  assert.equal((await run('/assets/a.js?v=2')).calls[0].url, 'https://huymapbuon.github.io/gymrat/assets/a.js?v=2')
})
test('the session cookie stays here, a range request goes through', async () => {
  const { calls } = await run('/x.mp4', { headers: { cookie: 'gym_session=abc', range: 'bytes=0-1' } })
  assert.equal(calls[0].headers.get('cookie'), null)
  assert.equal(calls[0].headers.get('range'), 'bytes=0-1')
})
test('nothing under /api and no write is passed on', async () => {
  const api = await run('/api/data', { method: 'PUT', body: '{}' }), post = await run('/', { method: 'POST', body: 'x' })
  assert.deepEqual([api.res.status, api.calls.length, post.res.status, post.calls.length], [404, 0, 405, 0])
})
