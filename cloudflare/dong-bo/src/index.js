// Sync for the gymrat app: the part of openGym's API that keeps one profile the same on several
// devices (api/openapi.yaml has the routes with the same names). Passkey or sync code to sign in,
// a bearer token after that; the app merges, this only refuses a write over a copy the writer has
// not seen.
import { DurableObject } from 'cloudflare:workers'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import {
  generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse,
} from '@simplewebauthn/server'
import { stampPut } from '../../../api/sync-stamps.js'

const DAY = 86400000
// The app's address, and its first one, which some logs still live at (cloudflare/dia-chi-cu.js).
const APP_ORIGINS = ['https://huymapbuon.github.io', 'https://gymrat.quanghuycreation.workers.dev']
const MAX_BODY = 5 * 1024 * 1024     // one profile, unzipped; openGym's own limit
const SESSION_DAYS = 180             // counted from the last day the device was used
const CHALLENGE_MS = 5 * 60000
const SNAPSHOTS = 8                  // four weeks of Tuesdays and Fridays
const SIGNUPS_PER_DAY = 30
const STORE_FULL = 800 * 1024 * 1024 // the Free plan stops one object at 1 GB
const WID_KEEP = 50
const MAX_CARD = 200 * 1024          // what friends see of someone, as JSON
const MAX_FRIENDS = 100
const INVITE_DAYS = 7

// The addresses the app is served from. ORIGINS (dashboard → Variables) adds more, comma separated.
const originsOf = env => [...APP_ORIGINS, ...String(env.ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)]

const corsFor = origin => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Headers': 'Authorization, Content-Type, Content-Encoding',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
  'Access-Control-Max-Age': '86400',
  Vary: 'Origin',
})

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || ''
    const allowed = originsOf(env).includes(origin)
    if (request.method === 'OPTIONS') return new Response(null, { status: allowed ? 204 : 403, headers: allowed ? corsFor(origin) : {} })
    const { pathname } = new URL(request.url)
    if (pathname === '/api/health') return Response.json({ ok: true }, { headers: allowed ? corsFor(origin) : {} })
    if (!allowed) return Response.json({ error: 'origin not allowed' }, { status: 403 })
    const answer = await storeOf(env).fetch(request)
    const out = new Response(answer.body, answer)
    for (const [k, v] of Object.entries(corsFor(origin))) out.headers.set(k, v)
    out.headers.set('Cache-Control', 'no-store')
    return out
  },
  async scheduled(event, env) { await storeOf(env).snapshotAll() },
}
const storeOf = env => env.STORE.get(env.STORE.idFromName('gymrat'))

class Refusal extends Error {
  constructor(status, error, extra) { super(error); this.status = status; this.body = { error, ...extra } }
}
const refuse = (status, error, code) => { throw new Refusal(status, error, code && { code }) }

const hash = s => createHash('sha256').update(s).digest('hex')
// 20 letters and digits without the ones people mix up (0/O, 1/I/L, U): 98 bits, nothing to guess.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTVWXYZ'
export function newCode() {
  let out = ''
  while (out.length < 20) for (const b of randomBytes(32)) if (b < 240 && out.length < 20) out += ALPHABET[b % 30]
  return out
}
export const showCode = c => c.match(/.{4}/g).join('-')
export const readCode = s => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')

async function readBody(request) {
  let stream = request.body
  if (!stream) return {}
  if (/gzip/i.test(request.headers.get('Content-Encoding') || '')) stream = stream.pipeThrough(new DecompressionStream('gzip'))
  const parts = []
  let size = 0
  try {
    for await (const chunk of stream) {
      size += chunk.length
      if (size > MAX_BODY) refuse(413, 'too large')
      parts.push(chunk)
    }
  } catch (e) { if (e instanceof Refusal) throw e; refuse(400, 'invalid gzip') }
  let body
  try { body = JSON.parse(await new Blob(parts).text()) } catch { refuse(400, 'invalid json') }
  return body && typeof body === 'object' && !Array.isArray(body) ? body : refuse(400, 'invalid json')
}

// A document without the server's own notes (api/sync-stamps.js), as openGym hands it out.
const forClient = S => { if (!S) return null; const { _unstamped, _prior, ...rest } = S; return rest }
const publicUser = u => ({ id: u.id, name: u.name })

export class Store extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    this.sql = ctx.storage.sql
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT NOT NULL, code TEXT NOT NULL UNIQUE, created INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS passkeys (id TEXT PRIMARY KEY, uid TEXT NOT NULL, rp TEXT NOT NULL, key BLOB NOT NULL, counter INTEGER NOT NULL, transports TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, uid TEXT NOT NULL, used INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS challenges (id TEXT PRIMARY KEY, data TEXT NOT NULL, expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS docs (uid TEXT PRIMARY KEY, rev INTEGER NOT NULL, wid TEXT NOT NULL, state TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS snapshots (id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT NOT NULL, at INTEGER NOT NULL, rev INTEGER NOT NULL, workouts INTEGER NOT NULL, state TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS cards (uid TEXT PRIMARY KEY, at INTEGER NOT NULL, card TEXT NOT NULL, log TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS invites (code TEXT PRIMARY KEY, uid TEXT NOT NULL UNIQUE, expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS friends (a TEXT NOT NULL, b TEXT NOT NULL, since INTEGER NOT NULL, PRIMARY KEY (a, b));
      CREATE INDEX IF NOT EXISTS passkeys_uid ON passkeys (uid);
      CREATE INDEX IF NOT EXISTS sessions_uid ON sessions (uid);
      CREATE INDEX IF NOT EXISTS snapshots_uid ON snapshots (uid, id);
    `)
  }

  one(query, ...args) { return this.sql.exec(query, ...args).toArray()[0] }

  async fetch(request) {
    const { pathname } = new URL(request.url)
    const route = ROUTES[request.method + ' ' + pathname]
    try {
      if (!route) refuse(404, 'not found')
      const origin = request.headers.get('Origin')
      const body = request.method === 'GET' ? {} : await readBody(request)
      const user = this.userOf(request)   // after the body: the account may be gone by the time it is in
      if (!route.open && !user) refuse(401, 'not signed in')
      return Response.json(await route.run.call(this, { request, body, user, origin, rp: new URL(origin).hostname }))
    } catch (e) {
      if (e instanceof Refusal) return Response.json(e.body, { status: e.status })
      console.error(pathname, e)
      return Response.json({ error: 'server error' }, { status: 500 })
    }
  }

  tokenOf(request) { return /^Bearer (\S+)$/.exec(request.headers.get('Authorization') || '')?.[1] || '' }
  userOf(request) {
    const token = this.tokenOf(request)
    if (!token) return null
    const h = hash(token), now = Date.now()
    const s = this.one('SELECT uid, used FROM sessions WHERE hash = ?', h)
    if (!s || s.used < now - SESSION_DAYS * DAY) return null
    if (s.used < now - DAY) this.sql.exec('UPDATE sessions SET used = ? WHERE hash = ?', now, h)
    return this.one('SELECT * FROM users WHERE id = ?', s.uid) || null
  }
  signIn(user) {
    const token = randomBytes(32).toString('base64url')
    this.sql.exec('INSERT INTO sessions (hash, uid, used) VALUES (?, ?, ?)', hash(token), user.id, Date.now())
    return { user: publicUser(user), token }
  }

  putChallenge(data) {
    const now = Date.now(), id = randomUUID()
    this.sql.exec('DELETE FROM challenges WHERE expires < ?', now)
    this.sql.exec('INSERT INTO challenges (id, data, expires) VALUES (?, ?, ?)', id, JSON.stringify(data), now + CHALLENGE_MS)
    return id
  }
  // Good for one try, whatever comes of it.
  takeChallenge(cid, kind) {
    const row = typeof cid === 'string' ? this.one('DELETE FROM challenges WHERE id = ? RETURNING data, expires', cid) : null
    const data = row && row.expires >= Date.now() ? JSON.parse(row.data) : null
    return data?.kind === kind ? data : refuse(400, 'challenge expired, try again', 'challenge-expired')
  }

  async creationOptions({ kind, uid, name, rp }) {
    const mine = this.sql.exec('SELECT id FROM passkeys WHERE uid = ? AND rp = ?', uid, rp).toArray()
    const options = await generateRegistrationOptions({
      rpName: 'GYMRAT', rpID: rp, userID: Buffer.from(uid), userName: name, userDisplayName: name, attestationType: 'none',
      authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' },
      excludeCredentials: mine.map(({ id }) => ({ id })),
    })
    return { cid: this.putChallenge({ kind, challenge: options.challenge, uid, name }), options }
  }
  async checkNewPasskey(c, { body, origin, rp }) {
    let result
    try {
      result = await verifyRegistrationResponse({
        response: body.credential, expectedChallenge: c.challenge, expectedOrigin: origin, expectedRPID: rp, requireUserVerification: false,
      })
    } catch { refuse(400, 'passkey not accepted') }
    if (!result.verified) refuse(400, 'passkey not accepted')
    const { credential } = result.registrationInfo
    if (this.one('SELECT id FROM passkeys WHERE id = ?', credential.id)) refuse(409, 'credential already registered')
    const transports = body.credential?.response?.transports
    return [credential.id, c.uid, rp, credential.publicKey, credential.counter || 0,
      JSON.stringify((Array.isArray(transports) ? transports : []).filter(t => typeof t === 'string').slice(0, 8))]
  }
  addPasskey(row) { this.sql.exec('INSERT INTO passkeys (id, uid, rp, key, counter, transports) VALUES (?, ?, ?, ?, ?, ?)', ...row) }

  checkRoom() {
    const today = this.one('SELECT count(*) AS n FROM users WHERE created > ?', Date.now() - DAY).n
    if (today >= SIGNUPS_PER_DAY || this.sql.databaseSize > STORE_FULL) refuse(429, 'no new accounts right now, try again tomorrow', 'full')
  }

  // Called by the timer. A profile nobody changed since its last snapshot gets no new one.
  snapshotAll() {
    const due = this.sql.exec(`SELECT uid FROM docs d WHERE rev <> coalesce((SELECT rev FROM snapshots WHERE uid = d.uid ORDER BY id DESC LIMIT 1), -1)`).toArray()
    for (const { uid } of due) {
      const doc = this.one('SELECT rev, state FROM docs WHERE uid = ?', uid)
      this.sql.exec('INSERT INTO snapshots (uid, at, rev, workouts, state) VALUES (?, ?, ?, ?, ?)', uid, Date.now(), doc.rev, JSON.parse(doc.state).workouts?.length || 0, doc.state)
      this.sql.exec('DELETE FROM snapshots WHERE uid = ? AND id NOT IN (SELECT id FROM snapshots WHERE uid = ? ORDER BY id DESC LIMIT ?)', uid, uid, SNAPSHOTS)
    }
    this.sql.exec('DELETE FROM sessions WHERE used < ?', Date.now() - SESSION_DAYS * DAY)
    return due.length
  }

  // Friends: each pair is two rows, one from either side. An invite is good for a week, and the
  // friendship starts when somebody with an account accepts it.
  inviteFrom(code) {
    const row = this.one('SELECT u.id, u.name FROM invites i JOIN users u ON u.id = i.uid WHERE i.code = ? AND i.expires > ?', readCode(code), Date.now())
    return row || refuse(404, 'this invite has ended', 'invite-ended')
  }
  areFriends(a, b) { return !!this.one('SELECT 1 AS yes FROM friends WHERE a = ? AND b = ?', a, b) }
  roomForFriend(uid) {
    if (this.one('SELECT count(*) AS n FROM friends WHERE a = ?', uid).n >= MAX_FRIENDS) refuse(409, 'too many friends', 'friends-full')
  }

  docOf(uid) { const d = this.one('SELECT state FROM docs WHERE uid = ?', uid); return d ? JSON.parse(d.state) : null }

  // openGym's commitState (api/server.js): refuses a write over a copy the device has not seen,
  // then keeps the reset stamp, the records of removals and the write ids moving forward.
  save(uid, { state, baseRev, baseWid, stamped }) {
    const list = v => v == null || Array.isArray(v)
    if (!state || typeof state !== 'object' || Array.isArray(state) || !list(state.workouts) || !list(state.routines)) refuse(400, 'invalid state')
    if (!Object.keys(state).some(k => k !== '_rev' && k !== '_ts')) refuse(400, 'state required')
    const cur = this.docOf(uid), curRev = cur?._rev || 0
    if (baseRev != null && (baseRev !== curRev || (typeof baseWid === 'string' && cur?._wid && baseWid !== cur._wid))) {
      throw new Refusal(409, 'conflict', { rev: curRev, state: forClient(cur) })
    }
    for (const k of ['workouts', 'routines']) if (state[k]) state[k] = state[k].filter(x => x && typeof x === 'object')
    delete state.active   // the workout in progress stays on its device
    if ((Number(cur?.resetAt) || 0) > (Number(state.resetAt) || 0)) {
      state.resetAt = cur.resetAt
      if (cur.resetIds) state.resetIds = cur.resetIds; else delete state.resetIds
    }
    const report = {}
    stampPut(cur, state, { overRead: baseRev != null, stamped: stamped === true, report })
    state._rev = curRev + (report.changed ? 2 : 1)
    state._wids = [...(cur?._wids || []), ...(cur?._wid ? [cur._wid] : [])].slice(-WID_KEEP)
    state._wid = randomBytes(8).toString('hex')
    this.sql.exec('INSERT OR REPLACE INTO docs (uid, rev, wid, state) VALUES (?, ?, ?, ?)', uid, state._rev, state._wid, JSON.stringify(state))
    return { ok: true, ts: state._ts || null, rev: curRev + 1, wid: state._wid }
  }
}

const open = run => ({ open: true, run })
const signedIn = run => ({ run })
const ROUTES = {
  'POST /api/register/options': open(function ({ body, rp }) {
    const name = String(body.name ?? '').trim().slice(0, 40)
    if (!name) refuse(400, 'name required')
    this.checkRoom()
    return this.creationOptions({ kind: 'register', uid: randomBytes(12).toString('base64url'), name, rp })
  }),
  'POST /api/register/verify': open(async function (ask) {
    const c = this.takeChallenge(ask.body.cid, 'register')
    const passkey = await this.checkNewPasskey(c, ask)
    this.checkRoom()
    const user = { id: c.uid, name: c.name, code: newCode(), created: Date.now() }
    this.sql.exec('INSERT INTO users (id, name, code, created) VALUES (?, ?, ?, ?)', user.id, user.name, user.code, user.created)
    this.addPasskey(passkey)
    return this.signIn(user)
  }),

  'POST /api/login/options': open(async function ({ rp }) {
    const options = await generateAuthenticationOptions({ rpID: rp, userVerification: 'preferred', allowCredentials: [] })
    return { cid: this.putChallenge({ kind: 'login', challenge: options.challenge }), options }
  }),
  'POST /api/login/verify': open(async function ({ body, origin, rp }) {
    const c = this.takeChallenge(body.cid, 'login')
    const row = this.one('SELECT * FROM passkeys WHERE id = ?', String(body.credential?.id ?? ''))
    if (!row) refuse(404, 'unknown passkey, create a profile first', 'unknown-credential')
    let result
    try {
      result = await verifyAuthenticationResponse({
        response: body.credential, expectedChallenge: c.challenge, expectedOrigin: origin, expectedRPID: rp, requireUserVerification: false,
        credential: { id: row.id, publicKey: new Uint8Array(row.key), counter: row.counter, transports: JSON.parse(row.transports) },
      })
    } catch { refuse(400, 'passkey not accepted') }
    if (!result.verified) refuse(400, 'passkey not accepted')
    this.sql.exec('UPDATE passkeys SET counter = ? WHERE id = ?', result.authenticationInfo.newCounter, row.id)
    const user = this.one('SELECT * FROM users WHERE id = ?', row.uid)
    return user ? this.signIn(user) : refuse(404, 'unknown passkey, create a profile first', 'unknown-credential')
  }),
  'POST /api/login/code': open(function ({ body }) {
    const user = this.one('SELECT * FROM users WHERE code = ?', readCode(body.code))
    return user ? this.signIn(user) : refuse(400, 'invalid code', 'code-invalid')
  }),

  'POST /api/logout': open(function ({ request }) {
    this.sql.exec('DELETE FROM sessions WHERE hash = ?', hash(this.tokenOf(request)))
    return { ok: true }
  }),

  'GET /api/account/code': signedIn(function ({ user, rp }) {
    return { code: showCode(user.code), passkey: !!this.one('SELECT id FROM passkeys WHERE uid = ? AND rp = ?', user.id, rp) }
  }),
  // A new code: the old one stops working, and so does every other device until it signs in again.
  'POST /api/account/code': signedIn(function ({ user, request }) {
    const code = newCode()
    this.sql.exec('UPDATE users SET code = ? WHERE id = ?', code, user.id)
    this.sql.exec('DELETE FROM sessions WHERE uid = ? AND hash <> ?', user.id, hash(this.tokenOf(request)))
    return { code: showCode(code) }
  }),
  // A passkey for this address, on an account that was reached with the code.
  'POST /api/account/passkeys/options': signedIn(function ({ user, rp }) {
    return this.creationOptions({ kind: 'passkey', uid: user.id, name: user.name, rp })
  }),
  'POST /api/account/passkeys/verify': signedIn(async function (ask) {
    const c = this.takeChallenge(ask.body.cid, 'passkey')
    if (c.uid !== ask.user.id) refuse(400, 'challenge expired, try again', 'challenge-expired')
    this.addPasskey(await this.checkNewPasskey(c, ask))
    return { ok: true }
  }),
  'POST /api/account/delete': signedIn(function ({ user, body }) {
    if (body.name !== user.name) refuse(400, 'name does not match')
    for (const t of ['passkeys', 'sessions', 'docs', 'snapshots', 'cards', 'invites']) this.sql.exec(`DELETE FROM ${t} WHERE uid = ?`, user.id)
    this.sql.exec('DELETE FROM friends WHERE a = ? OR b = ?', user.id, user.id)
    this.sql.exec('DELETE FROM users WHERE id = ?', user.id)
    return { ok: true }
  }),

  'GET /api/data': signedIn(function ({ user }) { const state = this.docOf(user.id); return { state: forClient(state), rev: state?._rev || 0 } }),
  'GET /api/data/rev': signedIn(function ({ user }) { return this.one('SELECT rev, wid FROM docs WHERE uid = ?', user.id) || { rev: 0 } }),
  'PUT /api/data': signedIn(function ({ user, body }) { return this.save(user.id, body) }),

  'GET /api/snapshots': signedIn(function ({ user }) {
    return { snapshots: this.sql.exec('SELECT id, at, workouts FROM snapshots WHERE uid = ? ORDER BY id DESC', user.id).toArray() }
  }),
  'GET /api/snapshot': signedIn(function ({ user, request }) {
    const row = this.one('SELECT state FROM snapshots WHERE uid = ? AND id = ?', user.id, Number(new URL(request.url).searchParams.get('id')) || 0)
    return row ? { state: forClient(JSON.parse(row.state)) } : refuse(404, 'not found')
  }),

  // What friends may see is made on the device (frontend/src/lib/friends.ts) and kept apart from
  // the log: nothing here reads a friend's `docs`, so weight, measurements and meals stay there.
  'PUT /api/friends/card': signedIn(function ({ user, body }) {
    const { card, log } = body
    if (!card || typeof card !== 'object' || Array.isArray(card) || !Array.isArray(log)) refuse(400, 'invalid card')
    const a = JSON.stringify(card), b = JSON.stringify(log)
    if (a.length + b.length > MAX_CARD) refuse(413, 'too large')
    this.sql.exec('INSERT OR REPLACE INTO cards (uid, at, card, log) VALUES (?, ?, ?, ?)', user.id, Date.now(), a, b)
    return { ok: true }
  }),
  'GET /api/friends': signedIn(function ({ user }) {
    const rows = this.sql.exec('SELECT u.id, u.name, f.since, c.at, c.card FROM friends f JOIN users u ON u.id = f.b LEFT JOIN cards c ON c.uid = f.b WHERE f.a = ? ORDER BY f.since', user.id).toArray()
    return { friends: rows.map(r => ({ ...r, card: r.card ? JSON.parse(r.card) : null })) }
  }),
  'GET /api/friends/log': signedIn(function ({ user, request }) {
    const id = new URL(request.url).searchParams.get('id') || ''
    if (!this.areFriends(user.id, id)) refuse(404, 'not found')
    const row = this.one('SELECT log FROM cards WHERE uid = ?', id)
    return { log: row ? JSON.parse(row.log) : [] }
  }),
  // The invite in force, or a new one once it has less than a day left.
  'POST /api/friends/invite': signedIn(function ({ user }) {
    const now = Date.now(), old = this.one('SELECT code, expires FROM invites WHERE uid = ?', user.id)
    if (old && old.expires > now + DAY) return old
    const made = { code: newCode().slice(0, 12), expires: now + INVITE_DAYS * DAY }
    this.sql.exec('INSERT OR REPLACE INTO invites (code, uid, expires) VALUES (?, ?, ?)', made.code, user.id, made.expires)
    return made
  }),
  // Who is asking, before there is an account to accept with.
  'GET /api/friends/invite': open(function ({ request, user }) {
    const from = this.inviteFrom(new URL(request.url).searchParams.get('code'))
    return { name: from.name, self: from.id === user?.id, friends: !!user && this.areFriends(user.id, from.id) }
  }),
  'POST /api/friends/accept': signedIn(function ({ user, body }) {
    const from = this.inviteFrom(body.code)
    if (from.id === user.id) refuse(400, 'this is your own invite', 'invite-own')
    if (!this.areFriends(user.id, from.id)) {
      this.roomForFriend(user.id); this.roomForFriend(from.id)
      this.sql.exec('INSERT INTO friends (a, b, since) VALUES (?, ?, ?), (?, ?, ?)', user.id, from.id, Date.now(), from.id, user.id, Date.now())
    }
    return { id: from.id, name: from.name }
  }),
  // Ends it on both sides, and the remover's invite too, so the same link does not lead back in.
  'POST /api/friends/remove': signedIn(function ({ user, body }) {
    const id = String(body.id ?? '')
    this.sql.exec('DELETE FROM friends WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)', user.id, id, id, user.id)
    this.sql.exec('DELETE FROM invites WHERE uid = ?', user.id)
    return { ok: true }
  }),
}
