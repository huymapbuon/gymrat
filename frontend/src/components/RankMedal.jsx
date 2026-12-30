// A gym rank's medal: a crest of bevelled metal that grows with the tier (more points, more
// feathers, gems, turning rays), and in the middle the lift's own figure, the muscle group, or the
// star of a bronze drum. Every facet is shaded from the same light, top left. The feathers are the
// long ones of the Lạc birds on that drum. All drawn here; nothing comes from a game or an app.
import { useEffect, useId, useState } from 'react'
import { FIGURES, GROUP_VIEW } from '../lib/lift-figures.ts'

// Per tier: `metal` light to dark, `face` the enamel behind the figure (middle, edge), `glow` rays
// and sparks, `edge` the right half of the outline from the top point to the bottom one, `feathers`
// on each wing and their `span`.
export const LOOK = {
  iron: { metal: ['#c9c2bc', '#837b75', '#34302d'], face: ['#4a4541', '#1c1a18'], glow: '#a39a93', feathers: 0, span: 0,
    edge: [[0, -54], [40, -44], [45, 6], [30, 40], [0, 58]] },
  bronze: { metal: ['#ffd2a1', '#b8743c', '#4a230c'], face: ['#6e3a18', '#250f04'], glow: '#e0975a', feathers: 2, span: 84,
    edge: [[0, -54], [24, -58], [48, -42], [49, 8], [32, 42], [0, 60]] },
  silver: { metal: ['#ffffff', '#a6b5c4', '#3d4b59'], face: ['#526577', '#18222c'], glow: '#d5e3f0', feathers: 3, span: 98,
    edge: [[0, -64], [18, -53], [50, -50], [49, 8], [32, 43], [0, 66]] },
  gold: { metal: ['#fff6c4', '#e9ac2c', '#6b3c02'], face: ['#8a5607', '#2b1801'], glow: '#ffd35c', feathers: 3, span: 110,
    edge: [[0, -70], [15, -52], [42, -60], [55, -38], [50, 12], [34, 45], [0, 70]] },
  platinum: { metal: ['#eafffc', '#53bdb4', '#0c4548'], face: ['#17686a', '#042123'], glow: '#7ff0e3', feathers: 4, span: 116,
    edge: [[0, -70], [22, -58], [48, -48], [58, -14], [51, 22], [32, 48], [0, 72]] },
  emerald: { metal: ['#dcffe8', '#33bd70', '#064526'], face: ['#0f7040', '#02200f'], glow: '#6dffa9', feathers: 4, span: 120,
    edge: [[0, -74], [14, -58], [34, -62], [52, -44], [61, -8], [48, 28], [28, 52], [0, 74]] },
  diamond: { metal: ['#ffffff', '#7ba4ff', '#1d2b92'], face: ['#2f49c4', '#0a103f'], glow: '#9fc3ff', feathers: 5, span: 126,
    edge: [[0, -80], [18, -60], [38, -66], [54, -50], [64, -10], [52, 22], [40, 34], [24, 56], [0, 80]] },
  master: { metal: ['#fdeaff', '#b764ee', '#3f0f74'], face: ['#6c21ad', '#1c0533'], glow: '#e6a3ff', feathers: 5, span: 130,
    edge: [[0, -84], [13, -61], [36, -72], [46, -54], [68, -42], [60, -6], [64, 18], [42, 42], [22, 58], [0, 84]] },
  grandmaster: { metal: ['#ffe9d6', '#ef4a3a', '#5c0709'], face: ['#a01418', '#2a0304'], glow: '#ff8a6b', feathers: 6, span: 134,
    edge: [[0, -88], [13, -63], [40, -80], [49, -56], [74, -48], [62, -10], [69, 18], [46, 40], [36, 58], [18, 62], [0, 88]] },
  challenger: { metal: ['#fffce0', '#ffc93d', '#7a4300'], face: ['#c01f1f', '#3b0405'], glow: '#ffe27a', feathers: 7, span: 140,
    edge: [[0, -94], [11, -66], [28, -84], [42, -62], [72, -66], [63, -34], [77, -8], [61, 16], [62, 42], [40, 48], [22, 64], [0, 92]] },
}

const CX = 100, CY = 98
const outline = (half, k) => [
  ...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y]),
].map(([x, y]) => [CX + x * k, CY + y * k])
const pts = list => list.map(p => p.map(n => n.toFixed(1)).join()).join(' ')

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const mix = (a, b, t) => {
  const x = rgb(a), y = rgb(b)
  return `rgb(${x.map((v, i) => Math.round(v + ((y[i] ?? v) - v) * t)).join()})`
}
/** The metal as a surface facing `angle` shows it, 1 straight at the light. */
const shade = ([light, mid, dark], dot) => (dot > 0 ? mix(mid, light, dot) : mix(mid, dark, -dot))

/** A ring of facets between two scales of the outline; `sink` turns the light round for the inner slope. */
function Bevel({ look, from, to, sink = false }) {
  const a = outline(look.edge, from), b = outline(look.edge, to)
  return <>{a.map((p, i) => {
    const j = (i + 1) % a.length, q = a[j], c = b[j], d = b[i]
    const nx = q[1] - p[1], ny = p[0] - q[0], n = Math.hypot(nx, ny) || 1
    const dot = ((nx * -0.45 + ny * -0.89) / n) * (sink ? -1 : 1)
    const fill = shade(look.metal, dot)
    return <polygon key={i} points={pts([p, q, c, d])} fill={fill} stroke={fill} strokeWidth=".4" />
  })}</>
}

function Wing({ look, flip }) {
  const n = look.feathers
  return <g transform={flip ? `translate(${CX * 2} 0) scale(-1 1)` : undefined}><g className="medal-wing">
    {Array.from({ length: n }, (_, i) => {
      const k = n - 1 - i   // the lowest first, so the upper ones lie over it
      const angle = -58 + k * (78 / Math.max(3, n)), len = look.span * (1 - k * 0.085)
      return <g key={k} transform={`translate(${CX} ${CY + 6}) rotate(${angle})`}>
        <path d={`M22 0Q${len * 0.6} -20 ${len} -9L${len * 0.86} 0Z`} fill={shade(look.metal, 0.55 - k * 0.09)} />
        <path d={`M22 0L${len * 0.86} 0L${len} -9Q${len * 0.72} 13 22 12Z`} fill={shade(look.metal, -0.5 - k * 0.05)} />
        <path d={`M28 0L${len * 0.86} 0`} stroke={look.metal[2]} strokeWidth=".8" />
      </g>
    })}
  </g></g>
}

function Gem({ x, y, r, look }) {
  const t = [x, y - r * 1.25], b = [x, y + r * 1.25], l = [x - r, y], s = [x + r, y], c = [x, y]
  return <g stroke={look.metal[2]} strokeWidth=".7" strokeLinejoin="round">
    <polygon points={pts([t, c, l])} fill="#fff" /><polygon points={pts([t, s, c])} fill={mix(look.glow, '#ffffff', 0.35)} />
    <polygon points={pts([l, c, b])} fill={look.glow} /><polygon points={pts([c, s, b])} fill={mix(look.glow, look.metal[2], 0.55)} />
  </g>
}

const star = (n, R, r) => pts(Array.from({ length: n * 2 }, (_, i) => {
  const a = (Math.PI * i) / n, d = i % 2 ? r : R
  return [CX + d * Math.sin(a), CY - d * Math.cos(a)]
}))

function LiftFigure({ lift }) {
  const f = FIGURES[lift]
  if (!f) return null
  return <g transform={`translate(${CX - 33} ${CY - 34}) scale(.66)`} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <g className="fig-bench" strokeWidth="5">{f.bench?.map(p => <polyline key={p} points={p} />)}</g>
    <g className="fig-body" strokeWidth="9.500">{f.limbs.map(p => <polyline key={p} points={p} />)}<circle cx={f.head[0]} cy={f.head[1]} r="8.500" stroke="none" /></g>
    <g className="fig-iron" strokeWidth="4.500">{f.bar?.map(p => <polyline key={p} points={p} />)}
      {f.plates?.map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} /><circle cx={x} cy={y} r={r * 0.28} /></g>)}
      {f.bells?.map(([x, y]) => <path key={x} d={`M${x - 11} ${y - 7}v14M${x + 11} ${y - 7}v14M${x - 11} ${y}h22`} strokeWidth="6" />)}</g>
  </g>
}

let bodies = null
function GroupFigure({ group }) {
  const [body, setBody] = useState(null)
  useEffect(() => {
    let gone = false
    bodies ??= import('../lib/body-geometry.js').then(m => m.default.male)
    bodies.then(b => { if (!gone) setBody(b) }, () => { bodies = null })
    return () => { gone = true }
  }, [])
  const v = GROUP_VIEW[group]
  if (!v || !body) return null
  return <svg x={CX - 37} y={CY - 37} width="74" height="74" viewBox={v.box}>
    {Object.entries(body[v.side].p).map(([slug, list]) => list.map((d, i) =>
      <path key={slug + i} d={d} className={v.lit.includes(slug) ? 'fig-lit' : 'fig-dim'} />))}
  </svg>
}

const SPARKS = [[26, 22], [176, 34], [168, 176], [30, 166], [100, -16], [206, 104], [-8, 98]]

/**
 * `division` IV to I, '' from Master up. `lift` or `group` picks the figure in the middle, neither
 * the drum's star. `locked`: not earned yet. `show`: rays, sparks and beating wings; without it only
 * the light sweeps over. `plain`, for a list: the bare crest.
 */
export default function RankMedal({ tier, division = '', size = 72, lift, group, locked = false, show = false, plain = false }) {
  const id = useId().replace(/[^\w-]/g, '')
  const look = LOOK[tier], rank = Object.keys(LOOK).indexOf(tier)
  const face = outline(look.edge, 0.76)
  const bottom = CY + (look.edge.at(-1)?.[1] ?? 60)
  let middle = <><polygon points={star(12, 26, 12)} className="fig-lit" /><circle cx={CX} cy={CY} r="6" fill={look.face[1]} /></>
  if (lift) middle = <LiftFigure lift={lift} />
  else if (group) middle = <g clipPath={`url(#${id}m)`}><GroupFigure group={group} /></g>
  return <svg className={'medal' + (locked ? ' locked' : '') + (show ? ' show' : '')} viewBox="-42 -34 284 270" width={size} height={size} aria-hidden="true">
    <defs>
      <radialGradient id={id + 'f'} cx="50%" cy="38%" r="70%"><stop offset="0" stopColor={look.face[0]} /><stop offset="1" stopColor={look.face[1]} /></radialGradient>
      <radialGradient id={id + 'g'}><stop offset=".25" stopColor={look.glow} stopOpacity=".6" /><stop offset="1" stopColor={look.glow} stopOpacity="0" /></radialGradient>
      <radialGradient id={id + 'r'} gradientUnits="userSpaceOnUse" cx={CX} cy={CY} r="130"><stop offset=".35" stopColor={look.glow} stopOpacity=".7" /><stop offset="1" stopColor={look.glow} stopOpacity="0" /></radialGradient>
      <linearGradient id={id + 's'}><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <clipPath id={id + 'm'}><circle cx={CX} cy={CY} r="36" /></clipPath>
      <clipPath id={id + 'c'}><polygon points={pts(outline(look.edge, 1))} /></clipPath>
    </defs>
    {!locked && !plain && (show || rank >= 3) && <circle className="medal-glow" cx={CX} cy={CY} r="132" fill={`url(#${id}g)`} />}
    {!locked && show && <g className="medal-rays" fill={`url(#${id}r)`}>{Array.from({ length: 12 }, (_, i) =>
      <path key={i} d={`M${CX} ${CY}L${CX - (i % 2 ? 4 : 8)} -34H${CX + (i % 2 ? 4 : 8)}Z`} transform={`rotate(${i * 30} ${CX} ${CY})`} opacity={i % 2 ? 0.45 : 0.8} />)}</g>}
    <Wing look={look} /><Wing look={look} flip />
    <polygon points={pts(outline(look.edge, 1.04))} fill={look.metal[2]} />
    <Bevel look={look} from={1} to={0.86} />
    <Bevel look={look} from={0.86} to={0.76} sink />
    <polygon points={pts(face)} fill={`url(#${id}f)`} />
    <g fill={look.metal[1]} opacity=".32">{Array.from({ length: 28 }, (_, i) => <rect key={i} x={CX - 0.7} y={CY - 40} width="1.400" height="5" transform={`rotate(${(i * 360) / 28} ${CX} ${CY})`} />)}</g>
    <g style={{ '--fl': look.metal[0], '--fm': look.metal[1], '--fd': look.face[1] }}>{middle}</g>
    {!locked && !plain && <g clipPath={`url(#${id}c)`}><rect className="medal-shine" x="-60" y="-20" width="46" height="250" fill={`url(#${id}s)`} /></g>}
    {rank >= 3 && <Gem x={CX} y={CY + (look.edge[0]?.[1] ?? 0) + 9} r={5 + rank * 0.35} look={look} />}
    {rank >= 6 && [-1, 1].map(s => <Gem key={s} x={CX + s * (look.edge[4]?.[0] ?? 60) * 0.94} y={CY + (look.edge[4]?.[1] ?? 0)} r={5} look={look} />)}
    {!locked && !plain && (division
      ? <g><path d={`M${CX - 24} ${bottom - 20}H${CX + 24}L${CX + 31} ${bottom - 9}L${CX + 24} ${bottom + 2}H${CX - 24}L${CX - 31} ${bottom - 9}Z`} fill={look.metal[1]} stroke={look.metal[2]} strokeWidth="2.500" />
        <path d={`M${CX - 23} ${bottom - 18.5}H${CX + 23}`} stroke={look.metal[0]} strokeWidth="1.500" />
        <text x={CX} y={bottom - 3} textAnchor="middle" fontSize="17" fontWeight="800" fill={look.metal[2]}>{division}</text></g>
      : <Gem x={CX} y={bottom - 8} r={11} look={look} />)}
    {!locked && show && SPARKS.slice(0, 3 + Math.floor(rank / 2)).map(([x, y], i) =>
      <path key={i} className="medal-spark" style={{ animationDelay: i * 0.45 + 's' }} fill="#fff" d={`M${x} ${y - 8}Q${x} ${y} ${x + 8} ${y}Q${x} ${y} ${x} ${y + 8}Q${x} ${y} ${x - 8} ${y}Q${x} ${y} ${x} ${y - 8}Z`} />)}
  </svg>
}
