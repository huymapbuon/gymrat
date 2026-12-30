// The body, front and back, each muscle group in the colour of its rank (Stats, GymRank.jsx). A tap
// opens the group's medal. Grey is a group with no graded lift yet.
import { useEffect, useState } from 'react'
import { GROUP_SLUGS } from '../lib/emblems.ts'
import { rankName } from '../lib/gym-rank.ts'
import { tl } from '../lib/local-build.js'
import { INK, LOOK } from './RankMedal.jsx'

const GROUP_OF = Object.fromEntries(Object.entries(GROUP_SLUGS).flatMap(([g, slugs]) => slugs.map(s => [s, g])))
let bodies = null

export default function RankBody({ groups, body = 'male', onPick }) {
  const [geo, setGeo] = useState(null)
  useEffect(() => {
    let gone = false
    bodies ??= import('../lib/body-geometry.js').then(m => m.default)
    bodies.then(b => { if (!gone) setGeo(b) }, () => { bodies = null })
    return () => { gone = true }
  }, [])
  const by = Object.fromEntries(groups.map(g => [g.group, g]))
  const views = geo && (geo[body] || geo.male)
  // The medals below are the buttons; the map is their picture, so a screen reader gets one line.
  const label = groups.filter(g => g.best).map(g => `${tl(g.name)}: ${rankName(g.best.rank)}`).join(', ')
  return <div className="rank-body" role="img" aria-label={label}>
    {views && ['front', 'back'].map(side => <svg key={side} viewBox={views[side].vb} aria-hidden="true">
      <g stroke={INK} strokeWidth="16" strokeLinejoin="round" fill={INK}>{Object.entries(views[side].p).map(([slug, list]) => list.map((d, i) => <path key={slug + i} d={d} />))}</g>
      {Object.entries(views[side].p).map(([slug, list]) => {
        const g = by[GROUP_OF[slug]], look = g?.best && LOOK[g.best.rank.tier]
        return list.map((d, i) => <path key={slug + i} d={d} fill={look ? look.metal[1] : undefined} className={look ? 'rb-on' : slug === 'hair' ? 'rb-hair' : g ? 'rb-off' : 'rb-skin'}
          stroke={look ? look.metal[0] : undefined} onClick={g ? () => onPick(g) : undefined} />)
      })}
    </svg>)}
  </div>
}
