// Your lifter, in the print of the logo (assets/gymrat): three inks, hard black shadows and a red gap
// between the parts. It stands at ease; lib/lifter.ts turns ranks and body fat into its widths, and
// muscle lines are only there on someone lean enough to show them.
import { useEffect, useId, useRef } from 'react'
import { buildOf } from '../lib/lifter.ts'
import { brush, limb, lock } from '../lib/ink.ts'

const RED = '#e5192f', CREAM = '#fff1dc', INK = '#17131f'

// The pen: flatter curves than lib/ink.ts, so the planes stay cut rather than round.
const r1 = n => Math.round(n * 10) / 10, at = p => r1(p[0]) + ' ' + r1(p[1])
const run = p => p.slice(0, -1).map((b, i) => {
  const a = p[i - 1] || b, c = p[i + 1], e = p[i + 2] || c
  return `C${at([b[0] + (c[0] - a[0]) / 8, b[1] + (c[1] - a[1]) / 8])} ${at([c[0] - (e[0] - b[0]) / 8, c[1] - (e[1] - b[1]) / 8])} ${at(c)}`
}).join('')
const outline = (...runs) => runs.map((r, i) => (i ? 'L' : 'M') + at(r[0]) + run(r)).join('') + 'Z'
const circles = l => l.map(([x, y, r]) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`).join('')

/** A cut-out shape: a red gap round it, black where the light does not reach. */
function Cel({ d, c = CREAM, dx = -3, dy = -2, w = 4, children }) {
  const id = 'l' + useId().replace(/\W/g, ''), ds = Array.isArray(d) ? d : [d]
  return <>
    {ds.map((p, i) => <path key={i} d={p} fill={RED} stroke={RED} strokeWidth={w * 0.78} strokeLinejoin="round" />)}
    <clipPath id={id}>{ds.map((p, i) => <path key={i} d={p} />)}</clipPath>
    <g clipPath={`url(#${id})`}>
      {ds.map((p, i) => <path key={i} d={p} fill={INK} />)}
      {c !== INK && <g transform={`translate(${dx * 3.4} ${dy * 3.4})`}>{ds.map((p, i) => <path key={i} d={p} fill={c} />)}</g>}
      {children}
    </g>
  </>
}
const L = ({ p, w = 5, peak = 0.45, c = INK }) => (w > 0.7 ? <path d={brush(p, w, peak)} fill={c} /> : null)
const Ink = ({ d, c = INK }) => <path d={d} fill={c} />
const Line = ({ c = INK, ...o }) => <path fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round" {...o} />
const mix = (a, b, t) => a + (b - a) * t
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const mir = p => p.map(([x, y]) => [-x, y])

/* ---- hair, in the head's own box: it looks to the left, the crown is near 58 6, the ear at 64 56.
   `back` hangs behind the body, `over` falls in front of it. ---- */
const CAP = [[25, 38], [30, 18], [52, 5], [76, 10], [88, 32], [86, 54], [78, 72]]
const side = [[78, 72], [73, 58], [69, 46], [58, 44]]
const strands = (l, c = CREAM, w = 3) => l.map((p, i) => <L key={i} p={p} w={w} c={c} />)
const HAIR = {
  quiff: { front: <><Ink d={outline([[50, 34], [64, 28], [84, 32], [86, 54], [77, 74]], [[77, 74], [72, 56], [60, 46]], [[60, 46], [56, 58], [52, 40]])} />
    <Cel d={outline([[23, 40], [17, 20]], [[17, 20], [26, 26]], [[26, 26], [26, 6], [42, -6]], [[42, -6], [43, 4]], [[43, 4], [58, -6], [76, -2]], [[76, -2], [72, 6]], [[72, 6], [88, 8], [96, 22]], [[96, 22], [86, 22]], [[86, 22], [91, 32], [90, 42]], [[90, 42], [68, 36], [46, 38]], [[46, 38], [36, 33], [23, 40]])} w={4} dx={-1.6} dy={-2}>
      {strands([[[33, 28], [44, 14], [58, 6]], [[46, 30], [58, 18], [74, 12]], [[60, 32], [72, 24], [86, 24]]], INK, 4)}</Cel></> },
  spiky: { front: <Ink d={[outline([[25, 42], [32, 16], [56, 8], [76, 18], [84, 42], [78, 68]], [[78, 68], [70, 50], [58, 46]], [[58, 46], [54, 58]], [[54, 58], [50, 38], [36, 44]], [[36, 44], [32, 36], [25, 42]]), lock(27, 34, 44, 14, 12, 12, .12), lock(34, 22, 56, 10, 28, -10, .12), lock(46, 14, 70, 12, 56, -18, .05), lock(58, 12, 78, 24, 84, -10, -.1), lock(70, 18, 84, 40, 106, 10, -.1), lock(76, 32, 82, 58, 104, 36, -.1)].join('')} /> },
  twoblock: { front: <><Ink d={outline([[56, 42], [82, 40], [84, 56], [77, 72]], [[77, 72], [72, 58], [56, 42]])} />
    <Cel c={INK} w={3.5} d={outline([[20, 47], [18, 26], [34, 6], [60, -1], [84, 10], [94, 34], [88, 48]], [[88, 48], [70, 47], [56, 44]], [[56, 44], [50, 30], [44, 20]], [[44, 20], [44, 34], [34, 46], [20, 47]])}>{strands([[[32, 38], [36, 22], [46, 12]], [[62, 38], [60, 22], [50, 10]], [[78, 40], [76, 24], [62, 8]]], CREAM, 2.6)}</Cel></> },
  undercut: { front: <><>{[[62, 40], [70, 38], [78, 38], [66, 34], [74, 45], [80, 50], [80, 60], [76, 54]].map(([x, y], i) => <Line key={i} d={`M${x} ${y}l2 5`} strokeWidth="2.6" />)}</>
    <Ink d={outline([[26, 34], [20, 16], [38, -2], [66, -2], [92, 14], [102, 34], [96, 44]], [[96, 44], [86, 32], [66, 27], [44, 28], [26, 34]])} />{strands([[[30, 22], [52, 10], [78, 18]], [[42, 24], [64, 16], [88, 30]]])}</> },
  buzz: { front: <><Ink d={outline([[29, 32], [36, 17], [56, 10.5], [74, 16], [84, 34], [82, 52], [76, 68]], [[76, 68], [71, 52], [62, 45]], [[62, 45], [56, 44], [52, 34], [29, 32]])} />{[[42, 24], [54, 20], [66, 24], [50, 29], [62, 33], [74, 32], [74, 44]].map(([x, y], i) => <Ink key={i} c={CREAM} d={circles([[x, y, 1.5]])} />)}</> },
  bald: { front: <L p={[[44, 21], [54, 18], [64, 21]]} w={2.6} /> },
  curly: { front: <><Ink d={circles([[30, 26, 12], [42, 11, 13], [60, 4, 14], [78, 13, 14], [88, 31, 13], [86, 50, 11], [78, 63, 9], [56, 24, 24]])} />{strands([[[30, 24], [36, 18], [41, 24]], [[52, 10], [59, 5], [64, 12]], [[72, 22], [79, 17], [84, 24]], [[50, 28], [57, 23], [62, 30]], [[76, 44], [83, 40], [86, 46]]], CREAM, 2.8)}</> },
  cap: { front: <><Ink d={outline([[56, 36], [84, 34], [86, 56], [78, 74]], [[78, 74], [72, 56], [56, 36]])} />
    <Cel w={3.5} dx={-1.4} dy={-1.6} d={[outline([[26, 38], [28, 12], [52, -2], [78, 6], [90, 38]], [[90, 38], [58, 35], [26, 38]])]}>{strands([[[58, 36], [60, 16], [52, 0]]], INK, 3)}</Cel>
    <Cel c={INK} w={3} d={outline([[50, 32], [30, 30], [2, 40]], [[2, 40], [4, 46], [30, 42], [50, 40]], [[50, 40], [50, 32]])} /></> },
  manbun: { back: <Ink d={circles([[92, 4, 14]])} />, front: <><Ink d={outline(CAP, side, [[58, 44], [52, 32], [40, 28], [25, 38]])} />{strands([[[36, 24], [56, 14], [82, 10]], [[54, 34], [70, 24], [84, 16]], [[72, 48], [80, 36], [86, 22]]])}<Ink c={RED} d="M80 2L90 20L85 23L75 8Z" /></> },

  sidepart: { front: <><Ink d={outline([[30, 34], [26, 12], [46, -3], [74, 1], [90, 20], [89, 44], [80, 70]], [[80, 70], [74, 54], [60, 44]], [[60, 44], [54, 34], [44, 30], [30, 34]])} />{strands([[[34, 26], [40, 8], [62, 2]], [[44, 26], [54, 12], [78, 12]], [[58, 34], [70, 24], [86, 28]]])}<Ink c={RED} d="M44 28L70 14L71 17L47 31Z" /></> },
  mullet: { back: <><Ink d={outline([[70, 30], [94, 44], [100, 78], [112, 118]], [[112, 118], [102, 112], [98, 122]], [[98, 122], [90, 112], [82, 120]], [[82, 120], [74, 90], [70, 30]])} />{strands([[[88, 60], [92, 84], [100, 108]], [[80, 66], [82, 88], [86, 108]]])}</>, front: <><Ink d={outline([[24, 42], [16, 26]], [[16, 26], [28, 24], [30, 6]], [[30, 6], [42, 8], [56, -4]], [[56, -4], [64, 4], [82, 6], [94, 34], [94, 70]], [[94, 70], [78, 74], [72, 56], [58, 44]], [[58, 44], [48, 38], [40, 44]], [[40, 44], [34, 38], [24, 42]])} />{strands([[[32, 34], [38, 20], [52, 10]], [[46, 34], [54, 20], [70, 14]], [[74, 50], [80, 38], [80, 24]]])}</> },
  dreads: { back: <>{[[88, 30, 112, 74], [82, 40, 104, 100], [76, 46, 90, 112]].map(([a, b, c, d], i) => <Ink key={i} d={outline(limb([[a, b, 7, 7], [(a + c) / 2 + 3, (b + d) / 2, 6, 6], [c, d, 4, 4]]))} />)}</>, front: <>{[[36, 14, 18, 44], [44, 10, 30, 42], [82, 20, 100, 60], [78, 30, 92, 84], [74, 36, 80, 92]].map(([a, b, c, d], i) => <Cel key={i} c={INK} w={2.4} d={outline(limb([[a, b, 7, 7], [(a + c) / 2, (b + d) / 2, 6, 6], [c, d, 4, 4]]))} />)}<Ink d={outline([[26, 32], [32, 8], [56, -2], [82, 8], [90, 34]], [[90, 34], [74, 44], [58, 42]], [[58, 42], [46, 28], [26, 32]])} />{strands([[[36, 24], [44, 10], [58, 4]], [[52, 30], [60, 14], [72, 10]], [[68, 38], [76, 26], [82, 20]]])}</> },
  beanie: { front: <><Ink d={outline([[58, 40], [84, 40], [86, 58], [78, 76]], [[78, 76], [72, 58], [58, 40]])} />
    <Cel c={INK} w={3} d={outline([[25, 34], [28, 6], [54, -10], [82, 0], [92, 34]], [[92, 34], [58, 28], [25, 34]])}>{strands([[[40, 28], [42, 10], [52, -4]], [[56, 26], [57, 8], [56, -6]], [[72, 28], [72, 10], [64, -4]]], CREAM, 2.4)}</Cel>
    <Cel w={3} dx={-1} dy={-1} d={outline([[22, 42], [24, 30], [58, 23], [94, 32]], [[94, 32], [94, 46]], [[94, 46], [58, 37], [22, 42]])}>{[34, 46, 58, 70, 82].map(x => <Line key={x} d={`M${x} 22V46`} strokeWidth="2.4" />)}</Cel></> },
  wavy: { back: <Ink d={outline([[40, 6], [76, 0], [104, 24], [104, 50], [120, 70], [110, 96], [124, 118], [110, 142]], [[110, 142], [88, 138], [70, 144]], [[70, 144], [62, 100], [50, 50], [40, 6]])} />, front: <><Ink d={outline([[24, 42], [22, 18], [46, -2], [76, 2], [98, 26], [94, 48], [106, 68], [98, 90], [108, 108]], [[108, 108], [88, 112], [74, 104]], [[74, 104], [80, 84], [70, 66], [60, 44]], [[60, 44], [50, 30], [42, 24]], [[42, 24], [36, 36], [24, 42]])} />{strands([[[46, 20], [62, 12], [82, 26], [82, 48], [92, 70], [86, 98]], [[60, 6], [84, 14], [92, 34]], [[74, 48], [80, 62], [78, 78]]])}</> },
  lowbun: { back: <Cel c={INK} w={3} d={circles([[98, 72, 17]])}>{strands([[[88, 66], [98, 60], [108, 70]], [[88, 78], [98, 72], [110, 80]]])}</Cel>, front: <><Ink d={outline([[24, 44], [26, 18], [50, 3], [76, 8], [91, 32], [92, 66]], [[92, 66], [80, 72], [72, 58], [60, 44]], [[60, 44], [48, 26]], [[48, 26], [40, 40], [24, 44]])} />{strands([[[50, 20], [70, 24], [86, 54]], [[54, 10], [74, 14], [88, 36]]])}</> },
  pigtails: { back: <>{[[[92, 52], [112, 66], [116, 100], [104, 136]], [[30, 60], [22, 80], [20, 104], [28, 128]]].map((p, i) => <Ink key={i} d={outline(limb(p.map(([x, y], n) => [x, y, [6, 11, 10, 2][n], [6, 11, 10, 2][n]])))} />)}</>, front: <><Ink d={outline([[21, 48], [23, 20], [46, 2], [76, 6], [92, 32], [92, 60]], [[92, 60], [76, 66], [70, 50], [60, 44]], [[60, 44], [58, 58]], [[58, 58], [52, 44]], [[52, 44], [38, 42], [21, 48]])} />{strands([[[32, 38], [34, 22], [46, 10]], [[46, 38], [48, 22], [58, 10]], [[72, 44], [78, 30], [78, 18]]])}<Ink c={RED} d="M86 50L98 50L98 58L86 58Z" /></> },

  bun: { back: <Ink d={circles([[92, 2, 19]])} />, front: <><Ink d={outline([[25, 40], [26, 16], [52, 1], [80, 9], [89, 34], [76, 66]], [[76, 66], [71, 50], [60, 44]], [[60, 44], [57, 60]], [[57, 60], [49, 42], [45, 28]], [[45, 28], [38, 38], [25, 40]])} />{strands([[[38, 20], [54, 9], [74, 12]], [[50, 28], [64, 20], [80, 24]]])}<Ink c={RED} d="M74 6L88 24L82 29L69 13Z" /></> },
  ponytail: { back: <><Ink d={outline([[78, 4], [104, -8], [124, 12], [126, 48], [112, 86], [96, 112]], [[96, 112], [100, 80], [98, 50], [86, 30], [78, 4]])} />{strands([[[96, 6], [112, 22], [110, 60], [104, 86]]], CREAM, 3)}</>, front: <><Ink d={outline(CAP, side, [[58, 44], [50, 34], [42, 26], [25, 38]])} />{strands([[[36, 22], [56, 12], [78, 8]], [[56, 34], [72, 24], [84, 14]]])}<Ink c={RED} d="M76 -2L92 16L86 22L70 6Z" /></> },
  bob: { back: <Ink d={outline([[40, 6], [74, 0], [98, 26], [102, 62], [98, 92]], [[98, 92], [76, 98], [56, 92]], [[56, 92], [60, 50], [40, 6]])} />, front: <><Ink d={outline([[21, 46], [22, 20], [44, 0], [74, 0], [97, 24], [101, 58], [97, 90]], [[97, 90], [80, 96], [60, 90]], [[60, 90], [64, 66], [54, 44]], [[54, 44], [38, 42], [21, 46]])} />{strands([[[32, 38], [34, 22], [48, 10]], [[46, 38], [50, 22], [60, 10]], [[74, 82], [80, 56], [70, 24]], [[88, 82], [92, 56], [82, 24]]])}</> },
  long: { back: <Ink d={outline([[40, 6], [76, 0], [102, 30], [108, 80], [122, 130], [116, 176]], [[116, 176], [96, 186], [70, 176]], [[70, 176], [64, 110], [50, 50], [40, 6]])} />, front: <><Ink d={outline([[24, 42], [24, 16], [48, -1], [76, 2], [98, 30], [101, 74], [106, 104]], [[106, 104], [86, 108], [72, 100]], [[72, 100], [72, 66], [58, 42]], [[58, 42], [50, 30], [40, 26]], [[40, 26], [34, 36], [24, 42]])} />{strands([[[44, 22], [58, 14], [74, 22], [84, 46], [84, 90]], [[56, 8], [80, 16], [92, 46], [94, 92]]])}</> },
  braid: { over: <><Cel c={INK} w={3} d={outline([[76, 78], [96, 82], [102, 98], [92, 112], [74, 106], [68, 92], [76, 78]])} /><Cel c={INK} w={3} d={outline([[72, 104], [90, 106], [94, 122], [84, 136], [68, 130], [64, 116], [72, 104]])} /><Cel c={INK} w={3} d={outline([[66, 128], [82, 130], [86, 144], [76, 156], [62, 151], [59, 138], [66, 128]])} /><Cel c={INK} w={3} d={outline([[62, 154], [74, 155], [74, 172], [62, 184]], [[62, 184], [58, 168], [62, 154]])} /><Ink c={RED} d="M59 152L76 153L75 159L59 158Z" /></>, front: <><Ink d={outline([[24, 42], [24, 16], [48, 0], [76, 6], [94, 34], [96, 66], [90, 88]], [[90, 88], [76, 86], [74, 62], [60, 44]], [[60, 44], [50, 30], [42, 26]], [[42, 26], [34, 38], [24, 42]])} />{strands([[[44, 22], [60, 14], [78, 28], [84, 60]], [[56, 32], [70, 34], [80, 56], [82, 80]]])}</> },
  pixie: { front: <><Ink d={outline([[18, 50], [22, 22], [44, 2], [72, 4], [90, 28], [88, 54], [78, 74]], [[78, 74], [75, 58], [66, 44]], [[66, 44], [60, 62]], [[60, 62], [54, 46], [54, 36]], [[54, 36], [40, 46], [18, 50]])} />{strands([[[28, 44], [42, 30], [58, 24]], [[34, 28], [52, 12], [72, 16]], [[66, 36], [76, 34], [82, 50]]])}</> },
  afro: { back: <Ink d={circles([[90, 60, 20], [98, 36, 20], [88, 78, 15]])} />, front: <><Ink d={circles([[26, 20, 14], [36, 2, 16], [58, -8, 18], [82, -2, 18], [98, 18, 17], [100, 42, 15], [92, 62, 14], [62, 12, 26], [80, 40, 14]])} />{strands([[[24, 18], [30, 12], [36, 18]], [[44, -2], [52, -8], [58, 0]], [[72, 4], [80, -2], [86, 6]], [[54, 20], [61, 14], [68, 22]], [[86, 28], [93, 23], [98, 30]], [[80, 50], [87, 45], [92, 52]]], CREAM, 2.8)}</> },
  twobuns: { back: <Ink d={circles([[90, -2, 14], [36, -6, 13]])} />, front: <><Ink d={outline([[22, 48], [23, 20], [46, 3], [76, 6], [89, 32], [78, 70]], [[78, 70], [72, 52], [62, 46]], [[62, 46], [59, 70]], [[59, 70], [53, 46]], [[53, 46], [38, 43], [22, 48]])} />{strands([[[32, 38], [34, 22], [44, 10]], [[46, 38], [48, 22], [56, 10]], [[70, 38], [74, 26], [80, 14]]])}</> },
}


/* ---- the head ---- */
// The face a mood pulls; the others keep the picked one.
const FACE = { train: 'focus', sleep: 'sleep', proud: 'joy', pumped: 'happy', sore: 'grit', miss: 'sad', hungry: 'wow', joy: 'joy', love: 'happy', wow: 'wow' }
const BROW = {
  focus: ['M25 50.500L46 41L47 47L27 54.500Z', 'M27 48L46 40L47 43.500L28 51.500Z'], sad: ['M25 39L47 46L47 51L27 45Z', 'M27 39L47 45.500L46 48.500L28 43Z'],
  wow: ['M25 39L36 34L47 37L46 42L36 40L27 44Z', 'M27 37L37 33L47 36L46 38.500L37 37L28 40.500Z'], rest: ['M25 45L36 40.500L47 42.500L46 47.500L36 46L27 50Z', 'M27 43L37 39.500L47 41.500L46 44L37 43L28 46.500Z'],
}
const SHUT = { happy: [[28, 58.5], [35, 52], [45, 57]], sleep: [[27, 54.5], [36, 60.5], [46, 54.5]] }
const Eye = ({ face }) => {
  const shut = SHUT[face === 'joy' ? 'happy' : face]
  if (shut) return <L p={shut} w={4.6} />
  if (face === 'grit') return <><L p={[[27, 52.5], [36, 55], [46, 58]]} w={4.4} /><L p={[[28, 62], [36, 60], [46, 57]]} w={4.4} /></>
  if (face === 'wow') return <><Ink d={circles([[36, 55.5, 7.4]])} /><Ink c={CREAM} d={circles([[35.5, 55.5, 4.8]])} /><Ink d={circles([[33.5, 55.5, 2.6]])} /></>
  return <><Ink d={face === 'calm' ? 'M27 55L45 52L43 59L31 60Z' : 'M28 55.500L43 51L41 58.500L31 60.500Z'} /><Ink c={CREAM} d="M37 55L41 53.500L39.600 57.500L36.500 58.200Z" /></>
}
const Mouth = ({ face, woman, beard }) => {
  const c = beard ? CREAM : INK, inside = beard ? INK : CREAM
  if (face === 'joy') return <><Ink d={outline([[19, 71], [28, 72.5], [42, 67]], [[42, 67], [39, 79], [30, 85], [23, 83], [19, 71]])} c={c} /><Ink d={outline([[20.5, 73], [28, 74.5], [40, 70]], [[40, 70], [38.500, 74.500], [29, 78], [21.500, 76.500], [20.500, 73]])} c={inside} /></>
  if (face === 'grit') return <><Ink d={outline([[18, 71], [29, 71.5], [43, 67]], [[43, 67], [41, 78], [30, 83], [20, 81], [18, 71]])} c={c} /><Ink d={outline([[20.5, 73.5], [29, 74], [40, 70.5]], [[40, 70.5], [38.5, 76], [30, 80], [22, 78.5], [20.5, 73.5]])} c={inside} />{[26, 32].map(x => <Line key={x} d={`M${x} 72V81`} strokeWidth="1.8" c={c} />)}<Line d="M20 76.5L39 74" strokeWidth="1.8" c={c} /></>
  if (face === 'wow' || face === 'sleep') return <ellipse cx="25" cy="76" rx={face === 'wow' ? 5 : 3.6} ry={face === 'wow' ? 6.6 : 3.8} fill={woman ? RED : c} />
  if (face === 'sad') return <L p={[[19.5, 79], [28, 73.5], [38, 78]]} w={4.4} c={woman ? RED : c} />
  return woman ? <Ink d={face === 'smile' || face === 'happy' ? 'M20 73.500L25 71.800L36 69Q31 79 24 78Z' : 'M20 73.500L25 71.800L32 73Q29.500 78 24 77.500Z'} c={RED} />
    : <Ink d={brush(face === 'calm' ? [[19, 75], [28, 75], [36, 74]] : face === 'focus' ? [[19, 74], [28, 73.5], [37, 76.5]] : [[18.5, 75], [28, 76.5], [40, 69]], face === 'happy' ? 5.4 : 4.2, .6)} c={c} />
}
function Head({ look: { hair, face: picked, beard: chin, extra }, woman, f, mood }) {
  const face = FACE[mood] || picked
  const beard = !woman && chin === 'full', h = HAIR[hair], k = Math.max(0, f - .3) / .7
  return <>
    <Cel w={3.5} dx={-1.6} dy={-1.6} d={outline(...(woman ? [[[35, 22], [27, 36], [27, 47]], [[27, 47], [17.500, 60]], [[17.500, 60], [18, 63], [25, 66]], [[25, 66], [20.500, 72], [24, 77]], [[24, 77], [22 - k, 87 + k], [31, 95 + 2 * k]]] : [[[34, 22], [25, 36], [25, 46]], [[25, 46], [14.500, 61]], [[14.500, 61], [15.500, 64], [22, 67]], [[22, 67], [18.500, 73], [22, 77]], [[22, 77], [19 - k, 88 + k], [28, 97 + 2 * k]]]),
      [[woman ? 31 : 28, (woman ? 95 : 97) + 2 * k], [50 - 2 * k, 93 + 13 * k], [66 + 6 * k, 78 + 16 * k]], [[66 + 6 * k, 78 + 16 * k], [78, 60], [74, 30], [52, 14], [woman ? 35 : 34, 22]])} />
    {beard ? <Ink d={outline([[66, 50], [64, 66], [50, 72], [38, 68]], [[38, 68], [18, 71]], [[18, 71], [17, 88], [28, 99], [52, 96 + 8 * k], [70, 80 + 10 * k]], [[70, 80 + 10 * k], [74, 60], [66, 50]])} />
      : <Ink d={outline([[72, 62], [66, 76 + 6 * k], [48, 88 + 8 * k], [32, 96 + 2 * k]], [[32, 96 + 2 * k], [50, 96 + 14 * k], [72 + 4 * k, 82 + 14 * k]], [[72 + 4 * k, 82 + 14 * k], [72, 62]])} />}
    {!woman && chin === 'goatee' && <Ink d={outline([[23, 82], [33, 80], [42, 84]], [[42, 84], [40, 96], [29, 104], [20, 96], [23, 82]])} />}
    {!woman && chin === 'stubble' && <Ink d={circles([[26, 84], [33, 82], [40, 80], [47, 76], [30, 90], [37, 88], [44, 85], [51, 82], [57, 76], [26, 70], [34, 67]].map(p => [...p, 1.1]))} />}
    <Ink d={(BROW[face === 'grit' ? 'focus' : face] || BROW.rest)[woman ? 1 : 0]} />
    <g className="lf-eye"><Eye face={face} /></g>
    {woman && <Ink d="M42 52L49 47L44 55Z" />}
    <Ink d="M21 65.500L26.500 62.500L26 66.500Z" c={INK} />
    <Mouth face={face} woman={woman} beard={beard} />
    <Cel d={outline([[58, 50], [66, 46], [71, 54], [66, 66], [60, 64], [58, 50]])} dx={-.8} dy={-.8} w={3} /><Ink d="M62 52L67 53L63 61Z" c={INK} />
    {woman && <Ink c={RED} d={circles([[64, 70, 2.6]])} />}
    {h.front}
    {extra === 'headband' && <Ink d={outline([[22, 40], [44, 30], [66, 31], [88, 39]], [[88, 39], [87, 50]], [[87, 50], [66, 42], [44, 41], [23, 51]])} c={RED} />}
    {extra === 'headphones' && <><Line d="M66 44Q71 14 60 0" strokeWidth="11" c={RED} /><Line d="M66 44Q71 14 60 -1" strokeWidth="6" /><Cel c={INK} w={3} d={outline([[56, 44], [66, 39], [76, 46], [76, 66], [66, 73], [56, 66], [56, 44]])}><Ink c={RED} d={circles([[66, 56, 6]])} /></Cel></>}
    {extra === 'glasses' && <Line d="M24 52L46 49L45 60Q36 66 27 62ZM46 52L62 52" strokeWidth="3.200" />}
  </>
}

/* ---- the body ---- */
// Weight on one leg: the hips shift and tip one way, the shoulders the other.
const sway = ([x, y]) => { const b = 1 - step(275, 440, y); return [x + 6 * step(100, 262, y) * b, y + x * (.035 * (1 - step(110, 200, y)) - .035 * step(200, 262, y) * b)] }
const O = (...r) => outline(...r.map(l => l.map(sway)))
const B = ({ p, ...o }) => <L p={p.map(sway)} {...o} />
const pair = r => O(r, mir(r).reverse())
const both = f => [-1, 1].map(s => <g key={s}>{f(s)}</g>)

/** The plate or the dumbbell in both hands, held up to be seen. */
const Held = ({ label, bell }) => bell
  ? <g transform="translate(0 214) rotate(-6)"><Cel d="M-34 -7H34V7H-34Z" dx={0} dy={-1} />{both(k => <><Cel c={INK} d={`M${k * 26} -28H${k * 62}L${k * 74} -14V14L${k * 62} 28H${k * 26}L${k * 17} 14V-14Z`} /><text x={k * 46} y="8" textAnchor="middle" fontSize="22" className="medal-div" fill={CREAM}>{label}</text></>)}</g>
  : <g transform="translate(0 212)"><circle r="51" fill={INK} /><Cel d={circles([[0, 0, 47]])} c={RED} dx={-1.8} dy={-1.4} w={0} /><circle r="35" fill="none" stroke={CREAM} strokeWidth="3" /><circle r="8" fill={CREAM} stroke={INK} strokeWidth="3" />
    <text y="-14" textAnchor="middle" fontSize="20" className="medal-div" fill={CREAM}>{label}</text><text y="26" textAnchor="middle" fontSize="9" className="medal-div" fill={CREAM}>GYMRAT</text></g>

// What floats beside the head: [path, x, y, size]. Cream with a black shadow, like everything else.
const Z = 'M-8 -9H8V-5L-2 5H8V9H-8V5L2 -5H-8Z', STAR = 'M0 -14Q2 -2 14 0Q2 2 0 14Q-2 2 -14 0Q-2 -2 0 -14Z', HEART = 'M0 11C-18 -2 -11 -16 0 -6C11 -16 18 -2 0 11Z', DROP = 'M0 -11Q8 1 7 5A7 7 0 1 1 -7 5Q-8 1 0 -11Z'
const NOTE = 'M-10 9a5 4.500 0 1 1 10 0a5 4.500 0 1 1 -10 0ZM-3.600 9V-14L10 -10V-3.500L0 -6.500V9Z', FLAME = 'M0 14C-14 12 -13 -2 -6 -8C-5 -3 -2 -3 -1 -6C0 -12 -2 -15 -4 -19C8 -15 14 -2 11 6C9 12 5 14 0 14Z', BOLT = 'M-2 -13L7 -3L1 -1L7 11L-7 0L-1 -2Z', BANG = 'M-4 -14H4L2.500 4H-2.500ZM-3.500 8H3.500V14H-3.500Z'
const EMOTE = {
  train: [[DROP, 52, 22, .8], [DROP, 62, 44, .6]], sleep: [[Z, 50, 34, .7], [Z, 66, 14, 1], [Z, 88, -12, 1.35]], proud: [[STAR, 60, 0, 1.1], [STAR, 86, 26, .7], [STAR, -62, 4, .8]], pumped: [[FLAME, 68, 18, 1.5]],
  sore: [[DROP, 54, 24, .8], [BOLT, 64, 372, 1.1], [BOLT, -64, 388, 1.1]], music: [[NOTE, 62, 26, 1], [NOTE, 88, 0, 1.25]], love: [[HEART, 60, 18, 1], [HEART, 86, -8, 1.3]], wow: [[BANG, 66, 8, 1.5]], joy: [[STAR, 62, 4, 1], [STAR, 88, 34, .7], [STAR, -64, 8, .8]],
}
const Emote = ({ mood }) => mood === 'miss' || mood === 'hungry'
  ? <g className="lf-emo" style={{ transformOrigin: '52px 46px' }}><path d={circles([[50, 50, 3.5], [58, 38, 5.5]])} fill={CREAM} /><Cel d="M62 -26H114Q122 -26 122 -18V16Q122 24 114 24H62Q54 24 54 16V-18Q54 -26 62 -26Z" dx={-.8} dy={-.8} w={0}>
    {mood === 'miss' ? <g className="lf-dots">{[72, 87, 102].map(x => <circle key={x} cx={x} cy="-2" r="4.600" fill={INK} />)}</g>
      : <><Ink d="M66 0H110Q108 18 94 18H82Q68 18 66 0Z" /><Ink c={RED} d="M68 4H108V8H69Z" />{[78, 88, 98].map(x => <Line key={x} d={`M${x} -5q-4 -4 0 -8t0 -7`} strokeWidth="2.600" />)}</>}</Cel></g>
  : (EMOTE[mood] || []).map(([d, x, y, k], i) => <g key={i} transform={`translate(${x} ${y}) scale(${k})`}><g className="lf-emo" style={{ animationDelay: i * .45 + 's' }}><path d={d} transform="translate(3 3)" fill={INK} /><path d={d} fill={CREAM} />{d === FLAME && <path d={d} transform="translate(1 6) scale(.5)" fill={RED} />}</g></g>)

function Body({ look, s, pose, mood, label, bell }) {
  const w = look.body === 'female', f = s.fat, { sh, aw, fw, wr, ch, wa, be, hi, nk, trap, th, kn, calf, cut } = buildOf(s, look.body)
  const tone = m => cut * step(.02, .75, m), arms = (s.biceps + s.triceps) / 2, abs = tone((s.chest + s.back) / 2)
  const top = look.top === 'bare' && w ? 'crop' : look.top, white = look.bottom === 'whiteshorts' || look.bottom === 'joggers', bottom = look.bottom.replace(/white|black/, ''), hold = pose === 'hold'
  const torso = [[nk, 62], [nk + 1, 92 - trap], [mix(nk, sh, .5), 101 - trap * .55], [sh - aw * .7, 106], [ch + 1, 140], [ch, 156], [mix(ch, wa, .7), 188], [wa, 212], [be, 240], [hi, 268], [hi + 1, 292]]
  const X = y => { const i = torso.findIndex(p => p[1] >= y), a = torso[i - 1], b = torso[i]; return mix(a[0], b[0], (y - a[1]) / (b[1] - a[1])) }

  // The bone of each arm from shoulder to wrist, then its width outside and inside. The far hand rests in
  // the pocket; `hold` brings both to the middle.
  const ax = sh - aw, ex = Math.max(sh - fw * .3, be * .93 + fw + 2, wa + fw + 3) + (hold ? 6 : 0), wx = Math.max(ex - 3 * arms, hi + wr + 1)
  const pocket = k => !hold && k > 0
  const EX = k => ex + (pocket(k) ? 15 : 0), WX = k => (pocket(k) ? hi - 3 : wx), WY = k => (pocket(k) ? 262 : 258)
  const bone = (k, l) => limb(l.map(([x, y, out, inn]) => [k * x, y, k > 0 ? out : inn, k > 0 ? inn : out]))
  const upper = e => [[ax - aw * .75, 99, aw * .3, aw * .5], [ax - aw * .1, 107, aw * .82, aw * .9], [ax + aw * .05, 124, aw * 1.08, aw], [mix(ax, e, .4), 146, aw * mix(.96, .92, arms), aw * mix(.96, 1.02, arms)], [mix(ax, e, .68), 166, aw * mix(.88, .92, arms), aw * mix(.9, 1.02, arms)], [e, 196, fw * .95, fw * .95]]
  const armS = k => { const e = EX(k), x = WX(k), y = WY(k); return bone(k, hold ? [...upper(e), [e, 206, fw * .7, fw * .7]] : [...upper(e), [mix(e, x, .28), 214, fw * 1.16, fw * 1.04], [mix(e, x, .7), mix(196, y, .72), fw * .86, fw * .84], [x, y, wr, wr]]) }
  const arm = k => { const e = EX(k), x = WX(k), d = tone(arms); return <Cel w={3.5} dx={-1.9} dy={-.6} d={O(armS(k))}>
    <B p={[[k * (ax + aw * .6), 118], [k * (ax + aw * .1), 138], [k * (ax - aw * .5), 144]]} w={5.5 * tone(s.shoulders)} />
    <B p={[[k * (mix(ax, e, .5) - aw * .5), 152], [k * (mix(ax, e, .66) - aw * .05), 172], [k * (e - fw * .3), 188]]} w={4.5 * d} />
    {!hold && <B p={[[k * (e + fw * .3), 204], [k * (mix(e, x, .4) + fw * .1), 222], [k * x, 242]]} w={4 * d} />}
    {f > .55 && !hold && <B p={[[k * (e - fw * .9), 194], [k * (e - fw * .1), 199], [k * (e + fw * .5), 196]]} w={3.5} />}
  </Cel> }
  const hand = k => <Cel w={3.5} dx={-1.6} dy={-1} d={O([[k * (wx - wr), 254], [k * (wx - wr - 5), 268], [k * (wx - wr - 4), 286]], [[k * (wx - wr - 4), 286], [k * (wx - wr + 2), 290]], [[k * (wx - wr + 2), 290], [k * (wx - 1), 303], [k * (wx + wr * .8), 298], [k * (wx + wr + 2), 280], [k * (wx + wr), 254]])}>
    <B p={[[k * (wx - wr + 1), 270], [k * (wx - wr + 3), 282], [k * (wx - wr + 1), 291]]} w={2.8} /><B p={[[k * (wx + 1), 284], [k * (wx + 1.5), 293], [k * wx, 301]]} w={2.2} /></Cel>
  const hx = bell ? 0 : 44
  const reach = k => { const a = [[ex + 2, 192, fw * .7, fw * .7], [ex, 203, fw, fw], [mix(ex, hx, .35), 209, fw * 1.05, fw], [mix(ex, hx, .8), 216, wr * 1.1, wr * 1.1], [hx + 6, 218, wr, wr]]
    return <Cel w={3.5} dx={-1} dy={-1.6} d={O(bone(k, a))} /> }
  const grip = k => (!bell || k > 0) && <Cel w={3.5} dx={-1.4} dy={-1.2} d={O([[k * hx - 12, 204], [k * hx, 201], [k * hx + 12, 205]], [[k * hx + 12, 205], [k * hx + 13, 220], [k * hx + 8, 230], [k * hx - 8, 230], [k * hx - 13, 220], [k * hx - 12, 204]])}>{[-6, 1, 7].map(x => <B key={x} p={[[k * hx + x, 214], [k * hx + x + .6, 222], [k * hx + x, 229]]} w={2.4} />)}</Cel>

  const legX = Math.max(hi - th * .92, th * .93), foot = kn + 13
  const leg = k => bone(k, [[legX, 262, th * .8, th * .8], [legX, 300, th, th], [mix(legX, foot, .7), 362, mix(th, kn, .62), mix(th, kn, .62)], [foot - 1, 398, kn, kn], [foot, 412, kn * .94, kn * .9], [foot + 1, 436, calf * 1.08, calf * .92], [foot + 1, 458, calf * .84, calf * .84], [foot, 492, calf * .5 + 1, calf * .5 + 1], [foot, 508, calf * .5 + 1, calf * .5 + 1]])
  const shoe = k => <Cel w={3.5} dx={-1.6} dy={-1.6} c={white ? INK : CREAM} d={outline([[k * (foot - 10), 500], [k * (foot - 12), 516], [k * (foot - 10), 527]], [[k * (foot - 10), 527], [k * (foot + 24), 528]], [[k * (foot + 24), 528], [k * (foot + 24), 519], [k * (foot + 13), 510], [k * (foot + 10), 500]])}>
    <Ink c={RED} d={`M${k * (foot - 14)} 521H${k * (foot + 28)}V523.500H${k * (foot - 14)}Z`} />{[507, 512].map(y => <L key={y} p={[[k * (foot - 2), y], [k * (foot + 4), y - 1], [k * (foot + 10), y + 1]]} w={2.2} c={white ? CREAM : INK} />)}</Cel>
  const tight = bottom === 'leggings', q = tight ? 1.2 : 5, short = bottom === 'shorts', pc = white ? CREAM : INK, seam = pc === INK ? CREAM : INK
  const cloth = k => bone(k, [[legX, 280, th * .9, th * .9], [legX, 302, th + q, th + q], [mix(legX, foot, short ? .3 : .5), 336, mix(th, kn, .26) + q + (short ? 2 : 0), mix(th, kn, .26) + q],
    ...(short ? [] : [[foot - 1, 396, kn + q + 1, kn + q + 1], [foot + 1, 438, calf + q, calf * .94 + q], [foot, 486, calf * .5 + q + 1, calf * .5 + q + 1], [foot, 496, calf * .5 + q * .4 + 1, calf * .5 + q * .4 + 1]])])

  // The top follows the trunk, a little looser; a tee falls straight from its widest place.
  const tint = top === 'vest' || top === 'tee' || top === 'striped' ? CREAM : INK, fold = tint === INK ? CREAM : INK, hood = top === 'hoodie', sleeved = /tee|striped|hoodie/.test(top), cropped = top === 'crop'
  const hang = y => (sleeved && y > 156 ? Math.max(X(y), mix(ch, Math.max(be, hi), step(150, 262, y))) : X(y)) + 2
  const low = (cropped ? [156, 176] : [156, 180, 200, 220, 240, 260, 276]).map(y => [hang(y), y])
  const stringer = top === 'stringer', strap = w ? .5 : stringer ? .46 : .56, slope = 97 - trap * .8
  const shirt = sleeved ? [[nk + 5, slope], [mix(nk, sh, .5), 99 - trap * .55], [sh - aw * .7, 104], [ch + 2, 142], ...low] : [[sh * strap, 101 - trap * .3], [sh * strap - 3, 126], [ch * (stringer ? .84 : 1) - 1, w ? 143 : stringer ? 166 : 150], ...(stringer && !w ? low.slice(1) : low)]
  const neck = sleeved ? [[nk + 5, slope], [nk * .7, 107], [0, 111]] : [[sh * strap - (w ? 8 : stringer ? 6 : 11), 100 - trap * .3], [sh * (stringer ? .32 : .34), 124], [0, w ? 131 : stringer ? 150 : 136]]
  const sleeve = k => { const a = aw * 1.08 + 3, x = mix(ax, EX(k), .42); return <Cel w={3.5} c={tint} dx={-1.9} dy={-.6} d={O(bone(k, [[ax - aw * .85, 97, a * .3, a * .5], [ax - aw * .1, 105, a * .84, a * .9], [ax + aw * .05, 124, a * 1.08, a], [x, 152, a * 1.08, a * 1.04]]))}>
    <B p={[[k * (x - a * 1.2), 147], [k * x, 147.5], [k * (x + a * 1.2), 146]]} w={2.4} c={fold} />{top === 'striped' && [114, 134].map(y => <Ink key={y} d={O([[k * (ax - 40), y], [k * (ax + 40), y - 6]], [[k * (ax + 40), y + 2], [k * (ax - 40), y + 8]])} />)}<B p={[[k * (ax - aw * .5), 138], [k * ax, 130], [k * (ax + aw * .5), 118]]} w={3} c={fold} /></Cel> }
  // a hoodie's sleeve is the whole arm
  const longSleeve = k => { const e = EX(k), x = WX(k), y = WY(k), g = 4; return <Cel w={3.5} c={INK} d={O(bone(k, [[ax - aw * .85, 96, aw * .4, aw * .6], [ax - aw * .1, 104, aw + g, aw + g], [mix(ax, e, .4), 146, aw + g + 1, aw + g], [e, 196, fw + g + 2, fw + g], ...(hold ? [[e, 206, fw + g, fw + g]] : [[mix(e, x, .4), 222, fw + g + 2, fw + g], [mix(e, x, .8), mix(196, y, .8), wr + g + 2, wr + g + 2], [x, y - 2, wr + 1.5, wr + 1.5]])]))}>
    <B p={[[k * (e - fw), 190], [k * e, 196], [k * (e + fw), 192]]} w={3.4} c={CREAM} /><B p={[[k * (ax + aw * .2), 126], [k * (mix(ax, e, .4) + aw * .3), 150], [k * mix(ax, e, .6), 168]]} w={3} c={CREAM} />{!hold && <Ink d={O([[k * (x - 20), y - 10], [k * (x + 20), y - 10]], [[k * (x + 20), y - 7.5], [k * (x - 20), y - 7.5]])} c={CREAM} />}</Cel> }
  const pec = mix(3, 9, tone(s.chest)), H = HAIR[look.hair], HT = 'translate(1 -3) scale(-.88 .88) translate(-54 0)'
  return <><g className="lf-body">
    {H.back && <g className="lf-head"><g transform={HT}>{H.back}</g></g>}
    {hood && <Cel c={INK} w={3.5} d={O([[-nk - 20, 98], [-nk - 14, 74], [0, 66], [nk + 14, 74], [nk + 20, 98]], [[nk + 20, 98], [0, 112], [-nk - 20, 98]])} />}
    {pocket(1) && arm(1)}
    {both(k => <><Cel w={3.5} dx={-2} dy={0} d={O(leg(k))}>
      <B p={[[k * (foot + 1 + th * .3), 338], [k * foot, 362], [k * (foot - 8), 380]]} w={5 * tone(s.quads)} />
      <B p={[[k * (foot - kn * .6), 396], [k * foot, 404], [k * (foot + kn * .6), 397]]} w={3} />
      <B p={[[k * (foot + calf * .5), 422], [k * (foot + calf * .3), 444], [k * (foot - 1), 464]]} w={4.5 * tone(s.calves)} /></Cel>{shoe(k)}</>)}
    <Cel w={4} dx={-3} dy={0} d={pair(torso)}>
      <Ink d={O([[-nk - 2, 60], [nk + 3, 60]], [[nk + 3, 60], [nk + 2, 96], [nk * .2, 106]], [[nk * .2, 106], [nk * .05, 92], [-nk - 2, 80]])} />
      {f < .6 && both(k => <B p={[[k * 5, 110], [k * sh * .3, 105], [k * sh * .62, 106]]} w={4 * (1 - f)} />)}
      {!w && top === 'bare' && <>{both(k => <B p={[[k * 3, 155], [k * ch * .62, 160], [k * (ch - 2), 142]]} w={pec} peak={.4} />)}<B p={[[0, 118], [1, 136], [0, 154]]} w={5 * tone(s.chest)} /></>}
      {abs > .12 && <><B p={[[0, 166], [1, 196], [0, 228]]} w={5 * abs} />
        {both(k => <>{[178, 196, 214].map(y => <B key={y} p={[[k * 2, y], [k * wa * .25, y + 2], [k * wa * .5, y - 2]]} w={4.4 * abs} />)}<B p={[[k * hi * .86, 238], [k * hi * .55, 254], [k * hi * .3, 266]]} w={5 * abs} /></>)}
        {[0, 1].map(i => <B key={i} p={[[-ch * .92 + i * 3, 170 + i * 18], [-ch * .72 + i * 2, 178 + i * 18], [-ch * .6, 180 + i * 18]]} w={4 * abs} />)}</>}
      <B p={[[1, 230], [2.5, 235], [0, 239]]} w={4} />
      {f > .5 && <><B p={[[-be * .98, 244], [-be * .5, 257], [0, 260], [be * .5, 257], [be * .98, 244]]} w={7 * f} /><B p={[[-wa * 1.02, 206], [-wa * .84, 211], [-wa * .7, 209]]} w={4.5 * f} /></>}
    </Cel>
    <Cel w={3.5} c={pc} dx={-2.4} dy={0} d={[O(cloth(-1)), O(cloth(1)), pair([[X(256) + 1.5, 256], [hi + 2, 270], [Math.max(hi + 3, legX + th + q - 2), 296], [legX, 306], [0, 309]])]}>
      <Ink d={O([[-150, 267], [150, 267]], [[150, 270], [-150, 270]])} c={RED} />
      <B p={[[0, 272], [2, 296], [0, short ? 322 : tight ? 306 : 330]]} w={3.4} c={seam} />
      {both(k => <>{short && <B p={[[k * hi * .9, 300], [k * hi * .97, 318], [k * hi * .94, 336]]} w={3.6} c={seam} />}
        {bottom === 'joggers' && <><B p={[[k * (foot - kn), 394], [k * foot, 402], [k * (foot + kn), 395]]} w={4} c={seam} /><Ink d={O([[k * (foot - 40), 484], [k * (foot + 40), 484]], [[k * (foot + 40), 487], [k * (foot - 40), 487]])} c={seam} /></>}
        {tight && <B p={[[k * hi * .92, 296], [k * hi * .88, 330], [k * (foot + kn * .5), 392], [k * (foot + calf * .7), 440]]} w={3.4} c={CREAM} />}</>)}
      {pocket(1) && <B p={[[hi * .55, 276], [hi * .8, 284], [hi + 2, 288]]} w={3.4} c={seam} />}
    </Cel>
    {top !== 'bare' && <Cel w={3.5} c={tint} dx={-3} dy={0} d={O(shirt, mir(shirt).reverse(), mir(neck), neck.slice().reverse())}>
      {(w || (s.chest > .35 && f < .5)) && !sleeved && both(k => <B p={[[k * ch * .95, 146], [k * ch * .62, 161], [k * ch * .2, 159]]} w={w ? 3.6 : 1 + 4 * s.chest} c={fold} />)}
      {sleeved && <><B p={[...mir(neck), ...neck.slice(0, -1).reverse()].map(([x, y]) => [x * 1.08, y + 5])} w={2.6} c={fold} /><B p={[[-ch * .95, 150], [-ch * .6, 162], [-ch * .3, 160]]} w={3.4} c={fold} /></>}
      {top === 'striped' && [128, 148, 168, 188, 208, 228, 248, 268].map(y => <Ink key={y} d={O([[-150, y], [150, y]], [[150, y + 8], [-150, y + 8]])} />)}
      {hood && <><L p={[[-8, 112], [-9, 128], [-7, 142]].map(sway)} w={4} c={CREAM} /><L p={[[8, 112], [9, 126], [8, 137]].map(sway)} w={4} c={CREAM} /><Line d={'M' + [[-be * .62, 262], [-be * .4, 226], [be * .4, 226], [be * .62, 262]].map(sway).map(at).join('L')} c={CREAM} strokeWidth="2.6" /></>}
      {cropped ? <Ink d={O([[-150, 166], [150, 166]], [[150, 169.5], [-150, 169.5]])} c={RED} />
        : hood ? null : f > .45 ? <><B p={[[-be * .85, 238], [-be * .4, 251], [be * .4, 251], [be * .85, 238]]} w={4.5} c={fold} /><B p={[[-ch * .98, 182], [-ch * .72, 189], [-ch * .5, 187]]} w={3.5} c={fold} /></>
          : <><B p={[[-hang(205), 206], [-hang(205) * .5, 216], [-6, 214]]} w={3.6} c={fold} /><B p={[[hang(230), 226], [hang(230) * .5, 240], [hang(230) * .15, 240]]} w={3.6} c={fold} /></>}
    </Cel>}
    {look.extra === 'belt' && <Cel w={3.5} dx={-2} dy={0} d={pair([[hang(218) + 1.5, 218], [hang(232) + 2, 232], [hang(244) + 2, 244]])}><Ink d={O([[-11, 214], [11, 214]], [[11, 250], [-11, 250]])} /><Ink c={RED} d={O([[-6, 222], [6, 222]], [[6, 240], [-6, 240]])} /><B p={[[-be, 222], [-be * .5, 224], [-16, 223]]} w={2} /><B p={[[16, 223], [be * .5, 224], [be, 222]]} w={2} /></Cel>}
    {both(k => <g className={hold || k > 0 ? undefined : 'lf-arm'} style={{ transformOrigin: `${k * ax}px 108px` }}>{!pocket(k) && <>{!hold && hand(k)}{arm(k)}</>}{hood ? longSleeve(k) : sleeved && sleeve(k)}</g>)}
    {look.extra === 'towel' && both(k => <Cel w={3.5} dx={-1.6} dy={-.6} d={O([[k * (nk - 1), 84], [k * (nk + 12), 92 - trap * .5], [k * (nk + 15), 120], [k * (nk + 13), k > 0 ? 176 : 190]], [[k * (nk + 13), k > 0 ? 176 : 190], [k * (nk - 9), k > 0 ? 178 : 192]], [[k * (nk - 9), k > 0 ? 178 : 192], [k * (nk - 7), 120], [k * (nk - 1), 84]])}><Ink c={RED} d={O([[-90, k > 0 ? 162 : 176], [90, k > 0 ? 162 : 176]], [[90, k > 0 ? 167 : 181], [-90, k > 0 ? 167 : 181]])} /></Cel>)}
    <g className="lf-head"><g transform={HT}><Head look={look} woman={w} f={f} mood={mood} />{H.over}</g></g>
    {hold && <>{both(reach)}<Held label={label} bell={bell} />{both(grip)}</>}
  </g><Emote mood={mood} /></>
}

const BOX = { full: '-125 -44 250 576', knee: '-125 -44 250 430', bust: '-125 -44 250 320', head: '-62 -32 124 128', face: '-64 -34 192 150', legs: '-125 240 250 292' }

// Twelve drawings a second, like the cartoons, and none off screen: left to run at full rate the loop
// kept a third of a slow phone's main thread busy for as long as Home was open.
const FRAME = 1000 / 12
function useLoop(still) {
  const ref = useRef(null)
  useEffect(() => {
    const svg = ref.current
    if (still || !svg?.getAnimations || !window.IntersectionObserver) return
    let id, t = 0
    const draw = () => { t += FRAME; for (const a of svg.getAnimations({ subtree: true })) if (a.effect.target !== svg) { a.pause(); a.currentTime = t } }
    const seen = new IntersectionObserver(([e]) => { clearInterval(id); if (e.isIntersecting) id = setInterval(() => document.hidden || draw(), FRAME) })
    draw(); seen.observe(svg)
    return () => { clearInterval(id); seen.disconnect() }
  }, [still])
  return ref
}

/**
 * `look` from lookOf(), `shape` from shapeOf(). Drawn for a red ground: the gaps between the parts are
 * red. `pose`: stand, or hold with a plate marked `label` (a dumbbell with `bell`). `mood`: one of
 * lib/mood.ts, or joy, love, wow. It breathes and blinks (index.css .lf-live) unless it is `still`.
 */
export default function Lifter({ look, shape, pose = 'stand', crop = 'full', mood, still, label, bell, className = '', title }) {
  const ref = useLoop(still)
  return <svg ref={ref} className={['lifter', !still && 'lf-live', mood && 'lf-' + mood, className].filter(Boolean).join(' ')} viewBox={BOX[crop]} {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}>
    <Body look={look} s={shape} pose={pose} mood={mood} label={label} bell={bell} />
  </svg>
}
