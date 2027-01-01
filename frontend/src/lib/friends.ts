// Friends (views/Friends.jsx, cloudflare/dong-bo). What a friend sees is made here, on the owner's
// own device, out of a short list of things: the lifter and its clothes, the rank, the streak, the
// trophies and the workouts. Body weight, measurements, notes and meals are never put in, and the
// lifter goes out with an average belly and its muscles rounded, so nobody reads them off it either.
import { EXIDX } from './exercises.ts'
import { exUnitOf, viewEntry } from './ex-unit.js'
import { todayISO, weekKey } from './format.ts'
import { gymRanks, TIERS, type Tier } from './gym-rank.ts'
import { setLabel } from './history.ts'
import { lookOf, shapeOf, type Look, type Shape } from './lifter.ts'
import { speedUnitOf } from './speed.js'
import { streakInfo } from './streak.ts'
import { trophiesOf } from './trophies.ts'
import { hasCompletedWork, isWarmupRow } from './workout-model.ts'
import type { Entry, ISODate, State, Workout } from '../types/model.ts'

const LOG_MAX = 30, EX_MAX = 20, SETS_MAX = 12, DAYS_BACK = 15
const WEEK = 7 * 86400000

export interface Card {
  look: Look, shape: Shape
  rank: { tier: Tier, division: string } | null
  cups: [got: number, total: number]
  /** As of the day the card was made; streakNow() says what is left of it today. */
  streak: { n: number, freezes: number }
  /** The day of every workout of the last two weeks, newest first, and of the last one ever. */
  days: ISODate[], last: ISODate | null
}
export interface LogExercise { id: string, n?: string, pr?: boolean, sets: string[] }
export interface LogDay { d: ISODate, name: string, min: number, ex: LogExercise[] }
export interface Friend { id: string, name: string, since: number, at: number | null, card: Card | null }

const doneRows = (e: Entry) => (e.sets || []).filter(s => hasCompletedWork(s) && !isWarmupRow(s))
const sessions = (S: Partial<State>): Workout[] => (S.workouts || [])
  .filter(w => w?.d && (w.entries || []).some(e => doneRows(e).length)).sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : (b.start || 0) - (a.start || 0)))

export function cardOf(S: Partial<State>, today: ISODate = todayISO()): Card {
  const all = sessions(S), cups = trophiesOf(S), streak = streakInfo(S, today), rank = gymRanks(S)?.overall
  const from = Date.parse(today) - DAYS_BACK * 86400000
  // null: no body fat to draw from, which leaves the average belly.
  const shape = shapeOf(S as never, undefined, null)
  return {
    look: lookOf(S as never), shape: Object.fromEntries(Object.entries(shape).map(([k, v]) => [k, Math.round(v * 10) / 10])) as Shape,
    rank: rank ? { tier: rank.tier, division: rank.division } : null, cups: [cups.got, cups.total],
    streak: { n: streak.current, freezes: streak.freezes },
    days: all.filter(w => Date.parse(w.d) >= from).map(w => w.d), last: all[0]?.d ?? null,
  }
}

export function logOf(S: Partial<State>): LogDay[] {
  const speed = speedUnitOf(S as never)
  return sessions(S).slice(0, LOG_MAX).map(w => ({
    d: w.d, name: String(w.name || '').slice(0, 60), min: Math.max(0, Math.round(((w.end || 0) - (w.start || 0)) / 60000)),
    ex: w.entries.filter(e => doneRows(e).length).slice(0, EX_MAX).map(stored => {
      const e = viewEntry(S, stored) as Entry, own = EXIDX[e.id] as { custom?: boolean, n?: string } | undefined
      const n = !own || own.custom ? String(own?.n || stored.n || '').slice(0, 60) : ''
      return {
        id: e.id, ...(n && { n }), ...(w.prs?.includes(e.id) && { pr: true }),
        sets: doneRows(e).slice(0, SETS_MAX).map(s => setLabel(e.id, { ...s, rir: null, rpe: null }, e.target as never, speed, exUnitOf(S, e.id))),
      }
    }),
  }))
}

const isDay = (v: unknown): v is ISODate => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v)
const count = (v: unknown, max = 9999) => Math.min(max, Math.max(0, Math.floor(Number(v)) || 0))
const list = (v: unknown): any[] => (Array.isArray(v) ? v : [])

/** A friend's card as it came in. Another person's device wrote it, so nothing in it is taken on trust. */
export function readCard(raw: any): Card | null {
  if (!raw || typeof raw !== 'object') return null
  const tier = TIERS.find(t => t === raw.rank?.tier), blank = shapeOf({}, null, null)
  return {
    look: lookOf({ lifter: raw.look && typeof raw.look === 'object' ? raw.look : {} }),
    shape: Object.fromEntries(Object.entries(blank).map(([k, v]) => { const n = raw.shape?.[k]; return [k, typeof n === 'number' && n >= 0 && n <= 1 ? n : v] })) as Shape,
    rank: tier ? { tier, division: /^(I{1,3}|IV|V)$/.test(raw.rank.division) ? raw.rank.division : '' } : null,
    cups: [count(raw.cups?.[0]), count(raw.cups?.[1])], streak: { n: count(raw.streak?.n), freezes: count(raw.streak?.freezes, 2) },
    days: list(raw.days).filter(isDay).slice(0, 60), last: isDay(raw.last) ? raw.last : null,
  }
}
export const readLog = (raw: unknown): LogDay[] => list(raw).filter(w => isDay(w?.d)).slice(0, LOG_MAX).map(w => ({
  d: w.d, name: typeof w.name === 'string' ? w.name : '', min: count(w.min),
  ex: list(w.ex).filter(e => typeof e?.id === 'string').slice(0, EX_MAX).map(e => ({
    id: e.id, ...(typeof e.n === 'string' && { n: e.n }), pr: e.pr === true, sets: list(e.sets).filter(s => typeof s === 'string').slice(0, SETS_MAX),
  })),
}))

/** The streak today: a card stays as it was the last time its owner opened the app, a streak does not. */
export function streakNow(card: Card, today: ISODate = todayISO()): number {
  if (!card.last) return 0
  const missed = Math.round((Date.parse(weekKey(today)) - Date.parse(weekKey(card.last))) / WEEK) - 1
  return missed > card.streak.freezes ? 0 : card.streak.n
}

export interface Place { id: string, name: string, card: Card | null, me: boolean, n: number, place: number }
/** This week (from Monday, for everyone alike), most workouts first. The same number is the same place. */
export function weekBoard(me: { id: string, name: string, card: Card }, friends: Friend[], today: ISODate = todayISO()): Place[] {
  const week = weekKey(today)
  const rows = [{ ...me, me: true }, ...friends.map(f => ({ id: f.id, name: f.name, card: f.card, me: false }))]
    .map(p => ({ ...p, n: (p.card?.days || []).filter(d => d <= today && weekKey(d) === week).length }))
    .sort((a, b) => b.n - a.n || Number(b.me) - Number(a.me) || a.name.localeCompare(b.name))
  return rows.map(p => ({ ...p, place: rows.findIndex(q => q.n === p.n) + 1 }))
}

/** The code in an invite: its link, or the code typed or pasted on its own. */
export function inviteCode(text: unknown): string | null {
  const s = String(text ?? '').trim(), inLink = /[?&]add=([^&#\s]+)/.exec(s)?.[1]
  const code = (inLink ?? s).toUpperCase().replace(/[\s-]/g, '')
  return /^[2-9A-Z]{12}$/.test(code) ? code : null
}
export const showInvite = (code: string): string => code.match(/.{1,4}/g)!.join('-')
export const inviteLink = (code: string, base: string): string => base + '#/friends?add=' + code
