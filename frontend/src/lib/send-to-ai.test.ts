import { describe, expect, it } from 'vitest'
import { aiChatLink, earlierSessions, aiMessage } from './send-to-ai.ts'
import { EXDB } from './exercises-data.js'

const [bench, squat, row] = EXDB.filter((e: any) => e.bp !== 'cardio' && e.eq === 'barbell').slice(0, 3).map((e: any) => e.id)
const session = (day: number, entries: [string, number, number][], more = {}): any => ({
  id: 'w' + day, d: `2026-12-${String(day).padStart(2, '0')}`, name: 'Day ' + day,
  start: new Date(2026, 11, day, 17).getTime(), end: new Date(2026, 11, day, 18).getTime(), vol: 99999,
  entries: entries.map(([id, w, r]) => ({ id, target: { mode: 'reps' }, sets: [{ w, r, done: true }] })), ...more,
})

describe('aiChatLink', () => {
  it('keeps the address of one conversation', () => {
    expect(aiChatLink(' https://gemini.google.com/app/abc123 ')).toEqual({ url: 'https://gemini.google.com/app/abc123' })
    expect(aiChatLink('https://chatgpt.com/c/123')).toEqual({ url: 'https://chatgpt.com/c/123' })
  })
  it('takes https only', () => {
    for (const s of ['', 'gemini', 'http://gemini.google.com/app/abc', 'javascript:alert(1)', 'intent://x']) expect(aiChatLink(s)).toEqual({ error: 'link' })
  })
  it('refuses a public share link, which opens a copy', () => {
    for (const s of ['https://gemini.google.com/share/abc', 'https://g.co/gemini/share/abc', 'https://share.gemini.google/abc', 'https://chatgpt.com/share/abc', 'https://claude.ai/share/abc']) expect(aiChatLink(s)).toEqual({ error: 'share' })
  })
  it('refuses an assistant\'s start page, which opens a new chat', () => {
    for (const s of ['https://gemini.google.com/app', 'https://gemini.google.com/u/1/app/', 'https://chatgpt.com/', 'https://claude.ai/new']) expect(aiChatLink(s)).toEqual({ error: 'new' })
  })
})

describe('earlierSessions', () => {
  it('goes back three times per exercise, newest first, with the shared exercises only', () => {
    const all = [
      session(1, [[bench, 50, 5], [squat, 80, 5]]), session(3, [[bench, 52, 5]]), session(5, [[bench, 54, 5], [row, 40, 8]]),
      session(7, [[bench, 56, 5]]), session(9, [[row, 42, 8]]),
    ]
    const now = session(11, [[bench, 58, 5], [squat, 90, 5]])
    const got = earlierSessions([...all, now], now)
    expect(got.map(w => [w.id, w.entries.map((e: any) => e.id)])).toEqual([['w7', [bench]], ['w5', [bench]], ['w3', [bench]], ['w1', [squat]]])
  })
  it('leaves out later sessions, the session itself and exercises with no finished set', () => {
    const now = session(11, [[bench, 58, 5]])
    const undone = session(9, [[bench, 50, 5]])
    undone.entries[0].sets[0].done = false
    expect(earlierSessions([session(20, [[bench, 60, 5]]), now, undone], { ...now })).toEqual([])
  })
})

describe('aiMessage', () => {
  const opts = { unit: 'kg', nameOf: (e: any) => e.id }
  it('asks, then writes this session and the earlier ones', () => {
    const now = session(11, [[bench, 58, 5]], { note: 'Felt strong' })
    const old = session(9, [[bench, 56, 5], [row, 42, 8]], { note: 'private old note' })
    const text = aiMessage([old, now], now, opts)
    expect(text.indexOf('58 kg × 5')).toBeGreaterThan(0)
    expect(text.indexOf('56 kg × 5')).toBeGreaterThan(text.indexOf('58 kg × 5'))
    expect(text).toContain('Felt strong')
    expect(text).not.toContain('private old note')
    expect(text).not.toContain('42 kg')
    // the earlier session's volume counts the exercises shown, not the whole session
    expect(text).toContain('280 kg')
  })
  it('says so when there is nothing to compare with', () => {
    const now = session(11, [[bench, 58, 5]])
    expect(aiMessage([now], now, opts)).toContain('No earlier session with these exercises.')
  })
})
