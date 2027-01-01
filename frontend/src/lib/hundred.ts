// 100 days of change: a 100 day cut or bulk (views/Hundred.jsx). This fork only.
//
//   S.hundred = { mode, startedOn, pid, startW, targetW, own, prev: { targetW, rateGoal, weekApart } }
//
// The training side is an ordinary programme (lib/programmes.js) over the calendar weeks the 100 days
// touch, 15 or 16 of them, so Home, Plan and the reminders follow it and the plan from before comes
// back at the end. Its weeks are plain ones, no RPE: a week with a target replaces the progression
// rule's prescription, and the rep climb of double progression with it (session-start.js programmePlan).
//
// Where the numbers come from:
//   sets, reps    each muscle twice a week or more, mostly 6 to 12 reps (Helms 2015, PMID 24998610). More
//                 weekly sets grow more, with diminishing returns (Pelland, SportRxiv 460), so a bulk gets
//                 more. In a cut neither more nor fewer sets clearly wins (Schoenfeld's group, 38 lifters),
//                 so a cut keeps a moderate number: recovery is what is short.
//   progression   adding reps works as well as adding load (Plotkin 2022, PeerJ 14142): double progression.
//                 A bulking beginner adds weight every clean session on the big lifts instead.
//   deload        lifters deload every 5.6 weeks on average, for a week (Rogerson 2024, PMC10948666): weeks 6 and 12.
//   cut           0.5 to 1 % of body weight a week, protein 2.3 to 3.1 g per kg of lean mass (Helms 2014,
//                 PMC4033492); a deficit past 500 kcal a day costs lean mass (Murphy & Koehler 2021).
//                 Eating at maintenance in the deload weeks does not burn more fat or save more muscle, but
//                 there is less hunger (Peos 2021, PMID 33587549).
//   bulk          5 to 20 % over maintenance, 0.25 to 0.5 % a week, protein 1.6 to 2.2 g/kg (Iraki 2019,
//                 PMC6680710). Gaining faster adds mostly fat (Helms 2023, PMC10620361).
// The exact choices inside those ranges, and the reps in reserve per block, are this app's own.
import { isoOf, todayISO, uid, weekKey, weekStartOf } from './format.ts'
import { currentSchedule, endProgramme, deleteProgramme, saveProgramme, startProgramme } from './programmes.js'
import type { ISODate, Routine, RoutineSlot, State } from '../types/model.ts'

export const DAYS = 100
export type Mode = 'cut' | 'bulk'
export type Split = 3 | 4 | 5 | 6
export const SPLITS: Split[] = [3, 4, 5, 6]
export const DELOAD_WEEKS = [6, 12]
const KCAL_PER_KG = 7700
const LB = 0.45359237

export interface Hundred {
  mode: Mode, startedOn: ISODate, pid: string, startW: number | null, targetW: number | null
  prev: { targetW: unknown, rateGoal: unknown, weekApart?: unknown }
}
/** What lib/energy.ts knows about this body; null where it cannot tell. */
export interface Energy { bmr?: number | null, tdee?: number | null, bmi?: number | null }

const day = (iso: ISODate) => new Date(iso + 'T12:00:00')
const plusDays = (iso: ISODate, n: number): ISODate => { const d = day(iso); d.setDate(d.getDate() + n); return isoOf(d) }
const daysBetween = (a: ISODate, b: ISODate) => Math.round((day(b).getTime() - day(a).getTime()) / 86400000)

/* ------------------------------------ the routines ------------------------------------ */

/** [exercise, sets in a cut, sets in a bulk, least reps, most reps] */
type Line = [id: string, cut: number, bulk: number, min: number, max: number]
const BIG = new Set(['0025', '0047', '0043', '0085', '0027', '0739'])

const LOWER_A: Line[] = [['0043', 3, 4, 6, 10], ['0085', 3, 4, 6, 10], ['0585', 2, 3, 10, 15], ['0586', 2, 3, 8, 12], ['0605', 3, 4, 10, 15]]
const LOWER_B: Line[] = [['0739', 3, 4, 8, 12], ['0085', 2, 3, 8, 12], ['0586', 3, 3, 8, 12], ['0585', 2, 3, 10, 15], ['0605', 3, 4, 10, 15]]
const ROUTINES: Record<string, [name: string, glyph: string, lines: Line[]]> = {
  fa: ['Full Body A', 'figureStrength', [['0043', 3, 4, 6, 10], ['0025', 3, 4, 6, 10], ['2330', 3, 4, 8, 12], ['0586', 3, 3, 8, 12], ['0334', 2, 3, 10, 15], ['0031', 2, 3, 8, 12]]],
  fb: ['Full Body B', 'figureStrength', [['0085', 3, 4, 6, 10], ['0047', 3, 4, 6, 10], ['1323', 3, 4, 8, 12], ['0585', 3, 3, 10, 15], ['0241', 2, 3, 8, 12], ['0605', 3, 3, 10, 15]]],
  fc: ['Full Body C', 'figureStrength', [['0739', 3, 4, 8, 12], ['0025', 3, 3, 8, 12], ['0027', 3, 4, 6, 10], ['0586', 2, 3, 8, 12], ['0426', 2, 3, 8, 12], ['0313', 2, 3, 8, 12]]],
  ua: ['Upper A', 'barbell', [['0025', 4, 4, 6, 10], ['0027', 3, 4, 6, 10], ['0426', 2, 3, 8, 12], ['2330', 2, 3, 8, 12], ['0334', 2, 3, 10, 15], ['0241', 2, 3, 8, 12], ['0031', 2, 3, 8, 12]]],
  la: ['Lower A', 'legs', LOWER_A],
  ub: ['Upper B', 'barbell', [['0047', 4, 4, 6, 10], ['2330', 3, 4, 8, 12], ['0025', 2, 3, 8, 12], ['1323', 2, 3, 8, 12], ['0334', 3, 4, 10, 15], ['0313', 2, 3, 8, 12], ['0241', 2, 3, 8, 12]]],
  lb: ['Lower B', 'legs', LOWER_B],
  pa: ['Push A', 'barbell', [['0025', 3, 4, 6, 10], ['0426', 2, 3, 8, 12], ['0047', 2, 3, 8, 12], ['0334', 3, 4, 10, 15], ['0241', 3, 3, 8, 12]]],
  pb: ['Push B', 'barbell', [['0047', 3, 4, 6, 10], ['0025', 2, 3, 8, 12], ['0426', 2, 2, 8, 12], ['0334', 3, 3, 10, 15], ['0241', 2, 3, 8, 12]]],
  la2: ['Legs A', 'legs', LOWER_A],
  lb2: ['Legs B', 'legs', LOWER_B],
  ka: ['Pull A', 'pullup', [['0027', 3, 4, 6, 10], ['2330', 2, 3, 8, 12], ['1323', 2, 2, 8, 12], ['0031', 3, 4, 8, 12]]],
  kb: ['Pull B', 'pullup', [['2330', 3, 4, 8, 12], ['1323', 2, 3, 8, 12], ['0027', 2, 2, 8, 12], ['0313', 3, 4, 8, 12]]],
}
/** The week per number of sessions: [weekday, routine]. Every muscle comes up at least twice. */
export const WEEK: Record<Split, [weekday: number, key: string][]> = {
  3: [[1, 'fa'], [3, 'fb'], [5, 'fc']],
  4: [[1, 'ua'], [2, 'la'], [4, 'ub'], [5, 'lb']],
  5: [[1, 'ua'], [2, 'la'], [4, 'pb'], [5, 'ka'], [6, 'lb2']],
  6: [[1, 'pa'], [2, 'ka'], [3, 'la2'], [4, 'pb'], [5, 'kb'], [6, 'lb2']],
}
export const SPLIT_NAME: Record<Split, string> = { 3: 'Full body', 4: 'Upper / Lower', 5: 'Upper / Lower + PPL', 6: 'Push / Pull / Legs' }
export const folderFor = (mode: Mode) => `100 ngày ${mode}`

/** One line as a routine slot. A bulking beginner's big lifts go up by weight, everything else by reps first. */
function slot([id, cut, bulk, min, max]: Line, mode: Mode, beginner: boolean): RoutineSlot {
  const sets = mode === 'cut' ? cut : bulk
  return mode === 'bulk' && beginner && BIG.has(id)
    ? { id, sets, reps: Math.min(max, 8), weight: 0, prog: 'linear' }
    : { id, sets, reps: max, repsMin: min, weight: 0, prog: 'double' }
}

/** The suggested week, weekday to routine key. Moving a day about (swapDays) is the first thing to change in it. */
export const weekOf = (split: Split): Record<string, string> => Object.fromEntries(WEEK[split])
/** What is on weekday `a` goes on `b`, and what `b` had goes on `a`. */
export function swapDays<T>(days: Record<string, T>, a: number, b: number): Record<string, T> {
  const { [a]: on, [b]: there, ...rest } = days
  return { ...rest, ...(on !== undefined ? { [b]: on } : {}), ...(there !== undefined ? { [a]: there } : {}) } as Record<string, T>
}

/** Fresh routines for the split and the weekdays they go on. */
export function buildRoutines(mode: Mode, split: Split, beginner = false, week = weekOf(split)): { routines: Routine[], days: Record<string, string[]> } {
  const routines: Routine[] = [], days: Record<string, string[]> = {}
  for (const [weekday, key] of Object.entries(week)) {
    const [name, emoji, lines] = ROUTINES[key]!
    const r: Routine = { id: uid(), name, emoji, folder: folderFor(mode), prog: 'double', ex: lines.map(l => slot(l, mode, beginner)) }
    routines.push(r)
    days[weekday] = [r.id]
  }
  return { routines, days }
}

/* ------------------------------------ the 100 days ------------------------------------ */

/** The calendar weeks 100 days from `start` touch: 15, or 16 from late in a week. */
export const weeksFor = (start: ISODate, ws = 1): number =>
  Math.round(daysBetween(weekKey(start, ws), weekKey(plusDays(start, DAYS - 1), ws)) / 7) + 1

/** Reps to leave in the tank per block. A cut never goes to one: there is less to recover with. */
const RIR: Record<Mode, [number, number, number]> = { cut: [3, 2, 2], bulk: [3, 2, 1] }
export const rirOf = (mode: Mode, block: number): number => RIR[mode][block]!
export const blockOfWeek = (week: number): number => (week <= DELOAD_WEEKS[0]! ? 0 : week <= DELOAD_WEEKS[1]! ? 1 : 2)

export interface HundredStatus {
  mode: Mode, day: number, done: boolean, week: number, weeks: number, block: number, deload: boolean, rir: number, end: ISODate
}
export const hundredOf = (S: State): Hundred | null => {
  const h = S.hundred as Hundred | null | undefined
  return h && (h.mode === 'cut' || h.mode === 'bulk') && /^\d{4}-\d{2}-\d{2}$/.test(h.startedOn) ? h : null
}
/** Where the challenge stands, or null when none is on. */
export function hundredStatus(S: State, today: ISODate = todayISO()): HundredStatus | null {
  const h = hundredOf(S)
  if (!h) return null
  const ws = weekStartOf(S)
  const n = Math.max(1, daysBetween(h.startedOn, today) + 1)
  const at = n > DAYS ? plusDays(h.startedOn, DAYS - 1) : today
  const week = Math.max(1, Math.round(daysBetween(weekKey(h.startedOn, ws), weekKey(at, ws)) / 7) + 1)
  const block = blockOfWeek(week), deload = DELOAD_WEEKS.includes(week)
  return { mode: h.mode, day: Math.min(DAYS, n), done: n > DAYS, week, weeks: weeksFor(h.startedOn, ws), block, deload, rir: deload ? 4 : rirOf(h.mode, block), end: plusDays(h.startedOn, DAYS - 1) }
}

export interface Cell { d: ISODate, trained: boolean, deload: boolean, when: 'past' | 'today' | 'future' }
/** The 100 days as squares, for the board. */
export function cells(S: State, today: ISODate = todayISO()): Cell[] {
  const h = hundredOf(S)
  if (!h) return []
  const ws = weekStartOf(S), first = weekKey(h.startedOn, ws)
  const trained = new Set(S.workouts.map(w => w.d))
  return Array.from({ length: DAYS }, (_, i) => {
    const d = plusDays(h.startedOn, i)
    return { d, trained: trained.has(d), deload: DELOAD_WEEKS.includes(Math.round(daysBetween(first, weekKey(d, ws)) / 7) + 1), when: d < today ? 'past' : d === today ? 'today' : 'future' }
  })
}

/* ------------------------------------ eating ------------------------------------ */

const to = (n: number, step: number) => Math.round(n / step) * step
/** Calories a day, or null without a TDEE. A deload week of a cut eats at maintenance. Never under the BMR. */
export function kcalFor(mode: Mode, e: Energy | null | undefined, deload = false): number | null {
  const tdee = Number(e?.tdee) || 0
  if (!tdee) return null
  if (mode === 'bulk') return to(tdee * 1.1, 50)
  if (deload) return to(tdee, 50)
  return Math.max(to(tdee - Math.min(500, tdee * 0.2), 50), Math.ceil((Number(e?.bmr) || 0) / 50) * 50)
}
/** Protein a day in grams: by lean mass in a cut when body fat is known, else by body weight. */
export function proteinFor(mode: Mode, kg: number, fatPct: number | null = null): number | null {
  if (!(kg > 0)) return null
  if (mode === 'bulk') return to(kg * 1.8, 5)
  return to(fatPct != null && fatPct > 0 ? kg * (1 - fatPct / 100) * 2.6 : kg * 2, 5)
}
/** The corridor for the weekly rate on the body-weight card (lib/bodyweight.js rateCorridor). */
export const rateFor = (mode: Mode) => (mode === 'cut' ? { dir: 'lose', by: '%', lo: 0.4, hi: 1 } : { dir: 'gain', by: '%', lo: 0.25, hi: 0.5 })

const inKg = (w: number, unit: unknown) => (unit === 'lb' ? w * LB : w)
/**
 * About what the scale says after 100 days, in the profile's unit: the calories above turned into weight,
 * or the middle of the usual weekly rate without them. An estimate to aim at, not a promise.
 */
export function targetWeight(mode: Mode, w: number, unit: unknown, e: Energy | null | undefined): number | null {
  if (!(w > 0)) return null
  const kg = inKg(w, unit), kcal = kcalFor(mode, e)
  const eatDays = mode === 'cut' ? DAYS - 14 : DAYS
  const delta = kcal != null ? (kcal - Number(e!.tdee)) * eatDays / KCAL_PER_KG : mode === 'cut' ? -kg * 0.06 : kg * 0.05
  return Math.round((kg + delta) / (unit === 'lb' ? LB : 1) * 2) / 2
}

/** Why a cut is not on offer: under 18, or already underweight. Null when it is. */
export function noCut(e: Energy | null | undefined, age: number | null): 'age' | 'thin' | null {
  if (age != null && age < 18) return 'age'
  return Number(e?.bmi) > 0 && Number(e!.bmi) < 18.5 ? 'thin' : null
}

/* ------------------------------------ start and end ------------------------------------ */

export interface StartOptions { mode: Mode, split: Split | 'own', week?: Record<string, string>, beginner?: boolean, w?: number | null, energy?: Energy | null }

/** Starts the 100 days (inside store.update). `split: 'own'` keeps the schedule you train by now. */
export function startHundred(s: State, { mode, split, week, beginner = false, w = null, energy = null }: StartOptions, today: ISODate = todayISO()): void {
  if (hundredOf(s)) endHundred(s, today)
  if (s.programme) endProgramme(s, today)
  let schedule: { days?: Record<string, string[]>, sequence?: string[] }
  if (split === 'own') schedule = currentSchedule(s) as typeof schedule
  else {
    const built = buildRoutines(mode, split, beginner, week)
    const ids: Record<string, string> = {}
    for (const r of built.routines) {
      // A second round takes the routines of the first one back, with their history, as long as they are as built.
      const have = s.routines.find(x => x.name === r.name && x.folder === r.folder && JSON.stringify(x.ex) === JSON.stringify(r.ex))
      if (!have) s.routines.push(r)
      ids[r.id] = (have || r).id
    }
    schedule = { days: Object.fromEntries(Object.entries(built.days).map(([d, list]) => [d, list.map(id => ids[id]!)])) }
  }
  const pid = uid()
  const weeks = Array.from({ length: weeksFor(today, weekStartOf(s)) }, (_, i) => (DELOAD_WEEKS.includes(i + 1) ? { deload: true } : {}))
  saveProgramme(s, { id: pid, name: folderFor(mode), at: Date.now(), weeks, ...schedule })
  startProgramme(s, pid, today)
  const targetW = w ? targetWeight(mode, w, s.unit, energy) : null
  const h: Hundred = { mode, startedOn: today, pid, startW: w || null, targetW, prev: { targetW: s.targetW ?? null, rateGoal: s.rateGoal ?? null, weekApart: s.weekApart ?? null } }
  s.hundred = h
  s.rateGoal = rateFor(mode)
  if (targetW) s.targetW = targetW
}

/** Moves a weekday's sessions to another one while it runs (inside store.update); two busy days trade places. */
export function moveDay(s: State, a: number, b: number): void {
  s.week = swapDays(s.week || {}, a, b)
  s.weekApart = swapDays((s.weekApart || {}) as Record<string, true>, a, b)
}

/** Ends it: the plan, the goal weight and the weekly rate from before come back, unless you changed them since. */
export function endHundred(s: State, today: ISODate = todayISO()): void {
  const h = hundredOf(s)
  if (!h) return
  deleteProgramme(s, h.pid, today)
  if (h.targetW && s.targetW === h.targetW) s.targetW = h.prev?.targetW ?? null
  if (JSON.stringify(s.rateGoal) === JSON.stringify(rateFor(h.mode))) s.rateGoal = h.prev?.rateGoal ?? null
  s.weekApart = h.prev?.weekApart ?? null
  s.hundred = null
}
