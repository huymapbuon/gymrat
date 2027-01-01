import { describe, expect, it } from 'vitest'
import { ANIME, PRO, SECRET, dress, lockOf, suitWith, CUTS, HERITAGE, INKS, PRINTS, SLOTS, bagProgress, closedBags, drawItem, itemOf, openBag, ownedItems, setWith, setsOf, sizeOf, wornSet, SETS } from './wardrobe.ts'
import { WARDROBE_VI } from './wardrobe-vi.ts'
import { rankFor } from './gym-rank.ts'
import { CHAMPION, buildOf, lookOf } from './lifter.ts'
import { mergeStates } from './sync-merge.ts'
import { isoOf, todayISO } from './format.ts'

const day = (n: number) => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - n); return isoOf(d) }
const routine = { id: 'r1', name: 'A', ex: [{ id: 'squat', sets: 3, reps: 5 }, { id: 'bench', sets: 3, reps: 5 }] }
const done = (...ids: string[]) => ids.map(id => ({ id, sets: [{ w: 50, r: 5, done: true }] }))
const workout = (d: string, entries: unknown[], id = 'w' + d, start = 1) => ({ id, d, start, routineId: 'r1', entries })
const state = (workouts: unknown[] = [], more = {}) => ({ routines: [routine], week: { 0: 'r1', 1: 'r1', 2: 'r1', 3: 'r1', 4: 'r1', 5: 'r1', 6: 'r1' }, workouts, ...more }) as never

describe('the collection', () => {
  it('has more than 5,000 different items in every slot for either body', () => {
    for (const body of ['male', 'female'] as const) for (const slot of SLOTS) expect(sizeOf(slot, body), `${body} ${slot}`).toBeGreaterThan(5000)
  })
  it('reads an id back, and nothing else', () => {
    expect(itemOf('tee.camo.mint')).toMatchObject({ slot: 'top', cut: 'tee', print: 'camo', rarity: 'rare' })
    expect(itemOf('tee.plain.gold')?.rarity).toBe('epic')
    expect(itemOf('slipon.plain.black')?.rarity).toBe('rare')   // a plain tee is common, a skate shoe never is
    expect(itemOf('nonla')).toMatchObject({ slot: 'extra', rarity: 'legend' })
    for (const bad of ['tee', 'tee.camo', 'tee.camo.mint.x', 'tee.nope.mint', 'constructor', '__proto__.camo.mint', '', null, 7]) expect(itemOf(bad)).toBeNull()
    expect(itemOf('bra.plain.pink', 'male')).toBeNull()
  })
  it('has a Vietnamese word for every cut, print and colour', () => {
    const shared = ['Sports bra', 'Lifting belt', 'Gold', 'Stringer']   // in the VI map of local-build.js already
    const words = [...Object.values(CUTS).map(c => c.name), ...Object.values(PRINTS), ...Object.values(INKS).map(i => i.name)]
    expect(words.filter(w => !WARDROBE_VI[w] && !shared.includes(w))).toEqual([])
  })
})

describe('drawing', () => {
  it('always finds the same in the same bag, for that body, and every rarity comes up', () => {
    const seen: Record<string, number> = {}
    let skate = 0
    for (let i = 0; i < 2000; i++) {
      const id = drawItem('s' + i, 'female')
      expect(drawItem('s' + i, 'female')).toBe(id)
      const item = itemOf(id, 'female')
      expect(item, id).not.toBeNull()
      if (item!.rare) skate++
      seen[item!.rarity] = (seen[item!.rarity] || 0) + 1
    }
    expect(skate / 2000).toBeGreaterThan(0.025)
    expect(seen.common! / 2000).toBeCloseTo(0.45, 1)
    expect(seen.epic! / 2000).toBeCloseTo(0.2, 1)
    expect(seen.secret! / 2000).toBeLessThan(0.02)
    expect(seen.secret).toBeGreaterThan(5)
    expect(seen.pro! / 2000).toBeGreaterThan(0.025)
    expect(seen.pro! / 2000).toBeLessThan(0.055)
    expect(seen.legend! / 2000).toBeGreaterThan(0.025)
    expect(seen.legend! / 2000).toBeLessThan(0.055)
  })
  it('has whole outfits above legendary, for either body, each only once', () => {
    expect(itemOf('shadow')).toMatchObject({ slot: 'top', rarity: 'secret' })
    expect(itemOf('mechanic', 'female')).toMatchObject({ slot: 'top', rarity: 'pro' })
    const all = Object.keys({ ...SECRET, ...PRO })
    for (const id of all) { const as = suitWith(id)!.as; if (as?.hair) expect(lookOf({ lifter: { body: 'male', hair: as.hair as never, beard: as.beard as never } })).toMatchObject({ hair: as.hair, beard: as.beard || 'none' }) }   // hair that can be drawn
    expect(all).toHaveLength(Object.keys(SECRET).length + Object.keys(PRO).length)
    for (const id of all) expect([CUTS, HERITAGE, ANIME].some(l => id in l), id).toBe(false)
    expect(all.map(id => suitWith(id)!.name).filter(n => !WARDROBE_VI[n])).toEqual([])
    for (let i = 0; i < 1000; i++) expect(all).not.toContain(drawItem('s' + i, 'male', all))
  })
  it('takes a whole outfit off for clothes that it would hide', () => {
    const look = { top: 'shadow', bottom: 'shorts' }
    expect(dress(look, { bottom: 'kho' })).toEqual({ top: 'tank', bottom: 'kho' })
    expect(dress({ top: 'venice' }, { extra: 'nonla' })).toEqual({ top: 'tank', extra: 'nonla' })
    expect(dress(look, { top: 'gi' }).top).toBe('gi')
    for (const p of [{ body: 'female' }, { hair: 'bald' }, { face: 'calm' }]) expect(dress(look, p).top).toBe('shadow')
    expect(dress({ top: 'gi' }, { bottom: 'kho' }).top).toBe('gi')
  })
  it('never draws something owned, and keeps going once every heritage piece is', () => {
    const own = new Set(Object.keys(HERITAGE))
    for (let i = 0; i < 1500; i++) { const id = drawItem('d' + i, 'male', own); expect(own.has(id)).toBe(false); own.add(id) }
  })
})

describe('outfits', () => {
  const look = (o = {}) => ({ body: 'male' as const, top: 'ninja-top', bottom: 'ninja-bottom', shoes: 'ninja-shoes', extra: 'ninja-extra', ...o })
  const own = (...ids: string[]) => ids.map(id => itemOf(id)!)
  it('has four anime pieces a set, a word in Vietnamese for each, and no id of two kinds', () => {
    expect(Object.keys(ANIME)).toHaveLength(40)
    expect([...Object.values(ANIME), ...Object.values(SETS)].map(a => a.name).filter(n => !WARDROBE_VI[n] && n !== 'Ninja')).toEqual([])
    const ids = [...Object.keys(CUTS), ...Object.keys(HERITAGE), ...Object.keys(ANIME)]
    expect(new Set(ids).size).toBe(ids.length)
    for (const s of Object.values(SETS)) for (const id of Object.values(s.slots).flat()) expect(ids).toContain(id)
  })
  it('counts the pieces owned, whatever print a modern cut came in', () => {
    const sets = setsOf(own('ninja-top', 'ninja-extra', 'bike.camo.mint', 'aerobic.plain.gold'), 'female')
    expect(setWith('ninja-top', sets)).toMatchObject({ n: 2, full: false })
    expect(setWith('bike.dots.pink', sets)).toMatchObject({ id: 'aerobics', n: 2 })
    expect(setsOf([], 'male').map(s => s.id)).not.toContain('magic')
  })
  it('knows a whole outfit from one with a piece missing', () => {
    expect(wornSet(look())?.name).toBe('Ninja')
    expect(wornSet(look({ extra: 'none' }))).toBeUndefined()
    expect(wornSet(look({ top: 'exomis', bottom: 'shorts', shoes: 'krepides', extra: 'olive' }))?.name).toBe('Greece')
  })
  it('lets someone who trains on finish an anime outfit within 60 bags, more often than not', () => {
    const finished = Array.from({ length: 30 }, (_, n) => {
      const have: string[] = []
      for (let i = 0; i < 60; i++) have.push(drawItem(`${n}:${i}`, 'male', have))
      return setsOf(have.map(id => itemOf(id)!), 'male').some(s => s.full && ANIME[s.pieces[0]!.ids[0]!])
    })
    expect(finished.filter(Boolean).length).toBeGreaterThan(15)
  })
})

describe('the bag of a day', () => {
  const today = todayISO()
  it('needs every exercise of the plan', () => {
    expect(bagProgress(state(), today)).toEqual({ done: 0, need: 2, full: false })
    expect(bagProgress(state([workout(today, done('squat'))]), today)).toEqual({ done: 1, need: 2, full: false })
    expect(bagProgress(state([workout(today, [...done('squat'), { id: 'bench', sets: [{ w: 50, r: 5 }] }])]), today).full).toBe(false)
    expect(bagProgress(state([workout(today, done('squat', 'bench'))]), today).full).toBe(true)
  })
  it('counts a routine trained on a day without a plan, and gives a rest day nothing', () => {
    expect(bagProgress(state([workout(today, done('squat', 'bench'))], { week: {} }), today).full).toBe(true)
    expect(bagProgress(state([], { week: {} }), today)).toEqual({ done: 0, need: 0, full: false })
  })
  it('waits seven days, and opens once', () => {
    const s = state([8, 6, 1, 0].map(n => workout(day(n), done('squat', 'bench')))) as Parameters<typeof openBag>[0]
    expect(closedBags(s)).toEqual([day(6), day(1), day(0)])
    const id = openBag(s, day(1), 'male')
    expect(closedBags(s)).toEqual([day(6), day(0)])
    expect(ownedItems(s).map(i => i.id)).toEqual([id])
  })
  it('keeps the bags two devices opened', () => {
    const a = { _ts: 2, bags: { '2027-01-01': { v: 'nonla', _ts: 2 } } }, b = { _ts: 1, bags: { '2027-01-02': { v: 'guoc', _ts: 1 } } }
    expect(Object.keys((mergeStates(a as never, b as never) as unknown as typeof a).bags).sort()).toEqual(['2027-01-01', '2027-01-02'])
  })
})

it('wears an item only in its own slot and on its own body', () => {
  expect(lookOf({ lifter: { body: 'male', top: 'tee.camo.mint', shoes: 'guoc' } })).toMatchObject({ top: 'tee.camo.mint', shoes: 'guoc' })
  expect(lookOf({ lifter: { body: 'male', top: 'guoc', bottom: 'skort.plain.pink' } })).toMatchObject({ top: 'tank', bottom: 'shorts' })
})

describe('clothes that ask for a rank', () => {
  const lock = (id: string, score?: number) => lockOf(itemOf(id)!, score == null ? undefined : rankFor(score))
  it('keeps anime, S+ and SS+ off until the overall rank is there, and nothing else', () => {
    expect([lock('ninja-top', 3.9), lock('ninja-top', 4)]).toEqual(['gold', null])
    expect([lock('mechanic', 7.9), lock('mechanic', 8)]).toEqual(['ruby', null])
    expect([lock('asia', 8.9), lock('asia', 9), lock('asia', 12)]).toEqual(['diamond', null, null])
    expect([lock('tee.camo.mint'), lock('tee.flame.holo'), lock('nonla'), lock('ninja-top')]).toEqual([null, null, null, 'gold'])
  })
  it('gives each grade a wider V than the one below, and every body a waist', () => {
    const v = (['anime', 'pro', 'secret'] as const).map(g => { const b = buildOf(CHAMPION[g], 'male'); return b.sh / b.wa })
    expect(v).toEqual([...v].sort((a, b) => a - b))
    for (const s of Object.values(CHAMPION)) for (const body of ['male', 'female'] as const) expect(buildOf(s, body).wa).toBeGreaterThan(18)
  })
})
