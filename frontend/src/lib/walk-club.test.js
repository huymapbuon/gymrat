import { describe, it, expect } from 'vitest'
import { LANDMARKS, PLACES, headTo, heightOf, isWalk, landmarksAt, tripAt, walkOf, walkTier, walkTotals, walkYear } from './walk-club.ts'

const TREADMILL = '3666', WALK = '2258', BIKE = '2138', RUN = '0685', TREAD_RUN = '2197'
const walk = (id, ...sets) => ({ id, sets: sets.map(s => ({ done: true, ...s })) })
const S = (...entries) => ({ unit: 'kg', workouts: entries.map((e, i) => ({ id: 'w' + i, d: '2026-12-0' + (i + 1), start: 1, end: 2, entries: [e] })) })

describe('what a walk adds up to', () => {
  it('4 km/h at 12 % for half an hour is 2 km and 238 m: past the Vietcombank Tower, short of the top of the Eiffel Tower', () => {
    const w = walkOf(walk(TREADMILL, { min: 30, speed: 4, incline: 12 }))
    expect(w.km).toBeCloseTo(2)
    expect(Math.round(w.up)).toBe(238)
    expect(landmarksAt(w.up)).toMatchObject({ passed: { name: 'Vietcombank Tower' }, next: { name: 'Bitexco tower' } })
  })
  it('at 4 miles an hour it does, and the top of Landmark 72', () => {
    expect(landmarksAt(walkOf(walk(TREADMILL, { min: 30, speed: 6.437, incline: 12 })).up).passed.name).toBe('Landmark 72')
  })
  it('flat walking climbs nothing, and a set not ticked counts for nothing', () => {
    expect(walkOf(walk(TREADMILL, { min: 30, speed: 5 }, { min: 30, speed: 5, incline: 10, done: false }))).toEqual({ min: 30, km: 2.5, up: 0 })
  })
  it('minutes alone count as an easy walk', () => {
    expect(walkOf(walk(WALK, { min: 30 })).km).toBe(2)
  })
  it('a typed distance wins over the speed', () => {
    expect(walkOf(walk(WALK, { min: 60, speed: 5, km: 6 })).km).toBe(6)
  })
})

describe('the walking log', () => {
  it('takes walks and the treadmill, not a bike or a run outside', () => {
    expect([TREADMILL, WALK, TREAD_RUN, BIKE, RUN].map(id => isWalk({}, { id }))).toEqual([true, true, true, false, false])
  })
  it('sums every workout and keeps the highest climb', () => {
    const t = walkTotals(S(walk(TREADMILL, { min: 30, speed: 4, incline: 12 }), walk(WALK, { min: 60, speed: 5 }), walk(BIKE, { min: 60, speed: 20 })))
    expect(t).toMatchObject({ min: 90, km: 7, n: 2 })
    expect(Math.round(t.best)).toBe(238)
    expect(walkTotals(null)).toEqual({ min: 0, km: 0, up: 0, best: 0, n: 0 })
  })
  it('climbing, distance and minutes each have their tiers', () => {
    expect(['up', 'km', 'min'].map(k => walkTier(k, 0))).toEqual(['wood', 'wood', 'wood'])
    expect(walkTier('up', 330)).toBe('gold')
    expect(walkTier('km', 42)).toBe('gold')
    expect(walkTier('min', 99999)).toBe('challenger')
  })
})

describe('the trip', () => {
  const ids = t => t.been.map(p => p.id)
  it('suggests the nearest place, and what is left over on arrival goes to the next', () => {
    expect(tripAt({}, 0)).toMatchObject({ been: [], to: { id: 'binh-duong' }, gone: 0 })
    const t = tripAt({}, 42)
    expect(ids(t)).toEqual(['binh-duong'])
    expect(t.to.id).toBe('my-tho')
    expect(t.gone).toBeCloseTo(12)
    expect(t.left).toBeCloseTo(53)
  })
  it('a place picked comes next and keeps the kilometres of the trip under way', () => {
    const s = S(walk(WALK, { min: 60, km: 42 }))
    s.walkTo = headTo(s, 'da-lat')
    expect(s.walkTo).toEqual(['binh-duong', 'da-lat'])
    expect(tripAt(s, 42)).toMatchObject({ to: { id: 'da-lat' } })
    expect(tripAt(s, 42).gone).toBeCloseTo(12)
    expect(tripAt(s, 330).to.id).toBe('my-tho')
  })
  it('starts over after the last place', () => {
    const all = PLACES.filter(p => p.group === 'city').reduce((n, p) => n + p.km, 0)
    expect(tripAt({}, all + 1)).toMatchObject({ to: { id: 'binh-duong' } })
  })
  it('a lap of a park starts from nothing, and the road waits for the next city', () => {
    const s = S(walk(WALK, { min: 60, km: 22 })), at = km => tripAt(s, km)
    s.walkTo = headTo(s, 'tao-dan')
    expect(at(22)).toMatchObject({ been: [], to: { id: 'tao-dan' } })
    expect(at(22).gone).toBeCloseTo(0)
    const { km } = at(22).to
    expect(at(22 + km + .01)).toMatchObject({ been: [{ id: 'tao-dan' }], to: { group: 'park' } })
    s.workouts[0].entries[0].sets[0].km = 23 + km
    s.walkTo = headTo(s, 'da-lat')
    expect(at(23 + km)).toMatchObject({ been: [{ id: 'tao-dan' }], to: { id: 'da-lat' } })
    expect(at(23 + km).gone).toBeCloseTo(23)
    s.walkTo = headTo(s, 'binh-duong')
    expect(at(23 + km).gone).toBeCloseTo(23)
  })
  it('goes on with parks after a park, round again after the last of them', () => {
    const [a, b, ...rest] = PLACES.filter(p => p.group === 'park'), s = { walkTo: [b.id] }
    expect(tripAt(s, 0).to).toBe(b)
    expect(tripAt(s, b.km + .01).to).toBe(a)
    expect(tripAt(s, [a, b, ...rest].reduce((n, p) => n + p.km, 0) + .01).to).toBe(a)
  })
  it('a year has its own kilometres, climb and places', () => {
    const s = S(walk(WALK, { min: 60, km: 20 }), walk(WALK, { min: 60, km: 20 }))
    s.workouts[1].d = '2027-01-02'
    expect(walkYear(s, 2027)).toMatchObject({ km: 20, min: 60, been: [{ id: 'binh-duong' }] })
    expect(walkYear(s, 2026)).toMatchObject({ km: 20, been: [] })
    expect(walkYear(s, 2025)).toBe(null)
  })
  it('landmarks and places go up, and a height reads in its own unit', () => {
    for (const l of [LANDMARKS.map(x => x.m), PLACES.filter(p => p.group === 'city').map(x => x.km)]) expect(l).toEqual([...l].sort((a, b) => a - b))
    expect(['Everest', 'The Moon', 'Mars', 'The Andromeda galaxy'].map(n => heightOf(LANDMARKS.find(l => l.name === n).m))).toEqual([[8849, 'm'], [384400, 'km'], [78, 'Mkm'], [2.5, 'Mly']])
    expect(['Saturn', 'Proxima Centauri', 'The heart of the Milky Way'].map(n => heightOf(LANDMARKS.find(l => l.name === n).m))).toEqual([[1.3, 'Bkm'], [4.2, 'ly'], [26000, 'ly']])
  })
})
