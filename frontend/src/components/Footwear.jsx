// What the lifter has on its feet, and the accessories (lib/wardrobe.ts). Same pen and same cloth as the
// clothes (Garments.jsx). Shoe points are [out from the foot's middle, height], the ground is at 528.
import { useId } from 'react'
import { B, CREAM, Cel, INK, Ink, L, Line, O, RED, at, both, circles, mix, outline, pair, sway } from './lifter-pen.jsx'
import { dress } from '../lib/wardrobe.ts'
import { cloth } from './Prints.jsx'

const useCloth = (w, k, base) => cloth('k' + useId().replace(/\W/g, ''), w, k, base)

/* ---- shoes ---- */
// `top` is how high the shaft goes, `sole` its thickness and `tone` its colour, the rest are details.
const SHOES = {
  trainer: { trainer: 1 }, lowtop: { sole: 4, tone: CREAM, cap: 1, laces: 2 }, hightop: { top: 474, sole: 4, tone: CREAM, cap: 1, laces: 4, patch: 1 }, plimsoll: { line: 1, sole: 5 }, runner: { heel: 1, sole: 7, flash: 1, laces: 2, toe: 1 },
  court: { top: 470, sole: 8, laces: 3, strap: 484, toe: 1, collar: 1 }, aerobic: { top: 486, sole: 6, strap: 494, strap2: 505 }, wrestler: { top: 446, sole: 3, laces: 7, line: 1 }, boxer: { top: 430, sole: 3, laces: 9, collar: 1, flash: 1 },
  lifting: { sole: 8, wood: 1, strap: 507, laces: 1 }, crossflat: { sole: 4, flash: 1, laces: 3, toe: 1 }, toes: { toes: 1, sole: 2, strap: 508 }, knit: { top: 482, sole: 6, ribs: 1 }, chunky: { sole: 11, wave: 1, laces: 3, heel: 1, collar: 1, toe: 1 },
  barefoot: { sole: 5, strap: 499, strap2: 508, toes: 1 }, gum: { sole: 6, tone: '#c98f4e', toe: 1, flash: 1, laces: 3 }, maryjane: { sole: 3, open: 1, strap: 501 },
  skate: { sole: 7, tone: CREAM, laces: 2, suede: 1, bar: 1, foxing: 1 }, slipon: { sole: 7, tone: CREAM, gore: 1, foxing: 1 },
  feet: { bare: 1 }, slides: { bare: 1, band: 1, sole: 7 }, sandal: { bare: 1, sole: 4, straps: [[500, 503], [510, 514]], lace: 462 }, caligae: { bare: 1, sole: 4, straps: [[478, 480], [487, 489], [496, 499], [505, 509], [513, 518]], spine: 1 },
  tyre: { bare: 1, sole: 8, cross: 1, heelstrap: 1, tread: 1 }, combslide: { bare: 1, sole: 8, band: 1, holes: 1 }, clog: { bare: 1, sole: 11, band: 1, slim: 1, grain: 1 }, geta: { bare: 1, geta: 1, thong: 1 },
  gutal: { top: 430, sole: 5, curl: 1, scroll: 1 }, mojari: { sole: 3, curl: 1, scroll: 1, open: 1 }, ghillie: { sole: 3, laces: 2, lace: 448, open: 1 },
  dojoboots: { top: 444, sole: 4, collar: 1, ropes: 1 }, heroboots: { top: 426, sole: 5, collar: 1, peak: 1 }, zori: { bare: 1, sole: 5, thong: 1, tabi: 1 }, ninjashoes: { top: 468, sole: 4, opentoe: 1, strap: 499 }, decksandal: { bare: 1, sole: 5, cross: 1, heelstrap: 1 },
  armourboots: { top: 434, sole: 5, toe: 1, collar: 1, ribs: 1 }, pilotboots: { top: 446, sole: 8, toe: 1, strap: 470, strap2: 490, collar: 1 }, ribbonboots: { top: 432, sole: 6, collar: 1, bow: 1 },
}
export const tallShoe = w => (SHOES[w.cut]?.top || 500) < 470 || !!SHOES[w.cut]?.lace

export function Shoe({ g, w, k, white }) {
  const { foot, calf, lw, lx } = g, s = SHOES[w.cut] || SHOES.trainer, [defs, fill, print] = useCloth(w, .5, 524), P = l => l.map(([x, y]) => [k * (foot + x), y]), q = calf * .5 + 1
  const H = (y0, y1, c, x0 = -30, x1 = 40) => <Ink c={c} d={outline(P([[x0, y0], [x1, y0]]), P([[x1, y1], [x0, y1]]))} />
  if (s.trainer) return <Cel w={3.5} dx={-1.6} dy={-1.6} c={white ? INK : CREAM} d={outline(P([[-10, 500], [-12, 516], [-10, 527]]), P([[-10, 527], [24, 528]]), P([[24, 528], [24, 519], [13, 510], [10, 500]]))}>
    {H(521, 523.5, RED, -14, 28)}{[507, 512].map(y => <L key={y} p={P([[-2, y], [4, y - 1], [10, y + 1]])} w={2.2} c={white ? CREAM : INK} />)}</Cel>

  const sole = s.sole || 0, floor = 528 - sole, fold = w.k, edge = lo => [[-12, lo], [25, lo]]
  const soles = s.geta ? <><Cel w={2.6} c={fill} dx={-.6} dy={-.8} d={[outline(P([[-10, 524], [-1, 524]]), P([[-1, 531], [-10, 531]])), outline(P([[11, 524], [20, 524]]), P([[20, 531], [11, 531]])), outline(P([[-15, 517], [28, 517]]), P([[28, 524], [-15, 524]]))]} /></>
    : sole > 0 && <Cel w={2.6} c={s.grain || s.wood ? '#d9a25f' : s.bare ? fill : s.tone || (w.a === w.c ? CREAM : w.a)} dx={-.5} dy={-.9} d={outline(P([[-13, floor], ...(s.wave ? [[-6, floor + 2], [4, floor - 2], [14, floor + 2]] : []), [26, floor + (s.heel ? 1 : 0)]]), P([[26, floor + 1], [s.slim ? 22 : 27, 527]]), P([[s.slim ? 22 : 27, 528], ...(s.grain ? [[10, 528], [6, 524], [0, 524], [-3, 528]] : []), [-13, 528]]), P([[-13, 528], [-13, floor]]))}>
      {s.tread && [-9, -3, 3, 9, 15, 21].map(x => <Ink key={x} d={outline(P([[x, 524], [x + 3, 524]]), P([[x + 3, 530], [x, 530]]))} />)}{s.grain && <L p={P([[-12, 521], [6, 520], [26, 522]])} w={2} c={w.p} />}{s.foxing && <Ink c={[RED, CREAM].includes(w.a) ? w.c : w.a} d={outline(P([[-16, 524.4], [30, 524.4]]), P([[30, 525.900], [-16, 525.900]]))} />}{s.wood && <L p={P([[-12, 524], [0, 525], [10, 524]])} w={2} c="#7a4a26" />}</Cel>

  if (s.bare) {
    const y = s.geta ? 517 : floor, d = y - 524, skin = outline(P([[-q, 490], [-q, 506 + d], [-9, 520 + d], [-9, y + 1]]), P([[-9, y + 1], [23, y + 1]]), P([[23, y + 1], [22, 515 + d], [11, 507 + d], [q, 490]]))
    const band = (a, b, c = fill, pr = print) => <><Ink c={RED} d={outline(P([[-14, a - 1.5], [30, a - 1.5]]), P([[30, b + 1.5], [-14, b + 1.5]]))} /><Ink c={c} d={outline(P([[-14, a], [30, a]]), P([[30, b], [-14, b]]))} />{pr && <Ink c={pr} d={outline(P([[-14, a], [30, a]]), P([[30, b], [-14, b]]))} />}</>
    return <>{defs}<Cel w={3.5} dx={-1.4} dy={-1.2} d={skin}>
      {!s.tabi && [12, 16, 20].map(x => <L key={x} p={P([[x, y - 5], [x + 1, y - 2], [x, y + 1]])} w={1.6} />)}
      {s.straps?.map(([a, b]) => <g key={a}>{band(a + d, b + d, fill, null)}</g>)}{s.spine && <Ink c={fill} d={outline(P([[2, 474], [5, 474]]), P([[13, 518], [9, 518]]))} />}
      {s.tabi && <><Ink c={w.a} d={outline(P([[-14, 488], [14, 488]]), P([[14, 493], [-14, 493]]))} /><L p={P([[13, y - 8], [14, y - 3], [13, y + 1]])} w={2.6} /></>}
      {s.cross && <><L peak={.5} w={6} c={fill} p={P([[-4, 508 + d], [8, 513 + d], [20, y + 2]])} /><L peak={.5} w={6} c={fill} p={P([[18, 508 + d], [10, 513 + d], [0, y + 2]])} /></>}{s.heelstrap && band(499 + d, 502.5 + d, fill, null)}
      {s.thong && <><L peak={.5} w={4.6} c={w.a} p={P([[-6, y], [6, 508 + d], [16, y - 3]])} /><L peak={.5} w={4.6} c={w.a} p={P([[24, y], [20, 514 + d], [15, y - 4]])} /></>}
      {s.band && <g>{outline && <Cel w={2.4} c={fill} p={print} dx={-.6} dy={-.8} d={outline(P([[-2, y + 1], [1, 508 + d], [9, 506 + d]]), P([[9, 506 + d], [18, 511 + d], [20, y + 1]]))}>{s.holes && <Ink c={w.p} d={circles([[4, 512], [9, 511], [14, 514], [6, 517], [12, 518]].map(([x, h]) => [k * (foot + x), h + d, 1.3]))} />}{s.band && !s.holes && !s.grain && <L p={P([[1, 514 + d], [9, 511 + d], [18, 516 + d]])} w={2.4} c={w.a} />}</Cel>}</g>}</Cel>{soles}
      {s.lace && <LaceUp g={g} k={k} c={w.c} to={s.lace} from={500} />}</>
  }

  const T = s.top || 500, ank = Math.max(q + 2, 10), tall = T < 470, half = lw(T) + (tall ? 3.5 : 3), cx = lx(T) - foot, rise = T < 498
  const shaft = tall ? [480, 462, 446].filter(y => y > T + 6) : []
  const upper = outline(P([[cx - half, T], ...[...shaft].reverse().map(y => [lx(y) - foot - lw(y) - 3.5, y]), ...(rise ? [[-ank, 496]] : []), [-12, 514], [-12, floor + 1]]), P(edge(floor + 1)),
    s.curl ? P([[25, floor + 1], [30, 514], [29, 504]]) : P([[25, floor + 1], [24, 517], [18, 512]]), P([s.curl ? [29, 504] : [18, 512], [s.curl ? 22 : 13, 508], ...(rise ? [[ank + 1, 496]] : []), ...shaft.map(y => [lx(y) - foot + lw(y) + 3.5, y]), [cx + half, T]]))
  return <><Cel w={3.5} c={fill} p={print} dx={-1.6} dy={-1.4} d={upper}>{defs}
    {s.open && <Ink c={CREAM} d={outline(P([[-7, 498], [-5, 506], [9, 507], [10, 498]]), P([[10, 498], [-7, 498]]))} />}
    {s.cap && <Ink c={CREAM} d={outline(P([[14, 530], [15, 515], [30, 508]]), P([[30, 508], [32, 530]]))} />}{s.toe && <Ink c={w.a} d={outline(P([[18, 530], [17, 518], [30, 510]]), P([[30, 510], [32, 530]]))} />}
    {s.opentoe && <><Ink c={CREAM} d={outline(P([[9, 530], [10, 513], [30, 506]]), P([[30, 506], [32, 530]]))} />{[13, 17, 21].map(x => <L key={x} p={P([[x, 518], [x + 1, 521], [x, 525]])} w={1.6} />)}</>}
    {s.ropes && [456, 468, 480].map(y => <L key={y} peak={.5} w={3.4} c={w.a} p={P([[lx(y) - foot - 16, y + 3], [lx(y) - foot, y + 6], [lx(y) - foot + 16, y]])} />)}
    {s.peak && <Ink c={w.a} d={outline(P([[cx - half - 2, T - 2], [cx, T + 20]]), P([[cx, T + 20], [cx + half + 2, T - 2]]))} />}
    {s.suede && <Ink c={w.a === RED ? w.p : w.a} d={outline(P([[14, 530], [15, 515], [30, 507]]), P([[30, 507], [32, 530]]))} />}
    {s.bar && [[-10, 10.5, 514.9, 1.7], [-8.6, -6.4, 511.7, 8], [-5.5, -3.9, 513, 5.4], [4.4, 6, 513, 5.4], [6.9, 9.1, 511.7, 8]].map(([a, b, y, h]) => <Ink key={a} c={w.a === RED ? w.p : w.a} d={outline(P([[a, y], [b, y]]), P([[b, y + h], [a, y + h]]))} />)}
    {s.gore && <><Ink d={outline(P([[2, 504], [8, 504]]), P([[8, 504], [7, 514], [3, 514]]))} /><L p={P([[-9, 503], [0, 505], [11, 504]])} w={2.4} c={fold} /></>}
    {s.toes && [6, 11, 16, 21].map(x => <L key={x} p={P([[x, 514], [x + 1, 520], [x + .5, 527]])} w={2.4} c={fold} />)}
    {s.collar && <Ink c={w.a} d={outline(P([[-30, T - 4], [34, T - 4]]), P([[34, T + 5], [-30, T + 5]]))} />}
    {s.ribs && [-6, -2, 2, 6].map(x => <L key={x} p={P([[x, 482], [x, 490], [x, 499]])} w={1.8} c={fold} />)}
    {s.patch && <><Ink c={CREAM} d={circles([[k * (foot - 3), 490, 5.4]])} /><Ink c={w.a} d={circles([[k * (foot - 3), 490, 2.6]])} /></>}
    {s.flash && <Ink c={w.a} d={outline(P([[-9, T > 490 ? 515 : 510], [-3, 506], [1, 506]]), P([[1, 506], [-3, 518], [-9, 519]]))} />}
    {s.scroll && <><L p={P([[-8, 515], [4, 510], [16, 516]])} w={3} c={w.a} /><Ink c={w.a} d={circles([[k * (foot + 20), 515, 2.4]])} />{tall && <><L p={P([[-8, 452], [0, 466], [8, 452]])} w={4} c={w.a} /><Ink c={w.a} d={outline(P([[-30, T], [34, T]]), P([[34, T + 6], [-30, T + 6]]))} /></>}</>}
    {Array.from({ length: s.laces || 0 }, (_, i) => { const y = 509 - i * ((509 - Math.min(T + 5, 503)) / Math.max(1, s.laces - 1)); return <Line key={i} d={'M' + at(P([[3 - (y < 498 ? 2 : 0), y]])[0]) + 'L' + at(P([[11 - (y < 498 ? 2 : 0), y + 1.5]])[0])} c={fold} strokeWidth="2" /> })}
    {[s.strap, s.strap2].map(y => y && <Ink key={y} c={s.open ? w.c : w.a} d={outline(P([[-30, y], [34, y + 1]]), P([[34, y + 6], [-30, y + 5]]))} />)}
    {s.line && H(floor - 4, floor - 2, w.a)}</Cel>{soles}{s.bow && <g transform={`translate(${k * (foot + cx)} ${T + 6}) scale(.62)`}><Cel w={3.4} c={w.a} dx={-.6} dy={-.8} d="M-3 0L-20 -12L-24 2L-20 12L-3 4ZM3 0L20 -12L24 2L20 12L3 4ZM-6 -6H6V7H-6Z" /></g>}{s.lace && <LaceUp g={g} k={k} c={w.p} to={s.lace} from={500} />}</>
}
/** Laces crossed up the shin, from the ankle to `to`. */
const LaceUp = ({ g: { lx, lw }, k, c, from, to }) => { const n = 3, h = (from - to) / n; return Array.from({ length: n }, (_, i) => { const a = from - i * h, b = a - h; return [1, -1].map(s => { const d = 'M' + at([k * (lx(a) + s * (lw(a) - 1)), a]) + 'L' + at([k * (lx(b) - s * (lw(b) - 1)), b]); return <g key={i + '' + s}><Line d={d} strokeWidth="5" /><Line d={d} c={c} strokeWidth="2.800" /></g> }) }) }

/* ---- accessories ---- */
const HATS = ['bucket', 'nonla', 'helmet', 'mask', 'bandana', 'judge', 'strawhat', 'gangcap']
const HEAD = [...HATS, 'sweatband', 'visor', 'wreath', 'mongkhon', 'hachimaki', 'plated', 'scanner', 'headset', 'tiara']
export const isHat = w => !!w && HATS.includes(w.cut)
/** The part of the picture that shows an item best: one of Lifter.jsx's crops. */
export const cropOf = item => (item.cut === 'shadow' ? 'hat' : item.cut === 'suit' ? 'full' : { top: 'chest', bottom: 'legs', shoes: tallShoe(item) ? 'shin' : 'feet' }[item.slot] || (HEAD.includes(item.cut) ? 'hat' : { gymtowel: 'chest', scarf: 'chest', collar: 'chest', neckerchief: 'chest', cape: 'full', bokken: 'bust', weights: 'hand', boxgloves: 'hand', wraps: 'hand', gloves: 'hand', straps: 'hand', palms: 'hand', elbows: 'hand', anklecuff: 'shin', hipband: 'legs', armsleeve: 'hand', knees: 'shin', tubesocks: 'shin', crewsocks: 'shin', legwarmers: 'shin' }[item.cut] || 'waist'))
/** The look with an item on, for that close picture: nothing long over what sits on the legs or feet. */
export const tryOn = (look, item) => dress(look, { ...(['feet', 'shin'].includes(cropOf(item)) ? { bottom: 'shorts', extra: 'none' } : {}), [item.slot]: item.id })

/** On the head, in the head's own box (see the hair in Lifter.jsx). `face` draws the eye and mouth again over a mask. */
export function Headgear({ w, face }) {
  const [defs, fill, print] = useCloth(w, .55, 44), it = { c: fill, p: print, w: 3, dx: -1, dy: -1 }, k = w.k
  const band = outline([[22, 40], [44, 30], [66, 31], [88, 39]], [[88, 39], [87, 50]], [[87, 50], [66, 42], [44, 41], [23, 51]]), tails = c => <Cel c={c} w={2.8} dx={-.6} dy={-.6} d={[outline([[86, 40], [104, 48], [116, 66]], [[116, 66], [106, 68], [96, 56], [84, 48]]), outline([[86, 44], [98, 60], [100, 82]], [[100, 82], [91, 80], [88, 62], [82, 48]])]} />
  switch (w.cut) {
    case 'sweatband': return w.item ? <Cel {...it} dx={-.4} dy={-.6} d={band}>{defs}</Cel> : <Ink d={band} c={w.c} />
    case 'hachimaki': return <>{tails(w.c)}<Cel {...it} dx={-.4} dy={-.6} d={band}><Ink c={w.a} d={circles([[38, 38, 6]])} /></Cel></>
    case 'plated': return <>{tails(w.c)}<Cel {...it} dx={-.4} dy={-.6} d={band} /><Cel c={w.a} w={2.4} dx={-.6} dy={-.8} d={outline([[21, 42], [34, 34], [54, 31]], [[54, 31], [55, 42]], [[55, 42], [36, 44], [22, 52]], [[22, 52], [21, 42]])}><path d="M33 37.500V45.500M44 34.500V42M33 41.500L44 38.500" stroke={INK} strokeWidth="2.600" strokeLinecap="round" /></Cel></>
    case 'scanner': return <><Cel {...it} dx={-.6} dy={-.8} d={outline([[57, 44], [68, 42], [76, 52], [72, 68], [60, 68], [56, 56], [57, 44]])}><Ink c={w.a} d={circles([[66, 56, 4.5]])} /></Cel><Line d="M58 50L44 47" strokeWidth="6.500" /><Line d="M58 50L44 47" c={w.c} strokeWidth="3.400" /><path d="M24 46L46 43L48 62L27 65Z" fill={w.a} fillOpacity=".78" stroke={INK} strokeWidth="3" strokeLinejoin="round" /><path d="M29 51H37M29 55H34" stroke={INK} strokeWidth="1.800" /></>
    case 'podcast': return <>{[[9, INK], [4.5, w.c]].map(([n, c]) => <Line key={n} d="M67 46C71 28 67 8 57 1" c={c} strokeWidth={n} />)}<Cel {...it} d={outline([[54, 42], [68, 36], [80, 46], [79, 66], [66, 74], [55, 66], [54, 42]])}><Ink c={w.a} d={circles([[67, 55, 7.5]])} /></Cel></>
    case 'headset': return <><Line d="M68 44L82 4" strokeWidth="6" /><Line d="M68 44L82 4" c={w.p} strokeWidth="2.800" /><Ink c={w.a} d={circles([[82, 3, 4.5]])} /><Cel {...it} d={outline([[54, 42], [68, 36], [79, 46], [78, 66], [66, 74], [55, 66], [54, 42]])}><Ink c={w.a} d={circles([[67, 55, 6.5]])} /></Cel><Line d="M58 68Q48 84 34 80" strokeWidth="5" /><Line d="M58 68Q48 84 34 80" c={w.c} strokeWidth="2.400" /></>
    case 'tiara': return <><L p={[[22, 40], [44, 29], [84, 32]]} w={8} peak={.5} /><L p={[[22, 40], [44, 29], [84, 32]]} w={4.6} peak={.5} c={w.c} /><path d={STAR5(36, 26, 15)} fill={INK} stroke={INK} strokeWidth="5" strokeLinejoin="round" /><path d={STAR5(36, 26, 14)} fill={w.c} /><Ink c={w.a} d={circles([[36, 27, 4]])} /></>
    case 'strawhat': return <><Cel {...it} d={outline([[26, 34], [30, 2], [56, -10], [82, 0], [92, 34]], [[92, 34], [58, 26], [26, 34]])}><L p={[[27, 27], [57, 17], [92, 28]]} w={10} c={w.a} peak={.5} />{[[34, 8, 46, 0], [52, 4, 64, -2], [70, 6, 80, 8]].map(([a, b, c, d]) => <Line key={a} d={`M${a} ${b}L${c} ${d}`} c={w.p} strokeWidth="2" />)}</Cel><Cel {...it} dy={-1.4} d={outline([[-8, 48], [22, 30], [58, 24], [94, 30], [126, 46]], [[126, 46], [92, 46], [56, 41], [24, 45], [-8, 48]])}>{[[6, 44, 26, 35], [34, 38, 52, 33], [68, 33, 88, 37], [98, 40, 114, 44]].map(([a, b, c, d]) => <Line key={a} d={`M${a} ${b}L${c} ${d}`} c={w.p} strokeWidth="2" />)}</Cel></>
    case 'gangcap': return <><Cel {...it} d={outline([[24, 30], [16, 6], [44, -12], [86, -6], [104, 14], [91, 34]], [[91, 34], [58, 24], [24, 30]])}><path d="M70 -14L66 -2L73 2L67 12" fill="none" stroke={RED} strokeWidth="3" /><path d="M30 4L46 -2M84 4L95 14" stroke={w.p} strokeWidth="2.400" /></Cel><Cel {...it} dx={-.4} dy={-.5} d={outline([[22, 42], [24, 28], [58, 21], [92, 31]], [[92, 31], [91, 45]], [[91, 45], [58, 34], [22, 42]])}><path d={STAR5(38, 32, 8)} fill={w.a} /></Cel><Cel c={INK} w={2.8} dx={0} dy={0} d={outline([[50, 35], [26, 36], [0, 50]], [[0, 50], [10, 54], [30, 48], [52, 43]], [[52, 43], [50, 35]])}><L p={[[6, 49], [26, 41], [46, 39]]} w={2.4} c={CREAM} /></Cel></>
    case 'mongkhon': return <><Line d="M90 36L122 22" strokeWidth="9" /><Line d="M90 36L122 22" c={w.a} strokeWidth="5.500" /><Cel {...it} dx={-.4} dy={-.4} d={outline([[21, 38], [44, 27], [68, 28], [91, 36]], [[91, 36], [90, 47]], [[90, 47], [66, 39], [44, 38], [22, 48]])}>{[28, 38, 48, 58, 68, 78, 88].map((x, i) => <Line key={x} d={`M${x} 24L${x - 7} 52`} c={i % 2 ? w.p : w.a} strokeWidth="4" />)}</Cel></>
    case 'wreath': return <>{[[28, 42, -60], [36, 34, -42], [46, 29, -24], [57, 27, -8], [68, 29, 10], [78, 34, 28], [86, 42, 44]].map(([x, y, r]) => <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>{[-1, 1].map(s => <Cel key={s} w={2} c={s < 0 ? w.c : w.a === w.c ? w.c : '#84bd4f'} dx={-.3} dy={-.4} d={outline([[0, 0], [4, s * 9 - 3], [14, s * 12]], [[14, s * 12], [11, s * 3], [0, 0]])} />)}</g>)}<Ink c={w.a} d={circles([[42, 36, 3], [62, 31, 3], [80, 40, 3]])} /></>
    case 'judge':
    case 'bandana': return <>{tails(w.c)}<Cel {...it} d={outline([[21, 47], [25, 18], [50, -1], [78, 6], [92, 34], [91, 48]], [[91, 48], [58, 33], [21, 47]])}>{defs}<L p={[[24, 42], [56, 27], [90, 42]]} w={3} c={k} /></Cel></>
    case 'bucket': return <><Cel {...it} d={outline([[28, 32], [32, 4], [56, -7], [80, 2], [90, 32]], [[90, 32], [58, 24], [28, 32]])}>{defs}<L p={[[30, 24], [58, 15], [89, 25]]} w={4.5} c={w.a} /></Cel><Cel {...it} dy={-1.4} d={outline([[9, 50], [26, 28], [58, 19], [90, 27], [109, 47]], [[109, 47], [84, 41], [56, 38], [30, 42], [9, 50]])}>{[0, 6].map(d => <L key={d} p={[[20, 40 - d], [56, 31 - d], [98, 39 - d]]} w={1.8} c={k} />)}</Cel></>
    case 'visor': return <><Cel {...it} dx={-.4} dy={-.6} d={band}>{defs}</Cel><Cel c={w.a} w={3} dx={-.8} dy={-.8} d={outline([[56, 32], [30, 28], [-6, 40]], [[-6, 40], [-3, 48], [28, 44], [56, 42]], [[56, 42], [56, 32]])} /></>
    case 'nonla': return <><Line d="M40 36Q34 88 50 100Q72 96 76 40" c={w.a} strokeWidth="3.600" /><Cel {...it} dx={-3} d={outline([[56, -38], [56, -38]], [[56, -38], [20, 2], [-22, 36]], [[-22, 36], [14, 46], [56, 49], [98, 46], [134, 36]], [[134, 36], [92, 2], [56, -38]])}>{[-24, -12, 0, 12, 24].map(d => <L key={d} p={[[56 - (d + 38) * 1.15, d], [56, d + 7 + (d + 24) * .1], [56 + (d + 38) * 1.15, d]]} w={2.4} c={w.p} />)}{[-20, 0, 20].map(x => <L key={x} p={[[56, -34], [56 + x, 4], [56 + x * 2.4, 44]]} w={1.8} c={w.p} />)}</Cel></>
    case 'helmet': return <><Cel c={w.a} w={3} dx={-1.4} dy={-1} d={outline([[16, 24], [20, -14], [54, -34], [92, -22], [110, 14], [106, 52]], [[106, 52], [96, 44]], [[96, 44], [92, 10], [58, -8], [30, 10], [16, 24]])}>{[[26, 4, 20, -14], [40, -6, 36, -26], [56, -9, 56, -32], [72, -5, 80, -28], [86, 8, 100, -10], [93, 26, 108, 14]].map(l => <Line key={l[0]} d={`M${l[0]} ${l[1]}L${l[2]} ${l[3]}`} strokeWidth="2.600" />)}</Cel>
      <Cel {...it} dx={-1.8} d={[outline([[24, 38], [28, 8], [56, -6], [82, 4], [94, 34], [94, 68]], [[94, 68], [80, 74], [74, 50]], [[74, 50], [60, 40], [24, 38]]), outline([[58, 46], [76, 52], [74, 82]], [[74, 82], [58, 92], [48, 84]], [[48, 84], [56, 70], [58, 46]]), outline([[8, 42], [30, 30], [84, 32], [110, 46]], [[110, 46], [80, 43], [34, 42], [8, 42]])]}>{<L p={[[30, 26], [56, 14], [88, 26]]} w={3} c={w.p} />}</Cel></>
    case 'mask': return <><Cel {...it} dx={-2} d={outline([[26, 46], [27, 20], [50, 3], [76, 7], [90, 32], [88, 60], [78, 84]], [[78, 84], [62, 97], [44, 104], [28, 98]], [[28, 98], [18, 88], [22, 77]], [[22, 77], [18, 73], [22, 67]], [[22, 67], [14, 61]], [[14, 61], [26, 46]])}>
      <Ink c={w.p} d={outline([[22, 50], [36, 42], [54, 46], [58, 58], [46, 66], [26, 64], [22, 50]])} /><Ink c={w.p} d={outline([[16, 76], [30, 66], [46, 68], [44, 84], [28, 92], [16, 76]])} /><L p={[[52, 4], [46, 22], [40, 40]]} w={7} c={w.a} /><L p={[[88, 40], [70, 48], [62, 60], [74, 84]]} w={6} c={w.p} /></Cel><Ink c={CREAM} d={outline([[25, 52], [37, 46], [50, 50], [48, 60], [30, 62], [25, 52]])} /><Ink c={CREAM} d={outline([[19, 76], [30, 69], [43, 70], [40, 82], [27, 87], [19, 76]])} />{face}</>
  }
  return null
}

const STAR5 = (x, y, r) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - .5), q = i % 2 ? r * .45 : r; return (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1) }).join('L') + 'Z'

const sock = (g, k, lo, hi, q, q2 = q) => g.bone(k, [lo, mix(lo, hi, .33), mix(lo, hi, .66), hi].map((y, i) => { const d = g.lw(y) + mix(q, q2, i / 3); return [g.lx(y), y, d, d] }))
/** On the legs: under the shoes, and under trousers that reach them. */
export function Legwear({ g, w }) {
  const [defs, fill, print] = useCloth(w, .7, 500), it = { c: fill, p: print, w: 3, dx: -1.6, dy: 0 }
  const ring = (k, y, h, c) => <Ink key={y} c={c} d={O([[k * (g.lx(y) - 40), y], [k * (g.lx(y) + 40), y]], [[k * (g.lx(y) + 40), y + h], [k * (g.lx(y) - 40), y + h]])} />
  const [lo, hi, q, q2] = { knees: [370, 426, 3, 3], tubesocks: [430, 506, 2, 2], crewsocks: [454, 506, 2.4, 2], legwarmers: [424, 506, 4, 8], anklecuff: [470, 494, 5, 5] }[w.cut] || []
  return lo ? both(k => <Cel {...it} d={O(sock(g, k, lo, hi, q, q2))}>{k < 0 && defs}
    {w.cut === 'knees' && <><Ink c={w.a} d={O(sock(g, k, 388, 408, -4, -4))} />{ring(k, 371, 3, w.k)}{ring(k, 421, 3, w.k)}</>}
    {w.cut === 'anklecuff' && <>{ring(k, 479, 6, w.a)}<Ink c={w.k} d={circles([[k * (g.lx(482) + 2), 482, 4.5]])} /><Ink c={w.a} d={circles([[k * (g.lx(482) + 2), 482, 2.2]])} /></>}
    {w.cut === 'tubesocks' && [436, 445].map(y => ring(k, y, 4.6, w.a))}{w.cut === 'crewsocks' && [459, 464].map(y => ring(k, y, 1.8, w.k))}
    {w.cut === 'legwarmers' && <>{[440, 454, 468, 482].map(y => <B key={y} p={[[k * (g.lx(y) - 24), y], [k * g.lx(y), y + 5], [k * (g.lx(y) + 24), y - 1]]} w={3} c={w.k} />)}{ring(k, 424, 6, w.a)}</>}</Cel>) : null
}
/** What stands on the ground behind him and does not breathe: a pull-up bar; the sun over a flower park. */
export function Scenery({ w }) {
  if (w.cut === 'bar') return <>{[-106, 106].map(x => <g key={x}><Line d={`M${x} 526V-28`} strokeWidth="14" /><Line d={`M${x} 526V-28`} c="#8d97a5" strokeWidth="8" /><Line d={`M${x - 16} 526H${x + 16}`} strokeWidth="9" /></g>)}
    <Line d="M-119 -30H119" strokeWidth="15" /><Line d="M-119 -30H119" c="#cfd8e3" strokeWidth="9" />{[-64, 64].map(x => <Line key={x} d={`M${x - 14} -30H${x + 14}`} c={RED} strokeWidth="9" />)}</>
  if (w.cut === 'podcast') return <>{[[11, INK], [5, '#8d97a5']].map(([n, c]) => <Line key={n} d="M104 524V350" c={c} strokeWidth={n} />)}<Line d="M84 526H119" strokeWidth="10" />{/* a microphone on its stand */}
    <g transform="translate(104 346) rotate(-10)"><rect x="-13" y="-46" width="26" height="46" rx="13" fill="#cfd8e3" stroke={INK} strokeWidth="5" /><path d="M-12 -32H12M-12 -23H12M-5 -44V-16M5 -44V-16" stroke={INK} strokeWidth="2" /><rect x="-13" y="-14" width="26" height="9" fill={w.c} stroke={INK} strokeWidth="3" /></g></>
  if (w.cut === 'vlog') return <>{[[27, INK], [17, '#fffaf0'], [7, '#ffe9a8']].map(([n, c]) => <circle key={n} cx="0" cy="62" r="92" fill="none" stroke={c} strokeWidth={n} />)}{/* a ring light behind the head, a camera on a tripod at the feet */}
    {[[10, INK], [5, '#4d4855']].map(([n, c]) => <Line key={n} d="M92 396V430M92 430L70 524M92 430L116 524M92 430L94 522" c={c} strokeWidth={n} />)}<rect x="66" y="352" width="52" height="42" rx="6" fill="#4d4855" stroke={INK} strokeWidth="5" /><rect x="76" y="343" width="18" height="10" fill={INK} /><circle cx="89" cy="374" r="13" fill="#7cc7f2" stroke={INK} strokeWidth="5" /><circle cx="110" cy="361" r="4" fill={RED} /></>
  if (w.cut === 'morning') return <><path d="M-96 110A96 96 0 0 1 96 110Z" fill="#ffc928" stroke={INK} strokeWidth="5" />{[-80, -60, -40, -20, 0, 20, 40, 60, 80].map(a => <g key={a} transform={`translate(0 110) rotate(${a})`}><Line d="M0 -106V-128" strokeWidth="11" /><Line d="M0 -106V-128" c="#ffc928" strokeWidth="5" /></g>)}
    {[[-108, 484, 11], [-84, 458, 13], [-62, 490, 9], [66, 488, 10], [88, 456, 13], [110, 486, 11]].map(([x, y, r], i) => <g key={x}><Line d={`M${x} 528V${y}`} strokeWidth="8" /><Line d={`M${x} 528V${y}`} c="#1f9e4b" strokeWidth="4" /><path d={`M${x} 520Q${x + 14} 514 ${x + 16} 502Q${x + 2} 504 ${x} 520Z`} fill="#1f9e4b" stroke={INK} strokeWidth="2.400" />
      {[0, 72, 144, 216, 288].map(a => <circle key={a} cx={x + r * .8 * Math.sin(a * Math.PI / 180)} cy={y - r * .8 * Math.cos(a * Math.PI / 180)} r={r * .62} fill={['#ff8fc4', '#fffaf0', '#ff7a1a'][i % 3]} stroke={INK} strokeWidth="2.600" />)}<circle cx={x} cy={y} r={r * .46} fill="#ffc928" stroke={INK} strokeWidth="2" /></g>)}</>
  return null
}
/** Behind the whole body: a cape, a wooden sword on the back. */
export function Backgear({ g, w }) {
  const { sh, nk, hi } = g
  if (w.cut === 'cape' || w.cut === 'winner') return <Cel w={4} c={w.c} dx={-2.4} dy={0} d={O([[-nk - 6, 92], [-sh - 4, 108], [-hi - 30, 260], [-hi - 46, 430]], [[-hi - 46, 430], [-hi - 20, 446], [-hi + 6, 436], [0, 450], [hi - 4, 438], [hi + 24, 448], [hi + 50, 426]], [[hi + 50, 426], [hi + 32, 260], [sh + 4, 108], [nk + 6, 92]], [[nk + 6, 92], [-nk - 6, 92]])}>{[-.9, -.45, .1, .55, 1].map(x => <B key={x} p={[[x * sh, 130], [x * (hi + 20), 300], [x * (hi + 34), 446]]} w={5} />)}<B p={[[-hi - 50, 420], [-hi, 434], [0, 440], [hi, 432], [hi + 50, 418]]} w={4} c={w.a} /></Cel>
  if (w.cut === 'bokken') return <><Cel w={3.4} c={w.c} dx={-.8} dy={-1} d={O([[sh + 20, 34], [sh + 29, 40]], [[sh + 29, 40], [sh - 2, 104], [-sh * .9, 262], [-sh - 16, 312]], [[-sh - 16, 312], [-sh - 22, 302]], [[-sh - 22, 302], [-sh - 4, 254], [sh - 12, 98], [sh + 20, 34]])} />{[44, 54, 64, 74].map((y, i) => <B key={y} p={[[sh + 26 - i * 5, y + 3], [sh + 21 - i * 5, y + 1], [sh + 16 - i * 5, y - 3]]} w={3.4} c={w.p} />)}<Cel w={2.6} c={w.a} dx={-.6} dy={-.8} d={O([[sh - 14, 76], [sh + 15, 92]], [[sh + 15, 92], [sh + 11, 99], [sh - 18, 83], [sh - 14, 76]])} /></>
  return null
}
/** Round the waist, over the clothes. */
export function Waistgear({ g, w, hang }) {
  const [defs, fill, print] = useCloth(w, .6, 252), { be } = g
  const wrap = (a, b, x = 1.5) => pair([[hang(a) + x, a], [hang((a + b) / 2) + x + .5, (a + b) / 2], [hang(b) + x + .5, b]])
  if (w.cut === 'liftbelt') return <Cel w={3.5} c={fill} p={print} dx={-2} dy={0} d={wrap(218, 244)}>{defs}<Ink d={O([[-11, 214], [11, 214]], [[11, 250], [-11, 250]])} /><Ink c={w.a} d={O([[-6, 222], [6, 222]], [[6, 240], [-6, 240]])} /><B p={[[-be, 222], [-be * .5, 224], [-16, 223]]} w={2} c={w.k} /><B p={[[16, 223], [be * .5, 224], [be, 222]]} w={2} c={w.k} /></Cel>
  if (w.cut === 'tools') return <><Cel w={3.4} c={fill} dx={-2} dy={0} d={wrap(244, 260)}><Ink c={w.a} d={O([[-8, 240], [8, 240]], [[8, 264], [-8, 264]])} /></Cel>{/* a pouch with a screwdriver and a hammer in it */}
    <Cel w={2.4} c="#e5192f" dx={-.6} dy={-.6} d={O([[be * .44, 234], [be * .6, 234]], [[be * .58, 262], [be * .46, 262]])} /><Line d={'M' + [[be * .82, 264], [be * .82, 238]].map(sway).map(at).join('L')} strokeWidth="5" c="#d9a25f" /><Ink d={O([[be * .66, 230], [be * 1.02, 230]], [[be * 1.02, 240], [be * .66, 240]])} />
    <Cel w={3} c={fill} dx={-1.2} dy={-1} d={O([[be * .34, 256], [be * 1.02, 256]], [[be * 1.02, 256], [be, 294], [be * .68, 300], [be * .38, 294], [be * .34, 256]])}><B p={[[be * .34, 268], [be * .68, 272], [be * 1.02, 268]]} w={3} c={w.a} /></Cel></>
  if (w.cut === 'hipband' || w.cut === 'podcast') { const o = y => g.lx(y) + g.lw(y) + 5   // one loop round both thighs
    return <Cel w={3} c={fill} p={print} dx={-1.6} dy={-1} d={O([[-o(348), 346], [0, 352], [o(348), 346]], [[o(348), 346], [o(366), 364]], [[o(366), 364], [0, 370], [-o(366), 364]])}>{defs}<B p={[[-o(352), 352], [0, 357], [o(352), 352]]} w={2.2} c={w.a} /></Cel> }
  if (w.cut === 'fanny') return <><Cel w={3} c={w.a} dx={-1.6} dy={0} d={wrap(240, 250)} /><Cel w={3.2} c={fill} p={print} dx={-1.6} dy={-1.2} d={O([[-26, 236], [0, 233], [28, 236]], [[28, 236], [31, 254], [22, 272], [0, 275], [-20, 272], [-30, 254], [-26, 236]])}>{defs}<B p={[[-24, 245], [0, 242], [26, 245]]} w={3.6} c={w.k} /><Ink c={w.a} d={O([[14, 244], [20, 244]], [[20, 256], [14, 256]])} /></Cel></>
  if (w.cut === 'champ') return <><Cel w={3.5} c={fill} dx={-2} dy={0} d={wrap(214, 250)} />{[-1, 1].map(k => <Cel key={k} w={2.6} c={w.a} dx={-1} dy={-1} d={circles([[...sway([k * be * .72, 232]), 11]])}><Ink c={w.c} d={circles([[...sway([k * be * .72, 232]), 4]])} /></Cel>)}<Cel w={3} c={w.a} dx={-1.4} dy={-1.4} d={O([[0, 200], [22, 210], [30, 232], [22, 254], [0, 264], [-22, 254], [-30, 232], [-22, 210], [0, 200]])}><Line d={O([[0, 207], [16, 215], [22, 232], [16, 249], [0, 257], [-16, 249], [-22, 232], [-16, 215], [0, 207]])} strokeWidth="2.400" /><Line d={'M' + at(sway([-12, 232])) + 'L' + at(sway([12, 232]))} strokeWidth="4" />{[-12, 12].map(x => <ellipse key={x} cx={sway([x, 232])[0]} cy="232" rx="4" ry="9" fill={INK} />)}</Cel></>
  if (w.cut === 'yoke') return <Cel w={3.5} c={fill} p={print} dx={-2.4} dy={-1} d={pair([[hang(214) + 10, 212], [hang(232) + 15, 232], [hang(252) + 10, 252]])}>{defs}<B p={[[-be - 12, 222], [0, 228], [be + 12, 222]]} w={4} c={w.a} /><B p={[[-be - 12, 243], [0, 249], [be + 12, 243]]} w={4} c={w.a} /></Cel>
  return null
}
/** On the arm that hangs free. */
export function Armgear({ g, w, k }) {
  const [defs, fill, print] = useCloth(w, .55, 290), { EX, WX, WY, fw, wr, ax } = g, e = EX(k), x = WX(k), y = WY(k), it = { c: fill, p: print, w: 3, dx: -1.2, dy: -.6 }
  const on = t => [mix(e, x, t), mix(196, y, t)]
  if (w.cut === 'wraps') return <Cel {...it} d={O(g.bone(k, [[...on(.66), fw * .86 + 3, fw * .84 + 3], [...on(.85), wr + 5, wr + 5], [...on(1.02), wr + 3.5, wr + 3.5]]))}>{defs}{[.76, .88].map(t => <B key={t} p={[[k * (on(t)[0] - 16), on(t)[1] + 3], [k * on(t)[0], on(t)[1]], [k * (on(t)[0] + 16), on(t)[1] - 3]]} w={2.6} c={w.a} />)}</Cel>
  if (w.cut === 'elbows') return <Cel {...it} d={O(g.bone(k, [[mix(ax, e, .72), 172, g.aw * .9 + 3, g.aw * .92 + 3], [e, 196, fw * .95 + 3.5, fw * .95 + 3.5], [...on(.26), fw * 1.16 + 3, fw * 1.04 + 3]]))}>{defs}<B p={[[k * (e - 24), 194], [k * e, 200], [k * (e + 24), 194]]} w={4} c={w.a} /></Cel>
  if (w.cut === 'straps' || w.cut === 'palms' || w.cut === 'bar') {   // a cuff, and what hangs from it: the long tail or the flap over the palm
    const tail = w.cut !== 'palms' ? [[k * (x - 3), y], [k * (x - 8), y + 26], [k * (x - 2), y + 46], [k * (x - 7), y + 66]] : null
    return <><Cel {...it} d={tail ? O(tail, [...tail].reverse().map(([a, b]) => [a + 9, b])) : O([[k * (x - wr - 3), y], [k * (x - wr - 6), y + 24], [k * (x - wr), y + 36]], [[k * (x - wr), y + 36], [k * (x + wr - 1), y + 35]], [[k * (x + wr - 1), y + 35], [k * (x + wr + 2), y + 20], [k * (x + wr + 2), y]])} />
      <Cel {...it} c={tail ? fill : w.a} p={tail ? print : undefined} d={O(g.bone(k, [[...on(.84), wr + 4.5, wr + 4.5], [...on(1.04), wr + 4, wr + 4]]))}>{defs}<B p={[[k * (x - 16), y - 6], [k * x, y - 4], [k * (x + 16), y - 8]]} w={3} c={tail ? w.a : fill} /></Cel></>
  }
  if (w.cut === 'armsleeve') return <Cel {...it} d={O(g.bone(k, [[mix(ax, e, .62), 160, g.aw * .9 + 2.5, g.aw * .94 + 2.5], [e, 196, fw * .95 + 2.5, fw * .95 + 2.5], [...on(.28), fw * 1.16 + 2, fw * 1.04 + 2], [...on(.7), fw * .86 + 2, fw * .84 + 2], [x, y - 3, wr + 2, wr + 2]]))}>{defs}<B p={[[k * (mix(ax, e, .62) - 22), 167], [k * mix(ax, e, .62), 168], [k * (mix(ax, e, .62) + 22), 166]]} w={4} c={w.a} /><B p={[[k * (e - fw), 190], [k * e, 196], [k * (e + fw), 192]]} w={2.4} c={w.k} /></Cel>
  if (['tools', 'morning', 'judge'].includes(w.cut)) return k > 0 ? null : <>{w.cut === 'tools' ? <g transform={`translate(${k * x - 2} 282) rotate(12)`}><Cel w={3.4} c="#cfd8e3" dx={-.8} dy={-.6} d="M-5 -26H5V50L15 58L17 76L8 84V68H-8V84L-17 76L-15 58L-5 50Z" /></g>
    : w.cut === 'judge' ? <g transform={`translate(${k * x - 6} 300) rotate(8)`}><Cel w={3.4} c="#b87a3d" dx={-1} dy={-1} d="M-22 -34H22V36H-22Z" /><path d="M-16 -25H16V30H-16Z" fill="#fffaf0" stroke={INK} strokeWidth="2.400" /><path d="M-10 -6L-7 -2L-2 -10M4 -5H11M-10 8L-7 12L-2 4M4 9H11M-10 21H11" fill="none" stroke={INK} strokeWidth="2.400" /><path d="M-9 -38H9V-29H-9Z" fill="#cfd8e3" stroke={INK} strokeWidth="3" /></g>
    : <g transform={`translate(${k * x - 1} 284) rotate(-6)`}><Cel w={3.4} c="#cfd8e3" dx={0} dy={-.8} d="M-22 -5H22V5H-22Z" />{[-1, 1].map(s => <g key={s}><Cel w={3.4} c="#4d4855" dx={-1} dy={-1} d={`M${s * 15} -19H${s * 26}V19H${s * 15}Z`} /><Cel w={3} c="#4d4855" dx={-.8} dy={-.8} d={`M${s * 26} -13H${s * 33}V13H${s * 26}Z`} /></g>)}</g>}{/* the fingers close over what he holds */}
    <Cel w={2.6} dx={-.8} dy={-.8} d={O([[k * x - 13, 276], [k * x + 9, 272]], [[k * x + 9, 272], [k * x + 11, 290], [k * x - 11, 295], [k * x - 13, 276]])}>{[281, 287].map(h => <B key={h} p={[[k * x - 12, h], [k * x, h - 1], [k * x + 10, h - 3]]} w={2} />)}</Cel></>
  if (w.cut === 'weights') return <Cel {...it} d={O(g.bone(k, [[...on(.5), fw + 5, fw + 5], [...on(.76), wr + 9, wr + 9], [...on(1.02), wr + 7, wr + 7]]))}>{[.56, .96].map(t => <B key={t} p={[[k * (on(t)[0] - 24), on(t)[1] + 4], [k * on(t)[0], on(t)[1]], [k * (on(t)[0] + 24), on(t)[1] - 4]]} w={5} c={w.a} />)}{[-9, 0, 9].map(d => <Ink key={d} c={w.p} d={circles([[...sway([k * (on(.76)[0] + d), on(.76)[1] - d * .15]), 2.6]])} />)}</Cel>
  if (w.cut === 'boxgloves') return <><Cel {...it} dx={-1.8} dy={-1.4} d={O([[k * (x - wr - 4), 252], [k * (x - wr - 13), 272], [k * (x - wr - 11), 298], [k * (x - 2), 312], [k * (x + wr + 10), 302], [k * (x + wr + 13), 276], [k * (x + wr + 4), 252]], [[k * (x + wr + 4), 252], [k * (x - wr - 4), 252]])}><B p={[[k * (x - wr - 8), 274], [k * (x - wr + 4), 270], [k * (x - wr + 7), 288], [k * (x - wr - 2), 296]]} w={3.4} /><B p={[[k * (x - 4), 306], [k * (x + wr), 300], [k * (x + wr + 7), 286]]} w={3} c={CREAM} /></Cel><Cel {...it} c={w.a} d={O(g.bone(k, [[...on(.8), wr + 6, wr + 6], [...on(1.03), wr + 6, wr + 6]]))}><B p={[[k * (x - 20), y - 6], [k * x, y - 3], [k * (x + 20), y - 8]]} w={2.6} /></Cel></>
  if (w.cut === 'gloves') return <Cel {...it} d={O([[k * (x - wr - 2.5), 249], [k * (x - wr - 6.5), 268], [k * (x - wr - 5.5), 280]], [[k * (x - wr - 5.5), 280], [k * (x + wr + 3), 284]], [[k * (x + wr + 3), 284], [k * (x + wr + 3.5), 268], [k * (x + wr + 2.5), 249]])}>{defs}<Ink c={w.a} d={O([[k * (x - 20), 250], [k * (x + 20), 250]], [[k * (x + 20), 256], [k * (x - 20), 256]])} /><B p={[[k * (x - wr), 266], [k * x, 270], [k * (x + wr), 266]]} w={2.4} c={w.k} /></Cel>
  return null
}
/** Round the neck. */
export function Neckwear({ g, w }) {
  const [defs, fill, print] = useCloth(w, .6, 190), { nk, trap, sh, ch } = g
  if (w.cut === 'gymtowel' || w.cut === 'morning') return both(k => <Cel w={3.5} c={fill} p={print} dx={-1.6} dy={-.6} d={O([[k * (nk - 1), 84], [k * (nk + 12), 92 - trap * .5], [k * (nk + 15), 120], [k * (nk + 13), k > 0 ? 176 : 190]], [[k * (nk + 13), k > 0 ? 176 : 190], [k * (nk - 9), k > 0 ? 178 : 192]], [[k * (nk - 9), k > 0 ? 178 : 192], [k * (nk - 7), 120], [k * (nk - 1), 84]])}>{k < 0 && defs}<Ink c={w.a} d={O([[-90, k > 0 ? 162 : 176], [90, k > 0 ? 162 : 176]], [[90, k > 0 ? 167 : 181], [-90, k > 0 ? 167 : 181]])} /></Cel>)
  if (w.cut === 'cape') return <Cel w={3} c={w.c} dx={-1.2} dy={-1} d={O([[-nk - 12, 92 - trap * .4], [-sh * .74, 104], [-sh * .4, 124], [0, 130], [sh * .4, 124], [sh * .74, 104], [nk + 12, 92 - trap * .4]], [[nk + 12, 92 - trap * .4], [0, 112], [-nk - 12, 92 - trap * .4]])}><Ink c={w.a} d={circles([[...sway([-sh * .44, 110]), 7], [...sway([sh * .44, 110]), 7]])} /></Cel>
  if (w.cut === 'medal' || w.cut === 'medals' || w.cut === 'winner' || w.cut === 'judge') {   // one over the chest, two silver ones, or seven side by side, each on its own ribbon
    const on = w.cut === 'winner' ? [[0, 180, 21]] : w.cut === 'judge' ? [[-15, 170, 14], [15, 178, 14]] : w.cut === 'medal' ? [[0, 176, 15]] : [-3, -2, -1, 0, 1, 2, 3].map(i => [i * ch * .25, 178 - Math.abs(i) * 9, 10.5])
    return <>{on.map(([x, y]) => both(k => <g key={x}><L peak={.5} w={on.length > 1 ? 7 : 9} p={[[k * (nk + 2), 92 - trap * .3], [mix(k * nk, x, .55), 124], [x, y - 8]].map(sway)} /><L peak={.5} w={on.length > 1 ? 4 : 6} c={k > 0 ? w.c : w.p} p={[[k * (nk + 2), 92 - trap * .3], [mix(k * nk, x, .55), 124], [x, y - 8]].map(sway)} /></g>))}
      {on.map(([x, y, r]) => <Cel key={x} w={2.6} c={w.cut === 'judge' ? '#cfd8e3' : '#ffc928'} dx={-.6} dy={-.6} d={circles([[...sway([x, y]), r]])}>{w.cut === 'winner' ? <text x={sway([0, y])[0]} y={y + 10} textAnchor="middle" fontSize="28" className="medal-div" fill="#7a3d00">8</text> : <path d={STAR5(...sway([x, y]), r * .62)} fill={w.cut === 'judge' ? '#5c6675' : '#a85a00'} />}</Cel>)}</>
  }
  if (w.cut === 'neckerchief') return <Cel w={3} c={fill} p={print} dx={-1.2} dy={-1} d={[O([[-nk - 6, 86], [0, 98], [nk + 6, 84]], [[nk + 6, 84], [nk + 7, 97], [0, 113], [-nk - 7, 98], [-nk - 6, 86]]), O([[-5, 106], [7, 106]], [[7, 106], [20, 132], [10, 138]], [[10, 138], [1, 120], [-9, 140]], [[-9, 140], [-18, 133], [-5, 106]])]}>{defs}<B p={[[-nk - 5, 92], [0, 105], [nk + 5, 90]]} w={2.2} c={w.a} /></Cel>
  if (w.cut === 'scarf') return <><Cel w={3} c={fill} p={print} dx={-1} dy={-1} d={[O([[-10, 104], [6, 106]], [[6, 106], [2, 150], [-4, 176]], [[-4, 176], [-26, 170]], [[-26, 170], [-18, 134], [-10, 104]]), O([[-2, 106], [14, 104]], [[14, 104], [22, 130], [28, 152]], [[28, 152], [8, 158]], [[8, 158], [6, 130], [-2, 106]])]}>{defs}{[-24, -19, -14, -9].map(x => <Line key={x} d={`M${x + 4} 165L${x + 2} 180`} c={w.k} strokeWidth="1.600" />)}</Cel><Cel w={3} c={fill} p={print} dx={-1.4} dy={-1} d={O([[-nk - 7, 84], [0, 96], [nk + 7, 82]], [[nk + 7, 82], [nk + 10, 100], [0, 118], [-nk - 10, 102], [-nk - 7, 84]])}><B p={[[-nk - 6, 94], [0, 107], [nk + 6, 92]]} w={2.6} c={w.k} /></Cel></>
  if (w.cut === 'collar') { const arc = (q, y) => [[-nk - q, 90 + y * .2], [-nk * .7 - q * .9, 108 + y * .7], [0, 116 + y], [nk * .7 + q * .9, 108 + y * .7], [nk + q, 90 + y * .2]], wide = Math.min(26, sh * .4)
    return <Cel w={3} c={fill} dx={-1.6} dy={-1.4} d={O(arc(wide, 38), arc(1, 0).reverse())}>{[[wide * .28, 9, w.p], [wide * .55, 19, w.a], [wide * .82, 29, w.p]].map(([q, y, c]) => <L key={q} peak={.5} w={7} c={c} p={arc(q, y).map(sway)} />)}{[-.7, -.35, 0, .35, .7].map(x => <B key={x} p={[[x * nk * 1.4, 112 - Math.abs(x) * 12], [x * ch * .7, 132 - Math.abs(x) * 20], [x * ch * 1.1, 156 - Math.abs(x) * 34]]} w={2} />)}</Cel> }
  return null
}
