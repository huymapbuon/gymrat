// The real map of a park (lib/park-maps.json, from OpenStreetMap) with one lap of it, lit as far as it has been walked.
import { INK } from './RankMedal.jsx'
import { Shoe } from './PlaceScene.jsx'
import { lazyData } from './lazy-data.js'

const useMaps = lazyData(() => import('../lib/park-maps.json').then(m => m.default))
const pairs = a => a.reduce((o, v, i) => (i % 2 ? o[o.length - 1].push(v) : o.push([v]), o), [])

/** Where a share of the lap ends. */
function along(loop, done) {
  const legs = loop.slice(1).map((p, i) => Math.hypot(p[0] - loop[i][0], p[1] - loop[i][1]))
  let left = legs.reduce((a, b) => a + b, 0) * done
  for (const [i, leg] of legs.entries()) {
    if (left <= leg && leg) return loop[i].map((v, k) => v + (loop[i + 1][k] - v) * left / leg)
    left -= leg
  }
  return loop.at(-1)
}

/** `mini`: the land, the water and the lap only, for a small picture. */
export default function ParkMap({ id, done = 0, mini, className }) {
  const m = useMaps(true)?.[id]
  if (!m) return <svg className={className} viewBox="0 0 300 220" aria-hidden="true" />
  const loop = pairs(m.loop), d = 'M' + loop.map(p => p.join(' ')).join('L'), [x, y] = along(loop, Math.min(1, done)), w = mini ? 2 : 1
  const lap = (stroke, width, rest) => <path d={d} fill="none" stroke={stroke} strokeWidth={width * w} strokeLinejoin="round" strokeLinecap="round" {...rest} />
  return <svg className={className} viewBox={`-6 -12 ${m.w + 12} ${m.h + 26}`} aria-hidden="true">
    <g fillRule="evenodd" strokeLinejoin="round">
      <path d={m.land} transform="translate(0 7)" fill="#3c8a3f" stroke={INK} strokeWidth="4" /><path d={m.land} fill="#8fdc7a" stroke={INK} strokeWidth="3" />
      <path d={m.water} fill="#39c5f0" stroke="#1b7fb0" strokeWidth="1.2" />
      {!mini && <><path d={m.paths} fill="none" stroke="#fff3d0" strokeWidth="2" strokeLinecap="round" />
        <path d={m.houses} transform="translate(1.5 2.5)" fill={INK} opacity=".35" /><path d={m.houses} fill="#ff9a5f" stroke={INK} strokeWidth=".8" />
        {pairs(m.trees).map(([tx, ty]) => <g key={tx + ' ' + ty} transform={`translate(${tx} ${ty})`}><circle cy="1.5" r="4.6" fill={INK} /><circle r="3.800" fill="#2f9a4b" /><circle cx="-1.2" cy="-1.2" r="1.300" fill="#bff08a" /></g>)}</>}
    </g>
    {lap(INK, 9)}{lap('#fff', 5.5)}{done > 0 && lap('#ff4d5e', 5.5, { pathLength: 100, strokeDasharray: `${100 * Math.min(1, done)} 200` })}
    {!mini && <><g transform={`translate(${loop[0].join(' ')})`}><circle r="5" fill="#ffd84d" stroke={INK} strokeWidth="2.5" /></g><g transform={`translate(${x} ${y - 9})`}><Shoe /></g></>}
  </svg>
}
