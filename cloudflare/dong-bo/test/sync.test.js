// The Worker as it is deployed (wrangler's own bundle), run by workerd on this machine.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { gzipSync } from 'node:zlib'
import { createTestHarness } from 'wrangler'
import { newPasskey } from './authenticator.js'

const APP = 'https://huymapbuon.github.io', OLD = 'https://old.example'
const server = createTestHarness({ root: new URL('..', import.meta.url).pathname, workers: [{ configPath: './wrangler.jsonc', vars: { ORIGINS: OLD } }] })
before(() => server.listen())
after(() => server.close())

const call = async (method, route, { body, token, origin = APP, gzip } = {}) => {
  const headers = { ...(origin && { Origin: origin }), ...(token && { Authorization: 'Bearer ' + token }), ...(gzip && { 'Content-Encoding': 'gzip' }) }
  const text = body === undefined ? undefined : JSON.stringify(body)
  const r = await server.fetch(route, { method, headers, body: gzip ? gzipSync(text) : text })
  return { status: r.status, headers: r.headers, ...(await r.json().catch(() => ({}))) }
}
const register = async (name, origin = APP) => {
  const key = newPasskey(origin)
  const { cid, options } = await call('POST', '/api/register/options', { body: { name }, origin })
  const done = await call('POST', '/api/register/verify', { body: { cid, credential: key.create(options) }, origin })
  assert.equal(done.status, 200, done.error)
  return { key, cid, token: done.token, user: done.user }
}
const login = async (key, origin = APP) => {
  const { cid, options } = await call('POST', '/api/login/options', { body: {}, origin })
  return call('POST', '/api/login/verify', { body: { cid, credential: key.get(options) }, origin })
}
const workout = id => ({ id, d: '2026-12-30', start: 1, end: 2, entries: [] })

test('an account made on the phone opens on the Mac with the same passkey', async () => {
  const phone = await register('Bạn tập')
  const put = await call('PUT', '/api/data', { token: phone.token, body: { state: { _ts: 5, workouts: [workout('a')], active: { id: 'now' } }, stamped: true }, gzip: true })
  assert.deepEqual([put.status, put.rev], [200, 1])
  const mac = await login(phone.key)
  assert.equal(mac.user.id, phone.user.id)
  const got = await call('GET', '/api/data', { token: mac.token })
  assert.deepEqual(got.state.workouts.map(w => w.id), ['a'])
  assert.equal(got.state.active, undefined, 'the workout in progress stays on its device')
  assert.equal(got.state._wid, put.wid)
})

test('a write over a copy the device has not seen is refused with the current one', async () => {
  const { token } = await register('Hai máy')
  const first = await call('PUT', '/api/data', { token, body: { state: { workouts: [workout('a')] }, stamped: true } })
  const base = { baseRev: first.rev, baseWid: first.wid, stamped: true }
  assert.equal((await call('PUT', '/api/data', { token, body: { ...base, state: { workouts: [workout('a'), workout('b')] } } })).status, 200)
  const late = await call('PUT', '/api/data', { token, body: { ...base, state: { workouts: [workout('a'), workout('c')] } } })
  assert.equal(late.status, 409)
  assert.deepEqual(late.state.workouts.map(w => w.id), ['a', 'b'])
  assert.equal((await call('GET', '/api/data/rev', { token })).rev, 2)
})

test('the code in the account signs in where the passkey cannot, and a new one ends the old', async () => {
  const phone = await register('Mã dự phòng')
  const { code, passkey } = await call('GET', '/api/account/code', { token: phone.token })
  assert.match(code, /^([2-9A-Z]{4}-){4}[2-9A-Z]{4}$/)
  assert.equal(passkey, true)
  const old = await call('POST', '/api/login/code', { body: { code: ' ' + code.toLowerCase().replaceAll('-', ' ') }, origin: OLD })
  assert.equal(old.user.id, phone.user.id)
  assert.equal((await call('GET', '/api/account/code', { token: old.token, origin: OLD })).passkey, false)
  // a passkey for the other address, then in with that one
  const key = newPasskey(OLD), add = await call('POST', '/api/account/passkeys/options', { token: old.token, origin: OLD, body: {} })
  assert.equal((await call('POST', '/api/account/passkeys/verify', { token: old.token, origin: OLD, body: { cid: add.cid, credential: key.create(add.options) } })).status, 200)
  assert.equal((await login(key, OLD)).user.id, phone.user.id)

  const next = await call('POST', '/api/account/code', { token: phone.token, body: {} })
  assert.notEqual(next.code, code)
  assert.equal((await call('POST', '/api/login/code', { body: { code } })).status, 400)
  assert.equal((await call('GET', '/api/data/rev', { token: old.token })).status, 401)
  assert.equal((await call('GET', '/api/data/rev', { token: phone.token })).status, 200)
})

test('strangers, spent challenges and wrong passkeys stay out', async () => {
  const { cid, key, token } = await register('Riêng tư')
  assert.equal((await call('GET', '/api/data')).status, 401)
  assert.equal((await call('GET', '/api/data', { token: 'nope' })).status, 401)
  assert.equal((await call('GET', '/api/data', { token, origin: 'https://evil.example' })).status, 403)
  assert.equal((await call('POST', '/api/register/verify', { body: { cid, credential: {} } })).code, 'challenge-expired')
  assert.equal((await login(newPasskey(APP))).code, 'unknown-credential')
  const { cid: c2, options } = await call('POST', '/api/login/options', { body: {} })
  const forged = { ...newPasskey(APP).get(options), id: key.get(options).id, rawId: key.get(options).id }
  assert.equal((await call('POST', '/api/login/verify', { body: { cid: c2, credential: forged } })).status, 400)
  assert.equal((await call('POST', '/api/login/code', { body: { code: '' } })).status, 400)
  const other = await register('Người khác')
  assert.equal((await call('GET', '/api/data', { token: other.token })).state, null)
})

test('a body that is not a profile, or too big, is refused', async () => {
  const { token } = await register('Dữ liệu hỏng')
  for (const state of [undefined, [], {}, { _rev: 5 }, { workouts: 'x' }]) assert.equal((await call('PUT', '/api/data', { token, body: { state } })).status, 400)
  const big = { state: { workouts: [], note: 'x'.repeat(6 * 1024 * 1024) } }
  assert.equal((await call('PUT', '/api/data', { token, body: big, gzip: true })).status, 413)
})

test('the timer keeps the last eight copies, one per change, and each can be read back', async () => {
  const { token, user } = await register('Sao lưu')
  const timer = () => server.getWorker().scheduled({ cron: '30 16 * * TUE,FRI', scheduledTime: new Date() })
  let base = {}
  for (let i = 1; i <= 10; i++) {
    const put = await call('PUT', '/api/data', { token, body: { ...base, state: { workouts: Array.from({ length: i }, (_, k) => workout('w' + k)) }, stamped: true } })
    base = { baseRev: put.rev, baseWid: put.wid }
    await timer()
    await timer()
  }
  const { snapshots } = await call('GET', '/api/snapshots', { token })
  assert.deepEqual(snapshots.map(s => s.workouts), [10, 9, 8, 7, 6, 5, 4, 3])
  assert.equal((await call('GET', '/api/snapshot?id=' + snapshots[7].id, { token })).state.workouts.length, 3)
  const other = await register('Tò mò')
  assert.equal((await call('GET', '/api/snapshot?id=' + snapshots[0].id, { token: other.token })).status, 404)

  assert.equal((await call('POST', '/api/account/delete', { token, body: { name: 'sai' } })).status, 400)
  assert.equal((await call('POST', '/api/account/delete', { token, body: { name: user.name } })).status, 200)
  assert.equal((await call('GET', '/api/snapshots', { token })).status, 401)
})

test('the app may read the answers, other sites may not', async () => {
  const pre = await call('OPTIONS', '/api/data')
  assert.equal(pre.headers.get('Access-Control-Allow-Origin'), APP)
  assert.match(pre.headers.get('Access-Control-Allow-Headers'), /Authorization.*Content-Encoding/)
  assert.equal((await call('OPTIONS', '/api/data', { origin: 'https://evil.example' })).status, 403)
  assert.equal((await call('GET', '/api/health')).headers.get('Access-Control-Allow-Origin'), APP)
})

test('an invite makes two friends, who see each other and nobody else', async () => {
  const an = await register('An'), binh = await register('Bình'), la = await register('Người lạ')
  await call('PUT', '/api/data', { token: an.token, body: { state: { workouts: [], bodyweight: [{ d: '2027-01-01', w: 81.4 }] } } })
  const card = { days: ['2027-01-01'] }, log = [{ d: '2027-01-01', ex: [] }]
  assert.equal((await call('PUT', '/api/friends/card', { token: an.token, body: { card, log } })).status, 200)
  const { code } = await call('POST', '/api/friends/invite', { token: an.token, body: {} })
  assert.match(code, /^[2-9A-Z]{12}$/)
  assert.equal((await call('POST', '/api/friends/invite', { token: an.token, body: {} })).code, code, 'the same link until it runs out')

  const ask = await call('GET', '/api/friends/invite?code=' + code.toLowerCase())
  assert.deepEqual([ask.name, ask.self, ask.friends], ['An', false, false])
  assert.equal((await call('POST', '/api/friends/accept', { body: { code } })).status, 401)
  assert.equal((await call('POST', '/api/friends/accept', { token: an.token, body: { code } })).code, 'invite-own')
  assert.equal((await call('POST', '/api/friends/accept', { token: la.token, body: { code: 'NOPE' } })).code, 'invite-ended')
  assert.equal((await call('GET', '/api/friends/log?id=' + an.user.id, { token: binh.token })).status, 404, 'not before the invite is accepted')
  for (let i = 0; i < 2; i++) assert.equal((await call('POST', '/api/friends/accept', { token: binh.token, body: { code } })).name, 'An')

  const seen = (await call('GET', '/api/friends', { token: binh.token })).friends
  assert.deepEqual(seen.map(f => [f.name, f.card]), [['An', card]])
  assert.ok(!JSON.stringify(seen).includes('81.4'))
  assert.deepEqual((await call('GET', '/api/friends/log?id=' + an.user.id, { token: binh.token })).log, log)
  assert.deepEqual((await call('GET', '/api/friends', { token: an.token })).friends.map(f => [f.name, f.card]), [['Bình', null]])
  assert.deepEqual((await call('GET', '/api/friends', { token: la.token })).friends, [])
  assert.equal((await call('GET', '/api/friends/log?id=' + an.user.id, { token: la.token })).status, 404)
})

test('removing a friend ends it on both sides, and the old link with it', async () => {
  const an = await register('An'), binh = await register('Bình')
  const pair = async () => {
    const { code } = await call('POST', '/api/friends/invite', { token: an.token, body: {} })
    await call('POST', '/api/friends/accept', { token: binh.token, body: { code } })
    return code
  }
  const count = async who => (await call('GET', '/api/friends', { token: who.token })).friends.length
  const code = await pair()
  assert.deepEqual([await count(an), await count(binh)], [1, 1])
  await call('POST', '/api/friends/remove', { token: an.token, body: { id: binh.user.id } })
  assert.deepEqual([await count(an), await count(binh)], [0, 0])
  assert.equal((await call('GET', '/api/friends/log?id=' + an.user.id, { token: binh.token })).status, 404)
  assert.equal((await call('POST', '/api/friends/accept', { token: binh.token, body: { code } })).code, 'invite-ended')

  await pair()
  await call('POST', '/api/account/delete', { token: an.token, body: { name: 'An' } })
  assert.equal(await count(binh), 0)
})

test('a card that is not one, or too big, is refused', async () => {
  const { token } = await register('Thẻ hỏng')
  for (const body of [{}, { card: [], log: [] }, { card: {}, log: {} }]) assert.equal((await call('PUT', '/api/friends/card', { token, body })).status, 400)
  assert.equal((await call('PUT', '/api/friends/card', { token, body: { card: {}, log: ['x'.repeat(201 * 1024)] } })).status, 413)
})
