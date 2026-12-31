// The first-open screen (components/Welcome.jsx): who sees it. Once per browser, and only on a
// profile nobody has used yet, so an update never puts it in front of someone who already trains.
import type { State } from '../types/model.ts'

export const WELCOMED = 'gym_welcomed'

type Used = Pick<State, 'workouts' | 'routines' | 'bodyweight'> & { active?: unknown }

/** `tour`: the tour's record (lib/tour.js). Asked about the tour before means been here before. */
export function firstOpen(S: Partial<Used> | null, tour: { offered?: unknown; done?: unknown; at?: unknown } = {}): boolean {
  try { if (localStorage.getItem(WELCOMED)) return false } catch { return false }
  if (!S || S.active || tour.offered || tour.done || tour.at) return false
  return !S.workouts?.length && !S.routines?.length && !S.bodyweight?.length
}

export function markWelcomed(): void { try { localStorage.setItem(WELCOMED, '1') } catch { /* asked again next time */ } }
