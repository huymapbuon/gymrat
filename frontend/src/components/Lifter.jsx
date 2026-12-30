// Your lifter: lib/lifter.ts turns ranks and body fat into widths, this file turns widths into an anime
// character. Cel shading (one light from the upper left, one hard shadow), brush lines that swell, hair
// in pointed locks, and eyes with a heavy upper lash and no line round them.
import { useId } from 'react'
import { figureOf, tone } from '../lib/lifter.ts'
import { brush, curve, limb, lock, mirror, outline } from '../lib/ink.ts'
import { INK } from './RankMedal.jsx'

const list = d => (Array.isArray(d) ? d : [d])
/** The two flat tones: the shape in shadow, and itself again in light, moved towards the sun and cut to
 *  the shape. The light covers the inner half of the line, so the line is heavier on the shadow side. */
export function Cel({ d, c, dark = tone(c, -0.24), dx = -5, dy = -4, w = 4.6, line = true, children }) {
  const id = 'c' + useId().replace(/\W/g, ''), ds = list(d)
  return <>
    {line && ds.map((p, i) => <path key={i} d={p} fill={INK} stroke={INK} strokeWidth={w} strokeLinejoin="round" />)}
    <clipPath id={id}>{ds.map((p, i) => <path key={i} d={p} />)}</clipPath>
    <g clipPath={`url(#${id})`}>
      {ds.map((p, i) => <path key={i} d={p} fill={dark} />)}
      <g transform={`translate(${dx} ${dy})`}>{ds.map((p, i) => <path key={i} d={p} fill={c} />)}</g>
      {children}
    </g>
  </>
}
/** A brush line: points, thickness, where it is thickest. */
const Line = ({ p, w = 3, peak, c = INK, o }) => <path d={brush(p, w, peak)} fill={c} opacity={o} />
const Both = ({ p, ...rest }) => <><Line p={p} {...rest} /><Line p={mirror(p)} {...rest} /></>
const side = (k, p) => (k > 0 ? p : mirror(p))

/* ---- hair. The head's middle is x 0, its top y 22, its chin y 112. Each style: what hangs behind, what
   sits on the head (any number of locks, drawn as one mass), and the lines between the locks. ---- */
const CAP = 'M-38 78Q-46 14 0 13Q46 14 38 78Q34 60 26 50Q0 38 -26 50Q-34 60 -38 78Z'
const HAIR = {
  spiky: {
    top: [CAP, lock(-40, 56, -30, 26, -62, 26, 0.12), lock(-40, 72, -34, 44, -58, 54, 0.1), lock(-34, 36, -12, 16, -44, 2, 0.12), lock(-18, 22, 8, 16, -14, -14, 0.1), lock(0, 18, 24, 20, 20, -12, 0.12), lock(16, 20, 36, 38, 48, 4, 0.1), lock(30, 30, 40, 56, 64, 30, 0.1), lock(34, 46, 39, 74, 58, 60, 0.12),
      lock(-38, 46, -18, 34, -31, 78, 0.1), lock(-26, 36, -4, 32, -16, 73, 0.12), lock(-10, 32, 12, 32, 3, 79, -0.1), lock(6, 32, 28, 36, 19, 71, -0.12), lock(20, 36, 38, 48, 33, 80, -0.1), lock(-39, 60, -32, 60, -36, 96, 0.06), lock(32, 60, 39, 60, 36, 96, -0.06)],
    lines: [[[-14, 24], [-22, 36], [-20, 54]], [[8, 22], [6, 38], [-2, 56]], [[22, 26], [28, 40], [24, 56]], [[-34, 34], [-42, 32], [-50, 28]], [[32, 34], [42, 30], [52, 30]]],
  },
  twoblock: {
    under: [lock(-39, 44, -28, 44, -36, 94, 0.05), lock(28, 44, 39, 44, 36, 94, -0.05)],
    top: ['M-40 62Q-50 10 -4 8Q46 6 42 62L30 44Q8 26 2 24Q-14 36 -30 46Z', lock(-6, 14, 8, 26, -42, 74, 0.2), lock(-8, 18, 6, 30, -27, 77, 0.2), lock(-6, 22, 5, 26, -13, 62, 0.16), lock(0, 14, 14, 16, 43, 74, -0.24), lock(2, 18, 12, 18, 31, 77, -0.24), lock(3, 20, 10, 18, 17, 64, -0.2)],
    lines: [[[2, 14], [-18, 26], [-32, 56]], [[1, 18], [-10, 32], [-20, 58]], [[4, 14], [24, 24], [34, 54]], [[5, 18], [16, 30], [24, 56]]],
  },
  undercut: {
    under: ['M-37 76Q-44 40 -28 30H28Q44 40 37 76Q35 56 30 48H-30Q-35 56 -37 76Z'],
    top: ['M-34 46Q-46 16 -14 6Q26 -8 42 22Q44 38 34 46Q20 38 0 40Q-20 40 -34 46Z', lock(-36, 44, -18, 14, -44, 12, -0.1), lock(-22, 14, 14, 12, 14, -14, -0.2), lock(-2, 10, 34, 20, 40, -8, -0.2), lock(18, 12, 40, 40, 58, 14, -0.2), lock(-30, 40, -12, 32, -22, 55, 0.2), lock(26, 30, 40, 40, 50, 36, -0.2)],
    lines: [[[-28, 40], [-16, 20], [6, 8]], [[-14, 40], [0, 22], [24, 8]], [[2, 39], [16, 26], [38, 16]], [[18, 40], [30, 32], [44, 28]]],
  },
  buzz: { top: ['M-37 72Q-42 20 0 19Q42 20 37 72Q35 56 29 48L20 45Q0 41 -20 45L-29 48Q-35 56 -37 72Z'], thin: true },
  bald: {},
  curly: {
    top: [CAP, ...[[-36, 58, 13], [-42, 40, 14], [-34, 22, 15], [-18, 8, 16], [4, 4, 16], [24, 12, 15], [37, 28, 14], [42, 46, 13], [35, 62, 11], [-24, 46, 11], [-8, 44, 11], [9, 45, 11], [25, 48, 10], [-36, 72, 8], [36, 74, 8]].map(([x, y, r]) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`)],
    lines: [[[-44, 34], [-36, 28], [-32, 38]], [[-24, 14], [-14, 8], [-12, 20]], [[0, 10], [10, 6], [12, 18]], [[24, 22], [34, 22], [32, 34]], [[-22, 36], [-14, 32], [-10, 42]], [[4, 32], [14, 30], [16, 42]], [[-34, 52], [-28, 48], [-24, 56]], [[30, 48], [38, 48], [38, 58]]],
  },
  bob: {
    back: [outline([[-36, 30], [-50, 66], [-49, 104], [-40, 126]], [[-40, 126], [-18, 116], [18, 116], [40, 126]], [[40, 126], [49, 104], [50, 66], [36, 30]])],
    top: [CAP, 'M-42 74Q-52 10 0 9Q52 10 42 74L30 46H-30Z', lock(-40, 40, -22, 32, -33, 72, 0.08), lock(-28, 34, -10, 30, -21, 71, 0.06), lock(-15, 30, 3, 28, -8, 72, 0.05), lock(-2, 28, 15, 30, 7, 71, -0.04), lock(10, 30, 27, 34, 21, 72, -0.06), lock(22, 32, 41, 42, 34, 73, -0.08), lock(-46, 52, -33, 58, -33, 118, 0.14), lock(33, 58, 46, 52, 33, 118, -0.14)],
    lines: [[[-20, 24], [-28, 42], [-28, 60]], [[-6, 22], [-12, 40], [-14, 60]], [[8, 22], [12, 40], [14, 60]], [[22, 24], [28, 42], [28, 60]], [[-44, 60], [-46, 84], [-40, 104]], [[44, 60], [46, 84], [40, 104]]],
  },
  long: {
    back: [outline([[-34, 26], [-52, 64], [-54, 120], [-66, 178]], [[-66, 178], [-50, 170], [-46, 200]], [[-46, 200], [-26, 176], [0, 184], [26, 176], [46, 200]], [[46, 200], [50, 170], [66, 178]], [[66, 178], [54, 120], [52, 64], [34, 26]])],
    top: ['M-42 78Q-52 10 0 9Q52 10 42 78L28 48L4 24L-28 48Z', lock(-2, 14, 8, 26, -40, 78, 0.22), lock(-4, 18, 6, 28, -24, 70, 0.2), lock(2, 14, 12, 20, 41, 78, -0.24), lock(3, 20, 10, 18, 25, 70, -0.22), lock(-46, 56, -33, 60, -44, 156, 0.1), lock(33, 60, 46, 56, 44, 156, -0.1)],
    lines: [[[2, 14], [-22, 28], [-36, 58]], [[0, 20], [-14, 34], [-24, 56]], [[6, 14], [26, 28], [37, 58]], [[6, 20], [16, 34], [24, 56]], [[-42, 74], [-46, 104], [-44, 132]], [[42, 74], [46, 104], [44, 132]]],
  },
  ponytail: {
    back: [outline([[12, 16], [44, -14], [74, 12], [78, 64], [58, 116], [70, 146]], [[70, 146], [40, 128], [38, 92], [48, 56], [36, 34], [12, 30]])],
    backLines: [[[36, 8], [62, 28], [62, 72]], [[52, 6], [72, 40], [66, 96]]],
    top: ['M-40 76Q-50 11 0 10Q50 11 40 76L30 48L0 30L-28 48Z', lock(-32, 30, 2, 20, -29, 74, 0.16), lock(-20, 28, 10, 20, -10, 72, 0.16), lock(-4, 22, 20, 24, 14, 70, -0.1), lock(12, 22, 37, 38, 31, 75, -0.12), lock(-43, 54, -34, 58, -36, 116, 0.1), lock(34, 58, 43, 54, 36, 116, -0.1)],
    lines: [[[4, 14], [-14, 30], [-22, 58]], [[10, 16], [2, 34], [-2, 56]], [[14, 16], [24, 34], [25, 56]], [[-22, 18], [-34, 34], [-37, 54]], [[24, 16], [36, 32], [38, 52]]],
  },
  bun: {
    back: ['M-21 -2A21 20 0 1 1 21 -2A21 20 0 1 1 -21 -2Z'],
    backLines: [[[-14, 6], [-10, -12], [8, -16]], [[-4, 8], [2, -6], [14, -8]]],
    top: ['M-39 74Q-48 13 0 12Q48 13 39 74Q35 58 27 48Q0 34 -27 48Q-35 58 -39 74Z', lock(-28, 34, -8, 26, -30, 82, 0.2), lock(10, 26, 29, 34, 31, 82, -0.2), lock(-41, 56, -34, 58, -39, 108, 0.12), lock(34, 58, 41, 56, 39, 108, -0.12)],
    lines: [[[0, 14], [-18, 24], [-28, 42]], [[0, 14], [-6, 26], [-8, 38]], [[2, 14], [8, 26], [10, 38]], [[2, 14], [20, 24], [29, 42]]],
  },
}
const SHINE = 'M-33 38Q-22 22 -2 19Q18 20 29 33L23 33L20 27L16 34L10 25L4 33L-2 25L-9 36L-13 28L-20 39L-23 32L-28 42Z'

function HairBack({ look }) {
  const h = HAIR[look.hair], c = tone(look.hairColor, -0.14)
  return h.back ? <Cel d={h.back} c={c} dark={tone(look.hairColor, -0.36)}>{(h.backLines || []).map((p, i) => <Line key={i} p={p} w="2.200" c={tone(look.hairColor, -0.6)} />)}</Cel> : null
}
function HairFront({ look }) {
  const h = HAIR[look.hair], c = look.hairColor
  return <>
    {h.under && <Cel d={h.under} c={tone(c, -0.18)} dark={tone(c, -0.36)} w={3.4} />}
    {h.top && <Cel d={h.top} c={c} dark={tone(c, -0.3)} dx={-6} dy={-7} w={h.thin ? 3.4 : 4.6}>
      {h.thin ? <path d="M-24 36Q-18 26 -4 25" fill="none" stroke={tone(c, 0.3)} strokeWidth="4" strokeLinecap="round" /> : look.hair !== 'curly' && <path d={SHINE} fill={tone(c, 0.42)} />}
      {(h.lines || []).map((p, i) => <Line key={i} p={p} w={2.4} c={tone(c, -0.62)} />)}
    </Cel>}
    {look.hair === 'bald' && <path d="M-22 38Q-15 29 -4 27" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".9" />}
  </>
}

/* ---- the face ---- */
/** One eye, for the viewer's right; the left is its mirror with the shine still towards the light. */
function Eye({ k, kind, female, iris }) {
  const x = 16.5, y = 79, big = kind === 'bright', h = big ? (female ? 9.5 : 7.8) : kind === 'cool' ? 5.4 : 6, w = 9.4
  const id = 'e' + useId().replace(/\W/g, '')
  const inner = kind === 'fierce' ? 2.2 : big ? -1 : 0, outer = kind === 'fierce' ? -3.4 : -1
  const lid = [[x - w, y + inner], [x - w * 0.45, y + inner * 0.4 - h * (kind === 'fierce' ? 0.3 : 0.75)], [x + w * 0.2, y - h * 0.82 + outer * 0.4], [x + w, y + outer]]
  const low = [[x + w, y + outer], [x + w * 0.62, y + h * 0.72], [x - w * 0.1, y + h * 0.92], [x - w * 0.72, y + h * 0.55], [x - w, y + inner]]
  const white = outline(side(k, lid), side(k, low)), ix = k * (x - 0.6), iy = y + (big ? 0.6 : -0.4), rx = kind === 'fierce' ? 3.9 : 5.6, ry = kind === 'fierce' ? 5 : h * 0.98
  const lash = [[x - w - 0.5, y + inner + 0.8], [x - w * 0.45, lid[1][1] - 0.7], [x + w * 0.25, lid[2][1] - 0.9], [x + w + 0.6, y + outer - 0.4], [x + w + 3.6, y + outer + (kind === 'fierce' ? -2.6 : 1.4)]]
  return <>
    <clipPath id={id}><path d={white} /></clipPath>
    <path d={white} fill="#fff" />
    <g clipPath={`url(#${id})`}>
      <ellipse cx={ix} cy={iy} rx={rx + 0.9} ry={ry + 0.8} fill={INK} /><ellipse cx={ix} cy={iy} rx={rx} ry={ry} fill={iris} />
      <path d={`M${ix - rx} ${iy + 0.5}A${rx} ${ry} 0 0 1 ${ix + rx} ${iy + 0.5}Q${ix} ${iy - ry * 0.1} ${ix - rx} ${iy + 0.5}Z`} fill={tone(iris, -0.55)} />
      <ellipse cx={ix} cy={iy + 0.3} rx={rx * 0.42} ry={ry * 0.48} fill={INK} />
      <ellipse cx={ix} cy={iy + ry * 0.72} rx={rx * 0.6} ry={ry * 0.24} fill={tone(iris, 0.5)} />
      <path d={curve(side(k, lid.map(([a, b]) => [a, b + 1.2])))} fill="none" stroke="#7a6aa8" strokeWidth="2.400" opacity=".5" />
      <ellipse cx={ix - rx * 0.42} cy={iy - ry * 0.42} rx={rx * 0.36} ry={ry * 0.3} fill="#fff" /><circle cx={ix + rx * 0.45} cy={iy + ry * 0.38} r={rx * 0.17} fill="#fff" />
    </g>
    <Line p={side(k, lash)} w={female ? 5.4 : 4.6} peak={0.62} />
    <Line p={side(k, [[x - w * 0.1, y + h * 0.98], [x + w * 0.4, y + h * 0.92], [x + w * 0.85, y + h * 0.4]])} w={1.8} />
    {female && <><Line p={side(k, [[x + w * 0.6, y + outer - 3], [x + w + 2, y + outer - 5], [x + w + 4.6, y + outer - 8.4]])} w={2.6} peak={0.2} /><Line p={side(k, [[x + w * 0.9, y + outer - 1], [x + w + 3.6, y + outer - 2], [x + w + 6.4, y + outer - 4.6]])} w={2.4} peak={0.2} /></>}
    {(big || kind === 'cool') && <Line p={side(k, [[x - w * 0.5, lid[1][1] - 4], [x + w * 0.2, lid[2][1] - 4.6], [x + w * 0.9, y + outer - 5.4]])} w={1.3} c="#8a4a4a" o=".7" />}
  </>
}
const IRIS = { bright: '#b5651d', fierce: '#d23b2a', cool: '#3f7fd6' }
const BROW = {
  bright: [[6, 66], [16, 61.5], [28, 65.5]], fierce: [[4.5, 72.5], [15, 65.5], [29, 61.5]], cool: [[6, 68.5], [16, 65.5], [28, 67]], happy: [[7, 65], [17, 60.5], [28, 65]],
}
const SHUT = [[7, 82], [12, 76.5], [18, 75], [24, 77.5], [28, 83]]

/** `skin`: the part that is only a shadow on the face. */
function Beard({ look, g, skin }) {
  if (look.body === 'female' || look.beard === 'none') return null
  const c = tone(look.hairColor, -0.08), { cheek: a, jaw: j, chin: n } = g
  if (look.beard === 'goatee' && !skin) return <Cel d={['M-10 102Q0 99 10 102L8 112L0 123L-8 112Z']} c={c} w={3} dx={-3} dy={-3} />
  const full = outline([[-a, 76], [-a + 5, 90], [-13, 95], [0, 92.5], [13, 95], [a - 5, 90], [a, 76]], [[a, 76], [a - 1, 92], [j + 1, 105], [n + 3, 117], [0, 122], [-n - 3, 117], [-j - 1, 105], [-a + 1, 92], [-a, 76]])
  if (skin) return look.beard === 'stubble' ? <path d={full} fill={c} opacity=".26" /> : null
  return look.beard === 'full' ? <Cel d={full} c={c} w={3.6}><Both p={[[14, 100], [16, 108], [11, 115]]} w={2} c={tone(c, -0.6)} /><Line p={[[0, 108], [1, 113], [0, 119]]} w={2} c={tone(c, -0.6)} /></Cel> : null
}

const HEAD = 'translate(0 7) scale(.94)'
function Head({ look, g, joy, fat }) {
  const { cheek: c, jaw: j, chin: n } = g, female = look.body === 'female', skin = look.skin, sd = tone(skin, -0.24), id = 'f' + useId().replace(/\W/g, '')
  const kind = joy && look.eyes !== 'bright' ? 'happy' : look.eyes, chinY = 112 + fat * 3, h = HAIR[look.hair]
  const right = [[0, 20], [20, 24], [c - 3.5, 40], [c + 0.8, 60], [c, 77], [c - 3, 89]], jaw = [[c - 3, 89], [j - 1, 100], [n + 3, chinY - 2.5], [0, chinY]]
  const face = outline(right, jaw, mirror(jaw).reverse(), mirror(right).reverse())
  const browC = look.hair === 'bald' ? INK : tone(look.hairColor, -0.5)
  return <g className="lf-head" transform={HEAD}>
    {[1, -1].map(k => <g key={k}><Cel d={outline(side(k, [[c - 3, 72], [c + 5, 67], [c + 8, 75], [c + 4, 90], [c - 4, 93]]))} c={skin} w={4} dx={-2} dy={-2} /><Line p={side(k, [[c + 1, 74], [c + 5, 74], [c + 2, 84]])} w={1.8} c={tone(skin, -0.5)} /></g>)}
    <clipPath id={id}><path d={face} /></clipPath>
    <Cel d={face} c={skin} dx={-7} dy={0}>
      {/* the hair throws its shadow on the forehead */}
      {!h.thin && h.top && <g clipPath={`url(#${id})`} transform="translate(2 5)" fill={sd}>{h.top.map((d, i) => <path key={i} d={d} />)}</g>}
      <Beard look={look} g={g} skin />
      <Both p={[[21, 93], [26, 92], [31, 93]]} w={5} c="#ff5d5d" o=".28" />
      {(look.eyes === 'bright' || joy) && <Both p={[[24, 95.5], [25, 93], [26.5, 90.5]]} w={1.6} c="#e0453f" o=".75" />}
    </Cel>
    {fat > 0.7 && <Both p={[[2, chinY + 5], [14, chinY + 3], [24, chinY - 5]]} w={2.6} />}
    <Beard look={look} g={g} />
    {kind === 'happy' ? <Both p={SHUT} w={4.6} peak={0.55} /> : [1, -1].map(k => <Eye key={k} k={k} kind={kind} female={female} iris={IRIS[kind]} />)}
    <Both p={BROW[kind]} w={female ? 2.8 : 4.4} peak={0.35} c={browC} />
    {/* nose: a shadow and a flick */}
    <path d="M1 86L5 93L0 94.500Z" fill={sd} /><Line p={[[-1.5, 94], [1, 95.2], [4.2, 93]]} w={1.8} />
    {joy ? <><path d="M-12 98.500Q0 101.500 12 98.500Q11 112 0 112Q-11 112 -12 98.500Z" fill="#7d1026" stroke={INK} strokeWidth="2.400" strokeLinejoin="round" /><path d="M-10 99.800Q0 102.300 10 99.800L9 103.400Q0 105 -9 103.400Z" fill="#fff" /><path d="M-6.500 109Q0 104.500 6.500 109Q3 111 0 111Q-3 111 -6.500 109Z" fill="#ff6b7d" />
      {[1, -1].map(k => <Cel key={k} d={outline(side(k, [[27, 86], [34, 98], [31, 106], [25, 103], [24.5, 95], [27, 86]]))} c="#aef0ff" dark="#5cc4f0" w={2.6} dx={-2} dy={-2} />)}</>
      : kind === 'fierce' ? <><Line p={[[-8, 104], [0, 102.6], [9, 101.4]]} w={2.6} peak={0.7} /><Line p={[[-3, 107.5], [1, 108], [5, 107]]} w={1.4} /></>
        : <><Line p={kind === 'cool' ? [[-7, 103], [1, 104], [9, 101]] : [[-9, 101.5], [0, 105.5], [10, 100.5]]} w={2.8} peak={0.7} />{!female && <Line p={[[-3, 108.6], [0, 109.2], [3, 108.6]]} w={1.3} o=".7" />}</>}
    <HairFront look={look} />
    {look.extra === 'headband' && <><Cel d={outline([[-c - 3, 52], [-c * 0.6, 43], [0, 39.5], [c * 0.6, 43], [c + 3, 52]], [[c + 3, 52], [c + 2, 62]], [[c + 2, 62], [c * 0.6, 53.5], [0, 50.5], [-c * 0.6, 53.5], [-c - 2, 62]])} c="#e5192f" w={3.6} dx={-3} dy={-2.5} /><path d="M0 40.500L1.500 44H5.300L2.300 46.200L3.500 49.800L0 47.600L-3.500 49.800L-2.300 46.200L-5.300 44H-1.500Z" fill="#ffe14a" /></>}
    {look.extra === 'glasses' && <><g fill="#cfeaff" fillOpacity=".25" stroke={INK} strokeWidth="2.800" strokeLinejoin="round">{[1, -1].map(k => <path key={k} d={outline(side(k, [[4.5, 72], [16, 70.5], [29, 71.5]]), side(k, [[29, 71.5], [28.5, 84], [17, 89], [7, 85], [4.5, 72]]))} />)}<path d={`M-4.500 75Q0 72.500 4.500 75M29 74L${c + 2} 73M-29 74L${-c - 2} 73`} fill="none" /></g><path d="M-24 73L-19 84M17 73L22 84" stroke="#fff" strokeWidth="2" opacity=".6" /></>}
  </g>
}

/* ---- the body ---- */
const Shoe = ({ k, x }) => <><Cel d={outline(side(k, [[x - 9, 496], [x - 11, 514], [x - 9, 524]]), side(k, [[x - 9, 524], [x + 8, 528], [x + 24, 525]]), side(k, [[x + 24, 525], [x + 25, 516], [x + 13, 508], [x + 9, 496]]))} c="#ffffff" dark="#b9b4dd" />
  <Line p={side(k, [[x - 9, 520], [x + 6, 522.5], [x + 24, 520]])} w={2.6} /><Line p={side(k, [[x + 1, 509], [x + 5, 506], [x + 9, 506]])} w={2} /><Line p={side(k, [[x + 4, 513], [x + 8, 509.5], [x + 13, 509]])} w={2} /></>

function Torso({ look, g, s }) {
  const { shoulder: S, chest: C, waist: W, hip: H, neck: n, trap } = g, female = look.body === 'female', f = s.fat
  const skin = look.skin, mark = tone(skin, -0.46), sd = tone(skin, -0.24), cl = look.topColor, cd = tone(cl, -0.52)
  const r = [[n, 98], [n + 0.5, 122 - trap * 0.6], [n + 9 + trap * 0.4, 134 - trap * 0.5], [S * 0.7, 144], [S * 0.86, 156]]
  const flank = [[C, 178], [C + 1 + 3 * s.back, 194], [(C + W) / 2 + 1 + 3 * s.back - 4 * (1 - f), 218], [W, 240 + 10 * f], [(W + H) / 2 + 7 * f, 264], [H, 280]]
  const body = outline([...r, ...flank], mirror([...r, ...flank]).reverse())
  const st = S * 0.56, tee = [[n + 5, 136 - trap * 0.45], [S * 0.5, 141 - trap * 0.12], [S * 0.72, 145], [S * 0.86, 158]], hem = H + 1.5
  const loose = flank.map(([x, y], i) => [i === 5 ? hem : x + (i > 1 ? 2.5 - 2 * f : 1), y === 280 ? 284 : y])
  const collar = y => [[-n - 5, 136 - trap * 0.45], [-n * 0.7, y - 5], [0, y], [n * 0.7, y - 5], [n + 5, 136 - trap * 0.45]]
  const strap = [[st * 0.98, 142.5 - trap * 0.1], [st * 0.94, 158], [st * 1.12, 174], [C, 183]]
  const scoop = y => [[-st * 0.62, 139.5 - trap * 0.35], [-st * 0.52, y - 14], [0, y], [st * 0.52, y - 14], [st * 0.62, 139.5 - trap * 0.35]]
  const shirt = look.top === 'tee' ? outline(collar(154), [...tee, ...loose], mirror([...tee, ...loose]).reverse())
    : look.top === 'tank' ? outline(scoop(female ? 172 : 176), strap, loose.slice(1), mirror(loose.slice(1)).reverse(), mirror(strap).reverse())
      : female ? outline(scoop(174), strap, [[C + 0.6, 183], [C + 1.4, 196], [C * 0.93, 207]], [[C * 0.93, 207], [0, 212], [-C * 0.93, 207]], [[-C * 0.93, 207], [-C - 1.4, 196], [-C - 0.6, 183]], mirror(strap).reverse()) : null
  const bare = look.top === 'bare', line = bare ? mark : cd, pecY = 190 + 6 * s.chest + 5 * f, cut = Math.max(0, 1 - f * 1.8), abs = cut * (0.08 + 0.92 * (s.chest + s.back) / 2)
  const pec = [[2.5, pecY - 1], [C * 0.3, pecY + 5], [C * 0.66, pecY + 2], [C * 0.92, pecY - 12]]
  const pecs = o => !female && (s.chest > 0.08 || f > 0.55) && <>
    {bare && [1, -1].map(k => <path key={k} d={outline(side(k, pec), side(k, [[C * 0.92, pecY - 12], [C * 0.7, pecY + 8], [C * 0.3, pecY + 11], [2.5, pecY - 1]]))} fill={sd} />)}
    <Both p={pec} w={1.6 + 3.2 * s.chest} c={line} peak={0.55} o={o} />
    {s.chest > 0.25 && <Line p={[[0, bare ? 160 : 180], [0.8, (pecY + 172) / 2], [0, pecY + 3]]} w={1.4 + 1.8 * s.chest} c={line} peak={0.75} o={o} />}
  </>
  return <>
    <Cel d={body} c={skin} dx={-7} dy={0}>
      {/* the head's shadow on the neck */}
      <path d={outline([[-n - 4, 96], [n + 6, 96]], [[n + 6, 126], [6, 134], [-n - 4, 118]])} fill={sd} />
      {look.top !== 'tee' && <><Both p={[[3, 147], [S * 0.3, 146], [S * 0.62, 150 - trap * 0.05]]} w={2.6} c={mark} peak={0.3} />
        {s.back + s.shoulders > 0.5 && f < 0.6 && <Both p={[[n - 2, 118], [n * 0.6, 132], [3, 145]]} w={2} c={mark} />}</>}
      {bare && pecs()}
      {(bare || female) && <>
        {abs > 0.12 && <g opacity={Math.min(1, abs + 0.15)}>
          <Line p={[[0, pecY + 12], [0.6, 232], [0, 262]]} w={1.6 + 2 * abs} c={mark} />
          {[[pecY + 21, 0.46], [pecY + 36, 0.44], [pecY + 50, 0.4]].map(([y, x]) => <Both key={y} p={[[3, y + 1], [W * x * 0.6, y + 2], [W * x, y - 2.5]]} w={1.4 + 2.4 * abs} c={mark} />)}
          <Both p={[[W * 0.68, pecY + 14], [W * 0.56, 232], [W * 0.6, 254], [W * 0.34, 282]]} w={1.6 + 2 * abs} c={mark} />
          {s.back > 0.4 && [0, 1, 2].map(i => <Both key={i} p={[[C * 0.9 - i * 3, pecY + 6 + i * 9], [C * 0.76 - i * 2, pecY + 10 + i * 9], [C * 0.7 - i * 2, pecY + 7 + i * 9]]} w={2.2} c={mark} />)}
        </g>}
        <Line p={[[0, 249], [0.6, 252.5], [0, 256]]} w={3} />
      </>}
      {bare && f > 0.4 && <><Both p={[[3, 263 + 4 * f], [W * 0.45, 264 + 3 * f], [W * 0.92, 254]]} w={1.6 + 2.6 * f} c={mark} peak={0.4} />{!female && <Both p={[[W * 0.98, 222], [W * 0.82, 226], [W * 0.7, 224]]} w={2.4 * f + 0.6} c={mark} />}</>}
    </Cel>
    {shirt && <Cel d={shirt} c={cl} dx={-8} dy={0}>
      {!bare && pecs(0.8)}
      {female && <><Both p={[[C * 0.2, 199], [C * 0.56, 205], [C * 0.92, 196]]} w={2.4} c={cd} o=".7" /></>}
      {!bare && abs > 0.45 && !female && <g opacity=".45"><Line p={[[0, pecY + 14], [0.6, 234], [0, 262]]} w={2} c={cd} />{[20, 36].map(y => <Both key={y} p={[[4, pecY + y], [W * 0.3, pecY + y + 1], [W * 0.44, pecY + y - 3]]} w={1.8} c={cd} />)}</g>}
      {!bare && f > 0.45 && <Line p={[[-W * 0.7, 256], [0, 268 + 4 * f], [W * 0.75, 254]]} w={2 + 2 * f} c={cd} o=".7" />}
      {!bare && <><Line p={[[W + 1, 238], [W * 0.66, 244], [W * 0.4, 241]]} w={2.8} c={cd} peak={0.25} /><Line p={[[-W - 1, 246], [-W * 0.7, 254], [-W * 0.42, 253]]} w={2.6} c={cd} peak={0.25} /><Line p={[[H, 268], [H * 0.7, 268], [H * 0.5, 262]]} w={2.6} c={cd} peak={0.25} /></>}
      <path d={curve(look.top === 'tee' ? collar(154) : scoop(bare ? 174 : female ? 172 : 176))} fill="none" stroke={tone(cl, 0.45)} strokeWidth="5" />
      {look.top !== 'tee' && [1, -1].map(k => <path key={k} d={curve(side(k, strap))} fill="none" stroke={tone(cl, 0.45)} strokeWidth="4" />)}
    </Cel>}
  </>
}

function Legs({ look, g, s }) {
  const { leg: x, thigh: T, knee: K, calf: Q, hip: H } = g, c = look.shorts, cd = tone(c, -0.6), mark = tone(look.skin, -0.46), hem = 350, foot = x + 5
  const wide = T + 3, inn = Math.max(1.5, x - T * 0.96)
  return <>
    {[-1, 1].map(k => <g key={k}>
      <Shoe k={k} x={foot} />
      <Cel d={outline(side(k, limb([[x, 300, T * 0.9, T * 0.84], [x + 0.5, 326, T, T * 0.92], [x + 1.5, 362, T * 0.84, T * 0.78], [x + 3, 392, K + 1, K + 1], [x + 3.5, 406, K * 0.94, K * 0.9], [x + 4.5, 430, Q * 1.06, Q * 0.8], [x + 4.5, 450, Q * 0.84, Q * 0.88], [foot, 480, 7 + 2 * s.fat, 6 + 2 * s.fat], [foot, 504, 6.5 + 2 * s.fat, 6 + 2 * s.fat]])))} c={look.skin}>
        {/* the shorts' shadow, knee, quad teardrop, calf */}
        <path d={outline(side(k, [[x - T - 4, 344], [x + T + 6, 344]]), side(k, [[x + T + 6, 361], [x, 368], [x - T - 4, 360]]))} fill={tone(look.skin, -0.24)} />
        <Line p={side(k, [[x - K * 0.5, 397], [x + 2, 405], [x + 3 + K * 0.6, 398]])} w={2.4} c={mark} />
        {s.quads > 0.25 && <><Line p={side(k, [[x - T * 0.28, 362], [x - T * 0.42, 380], [x - K * 0.35, 391]])} w={1.4 + 2 * s.quads} c={mark} /><Line p={side(k, [[x + T * 0.46, 362], [x + T * 0.42, 378], [x + 3 + K * 0.4, 389]])} w={1.2 + 1.6 * s.quads} c={mark} /></>}
        {s.calves > 0.2 && <Line p={side(k, [[x - Q * 0.3, 424], [x - Q * 0.12, 444], [x + 1, 462]])} w={1.2 + 2 * s.calves} c={mark} />}
      </Cel>
      <Line p={side(k, [[foot - 8, 499], [foot, 501.5], [foot + 8, 499]])} w={3} />
    </g>)}
    <Cel d={outline([[-H - 1, 274], [0, 278], [H + 1, 274]], [[H + 1, 274], [Math.max(H + 3, x + wide - 1), 298], [x + wide + 2, hem - 3]], [[x + wide + 2, hem - 3], [x, hem + 5], [inn, hem]], [[inn, hem], [0, 304], [-inn, hem]], [[-inn, hem], [-x, hem + 5], [-x - wide - 2, hem - 3]], [[-x - wide - 2, hem - 3], [-Math.max(H + 3, x + wide - 1), 298], [-H - 1, 274]])} c={c} dark={tone(c, -0.34)} dx={-8} dy={0}>
      <path d={curve([[-H - 4, 279], [0, 283], [H + 4, 279]])} fill="none" stroke={tone(c, -0.3)} strokeWidth="9" />
      {[1, -1].map(k => <path key={k} d={curve(side(k, [[Math.max(H + 1, x + wide - 4), 292], [x + wide - 3, hem - 2]]))} fill="none" stroke="#fff" strokeWidth="4" opacity=".85" />)}
      <Line p={[[2, 303], [H * 0.4, 298], [H * 0.72, 288]]} w={2.6} c={cd} peak={0.2} /><Line p={[[-2, 303], [-H * 0.35, 300], [-H * 0.6, 292]]} w={2.6} c={cd} peak={0.2} />
      <Line p={[[5, 312], [x * 0.9, 316], [x + T * 0.4, 310]]} w={2.2} c={cd} peak={0.2} /><Line p={[[-x - T * 0.7, 330], [-x - T * 0.2, 322], [-x + T * 0.1, 324]]} w={2.2} c={cd} peak={0.2} />
    </Cel>
    <Line p={[[-3, 283], [-6, 292], [-5, 301]]} w={3.4} c="#fff" /><Line p={[[3, 283], [6, 291], [8, 298]]} w={3.4} c="#fff" />
  </>
}

/** Right arm of each pose: the limb, the forearm when it folds back over it, the edge that lies on the
 *  body, and where the hand is. The left mirrors it. */
function armOf(g, s, pose) {
  const { shoulder: S, delt: D, arm: A, elbow: E, fore: F, wrist: R } = g, sx = S - D
  const inner = (p, from, to) => p.slice(p.length / 2).reverse().slice(from, to)
  if (pose === 'flex') {
    const ex = sx + 57 + A * 0.55, ey = 167, L = ex - sx, peak = A * (1 + 0.6 * s.biceps), hx = ex - 9
    return { sx, L, e: [ex, ey], h: [hx, 98],
      up: limb([[sx - D * 0.6, 160, D * 0.7, D * 0.6], [sx + D * 0.15, 159, D * 1.04, D * 0.9], [sx + L * 0.36, 163, A * 0.84, A * 0.95], [sx + L * 0.6, 164.5, peak, A * (1 + 0.12 * s.triceps)], [sx + L * 0.84, 166, A * 0.72, A * 0.74], [ex + E * 0.6, ey, E * 0.95, E * 0.95]]),
      fo: limb([[ex + 1, ey + E * 0.95, E * 0.5, E * 0.5], [ex + 2, ey + 1, E * 1.1, E * 1.1], [ex + 2, ey - 17, F * 1.05, F * 1.16], [ex - 1.5, ey - 36, F * 0.82, F * 0.9], [hx + 1, 112, R, R], [hx, 102, R, R]]) }
  }
  const hold = pose === 'hold', ex = S + 1 + A * (hold ? 0.5 : 0.3), ey = 226, mx = (sx + ex) / 2
  const down = [[sx - 2, 146 - D * 0.1, D * 0.35, D * 0.35], [sx, 160, D * 0.9, D], [sx + (mx - sx) * 0.7, 181, A, A], [mx + 2, 196, A * 1.02, A * 1.08], [ex - 1, 214, A * 0.6 + 2.5, A * 0.62 + 3]]
  if (hold) {
    const h = [48, 238], w = ex - h[0], up = limb([...down, [ex, ey, E, E * 1.05], [ex, ey + 7, E * 0.7, E * 0.7]])
    return { sx, mx, e: [ex, ey], h, up, edge: inner(up, 1, 6), fo: limb([[ex + 3, ey - 6, E * 0.7, E * 0.7], [ex, ey + 3, E, E * 1.05], [ex - w * 0.32, ey + 5, F, F], [ex - w * 0.7, ey + 9, F * 0.76, F * 0.76], [...h, R, R]]) }
  }
  const h = [ex + 1, 292], up = limb([...down, [ex, ey, E, E], [ex + 1.5, ey + 14, F * 0.92, F * 1.08], [ex + 2, ey + 31, F * 0.74, F * 0.86], [h[0] + 0.5, ey + 52, R, R], [...h, R, R]])
  return { sx, mx, e: [ex, ey], h, up, edge: inner(up, 1, 9) }
}
const FIST = [[-9, -5], [-11.5, 7], [-8, 18], [3, 20], [11, 13], [10.5, -2], [0, -7]]
const sleeveOf = ({ sx, mx, L }, { delt: D, arm: A }) => limb(L
  ? [[sx - D * 0.7, 159, D * 0.7, D * 0.6], [sx + D * 0.1, 159, D + 1.5, D], [sx + L * 0.3, 163, A + 3, A + 4], [sx + L * 0.44, 164, A * 1.2 + 3, A + 6]]
  : [[sx - 3, 145 - D * 0.1, D * 0.4, D * 0.4], [sx, 160, D, D + 1.5], [sx + (mx - sx) * 0.7, 181, A + 2.5, A * 0.96 + 3], [mx + 1, 194, A + 3, A * 0.9 + 4.5]])

/** The line round the arm goes behind the body, so the shoulder runs into the chest. */
const ArmInk = ({ a, k, g, look }) => [a.up, look.top === 'tee' && sleeveOf(a, g)].map((p, i) => p && <path key={i} d={outline(side(k, p))} fill={INK} stroke={INK} strokeWidth="4.600" strokeLinejoin="round" />)

function Arm({ look, g, s, pose, k, a }) {
  const { delt: D, arm: A, elbow: E, fore: F, shoulder: S } = g, { sx, L, mx, e, h } = a, skin = look.skin, mark = tone(skin, -0.46), flex = pose === 'flex', cut = 1 - s.fat
  const cl = look.topColor, X = p => side(k, p), tee = look.top === 'tee'
  // The body carries on under the shoulder: no shadow where the two meet.
  const seam = c => <ellipse cx={k * (sx - D * 0.35)} cy={flex ? 158 : 157} rx={D * 0.85} ry={D * (flex ? 0.8 : 0.95)} fill={c} />
  const Hand = <g transform={`translate(${k * h[0]} ${h[1]}) scale(1 ${flex ? -1 : 1})`}><Cel d={outline(X(FIST))} c={skin} dx={-3} dy={flex ? 3 : -3} />
    {flex ? <><Line p={X([[-10.5, 5], [-1, 3], [9, 5.5]])} w={2.6} />{[-5, 0.5, 6].map(x => <Line key={x} p={[[x, 18.5], [x + 0.5, 12], [x, 6]]} w={2.2} />)}</> : <><Line p={X([[-7, 1], [-2, 7], [-4.5, 14]])} w={2.6} /><Line p={X([[3.5, 19], [4, 12], [3, 7]])} w={1.8} /></>}</g>
  const sleeve = tee && sleeveOf(a, g), hem = tee && [sleeve[3], [(sleeve[3][0] + sleeve[4][0]) / 2 + (flex ? 2.5 : 0.5), (sleeve[3][1] + sleeve[4][1]) / 2 + (flex ? 0 : 2.5)], sleeve[4]]
  return <g>
    {flex && Hand}
    {flex && <Cel d={outline(X(a.fo))} c={skin}>{F > 11 && <Line p={X([[e[0] - F * 0.1, 154], [e[0] + F * 0.25, 140], [e[0] - 5, 120]])} w={1 + 2 * s.biceps} c={mark} />}</Cel>}
    <Cel d={outline(X(a.up))} c={skin} line={false} dx={-5} dy={flex ? -5 : -2}>
      {seam(skin)}
      {flex ? <>
        <Line p={X([[sx + L * 0.34, 160 + A * 0.1], [sx + L * 0.56, 164 + A * 0.32], [sx + L * 0.84, 163 + A * 0.1]])} w={1.4 + 2.6 * s.biceps} c={mark} peak={0.4} o={0.5 + 0.5 * cut} />
        {s.triceps > 0.3 && <Line p={X([[sx + L * 0.42, 164 + A * 0.68], [sx + L * 0.56, 166 + A * 0.76], [sx + L * 0.74, 166 + A * 0.44]])} w={1.6 * s.triceps + 1} c={mark} />}
        <Line p={X([[sx + L * 0.48, 164 - A * (0.7 + 0.35 * s.biceps)], [sx + L * 0.6, 164 - A * (0.76 + 0.52 * s.biceps)], [sx + L * 0.71, 164 - A * (0.6 + 0.35 * s.biceps)]])} w={2.4 + 2 * s.biceps} c="#fff" o=".8" />
      </> : A > 11 && <>
        <Line p={X([[mx - A * 0.6, 186], [mx - A * 0.24, 201], [e[0] - E * 0.6, 215]])} w={1 + 2 * s.biceps} c={mark} o={0.4 + 0.6 * cut} />
        <Line p={X([[mx + A * 0.62, 184], [mx + A * 0.44, 199], [e[0] + E * 0.3, 213]])} w={1 + 1.8 * s.triceps} c={mark} o={0.4 + 0.6 * cut} /></>}
      {!flex && !L && pose === 'stand' && <><Line p={X([[e[0] - E * 0.6, 226], [e[0], 229], [e[0] + E * 0.55, 225]])} w={2} c={mark} />{F > 11 && <Line p={X([[e[0] - F * 0.2, 233], [e[0] + F * 0.25, 248], [h[0], 270]])} w={1 + 1.8 * s.biceps} c={mark} />}</>}
      {s.shoulders > 0.1 && <Line p={X(flex ? [[sx - D * 0.1, 160 + D * 0.72], [sx + D * 0.72, 160 + D * 0.3], [sx + D * 1.05, 160 - D * 0.5]] : [[sx - D * 0.72, 164 + D * 0.25], [sx + 1, 165 + D * 1.05], [sx + D * 0.82, 163 + D * 0.5]])} w={1.6 + 2.2 * s.shoulders} c={mark} />}
      <Line p={X([[sx - D * 0.3, 160 - D * 0.55], [sx + D * 0.25, 160 - D * 0.68], [sx + D * 0.7, 160 - D * 0.3]])} w={3.4} c="#fff" o={k < 0 ? 0.85 : 0.45} />
    </Cel>
    {/* where arm meets chest */}
    {flex ? <Line p={X([[g.chest - 3, 186], [sx - D * 0.1, 176], [sx + D * 0.05, 163 + D * 0.4]])} w={3.4} peak={0.6} />
      : <><Line p={X(a.edge)} w={4.6} peak={0.45} /><Line p={X([a.edge[1], [sx - D * 0.86, 170], [sx - D * 0.72, 160]])} w={2.6} c={mark} peak={0.2} /></>}
    {!flex && a.fo && <Cel d={outline(X(a.fo))} c={skin} dx={-4}>{F > 11 && <Line p={X([[e[0] - 6, e[1] + 2], [e[0] - 22, e[1] + 4], [e[0] - 40, e[1] + 9]])} w={1 + 1.8 * s.biceps} c={mark} />}</Cel>}
    {tee && <><Cel d={outline(X(sleeve))} c={cl} dx={-5} dy={-3} line={false}>{seam(cl)}<Line p={X(flex ? [[sx + L * 0.44, 164 - A * 0.7], [sx + L * 0.24, 164 - A * 0.3], [sx + L * 0.1, 163]] : [[mx + 2 + A * 0.6, 188], [mx - A * 0.1, 179], [sx - D * 0.3, 172]])} w={2.6} c={tone(cl, -0.52)} peak={0.25} /></Cel>
      <path d={curve(X(hem))} fill="none" stroke={INK} strokeWidth="3.400" strokeLinecap="round" />
      {!flex && <Line p={X([sleeve[4], sleeve[5], [sx - D * 0.84, 168]])} w={3.4} peak={0.3} />}</>}
    {pose === 'stand' && Hand}
  </g>
}

/** The plate or the dumbbell in both hands, held up to be seen. */
function Held({ label, bell, skin }) {
  const grip = (k, x, y, turn) => <g key={k} transform={`translate(${k * x} ${y}) rotate(${k * turn})`}><Cel d={outline(side(k, [[-12, -11], [2, -14], [12, -9], [13, 8], [6, 15], [-8, 14], [-12, -11]]))} c={skin} dx={-3} dy={-3} />{[-5, 1, 7].map(v => <Line key={v} p={side(k, [[-12, v], [-6, v + 0.6], [0, v]])} w={2.2} />)}</g>
  return <>
    {bell ? <g transform="translate(0 234) rotate(-6)"><Cel d="M-32 -7H32V7H-32Z" c="#e6e9f6" dark="#9a9cc4" />
      {[-1, 1].map(k => <g key={k}><Cel d={outline(side(k, [[26, -28], [62, -28]]), side(k, [[74, -14], [74, 14]]), side(k, [[62, 28], [26, 28]]), side(k, [[17, 14], [17, -14]]))} c="#4a4273" dark="#2c2550"><Line p={side(k, [[30, -21], [46, -22], [60, -21]])} w={4} c="#8d84c4" /></Cel>
        <text x={k * 46} y="8" textAnchor="middle" fontSize="22" className="medal-div" fill="#fff">{label}</text></g>)}</g>
      : <g transform="translate(0 232)"><Cel d="M-48 0A48 48 0 1 1 48 0A48 48 0 1 1 -48 0Z" c="#ea1c33" dark="#9f0c28" dx={-7} dy={-5}><circle r="35" fill="none" stroke="#ffd9c4" strokeWidth="3" /><Line p={[[-39, -14], [-28, -32], [-10, -41]]} w={5} c="#ff9a9a" /></Cel><circle r="7" fill="#e6e9f6" stroke={INK} strokeWidth="3" />
        <text y="-13" textAnchor="middle" fontSize="20" className="medal-div" fill="#fff">{label}</text><text y="25" textAnchor="middle" fontSize="9" className="medal-div" fill="#fff">GYMRAT</text></g>}
    {bell ? grip(1, 0, 234, -6) : [1, -1].map(k => grip(k, 47, 238, 10))}
  </>
}

const BOX = { full: '0 -20 340 554', bust: '2 -20 336 300', head: '96 -14 148 152' }

/**
 * `look` from lookOf(), `shape` from shapeOf(). `pose`: stand, flex or hold (with `label`, and `bell`
 * for a dumbbell). `crop`: full, bust (to the waist) or head. `joy`: the open-mouthed face with the tears.
 */
export default function Lifter({ look, shape: s, pose = 'stand', crop = 'full', joy = false, label, bell, className = '', title }) {
  const g = figureOf(s, look.body), a = armOf(g, s, pose), head = crop === 'head'
  return <svg className={('lifter ' + className).trim()} viewBox={BOX[crop]} overflow={crop === 'full' ? undefined : 'hidden'} {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}>
    <g transform="translate(170 0)">
      <g transform={HEAD}><HairBack look={look} /></g>
      {crop === 'full' && <ellipse cx="4" cy="524" rx={g.leg + 46} ry="7" fill={INK} opacity=".25" />}
      {!head && [-1, 1].map(k => <ArmInk key={k} a={a} k={k} g={g} look={look} />)}
      {crop === 'full' && <Legs look={look} g={g} s={s} />}
      <Torso look={look} g={g} s={s} />
      {!head && [-1, 1].map(k => <Arm key={k} look={look} g={g} s={s} pose={pose} k={k} a={a} />)}
      <Head look={look} g={g} joy={joy} fat={s.fat} />
      {pose === 'hold' && <Held label={label} bell={bell} skin={look.skin} />}
    </g>
  </svg>
}
