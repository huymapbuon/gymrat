import { describe, expect, it } from 'vitest'
import { favIds, isFav, toggleFav, sortFavouritesFirst, sortTranslatedFirst, sortYoursFirst, usageOf } from './favourites.js'
import { _setLangState } from './i18n-core.ts'

const ex = id => ({ id, n: id })

describe('favourites', () => {
  it('reads a profile without the field as no favourites', () => {
    expect(favIds({})).toEqual([])
    expect(favIds({ favEx: null })).toEqual([])
    expect(isFav({}, '0001')).toBe(false)
  })

  it('toggles an id in and out of the list and reports the new state', () => {
    const s = {}
    expect(toggleFav(s, '0001')).toBe(true)
    expect(toggleFav(s, 'c123')).toBe(true)
    expect(s.favEx).toEqual(['0001', 'c123'])
    expect(isFav(s, '0001')).toBe(true)
    expect(toggleFav(s, '0001')).toBe(false)
    expect(s.favEx).toEqual(['c123'])
  })

  it('moves favourites to the front and keeps both halves in their original order', () => {
    const list = ['a', 'b', 'c', 'd', 'e'].map(ex)
    const S = { favEx: ['d', 'b', 'zzz-not-listed'] }
    expect(sortFavouritesFirst(list, S).map(e => e.id)).toEqual(['b', 'd', 'a', 'c', 'e'])
  })

  it('returns the very same list when there are no favourites', () => {
    const list = ['a', 'b'].map(ex)
    expect(sortFavouritesFirst(list, {})).toBe(list)
  })
})

describe('sortYoursFirst', () => {
  const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }]
  it('puts favourites, then exercises you use, then the rest, each in search order', () => {
    expect(sortYoursFirst(list, { favEx: ['d'] }, { c: 3, b: 1 }).map(e => e.id)).toEqual(['d', 'b', 'c', 'a'])
  })
  it('leaves the search order alone when nothing is yours', () => {
    expect(sortYoursFirst(list, {}, {})).toBe(list)
  })
  it('counts routines and logged workouts as use', () => {
    expect(usageOf({ routines: [{ ex: [{ id: 'a' }] }], workouts: [{ entries: [{ id: 'a' }, { id: 'b' }] }] })).toEqual({ a: 2, b: 1 })
  })
})

describe('sortTranslatedFirst', () => {
  const list = [{ id: 'mine', n: 'mine', custom: true }, ex('1'), ex('2'), ex('3'), ex('4')]
  const ids = l => l.map(e => e.id)

  it('puts what is written in the language first, then what has a name in it, your own in front', () => {
    _setLangState('vi', {}, { 4: ['Nằm xuống.'] }, { 3: 'chèo', 4: 'đẩy ngực' })
    expect(ids(sortTranslatedFirst(list))).toEqual(['mine', '4', '3', '1', '2'])
    _setLangState('en', {}, null, null)
  })

  it('leaves the list alone in English', () => {
    expect(sortTranslatedFirst(list)).toBe(list)
  })
})
