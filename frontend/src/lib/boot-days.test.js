// @vitest-environment happy-dom
// The day's outfit on the boot screen: the inline script in index.html puts data-boot on <html>
// before the first paint. Its lunar dates are a table, so they are worked out here once more from
// the new moons and the sun, at Vietnam's time (UTC+7: Tết 2030 is a day before the Chinese one).
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../index.html'), 'utf8')
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1]

const R = Math.PI / 180, sin = d => Math.sin(d * R)
// The new moon number k since 1900 (Meeus), and the sun's longitude, as Julian day numbers in Vietnam.
function newMoon(k) {
  const T = k / 1236.85
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T * T, m = 306.0253 + 385.81691806 * k + 0.0107306 * T * T, F = 21.2964 + 390.67050646 * k - 0.0016528 * T * T
  const jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * T * T + 0.00033 * sin(166.56 + 132.87 * T)
    + (0.1734 - 0.000393 * T) * sin(M) + 0.0021 * sin(2 * M) - 0.4068 * sin(m) + 0.0161 * sin(2 * m) - 0.0004 * sin(3 * m)
    + 0.0104 * sin(2 * F) - 0.0051 * sin(M + m) - 0.0074 * sin(M - m) + 0.0004 * sin(2 * F + M) - 0.0004 * sin(2 * F - M)
    - 0.0006 * sin(2 * F + m) + 0.001 * sin(2 * F - m) + 0.0005 * sin(2 * m + M)
  const dt = -0.000278 + 0.000265 * T + 0.000262 * T * T
  return Math.floor(jd - dt + 0.5 + 7 / 24)
}
function sunSector(day) {
  const T = (day - 0.5 - 7 / 24 - 2451545) / 36525, M = 357.5291 + 35999.0503 * T
  const L = 280.46645 + 36000.76983 * T + 1.914600 * sin(M) + 0.019993 * sin(2 * M) + 0.00029 * sin(3 * M)
  return Math.floor((((L % 360) + 360) % 360) / 30)
}
const jdn = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5) + 2440588
const md = j => { const d = new Date((j - 2440588) * 864e5); return (d.getUTCMonth() + 1) * 100 + d.getUTCDate() }
// The new moon of the 11th month: the last one with the winter solstice at or after it.
function month11(y) {
  const k = Math.floor((jdn(y, 12, 31) - 2415021) / 29.530588853)
  const nm = newMoon(k)
  return sunSector(nm) >= 9 ? k - 1 : k
}
function lunarYear(y) {
  const a = month11(y - 1), b = month11(y), leapYear = b - a === 13
  let leap = -1
  if (leapYear) for (let i = 1; i < 13; i++) if (sunSector(newMoon(a + i)) === sunSector(newMoon(a + i + 1))) { leap = i; break }
  const start = month => { let i = month + 1; if (month >= 11) i = month - 11; if (leap >= 0 && i >= leap) i++; return newMoon(a + i) }   // i counts from the 11th month
  return [md(start(1)), md(start(3) + 9), md(start(8) + 14)]
}

beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); document.documentElement.removeAttribute('data-boot') })
afterEach(() => { vi.useRealTimers() })
const on = (y, m, d) => {
  vi.setSystemTime(new Date(y, m - 1, d, 9)); document.documentElement.removeAttribute('data-boot')
  new Function(script)()
  return document.documentElement.getAttribute('data-boot')
}

it('has the lunar days right, for every year in its table', () => {
  const table = new Function('return ' + script.match(/var lunar = (\{[\s\S]*?\})\[y\]/)[1])()
  expect(Object.keys(table).length).toBeGreaterThanOrEqual(10)
  for (const y in table) expect([y, ...table[y]]).toEqual([y, ...lunarYear(+y)])
  expect(table[2027]).toEqual([206, 416, 915])
  expect(table[2030][0]).toBe(202)
})

it('dresses up for the holidays', () => {
  expect(on(2026, 12, 31)).toBe('nm')
  expect(on(2027, 1, 1)).toBe('nm')
  expect(on(2027, 1, 29)).toBe(null)
  expect(on(2027, 1, 30)).toBe('tet')
  expect(on(2027, 2, 10)).toBe('tet')
  expect(on(2027, 2, 11)).toBe(null)
  expect(on(2027, 3, 8)).toBe('pn')
  expect(on(2027, 4, 16)).toBe('gt')
  expect(on(2027, 4, 30)).toBe('sao')
  expect(on(2027, 5, 1)).toBe('ld')
  expect(on(2027, 9, 2)).toBe('sao')
  expect(on(2027, 9, 14)).toBe('tt')
  expect(on(2027, 9, 15)).toBe('tt')
  expect(on(2027, 10, 20)).toBe('pn')
  expect(on(2027, 11, 24)).toBe('vh')
  expect(on(2027, 12, 24)).toBe('noel')
})

it('keeps the lifter\'s year between them, and the plain logo the rest of it', () => {
  expect(on(2027, 10, 1)).toBe('arc')
  expect(on(2027, 12, 30)).toBe('arc')
  expect(on(2027, 4, 1)).toBe('siet')
  expect(on(2027, 6, 30)).toBe('siet')
  expect(on(2027, 7, 1)).toBe(null)
  expect(on(2060, 2, 2)).toBe(null)
})

it('stays plain when Seasonal themes are switched off', () => {
  localStorage.setItem('gym_state_v1', JSON.stringify({ modules: { seasonal: false } }))
  expect(on(2027, 2, 6)).toBe(null)
})
