// A medal for every kit an exercise can be done with (lib/exercise-kit.ts).
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { KITS } from '../lib/exercise-kit.ts'
import RankMedal from './RankMedal.jsx'

const svg = props => renderToStaticMarkup(<RankMedal tier="gold" division="II" {...props} />)

describe('a lift medal', () => {
  it('draws every kit, at the lowest tier and the highest', () => {
    for (const kit of [...KITS, 'tower', 'tree', 'peak', 'planet']) for (const tier of ['wood', 'challenger']) expect(svg({ kit, tier, load: 60 }), kit).not.toMatch(/NaN|undefined/)
    expect(new Set(KITS.map(kit => svg({ kit }).replace(/id="[^"]*"/g, ''))).size).toBe(KITS.length)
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
