import { describe, expect, it } from 'vitest'
import { cardOf, inviteCode, inviteLink, logOf, readCard, readLog, showInvite, streakNow, weekBoard, type Card } from './friends.ts'

const set = (w: number | null, r: number, more = {}) => ({ w, r, done: true, ...more })
const session = (id: string, d: string, sets = [set(100, 5)], more = {}) => ({ id, d, start: 0, end: 3600000, name: 'Ngực', entries: [{ id: '0025', sets, note: 'SECRET' }], ...more })
const S: any = {
  unit: 'kg', sex: 'male', heightCm: 177.7, birthYear: 1991, bodyweight: [{ d: '2026-12-30', w: 81.4, t: 1 }],
  measurements: [{ d: '2026-12-30', waist: 88.8, bodyFat: 23.3 }], lifter: { hair: 'curly', top: 'hoodie' },
  workouts: [session('a', '2026-12-29', [set(60, 10, { phase: 'warmup' }), set(100, 5, { rir: 2 }), set(102.5, 5)], { bw: 81.4, note: 'SECRET', prs: ['0025'] }), session('b', '2027-01-01')],
}

describe('what friends see', () => {
  it('has the workouts with their weights, newest first, and no warm-ups', () => {
    const log = logOf(S)
    expect(log.map(w => w.d)).toEqual(['2027-01-01', '2026-12-29'])
    expect(log[1]).toEqual({ d: '2026-12-29', name: 'Ngực', min: 60, ex: [{ id: '0025', pr: true, sets: ['100 kg × 5', '102.5 kg × 5'] }] })
  })
  it('never has the body: no weight, height, fat, waist, age or note', () => {
    const out = JSON.stringify([cardOf(S, '2027-01-01'), logOf(S)])
    for (const secret of ['81.4', '177.7', '88.8', '23.3', '1991', 'SECRET']) expect(out).not.toContain(secret)
  })
  it('draws the same belly whatever the body fat, and muscles too coarse to work back from', () => {
    const shape = (bodyFat: number, w = 81.4) => cardOf({ ...S, measurements: [{ d: '2026-12-30', bodyFat }], bodyweight: [{ d: '2026-12-30', w }] }, '2027-01-01').shape
    expect(shape(9)).toEqual(shape(38))
    expect(shape(20, 81.4)).toEqual(shape(20, 81.9))
  })
  it('names an exercise of your own, which the friend does not have', () => {
    const own = { ...S, workouts: [{ ...session('c', '2027-01-01'), entries: [{ id: 'mine', n: 'Đá tạ', sets: [set(20, 8)] }] }] }
    expect(logOf(own)[0]!.ex[0]!.n).toBe('Đá tạ')
  })
  it('leaves out a session with nothing done in it', () => {
    expect(logOf({ ...S, workouts: [session('x', '2027-01-01', [{ w: 1, r: 1, done: false }])] })).toEqual([])
  })
})

describe('reading a card', () => {
  it('comes back as it was made', () => {
    const made = cardOf(S, '2027-01-01')
    expect(readCard(JSON.parse(JSON.stringify(made)))).toEqual(made)
    expect(readLog(JSON.parse(JSON.stringify(logOf(S)))).map(w => w.ex[0]!.sets)).toEqual(logOf(S).map(w => w.ex[0]!.sets))
  })
  it('survives anything else', () => {
    expect(readCard(null)).toBe(null)
    const c = readCard({ look: 'x', shape: { chest: 99, back: '1' }, rank: { tier: 'god' }, cups: 'no', streak: { n: -4 }, days: [1, '<b>'], last: {} })!
    expect([c.rank, c.cups, c.streak.n, c.days, c.last]).toEqual([null, [0, 0], 0, [], null])
    expect(c.shape.chest).toBeLessThanOrEqual(1)
    expect(readLog([{ d: 'x' }, { d: '2027-01-01', ex: [{ id: 5 }, { id: 'a', sets: [{}, 'ok'] }] }])).toEqual([{ d: '2027-01-01', name: '', min: 0, ex: [{ id: 'a', pr: false, sets: ['ok'] }] }])
  })
})

const card = (days: string[], more: Partial<Card> = {}): Card => ({ ...readCard({})!, days, last: days[0] ?? null, ...more })
describe('the week', () => {
  it('counts workouts from Monday, and equal counts share a place', () => {
    const f = (id: string, days: string[]) => ({ id, name: id, since: 0, at: 0, card: card(days) })
    // 2027-01-01 is a Friday: its week began on 28 December.
    const board = weekBoard({ id: 'me', name: 'Huy', card: card(['2026-12-28', '2026-12-27']) }, [f('An', ['2027-01-01', '2026-12-30']), f('Cu', ['2026-12-29']), { ...f('Ba', []), card: null }], '2027-01-01')
    expect(board.map(p => [p.id, p.n, p.place])).toEqual([['An', 2, 1], ['me', 1, 2], ['Cu', 1, 2], ['Ba', 0, 4]])
  })
  it('ends the streak of a friend who stopped coming', () => {
    const c = card(['2026-12-01'], { streak: { n: 9, freezes: 1 } })
    expect(streakNow(c, '2026-12-08')).toBe(9)   // this week is still open
    expect(streakNow(c, '2026-12-15')).toBe(9)   // one missed, one freeze
    expect(streakNow(c, '2026-12-22')).toBe(0)
  })
})

it('reads an invite from its link or typed by hand', () => {
  const code = 'ABCD2345EFGH'
  expect(inviteCode(inviteLink(code, 'https://x.example/gymrat/'))).toBe(code)
  expect(inviteCode(' abcd-2345-efgh ')).toBe(code)
  expect(showInvite(code)).toBe('ABCD-2345-EFGH')
  for (const no of ['', 'https://opengym.ch/r#1abc', 'ABCD', null]) expect(inviteCode(no)).toBe(null)
})
