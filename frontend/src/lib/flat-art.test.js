import fs from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FLAT_ART, FLAT_VERSION } from './flat-art.ts'

const dir = new URL('../../public/img/2d/', import.meta.url)
const load = async local => {
  vi.resetModules()
  vi.doMock('./local-build.js', async orig => ({ ...await orig(), LOCAL: local }))
  return { ex: await import('./exercises.ts'), print: await import('./print-pictures.js') }
}
afterEach(() => { vi.doUnmock('./local-build.js'); vi.resetModules() })

describe('flat 2D drawings', () => {
  it('has a still and a loop for every id on the list, and nothing else', () => {
    const want = [...new Set(FLAT_ART.values())].flatMap(id => [`${id}-move.svg`, `${id}.svg`]).sort()
    expect(fs.readdirSync(dir).sort()).toEqual(want)
  })

  it('shows the drawing in the gymrat build, and the catalogue clip where there is none', async () => {
    const { ex } = await load(true)
    const squat = ex.EXIDX['0043']
    expect(ex.imgSrc(squat, 'female')).toBe(`img/2d/0043.svg?v=${FLAT_VERSION}`)
    expect(ex.gifSrc(squat)).toBe(`img/2d/0043-move.svg?v=${FLAT_VERSION}`)
    expect(ex.isVideoSrc(ex.gifSrc(squat))).toBe(false)
    const other = ex.CATALOGUE.find(e => e.gif && !FLAT_ART.has(e.id))
    expect(ex.imgSrc(other)).toMatch(/^exercise-media\/still\//)
  })

  it('shares the drawing of the same movement', async () => {
    const { ex } = await load(true)
    expect(ex.imgSrc(ex.EXIDX['3593'])).toBe(`img/2d/0043.svg?v=${FLAT_VERSION}`)
    for (const id of FLAT_ART.keys()) expect(ex.EXIDX[id], id).toBeTruthy()
  })

  it('marks the worked muscle in red, inside the outline of the figure', () => {
    for (const f of ['0043.svg', '0043-move.svg']) {
      const svg = fs.readFileSync(new URL(f, dir), 'utf8')
      const clips = [...svg.matchAll(/<clipPath id="(k\d)"><use href="#(p\d)"/g)]
      expect(clips.length).toBe(f.includes('move') ? 3 : 1)
      for (const [, clip, figure] of clips) {
        expect(svg).toContain(`<path id="${figure}"`)
        expect(svg).toContain(`clip-path="url(#${clip})"><path fill="#ff4d4d"`)
      }
    }
  })

  it('leaves the upstream build alone', async () => {
    const { ex } = await load(false)
    expect(ex.isFlat(ex.EXIDX['0043'])).toBe(false)
    expect(ex.gifSrc(ex.EXIDX['0043'])).toMatch(/^exercise-media\/clip\//)
  })

  it('prints dark on paper', async () => {
    const { print } = await load(true)
    const svg = fs.readFileSync(new URL('0043.svg', dir), 'utf8')
    const pics = await print.loadPrintPictures({ routines: [{ id: 'a', ex: [{ id: '0043' }] }] },
      { fetchImpl: async () => ({ ok: true, text: async () => svg }) })
    const out = atob(pics['0043'].split(',')[1])
    expect(out).toContain('fill="#160d2b"')
    expect(out).not.toContain('#F4F2ED')
  })
})
