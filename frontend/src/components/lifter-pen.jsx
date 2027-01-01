// The pen the lifter and its clothes are drawn with (Lifter.jsx, Garments.jsx): three inks, hard black
// shadows, and a red gap between the parts.
import { createContext, useContext, useId } from 'react'
import { brush } from '../lib/ink.ts'

const RED = '#e5192f', CREAM = '#fff1dc', INK = '#17131f'

// The pen: flatter curves than lib/ink.ts, so the planes stay cut rather than round.
const r1 = n => Math.round(n * 10) / 10, at = p => r1(p[0]) + ' ' + r1(p[1])
const run = p => p.slice(0, -1).map((b, i) => {
  const a = p[i - 1] || b, c = p[i + 1], e = p[i + 2] || c
  return `C${at([b[0] + (c[0] - a[0]) / 8, b[1] + (c[1] - a[1]) / 8])} ${at([c[0] - (e[0] - b[0]) / 8, c[1] - (e[1] - b[1]) / 8])} ${at(c)}`
}).join('')
const outline = (...runs) => runs.map((r, i) => (i ? 'L' : 'M') + at(r[0]) + run(r)).join('') + 'Z'
const circles = l => l.map(([x, y, r]) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`).join('')

/** The body's own inks: its skin, the lines on it, the gap round each part. The culprit in Lifter.jsx has them the other way round. */
const PRINT = { skin: CREAM, line: INK, gap: RED }
const Skin = createContext(PRINT)
/** A cut-out shape: a red gap round it, black where the light does not reach. `p` is a print laid over its colour. */
function Cel({ d, c: picked, p, dx = -3, dy = -2, w = 4, children }) {
  const { skin, gap } = useContext(Skin), c = picked ?? skin, id = 'l' + useId().replace(/\W/g, ''), ds = Array.isArray(d) ? d : [d]
  return <>
    {ds.map((p, i) => <path key={i} d={p} fill={gap} stroke={gap} strokeWidth={w * 0.78} strokeLinejoin="round" />)}
    <clipPath id={id}>{ds.map((p, i) => <path key={i} d={p} />)}</clipPath>
    <g clipPath={`url(#${id})`}>
      {ds.map((p, i) => <path key={i} d={p} fill={INK} />)}
      {(c !== INK || p) && <g transform={`translate(${dx * 3.4} ${dy * 3.4})`}>{[c, p].map(f => f && ds.map((q, i) => <path key={f + i} d={q} fill={f} />))}</g>}
      {children}
    </g>
  </>
}
const L = ({ p, w = 5, peak = 0.45, c }) => { const { line } = useContext(Skin); return w > 0.7 ? <path d={brush(p, w, peak)} fill={c ?? line} /> : null }
const Ink = ({ d, c = INK }) => <path d={d} fill={c} />
const Line = ({ c = INK, ...o }) => <path fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round" {...o} />
const mix = (a, b, t) => a + (b - a) * t
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const mir = p => p.map(([x, y]) => [-x, y])

// Weight on one leg: the hips shift and tip one way, the shoulders the other.
const sway = ([x, y]) => { const b = 1 - step(275, 440, y); return [x + 6 * step(100, 262, y) * b, y + x * (.035 * (1 - step(110, 200, y)) - .035 * step(200, 262, y) * b)] }
const O = (...r) => outline(...r.map(l => l.map(sway)))
const B = ({ p, ...o }) => <L p={p.map(sway)} {...o} />
const pair = r => O(r, mir(r).reverse())
const both = f => [-1, 1].map(s => <g key={s}>{f(s)}</g>)

export { RED, CREAM, INK, r1, at, outline, circles, PRINT, Skin, Cel, L, Ink, Line, mix, step, mir, sway, O, B, pair, both }
