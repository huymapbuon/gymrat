// The cloth of an item (lib/wardrobe.ts): its print as an SVG pattern, and the gradient of the special
// inks. Everything is drawn here, nothing is anyone's logo.
import { outline } from './lifter-pen.jsx'

const R = (x, y, w, h, c, o) => <rect key={[x, y, w, h]} x={x} y={y} width={w} height={h} fill={c} opacity={o} />
const P = (d, c, k) => <path key={k ?? d} d={d} fill={c} />
const S = (d, c, w) => <path key={d} d={d} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
const star = (x, y, r) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - .5), q = i % 2 ? r * .42 : r; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}` }).join('L') + 'Z'
const blob = pts => outline([...pts, pts[0]])

/** Each print: [tile width, tile height, what is on it], from the print ink `p` and the trim `a`. */
const TILES = {
  hoops: p => [40, 20, [R(0, 8, 40, 8, p)]],
  pin: p => [13, 13, [R(5, 0, 2.2, 13, p)]],
  sash: (p, a) => [200, 200, [P('M0 0H44L200 156V200Z', p), P('M0 156L44 200H0Z', p), P('M58 0H66L200 134V142Z', a), P('M0 142V134L66 200H58Z', a)]],
  chevron: p => [30, 22, [P('M0 15L15 3L30 15V22L15 10L0 22Z', p)]],
  dots: p => [18, 18, [<circle key="a" cx="4.500" cy="4.500" r="2.900" fill={p} />, <circle key="b" cx="13.500" cy="13.500" r="2.900" fill={p} />]],
  halves: p => [400, 600, [R(200, 0, 200, 600, p)]],
  check: p => [22, 22, [R(0, 0, 11, 11, p), R(11, 11, 11, 11, p)]],
  plaid: (p, a) => [38, 38, [R(0, 0, 14, 38, p, .55), R(0, 0, 38, 14, p, .55), R(25, 0, 2.4, 38, a), R(0, 25, 38, 2.4, a)]],
  zebra: p => [64, 48, [blob([[0, 4], [18, 1], [34, 8], [52, 5], [34, 13], [16, 8]]), blob([[30, 20], [46, 15], [64, 20], [48, 24]]), blob([[-4, 20], [12, 18], [24, 25], [10, 27]]), blob([[10, 35], [30, 31], [50, 37], [62, 34], [46, 43], [28, 38]])].map((d, i) => P(d, p, i))],
  camo: (p, a) => [70, 60, [P(blob([[6, 8], [22, 2], [34, 10], [28, 22], [12, 20]]), p), P(blob([[42, 30], [60, 26], [66, 40], [50, 46], [38, 42]]), p), P(blob([[40, 4], [56, 8], [50, 18], [38, 16]]), a), P(blob([[8, 36], [22, 34], [26, 48], [12, 54], [3, 46]]), a)]],
  bolts: (p, a) => [44, 52, [P('M14 2L26 2L19 14H28L9 30L14 17H6Z', p), P('M36 28L42 28L38.500 35H43L33 46L36 38H31Z', a)]],
  stars: (p, a) => [40, 40, [P(star(11, 12, 8.5), p), P(star(31, 31, 5.5), a)]],
  comb: p => [18, 31.2, [S('M9 0V5L0 10.400V20.800L9 26V31.200M9 5L18 10.400V20.800L9 26', p, 2)]],
  splash: (p, a) => [64, 64, [S('M4 14q5 -9 10 0t10 0t10 0', p, 3.4), P('M44 6L58 12L46 22Z', a), <circle key="c" cx="14" cy="44" r="7" fill="none" stroke={a} strokeWidth="3.600" />, S('M36 38l8 8l8 -8l8 8', p, 3.4), R(30, 54, 12, 4, p)]],
  leopard: (p, a) => [40, 36, [[10, 10, 1], [30, 28, -1]].flatMap(([x, y, k]) => [<ellipse key={x} cx={x} cy={y} rx="4" ry="3.200" fill={a} opacity=".55" />, S(`M${x - 7} ${y + 2}q-1 -8 ${6 * k + 1} -9M${x + 3} ${y - 7}q7 2 5 8M${x + 5} ${y + 5}q-5 5 -10 2`, p, 3.6)]).concat(<circle key="d" cx="28" cy="6" r="2.400" fill={p} />, <circle key="e" cx="10" cy="29" r="2.200" fill={p} />)],
  flame: (p, a) => [46, 300, [P('M0 300V236C5 244 8 232 6 214C16 226 17 240 21 246C25 234 22 216 30 200C32 222 44 226 46 236V300Z', p), P('M0 300V266C6 270 9 262 8 250C16 260 18 270 22 272C27 264 25 252 31 242C33 258 42 260 46 266V300Z', a)]],
  plates: (p, a) => [44, 44, [<circle key="a" cx="13" cy="13" r="8.500" fill="none" stroke={p} strokeWidth="4.600" />, <circle key="b" cx="13" cy="13" r="2" fill={a} />, <circle key="c" cx="35" cy="35" r="5.500" fill="none" stroke={a} strokeWidth="3.200" />]],
  // only on HERITAGE
  pleats: p => [13, 40, [R(0, 0, 2.6, 40, p)]],
  paisley: (p, a) => [40, 46, [S('M12 30C2 26 4 12 16 8C26 5 31 14 25 19C20 23 14 18 17 14M12 30C20 32 27 27 27 20', p, 3), <circle key="c" cx="33" cy="37" r="3.400" fill={a} />, <circle key="d" cx="14" cy="22" r="2" fill={a} />]],
  stitch: p => [26, 26, [<path key="s" d="M0 13Q13 4 26 13M13 0V26" fill="none" stroke={p} strokeWidth="2" strokeDasharray="5 4" />]],
  waves: (p, a) => [34, 17, [0, 17, 34].flatMap(x => [[x, 17], [x - 17, 8.5], [x - 17, 25.5]]).flatMap(([x, y]) => [<circle key={x + ' ' + y + 'c'} cx={x} cy={y} r="0" />]).concat([[0, 8.5], [34, 8.5], [17, 17], [0, 25.5], [34, 25.5]].flatMap(([x, y]) => [[17, a], [15.4, 'x'], [10.5, p], [8.6, 'x'], [4.6, p]].map(([r, c]) => <circle key={`${x} ${y} ${r}`} cx={x} cy={y} r={r} fill={c === 'x' ? '#1c4f8f' : c} />)))],
  brocade: (p, a) => [28, 28, [S('M14 1L27 14L14 27L1 14Z', p, 2.2), P('M14 8L20 14L14 20L8 14Z', a)]],
  kente: (p, a) => [36, 32, [R(0, 0, 18, 7, p), R(0, 10, 18, 3, a), R(18, 16, 18, 7, p), R(18, 26, 18, 3, a), R(18, 0, 4, 13, '#c8102e'), R(0, 16, 4, 13, '#c8102e')]],
}

/** What to fill with for an item `w`: [the <defs>, the cloth, the print]. `k` scales the print, `base` is the hem flames rise from. */
export function cloth(id, w, k = 1, base = 276) {
  const tile = TILES[w.print]?.(w.p, w.a), grad = w.to
  return [
    (tile || grad) && <defs>
      {grad && <linearGradient id={id + 'g'} x1="0" y1="0" x2=".8" y2="1">{grad.map((c, i) => <stop key={i} offset={i / (grad.length - 1)} stopColor={c} />)}</linearGradient>}
      {tile && <pattern id={id + 'p'} width={tile[0]} height={tile[1]} patternUnits="userSpaceOnUse" patternTransform={w.print === 'halves' ? 'translate(-200 0)' : `translate(${w.print === 'flame' ? 5 : 0} ${w.print === 'flame' ? base : 0}) scale(${k})`}>{tile[2]}</pattern>}
    </defs>,
    grad ? `url(#${id}g)` : w.c,
    tile ? `url(#${id}p)` : undefined,
  ]
}
