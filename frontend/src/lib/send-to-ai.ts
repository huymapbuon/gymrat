// "Send to AI" (components/SendToAi.jsx): a finished workout as a message for whichever assistant
// the person already talks to, with the last few sessions of the same exercises to compare with.
// No server and no API key: the message is copied or shared, and the person sends it.
import type { State, Workout } from '../types/model.ts'
import { workoutAt } from './history.ts'
import { hasCompletedWork, isWarmupRow } from './workout-model.ts'
import { workoutText } from './workout-text.js'
import { tl } from './local-build.js'

/** How many earlier sessions each exercise is compared with. */
const BACK = 3

/**
 * The address of the person's own conversation, checked: https only, and neither of the two
 * addresses easily mistaken for one. A public share link opens a copy of the conversation
 * ('share'), an assistant's start page a new one ('new'). Any other https address is taken as is.
 */
export function aiChatLink(input: string): { url: string } | { error: 'link' | 'share' | 'new' } {
  let u: URL
  try { u = new URL(input.trim()) } catch { return { error: 'link' } }
  if (u.protocol !== 'https:') return { error: 'link' }
  if (/^\/(gemini\/)?share\//.test(u.pathname) || u.hostname === 'share.gemini.google') return { error: 'share' }
  if (/^(gemini\.google\.com|chatgpt\.com|claude\.ai)$/.test(u.hostname) && /^(\/u\/\d+)?(\/app|\/new)?\/?$/.test(u.pathname)) return { error: 'new' }
  return { url: u.href }
}

const trained = (e: any): boolean => (e.sets || []).some((s: any) => hasCompletedWork(s) && !isWarmupRow(s))

/** The sessions before `w` with its exercises, newest first, holding only those exercises. */
export function earlierSessions(workouts: Workout[], w: Workout): Workout[] {
  const left = new Map(w.entries.filter(trained).map(e => [e.id, BACK]))
  const before = workouts.filter(x => x.id !== w.id && workoutAt(x) < workoutAt(w)).sort((a, b) => workoutAt(b) - workoutAt(a))
  const out: Workout[] = []
  for (const x of before) {
    const entries = x.entries.filter(e => trained(e) && (left.get(e.id) || 0) > 0)
    if (!entries.length) continue
    for (const id of new Set(entries.map(e => e.id))) left.set(id, left.get(id)! - 1)
    // Its volume is counted again from these exercises; its own note was about the whole session.
    out.push({ ...x, entries, vol: undefined, note: undefined } as unknown as Workout)
  }
  return out
}

type TextOpts = { unit: string, nameOf: (e: any) => string, speedUnit?: any, warmups?: boolean, state?: State | null }

/** The whole message: what is asked, this session, the earlier ones. */
export function aiMessage(workouts: Workout[], w: Workout, opts: TextOpts): string {
  const old = earlierSessions(workouts, w)
  return [
    tl('Here is a workout I logged. Compare it with my earlier sessions below: which exercises went up, stayed or dropped, and what weight and reps should I aim for next time? Keep it short. Warm-up sets are left out. If something is missing, ask me instead of guessing.'),
    '=== ' + tl('This session') + ' ===',
    workoutText(w, opts as any),
    '=== ' + tl('Earlier sessions, same exercises only') + ' ===',
    ...(old.length ? old.map(x => workoutText(x, opts as any)) : [tl('No earlier session with these exercises.')]),
  ].join('\n\n')
}
