import { describe, it, expect } from 'vitest'
import { pageCuts, pdfFromJpegs } from './pdf.js'

describe('pageCuts', () => {
  it('one page when it fits', () => expect(pageCuts([], 500, 1000)).toEqual([[0, 500]]))
  it('moves a block that would be cut to the next page', () => {
    expect(pageCuts([{ top: 900, bottom: 1100 }], 1500, 1000)).toEqual([[0, 900], [900, 1500]])
  })
  it('follows nested blocks up to the outer one', () => {
    expect(pageCuts([{ top: 950, bottom: 1010 }, { top: 700, bottom: 1200 }], 1500, 1000)).toEqual([[0, 700], [700, 1500]])
  })
  it('cuts a block taller than a page and still ends', () => {
    expect(pageCuts([{ top: 100, bottom: 2600 }], 2600, 1000)).toEqual([[0, 1000], [1000, 2000], [2000, 2600]])
  })
})

describe('pdfFromJpegs', () => {
  it('writes an xref whose offsets point at the objects', async () => {
    const blob = pdfFromJpegs([1, 2].map(() => ({ bytes: new Uint8Array([255, 216, 255, 217]), width: 10, height: 14 })))
    expect(blob.type).toBe('application/pdf')
    const s = Buffer.from(await blob.arrayBuffer()).toString('latin1')
    const at = Number(/startxref\n(\d+)/.exec(s)[1])
    expect(s.slice(at, at + 4)).toBe('xref')
    const offs = [...s.slice(at).matchAll(/^(\d{10}) 00000 n/gm)].map(m => Number(m[1]))
    expect(offs).toHaveLength(8)
    offs.forEach((o, i) => expect(s.slice(o).startsWith(`${i + 1} 0 obj`)).toBe(true))
  })
})
