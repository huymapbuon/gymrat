// This browser's session on the sync server (cloudflare/dong-bo, SYNC_URL in lib/local-build.js).
// Kept on its own, so that the store and the sign-in both reach it without importing each other.
import { setRemoteAuth } from './api.js'
import { SYNC_URL } from './local-build.js'

export const CLOUD_TOKEN = 'gym_cloud_token'

export const cloudToken = (): string | null => { try { return localStorage.getItem(CLOUD_TOKEN) } catch { return null } }

/** Signed in with `token`, or out with null: every request from here on carries it, or none. */
export function setCloudToken(token: string | null): void {
  if (token) localStorage.setItem(CLOUD_TOKEN, token); else localStorage.removeItem(CLOUD_TOKEN)
  setRemoteAuth(SYNC_URL, token)
}
