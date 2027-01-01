// What your lifter is feeling right now (components/Lifter.jsx draws it): read off the log and the
// clock, nothing stored. Never a comment on the body, and a day marked as sick or away is left alone.
import { loadOfWorkouts } from './muscles.ts'
import { workoutAt } from './history.ts'
import { excusedOn } from './day-notes.js'
import { REGIONS } from './recovery-hint.js'

export type Mood = 'train' | 'sleep' | 'proud' | 'pumped' | 'sore' | 'miss' | 'hungry' | 'music'
/** The few words beside the lifter. */
export const MOOD_TEXT: Record<Mood, string> = {
  train: 'Mid-workout, do not disturb', sleep: 'Muscles grow while you sleep', proud: 'New record today!', pumped: "Today's workout is done",
  sore: 'Legs are toast, stairs are the enemy', miss: 'The weights miss you', hungry: 'Time to eat', music: 'Lost in the playlist',
}
const MISS_DAYS = 5, LEG_SETS = 4   // days without a workout; effective leg sets that are felt the next days

const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

interface Log { active?: unknown, workouts?: Record<string, unknown>[], lifter?: { extra?: string } | null }

export function moodOf(S: Log, now = new Date()): Mood | null {
  if (S.active) return 'train'
  const h = now.getHours()
  if (h >= 23 || h < 5) return 'sleep'
  const noon = (d: Date) => new Date(d).setHours(12, 0, 0, 0)
  const ago = (w: unknown) => Math.round((noon(now) - noon(new Date(workoutAt(w as never) as number))) / 864e5)
  const list = (S.workouts || []).map(w => ({ w, d: ago(w) })).filter(x => x.d >= 0)
  const today = list.filter(x => x.d === 0)
  if (today.length) return today.some(x => (x.w.prs as unknown[] | undefined)?.length) ? 'proud' : 'pumped'
  const load = loadOfWorkouts(list.filter(x => x.d <= 2).map(x => x.w) as never) as Record<string, number>
  if (REGIONS.legs.reduce((n, m) => n + (load[m] || 0), 0) >= LEG_SETS) return 'sore'
  const note = Array.from({ length: MISS_DAYS }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)).some(d => excusedOn(S as never, isoOf(d)))
  if (list.length && !note && Math.min(...list.map(x => x.d)) >= MISS_DAYS) return 'miss'
  if ((h >= 11 && h < 13) || (h >= 18 && h < 20)) return 'hungry'
  return S.lifter?.extra === 'headphones' ? 'music' : null
}
