// The friend list as this device last saw it, and the card it keeps on the server for friends
// (lib/friends.ts). Both only while sync is on; the list is kept so that it opens without a wait.
import { create } from 'zustand'
import { api as send, setRemoteAuth } from '../lib/api.js'
import { cloudToken } from '../lib/cloud-token.ts'
import { SYNC_URL } from '../lib/local-build.js'
import { sha256Hex } from '../lib/sha256.js'
import { cardOf, logOf, readCard, readLog, type Friend, type LogDay } from '../lib/friends.ts'
import { useStore } from './useStore.js'

const LIST = 'gym_friends', SENT = 'gym_friend_card', FRESH = 60000, SETTLE = 3000
const uidNow = (): string | null => (useStore.getState() as any).user?.id ?? null
/** Home asks before the store has pointed api.js at the sync server, and an invite is read before there is an account. */
const api = (path: string, init?: object) => { setRemoteAuth(SYNC_URL, cloudToken()); return send(path, init) }
const post = (path: string, body: object) => api(path, { method: 'POST', body: JSON.stringify(body) })
const clean = (list: any): Friend[] => (Array.isArray(list) ? list : []).map(f => ({ id: String(f.id), name: String(f.name), since: Number(f.since) || 0, at: Number(f.at) || null, card: readCard(f.card) }))

interface Friends {
  /** Whose list it is: another account on this device starts with its own. */
  uid: string | null, list: Friend[] | null, failed: boolean, at: number
  load: (force?: boolean) => Promise<void>
}
function kept(): Pick<Friends, 'uid' | 'list'> {
  try { const k = JSON.parse(localStorage.getItem(LIST)!); if (k?.uid) return { uid: k.uid, list: clean(k.list) } } catch { /* none kept */ }
  return { uid: null, list: null }
}
export const useFriends = create<Friends>()((set, get) => ({
  ...kept(), failed: false, at: 0,
  async load(force = false) {
    const uid = uidNow()
    if (!uid) return
    if (get().uid !== uid) set({ uid, list: null, at: 0, failed: false })
    else if (!force && Date.now() - get().at < FRESH) return
    set({ at: Date.now() })
    try {
      const { friends } = await api('/api/friends')
      if (uidNow() !== uid) return
      set({ list: clean(friends), failed: false })
      try { localStorage.setItem(LIST, JSON.stringify({ uid, list: friends })) } catch { /* full: asked again next time */ }
    } catch { if (uidNow() === uid) set({ failed: true, at: 0 }) }
  },
}))

export const friendLog = async (id: string): Promise<LogDay[]> => readLog((await api('/api/friends/log?id=' + encodeURIComponent(id))).log)
export const makeInvite = (): Promise<{ code: string, expires: number }> => post('/api/friends/invite', {})
export const readInvite = (code: string): Promise<{ name: string, self: boolean, friends: boolean }> => api('/api/friends/invite?code=' + encodeURIComponent(code))
export async function acceptInvite(code: string): Promise<{ id: string, name: string }> { const who = await post('/api/friends/accept', { code }); await useFriends.getState().load(true); return who }
export async function removeFriend(id: string): Promise<void> { await post('/api/friends/remove', { id }); await useFriends.getState().load(true) }

/** Sends the card when it reads differently from the one this device sent last. */
export async function sendCard(): Promise<void> {
  const uid = uidNow(), S = (useStore.getState() as any).S
  if (!uid || S.active) return
  const body = JSON.stringify({ card: cardOf(S), log: logOf(S) }), mark = uid + '|' + await sha256Hex(new TextEncoder().encode(body))
  if (localStorage.getItem(SENT) === mark || uidNow() !== uid) return
  await api('/api/friends/card', { method: 'PUT', body })
  try { localStorage.setItem(SENT, mark) } catch { /* sent again next time */ }
}
/** After every sync, once things are quiet; what fails goes with the next one. */
export function keepCardSent(): () => void {
  let timer: ReturnType<typeof setTimeout>
  const stop = (useStore as any).subscribe((s: any, was: any) => {
    if (!s.user || s.S.active || s.sync.status !== 'ok' || s.sync.lastSynced === was.sync.lastSynced) return
    clearTimeout(timer)
    timer = setTimeout(() => { sendCard().catch(() => {}) }, SETTLE)
  })
  return () => { clearTimeout(timer); stop() }
}
