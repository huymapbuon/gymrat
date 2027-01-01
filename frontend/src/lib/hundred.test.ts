import { describe, expect, it } from 'vitest'
import { DELOAD_WEEKS, SPLITS, WEEK, buildRoutines, cells, endHundred, hundredStatus, kcalFor, moveDay, noCut, proteinFor, startHundred, swapDays, targetWeight, weekOf, weeksFor, type Mode } from './hundred.ts'
import { EXIDX } from './exercises.ts'
import { programmeSlot, programmeStatus } from './programmes.js'
import { effectiveRoutineIds } from './history.ts'
import { buildPlannedEntry } from './session-start.js'
import type { State } from '../types/model.ts'

const MON = '2027-01-04'
const profile = (over = {}): State => ({ unit: 'kg', weekStart: 1, workouts: [], routines: [{ id: 'mine', name: 'Mine', ex: [] }], week: { 2: ['mine'] }, dayPlan: {}, bodyweight: [], exWeights: {}, targetW: 80, rateGoal: null, ...over } as unknown as State)
const plus = (iso: string, n: number) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 86400000).toISOString().slice(0, 10)

describe('the routines', () => {
  // Direct sets, and half a set where the muscle helps (Pelland's fractional count).
  const weekly = (mode: Mode, split: (typeof SPLITS)[number]) => {
    const n: Record<string, number> = {}, days: Record<string, Set<string>> = {}
    for (const r of buildRoutines(mode, split).routines) for (const c of r.ex) {
      const ex = EXIDX[c.id]!
      const add = (m: string, k: number) => { n[m] = (n[m] || 0) + k * c.sets!; if (k === 1) (days[m] ||= new Set()).add(r.id) }
      add(ex.tg === 'lats' ? 'upper back' : ex.tg!, 1)
      for (const m of ex.sm || []) add(m, 0.5)
    }
    return { n, days }
  }
  it('trains every big muscle twice a week or more, enough but not endless, and a bulk harder than a cut', () => {
    for (const split of SPLITS) {
      const cut = weekly('cut', split), bulk = weekly('bulk', split)
      for (const m of ['pectorals', 'upper back', 'quads', 'hamstrings']) {
        const at = `${split} days, ${m}`
        expect(cut.days[m]!.size, at).toBeGreaterThanOrEqual(2)
        expect(cut.n[m], at).toBeGreaterThanOrEqual(8)
        expect(bulk.n[m], at).toBeGreaterThan(cut.n[m]!)
        expect(bulk.n[m], at).toBeLessThanOrEqual(22)
      }
    }
  })
  it('keeps one session to 24 sets at most and has as many sessions as asked', () => {
    for (const split of SPLITS) for (const mode of ['cut', 'bulk'] as const) {
      const { routines, days } = buildRoutines(mode, split)
      expect(Object.keys(days)).toHaveLength(split)
      expect(WEEK[split]).toHaveLength(split)
      for (const r of routines) expect(r.ex.reduce((a, c) => a + c.sets!, 0), r.name).toBeLessThanOrEqual(24)
    }
  })
  it('adds weight every session only on the big lifts of a bulking beginner', () => {
    const rules = (mode: Mode, beginner: boolean) => new Set(buildRoutines(mode, 4, beginner).routines.flatMap(r => r.ex.map(c => c.prog)))
    expect(rules('bulk', true)).toEqual(new Set(['linear', 'double']))
    expect(rules('bulk', false)).toEqual(new Set(['double']))
    expect(rules('cut', true)).toEqual(new Set(['double']))
  })
})

describe('the 100 days', () => {
  it('fits a programme from any weekday', () => {
    for (let i = 0; i < 7; i++) expect([15, 16]).toContain(weeksFor(plus(MON, i)))
  })
  it('counts days and weeks, and is over after day 100', () => {
    const s = profile()
    startHundred(s, { mode: 'cut', split: 4 }, MON)
    expect(hundredStatus(s, MON)).toMatchObject({ day: 1, week: 1, deload: false, rir: 3, done: false })
    expect(hundredStatus(s, plus(MON, 35))).toMatchObject({ day: 36, week: 6, deload: true })
    expect(hundredStatus(s, plus(MON, 99))).toMatchObject({ day: 100, week: 15, done: false, rir: 2 })
    expect(hundredStatus(s, plus(MON, 100))).toMatchObject({ day: 100, done: true })
    // the same weeks are light in the programme
    for (const i of [0, 35, 77, 99]) expect(!!programmeStatus(s, plus(MON, i))!.current!.deload).toBe(hundredStatus(s, plus(MON, i))!.deload)
  })
  it('draws 100 squares, two weeks of them light', () => {
    const s = profile({ workouts: [{ id: 'w', d: plus(MON, 1), entries: [] }] })
    startHundred(s, { mode: 'bulk', split: 3 }, MON)
    const c = cells(s, plus(MON, 2))
    expect(c).toHaveLength(100)
    expect(c.filter(x => x.deload)).toHaveLength(7 * DELOAD_WEEKS.length)
    expect(c.slice(0, 4).map(x => [x.trained, x.when])).toEqual([[false, 'past'], [true, 'past'], [false, 'today'], [false, 'future']])
  })
  it('takes the plan over and gives it back, with the goals', () => {
    const s = profile()
    startHundred(s, { mode: 'cut', split: 4, w: 94, energy: { tdee: 2800, bmr: 1900 } }, MON)
    expect(effectiveRoutineIds(s, MON)).toHaveLength(1)
    expect(s.week![2]).not.toEqual(['mine'])
    expect(s.targetW).toBe(88.5)
    endHundred(s, plus(MON, 10))
    expect(s.week).toEqual({ 2: ['mine'] })
    expect([s.targetW, s.rateGoal, s.programme, s.hundred, s.programmes]).toEqual([80, null, null, null, {}])
  })
  it('keeps a goal weight changed on the way', () => {
    const s = profile()
    startHundred(s, { mode: 'cut', split: 4, w: 94 }, MON)
    s.targetW = 86
    endHundred(s)
    expect(s.targetW).toBe(86)
  })
  it('runs over your own plan, also from inside another programme or another 100 days', () => {
    const s = profile()
    startHundred(s, { mode: 'bulk', split: 5 }, MON)
    startHundred(s, { mode: 'cut', split: 'own' }, MON)
    expect(s.week).toEqual({ 2: ['mine'] })
    expect(Object.keys(s.programmes as object)).toHaveLength(1)
  })
  it('takes the same routines back in a second round', () => {
    const s = profile()
    startHundred(s, { mode: 'cut', split: 6 }, MON)
    const n = s.routines.length
    startHundred(s, { mode: 'cut', split: 6 }, plus(MON, 100))
    expect(s.routines).toHaveLength(n)
  })
  it('leaves double progression its rep climb, and takes weight off in a light week', () => {
    const s = profile()
    startHundred(s, { mode: 'cut', split: 4 }, MON)
    const r = s.routines.find(x => x.name === 'Upper A')!, cfg = r.ex[0]!
    s.workouts.push({ id: 'w', d: MON, routineIds: [r.id], entries: [{ id: cfg.id, rid: r.id, target: { ...cfg, weight: 80, reps: 6 }, sets: Array.from({ length: 4 }, () => ({ w: 80, r: 7, done: true })) }] })
    const on = (d: string) => (buildPlannedEntry({ ...s, active: { id: 'a', d, entries: [] } } as never, cfg as never, r as never, {}) as { target: { weight: number, reps: number } }).target
    expect(on(plus(MON, 7))).toMatchObject({ weight: 80, reps: 8 })
    expect(on(plus(MON, 35)).weight).toBeLessThan(80)
  })
})

describe('a week of your own', () => {
  it('moves a day to a rest day, and two busy days trade places', () => {
    expect(swapDays({ 1: 'a', 2: 'b' }, 1, 3)).toEqual({ 3: 'a', 2: 'b' })
    expect(swapDays({ 1: 'a', 2: 'b' }, 1, 2)).toEqual({ 2: 'a', 1: 'b' })
    expect(swapDays({ 1: 'a' }, 1, 1)).toEqual({ 1: 'a' })
  })
  it('starts on the days as moved', () => {
    const s = profile()
    startHundred(s, { mode: 'cut', split: 3, week: swapDays(weekOf(3), 5, 0) }, MON)
    expect(Object.keys(s.week!)).toEqual(['0', '1', '3'])
    expect(s.routines.find(r => r.id === [s.week![0]].flat()[0])!.name).toBe('Full Body C')
  })
  it('keeps the light weeks for a workout added on the way, and drops them for one taken off', () => {
    const s = profile(), week6 = plus(MON, 35)
    startHundred(s, { mode: 'cut', split: 4 }, MON)
    const off = [s.week![1]].flat()[0]!
    expect(programmeSlot(s, 'mine', '0025', week6)).toBeNull()
    s.week![1] = ['mine']
    expect(programmeSlot(s, 'mine', '0025', week6)).toMatchObject({ deload: true })
    expect(programmeSlot(s, off, '0025', week6)).toBeNull()
  })
  it('gives the old plan back whole after days were moved', () => {
    const s = profile({ weekApart: { 2: true } })
    startHundred(s, { mode: 'cut', split: 'own' }, MON)
    moveDay(s, 2, 4)
    expect([s.week, s.weekApart]).toEqual([{ 4: ['mine'] }, { 4: true }])
    endHundred(s)
    expect([s.week, s.weekApart]).toEqual([{ 2: ['mine'] }, { 2: true }])
  })
})

describe('eating', () => {
  it('takes a fifth off for a cut, 500 kcal at most, and never goes under the BMR', () => {
    expect(kcalFor('cut', { tdee: 2000, bmr: 1500 })).toBe(1600)
    expect(kcalFor('cut', { tdee: 3000, bmr: 1900 })).toBe(2500)
    expect(kcalFor('cut', { tdee: 1800, bmr: 1500 })).toBe(1500)
    expect(kcalFor('cut', { tdee: 3000, bmr: 1900 }, true)).toBe(3000)
    expect(kcalFor('bulk', { tdee: 2500, bmr: 1700 })).toBe(2750)
    expect(kcalFor('cut', null)).toBeNull()
  })
  it('goes by lean mass in a cut', () => {
    expect(proteinFor('cut', 94, 28)).toBe(175)
    expect(proteinFor('cut', 70)).toBe(140)
    expect(proteinFor('bulk', 65, 15)).toBe(115)
    expect(proteinFor('bulk', 0)).toBeNull()
  })
  it('aims at a weight the calories lead to, inside the usual weekly rates', () => {
    for (const [mode, kg, tdee] of [['cut', 94, 2800], ['cut', 65, 2300], ['bulk', 60, 2400], ['bulk', 80, 2900]] as const) {
      const per = Math.abs(targetWeight(mode, kg, 'kg', { tdee, bmr: 1500 })! - kg) / kg * 100 / (mode === 'cut' ? 86 / 7 : 100 / 7)
      expect(per).toBeGreaterThanOrEqual(mode === 'cut' ? 0.4 : 0.25)
      expect(per).toBeLessThanOrEqual(mode === 'cut' ? 1 : 0.5)
    }
    expect(targetWeight('cut', 200, 'lb', null)).toBe(188)
  })
  it('does not offer a cut to a minor or to someone underweight', () => {
    expect(noCut({ bmi: 24 }, 17)).toBe('age')
    expect(noCut({ bmi: 18 }, 25)).toBe('thin')
    expect(noCut({ bmi: 24 }, 25)).toBeNull()
    expect(noCut(null, null)).toBeNull()
  })
})
