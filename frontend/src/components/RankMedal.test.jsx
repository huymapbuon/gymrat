// A medal for every kit an exercise can be done with (lib/exercise-kit.ts).
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { KITS } from '../lib/exercise-kit.ts'
import { LANDMARKS } from '../lib/walk-club.ts'
import { SIGHTS } from '../lib/sights.ts'
import { ClimbArt } from './ClimbArt.jsx'
import { SIGHT_ART } from './sight-art.js'
import RankMedal from './RankMedal.jsx'

const svg = props => renderToStaticMarkup(<RankMedal tier="gold" division="II" {...props} />)

describe('a lift medal', () => {
  it('draws every kit, at the lowest tier and the highest', () => {
    for (const kit of KITS) for (const tier of ['wood', 'challenger']) expect(svg({ kit, tier, load: 60 }), kit).not.toMatch(/NaN|undefined/)
    expect(new Set(KITS.map(kit => svg({ kit }).replace(/id="[^"]*"/g, ''))).size).toBe(KITS.length)
  })
  it('draws a picture of its own for every landmark a climb passes', () => {
    const here = LANDMARKS.filter(l => !SIGHT_ART[l.name]), all = here.map(l => svg({ art: <ClimbArt name={l.name} />, load: 238 }))
    for (const s of all) expect(s).not.toMatch(/NaN|undefined/)
    expect(new Set(all.map(s => s.replace(/(id="|url\(#)[^")]*/g, ''))).size).toBe(here.length)
    expect(svg({ art: <ClimbArt name="nowhere" /> }).length).toBeLessThan(Math.min(...all.map(s => s.length)))
  })
  it('draws two sights for each of the 63 provinces, and every one of them differently', () => {
    expect([new Set(SIGHTS.map(s => s.at)).size, new Set(SIGHTS.map(s => s.name)).size]).toEqual([63, 126])
    for (const { name } of SIGHTS) expect(SIGHT_ART[name], name).toMatch(/^<(?!.*(NaN|undefined))/s)
    expect(new Set(Object.values(SIGHT_ART)).size).toBe(Object.keys(SIGHT_ART).length)
    expect(Object.keys(SIGHT_ART).filter(n => ![...SIGHTS, ...LANDMARKS].some(l => l.name === n))).toEqual([])
  })
  it('puts the kilos in one place and one size, whatever the kit', () => {
    const at = KITS.map(kit => svg({ kit, load: 60 }).match(/<g class="medal-kilos">.*?<text([^>]*)>/)[1])
    expect(new Set(at).size).toBe(1)
    expect(svg({ kit: 'rope' })).not.toContain('medal-kilos')
  })
  it('writes no other weight on a stack than the one opened', () => {
    expect([...new Set([...svg({ kit: 'stack', division: '', load: 52.5 }).matchAll(/<text[^>]*>([^<]*)</g)].map(m => m[1]))]).toEqual(['52.5'])
  })
})
