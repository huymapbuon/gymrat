// The lifter's clothes (Lifter.jsx draws the body under them). A garment is a cut, drawn here to the widths
// of the body, in the cloth of Prints.jsx. The looks picked without a bag are cuts too (BASIC). `g` is the
// body: its half-widths (lib/lifter.ts buildOf) and the helpers made from them in Lifter.jsx.
import { useId } from 'react'
import { itemOf, sloganOf, suitWith } from '../lib/wardrobe.ts'
import { B, CREAM, Cel, INK, Ink, L, Line, O, RED, at, both, circles, mir, mix, pair, step, sway } from './lifter-pen.jsx'
import { cloth } from './Prints.jsx'

const plain = (cut, c, a = RED, print = 'plain') => ({ cut, c, a, p: c === INK ? CREAM : INK, print })
const BASIC = {
  tank: plain('tank', INK), vest: plain('tank', CREAM), stringer: plain('stringer', INK), tee: plain('tee', CREAM), blacktee: plain('tee', INK), striped: plain('tee', CREAM, RED, 'hoops'), hoodie: plain('hooded', INK),
  shorts: plain('gymshorts', INK), whiteshorts: plain('gymshorts', CREAM), joggers: plain('cuffed', CREAM), blackjoggers: plain('cuffed', INK), leggings: plain('tights', INK),
  classic: plain('trainer', CREAM), headband: plain('sweatband', RED), towel: plain('gymtowel', CREAM), belt: plain('liftbelt', CREAM),
}
const dark = hex => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 105 }
/** A picked value as something to draw: its cut and inks, `k` the ink its folds show in. Null for none. */
export function wearOf(v, body) {
  const i = itemOf(v, body), w = i ? { cut: i.cut, print: i.print, ...i.ink, item: i } : v === 'bare' && body === 'female' ? plain('bra', INK) : BASIC[v]
  return w ? { ...w, k: dark(w.c) ? CREAM : INK } : null
}
/** What a whole outfit from one bag puts in each slot, or null for a look without one. */
export function suitOf(look) {
  const suit = suitWith(look.top), woman = look.body === 'female'
  if (!suit) return null
  const wears = woman && suit.cut !== 'shadow' && !suit.wears.top ? { ...suit.wears, top: { cut: 'bra', ink: suit.ink } } : suit.wears
  return { suit, ...Object.fromEntries(Object.entries(wears).map(([slot, { cut, ink, print = 'plain' }]) => [slot, { cut: woman && cut.startsWith('posing') ? 'bike' : !woman && cut === 'bra' ? 'tank' : cut, print, ...ink, item: suit, k: dark(ink.c) ? CREAM : INK }])) }
}
const useCloth = (w, k, base) => cloth('w' + useId().replace(/\W/g, ''), w, k, base)
const Text = ({ x, y, size, w, c, k, children }) => <text x={sway([x, y])[0]} y={y} textAnchor="middle" fontSize={size} className="medal-div" fill={c} stroke={k} strokeWidth={k ? 5 : 0} paintOrder="stroke" {...(w ? { textLength: w, lengthAdjust: 'spacingAndGlyphs' } : {})}>{children}</text>
const star = (x, y, r) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - .5), q = i % 2 ? r * .4 : r; return at([x + q * Math.cos(a), y + q * Math.sin(a)]) }).join('L') + 'Z'
/** A band across the trunk between two heights. */
const Band = ({ y, h, c, x = 150 }) => <Ink c={c} d={O([[-x, y], [x, y]], [[x, y + h], [-x, y + h]])} />

/* ---- tops ---- */
// `sleeve`: cap, short, elbow, three or long; none of them is a strap top. `hem` is how far down it goes (276 covers the waistband).
const TOPS = {
  tank: {}, ribtank: { ribs: 1, edge: 1 }, stringer: { deep: 1 }, jersey: { wide: 7, number: 1, edge: 1 }, longtank: { wide: 3, hem: 304 },
  tee: { sleeve: 'short' }, startee: { sleeve: 'short', star: 1 }, ringer: { sleeve: 'short', edge: 1 }, polo: { sleeve: 'short', edge: 1, polo: 1 }, croptee: { sleeve: 'short', hem: 208 },
  oversize: { sleeve: 'elbow', wide: 10, hem: 290 }, slogan: { sleeve: 'elbow', wide: 10, hem: 290, says: 1 }, gridiron: { sleeve: 'elbow', wide: 10, hem: 290, vee: 1, number: 1, bars: 1 },
  cutoff: { sleeve: 'cap' }, raglan: { sleeve: 'three', contrast: 1 }, compression: { sleeve: 'long', tight: 1, panels: 1 }, sweat: { sleeve: 'long', rib: 1, wide: 3 }, hooded: { sleeve: 'long', hood: 1 },
  quarterzip: { sleeve: 'long', tight: 1, stand: 1, zip: 164, contrast: 1 }, track: { sleeve: 'long', stand: 1, zip: 276, bars: 1 }, halfzip: { sleeve: 'long', tight: 1, stand: 1, zip: 160, hem: 200 }, wraptee: { sleeve: 'short', hem: 236, knot: 1, vee: 1 },
  mixcrop: { sleeve: 'short', hem: 208, contrast: 1, edge: 1 }, bra: { hem: 176 }, highneck: { hem: 188, high: 1 }, longline: { hem: 208 }, leotard: { leotard: 1 },
  gi: { sleeve: 'three', loose: 1, cross: 1, hem: 300, wide: 6 }, baba: { sleeve: 'long', loose: 1, buttons: 1, wide: 5, hem: 288 }, kungfu: { sleeve: 'long', loose: 1, stand: 1, frogs: 1, wide: 4, hem: 290 }, middy: { sleeve: 'long', loose: 1, sailor: 1, vee: 1 },
  tunic: { one: 1, hem: 338 }, pelt: { one: 1, hem: 284 }, bandeau: { hem: 176, bandeau: 1 }, zodog: { sleeve: 'long', open: 1 },
  torn: { deep: 1, rips: 1 }, cutsweat: { sleeve: 'cap', rib: 1, wide: 3 }, ironon: { sleeve: 'short', edge: 1, says: 1 }, coverall: { sleeve: 'long', stand: 1, zip: 276 },   // out of S+ and SS+
  // anime
  dogi: { sleeve: 'cap', loose: 1, cross: 1, hem: 298, wide: 5 }, hero: { sleeve: 'long', tight: 1, stand: 1, crest: 1 }, haori: { sleeve: 'long', loose: 1, coat: 1, hem: 372, wide: 8 }, shinobi: { sleeve: 'cap', cross: 1, mesh: 1, hem: 292, wide: 3 },
  openvest: { sleeve: 'cap', coat: 1, hem: 254, wide: 4 }, gakuran: { sleeve: 'long', loose: 1, coat: 1, stand: 1, studs: 1, hem: 404, wide: 8 }, armour: { sleeve: 'long', tight: 1, contrast: 1, plates: 1, hem: 250 },
  robe: { sleeve: 'long', loose: 1, coat: 1, hem: 388, wide: 9 }, pilot: { sleeve: 'long', tight: 1, panels: 1, stand: 1, core: 1 }, ribbon: { sleeve: 'short', edge: 1, bow: 1, hem: 260 },
}
export const topOf = w => (w ? TOPS[w.cut] || {} : null)

export function hangOf(g, t) {
  const { X, ch, be, hi } = g, loose = t?.sleeve && !t.tight
  return y => { const q = Math.min(y, 292); return (loose && q > 156 ? Math.max(X(q), mix(ch, Math.max(be, hi), step(150, 262, q))) : X(q)) + (t?.tight ? 1 : 2) + (t?.wide || 0) * step(130, 200, q) + (y > 292 ? (y - 292) * .18 : 0) }
}

export function Sleeve({ g, w, k }) {
  const { aw, fw, wr, ax, EX, WX, WY, hold } = g, t = topOf(w), [defs, fill, print] = useCloth(w)
  const e = EX(k), x = WX(k), y = WY(k), arm = w.p !== CREAM ? w.p : ![CREAM, RED].includes(w.a) ? w.a : w.c === INK ? '#b9b4ad' : INK, part = t.contrast ? { c: arm } : { c: fill, p: t.says ? undefined : print }, fold = t.contrast ? (dark(arm) ? CREAM : INK) : w.k
  if (t.sleeve === 'short' || t.sleeve === 'elbow') {
    const wide = t.sleeve === 'elbow', a = aw * 1.08 + (wide ? 7 : 3), at1 = wide ? .68 : .42, m = mix(ax, e, at1), end = wide ? 176 : 152
    return <Cel w={3.5} {...part} dx={-1.9} dy={-.6} d={O(g.bone(k, [[ax - aw * .85, 97, a * .3, a * .5], [ax - aw * .1, 105, a * .84, a * .9], [ax + aw * .05, 124, a * 1.08, a], [m, end, a * 1.08, a * 1.04]]))}>{defs}
      <B p={[[k * (m - a * 1.2), end - 5], [k * m, end - 4.5], [k * (m + a * 1.2), end - 6]]} w={2.4} c={fold} />
      {t.edge && <Ink c={w.a} d={O([[k * (m - 40), end - 8], [k * (m + 40), end - 9]], [[k * (m + 40), end + 9], [k * (m - 40), end + 9]])} />}
      {t.bars && [end - 32, end - 20].map(q => <Ink key={q} c={w.a} d={O([[k * (m - 44), q], [k * (m + 44), q - 3]], [[k * (m + 44), q + 4], [k * (m - 44), q + 7]])} />)}
      <B p={[[k * (ax - aw * .5), 138], [k * ax, 130], [k * (ax + aw * .5), 118]]} w={3} c={fold} /></Cel>
  }
  if (!['three', 'long'].includes(t.sleeve)) return null
  const q = t.tight ? 1.4 : t.loose ? 8 : 4, three = t.sleeve === 'three', T = [[ax - aw * .85, 96, aw * .4, aw * .6], [ax - aw * .1, 104, aw + q, aw + q], [mix(ax, e, .4), 146, aw + q + 1, aw + q], [e, 196, fw + q + 2, fw + q]]
  const rest = hold ? [[e, 206, fw + q, fw + q]] : three ? [[mix(e, x, .34), mix(196, y, .42), fw * 1.06 + q + 1, fw + q]] : [[mix(e, x, .4), 222, fw + q + 2, fw + q], [mix(e, x, .8), mix(196, y, .8), wr + q + 2, wr + q + 2], [x, y - 2, wr + (t.loose ? 6 : 1.5), wr + (t.loose ? 6 : 1.5)]]
  return <Cel w={3.5} {...part} dx={w.cut === 'hooded' ? undefined : -1.9} dy={w.cut === 'hooded' ? undefined : -.6} d={O(g.bone(k, [...T, ...rest]))}>{defs}
    <B p={[[k * (e - fw), 190], [k * e, 196], [k * (e + fw), 192]]} w={t.tight ? 2 : 3.4} c={fold} />{!t.bars && <B p={[[k * (ax + aw * .2), 126], [k * (mix(ax, e, .4) + aw * .3), 150], [k * mix(ax, e, .6), 168]]} w={3} c={fold} />}
    {t.bars && [-5, 3].map(o => <L key={o} peak={.5} w={4} c={w.a} p={[[k * (ax + aw * .4 + o), 98], [k * (mix(ax, e, .5) + aw * .4 + o), 152], [k * (e + o + 3), 196], ...(hold ? [] : [[k * (x + o + 2), y - 2]])].map(sway)} />)}
    {t.panels && <L w={3} c={w.a} p={[[k * (ax - aw * .6), 104], [k * (ax + aw * .1), 132], [k * (mix(ax, e, .5) - aw * .5), 168]].map(sway)} />}
    {!hold && !three && <Ink d={O([[k * (x - 20), y - 10], [k * (x + 20), y - 10]], [[k * (x + 20), t.rib || t.frogs ? y + 2 : y - 7.5], [k * (x - 20), t.rib || t.frogs ? y + 2 : y - 7.5]])} c={t.rib || t.frogs ? w.a : fold} />}</Cel>
}

export const HoodBack = ({ nk, w }) => <Cel c={w.c} w={3.5} d={O([[-nk - 20, 98], [-nk - 14, 74], [0, 66], [nk + 14, 74], [nk + 20, 98]], [[nk + 20, 98], [0, 112], [-nk - 20, 98]])} />

const wideAt = (g, t) => { const h = hangOf(g, t); return y => h(y) + (y > 300 ? (y - 300) * .1 : 0) }
/** The inside of a long coat, behind the legs. */
export function CoatBack({ g, w }) { const t = topOf(w), x = wideAt(g, t); return t.hem > 320 ? <Cel w={3.5} c={dark(w.c) ? '#0d0a13' : mix3(w.c)} dx={0} dy={0} d={pair([[x(200) - 4, 200], [x(292) - 4, 292], [x(t.hem) - 5, t.hem - 7]])} /> : null }
const mix3 = hex => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * .55).toString(16).padStart(2, '0')).join('')
/** A bow, its knot at x y. */
const Bow = ({ x = 0, y, k = 1, c, drop = 30 }) => <Cel w={2.6} c={c} dx={-.8} dy={-.8} d={[
  O([[x - 4 * k, y], [x - 20 * k, y - 11 * k], [x - 25 * k, y + 2 * k], [x - 20 * k, y + 12 * k], [x - 4 * k, y + 3]]), O([[x + 4 * k, y], [x + 20 * k, y - 11 * k], [x + 25 * k, y + 2 * k], [x + 20 * k, y + 12 * k], [x + 4 * k, y + 3]]),
  ...(drop ? [O([[x - 3, y + 2], [x - 14 * k, y + drop], [x - 5 * k, y + drop + 3], [x + 2, y + 4]]), O([[x + 3, y + 2], [x + 14 * k, y + drop], [x + 5 * k, y + drop + 3], [x - 2, y + 4]])] : []), O([[x - 6 * k, y - 5 * k], [x + 6 * k, y - 5 * k]], [[x + 6 * k, y + 6 * k], [x - 6 * k, y + 6 * k]])]} />

export function Top({ g, w }) {
  const t = topOf(w), [defs, fill, print] = useCloth(w, 1, t.hem > 276 || !t.hem ? 288 : t.hem), { w: woman, f, s, sh, aw, ch, be, hi, nk, trap } = g, fold = w.k
  const hang = hangOf(g, t), hem = t.hem || 276, sleeved = !!t.sleeve, slope = 97 - trap * .8, base = { w: 3.5, c: fill, p: t.says ? undefined : print, dx: -3, dy: 0 }
  const low = [...[156, 180, 200, 220, 240, 260, 276, 300].filter(y => y < hem - 8), hem].map(y => [hang(y), y])
  const side = (k, pts) => pts.map(([x, y]) => [k * x, y])

  if (t.one) {   // one shoulder bare: a tunic or a strongman's pelt
    const a = woman ? 126 : 150, neck = woman ? [[ch * .6, 124], [0, 116], [-nk - 3, 99 - trap * .4]] : [[ch * .5, 138], [0, 122], [-nk - 3, 99 - trap * .4]]
    const rag = Array.from({ length: 11 }, (_, i) => [mix(-hang(hem), hang(hem), i / 10), hem + (i % 2 ? 12 : 0)]), lows = low.filter(([, y]) => y >= 156)
    return <Cel {...base} d={O([[-sh * .7, 101], [-sh * .68, 126], [-ch - 1, 146], ...side(-1, lows)], t.hem < 300 ? rag : [[-hang(hem), hem], [0, hem + 7], [hang(hem), hem]], [...lows].reverse().concat([[ch + 1, a]]), [[ch + 1, a], ...neck], [[-nk - 3, 99 - trap * .4], [-sh * .7, 101]])}>{defs}
      {t.hem > 300 ? <>{[-.7, -.35, 0, .35, .7].map(x => <B key={x} p={[[x * hang(240), 244], [x * hang(290) * 1.03, 290], [x * hang(hem) * 1.1, hem]]} w={3.4} c={fold} />)}{[-.5, -.1, .3].map(x => <B key={x} p={[[-sh * .6, 112], [x * ch * .7, 160], [x * ch * 1.1, 214]]} w={3} c={fold} />)}<Band y={222} h={11} c={w.a} /><Band y={hem - 8} h={4} c={w.a} /></>
        : <Ink c={w.a} d={circles([[-sh * .6, 108, 6]])} />}</Cel>
  }
  if (t.bandeau) return <Cel {...base} d={O([[-X0(g, 136), 134], [0, 130], [X0(g, 136), 134]], low, side(-1, [...low].reverse()))}>{defs}
    <Band y={140} h={3} c={w.a} /><Band y={167} h={3.5} c={w.a} />{both(k => <B p={[[k * ch * .9, 150], [k * ch * .55, 162], [k * 4, 156]]} w={3} c={fold} />)}<B p={[[0, 134], [1, 152], [0, 174]]} w={4} c={fold} /></Cel>
  if (t.open) {   // the chest stays bare, as the wrestlers of Mongolia wear it
    const edge = [[ch * .74, 196], [ch * .6, 150], [nk + 10, 110], [nk + 3, slope]]
    return <>{both(k => <Cel {...base} d={O(side(k, [[nk + 4, slope], [mix(nk, sh, .5), 99 - trap * .55], [sh - aw * .7, 104], [ch + 2, 142], [hang(176), 176], [hang(196), 196]]), side(k, edge))}>{k < 0 && defs}<L p={side(k, [[ch * .8, 194], [ch * .66, 150], [nk + 14, 112]]).map(sway)} w={6} c={w.a} /></Cel>)}
      <Line d={'M' + [[-ch * .78, 190], [-8, 203], [0, 200], [8, 203], [ch * .78, 190]].map(sway).map(at).join('L')} strokeWidth="6" /><Line d={'M' + [[-ch * .78, 190], [-8, 203], [0, 200], [8, 203], [ch * .78, 190]].map(sway).map(at).join('L')} c={w.a} strokeWidth="3.200" /></>
  }

  if (t.coat) {   // open down the front; under it a woman wears a wrap of cotton, as does the boss of the school gang
    const wd = wideAt(g, t), ys = [156, 180, 200, 220, 240, 260, 276, 300, 340].filter(y => y < hem - 8).concat(hem), cap = t.sleeve === 'cap'
    const shoulder = cap ? [[sh - aw * .95, 102], [sh - aw * 1.25, 126], [ch * .96, 152]] : [[sh - aw * .7, 104], [ch + 2, 142]], inn = y => mix(nk + 3, ch * .52, step(96, 190, y))
    const edge = [[inn(hem) + (hem > 320 ? 6 : 0), hem], [inn(276), Math.min(276, hem - 4)], [inn(190), 190], [inn(140), 140], [nk + 3, slope]]
    const wrap = woman ? [134, 178] : t.studs ? [204, 262] : null, X1 = y => g.X(y) + 1.5
    return <>{wrap && <Cel w={3} c={WRAP} dx={-2} dy={0} d={pair([[X1(wrap[0]), wrap[0]], [X1((wrap[0] + wrap[1]) / 2), (wrap[0] + wrap[1]) / 2], [X1(wrap[1]), wrap[1]]])}>{Array.from({ length: Math.floor((wrap[1] - wrap[0]) / 9) }, (_, i) => <B key={i} p={[[-ch, wrap[0] + 7 + i * 9], [0, wrap[0] + 10 + i * 9 + (i % 2 ? 4 : -3)], [ch, wrap[0] + 7 + i * 9]]} w={2} />)}</Cel>}
      {both(k => <Cel {...base} dx={-2} d={O(side(k, [[nk + 4, slope], [mix(nk, sh, .5), 99 - trap * .55], ...shoulder]), side(k, ys.slice(cap ? 1 : 0).map(y => [wd(y), y])), side(k, edge))}>{k < 0 && defs}
        {!t.studs && <L peak={.5} w={t.hem > 320 ? 12 : 7} c={w.a} p={side(k, [...edge].reverse().map(([x, y]) => [x + 2, y])).map(sway)} />}
        {t.studs && k > 0 && <Ink c={w.a} d={circles([128, 158, 188, 218, 248].map(y => [...sway([inn(y) + 9, y]), 3.8]))} />}
        {t.studs && k < 0 && <Ink c={w.a} d={circles([[...sway([-ch * .78, 138]), 3], [...sway([-ch * .78, 146]), 3]])} />}
        {hem > 320 && <B p={[[k * mix(inn(300), wd(300), .6), 290], [k * mix(inn(300), wd(330), .66), 330], [k * mix(inn(300), wd(hem), .72), hem]]} w={4} c={fold} />}
        <B p={[[k * (ch + 2), 158], [k * ch * .82, 168], [k * ch * .66, 167]]} w={3} c={fold} /></Cel>)}
      {t.stand && both(k => <Cel w={2.6} c={w.c} dx={-.8} dy={-.8} d={O(side(k, [[nk + 7, slope], [nk + 3, 82]]), side(k, [[nk + 3, 82], [nk * .62, 92]]), side(k, [[nk * .62, 92], [nk * .8, 108], [nk + 7, slope + 4]]))} />)}</>
  }

  const strap = woman ? .5 : t.deep ? .46 : t.edge ? .64 : .56
  const shirt = t.high ? [[nk + 3, 88], [sh * .5, 101 - trap * .3], [sh * .5 - 4, 126], [ch - 1, 143], ...low]
    : t.sleeve === 'cap' ? [[nk + 5, slope], [mix(nk, sh, .5), 99 - trap * .55], [sh - aw * .95, 102], [sh - aw * 1.25, 126], [ch * .96, 152], ...low.slice(1)]
      : sleeved ? [[nk + 5, slope], [mix(nk, sh, .5), 99 - trap * .55], [sh - aw * .7, 104], [ch + 2, 142], ...low]
        : [[sh * strap, 101 - trap * .3], [sh * strap - 3, 126], [ch * (t.deep ? .84 : 1) - 1, woman ? 143 : t.deep ? 166 : 150], ...(t.deep && !woman ? low.slice(1) : low)]
  const vee = t.vee || t.cross || t.polo ? (t.polo ? 124 : woman ? 128 : 136) : 0
  const neck = t.high ? [[nk + 3, 88], [0, 92]] : sleeved ? vee ? [[nk + 5, slope], [nk * .62, 114], [0, vee]] : [[nk + 5, slope], [nk * .7, 107], [0, 111]]
    : [[sh * strap - (woman ? 8 : t.deep ? 6 : 11), 100 - trap * .3], [sh * (t.deep ? .32 : .34), 124], [0, woman ? 131 : t.deep ? 150 : 136]]
  const body = t.leotard ? [...shirt.slice(0, -1).filter(([, y]) => y < 262), [hang(258), 258], [hi * .62, 290], [9, 309], [0, 310]] : shirt
  const collar = (up, c) => both(k => <Cel w={2.6} c={c} dx={-.8} dy={-.8} d={O(side(k, [[nk + 7, slope - 1], [nk + 2, up]]), side(k, [[nk + 2, up], [nk * .5, up + 12], [1, 110]]), side(k, [[1, 110], [nk * .6, 118], [nk + 7, slope + 5]]))} />)
  return <>{t.mesh && <Ink c="#17131f" d={O([[-nk - 2, slope + 2], [nk + 2, slope + 2]], [[nk + 2, slope + 2], [nk, 128], [0, 142], [-nk, 128], [-nk - 2, slope + 2]])} />}{t.mesh && [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => <g key={i}><Line d={'M' + [[i * 7 - 20, 92], [i * 7 + 20, 140]].map(sway).map(at).join('L')} c={CREAM} strokeWidth="1.300" /><Line d={'M' + [[i * 7 + 20, 92], [i * 7 - 20, 140]].map(sway).map(at).join('L')} c={CREAM} strokeWidth="1.300" /></g>)}{t.stand && collar(84, t.frogs ? w.c : t.zip ? w.a : w.c)}<Cel {...base} d={O(body, mir(body).reverse(), mir(neck), neck.slice().reverse())}>{defs}
    {(woman || (s.chest > .35 && f < .5)) && !sleeved && both(k => <B p={[[k * ch * .95, 146], [k * ch * .62, 161], [k * ch * .2, 159]]} w={woman ? 3.6 : 1 + 4 * s.chest} c={fold} />)}
    {sleeved && !t.cross && !t.stand && <B p={[...mir(neck), ...neck.slice(0, -1).reverse()].map(([x, y]) => [x * 1.08, y + 5])} w={t.edge || t.rib ? 7 : 2.6} c={t.edge || t.rib ? w.a : fold} />}
    {sleeved && <B p={[[-ch * .95, 150], [-ch * .6, 162], [-ch * .3, 160]]} w={3.4} c={fold} />}
    {t.ribs && [-.8, -.6, -.4, -.2, 0, .2, .4, .6, .8].map(x => <L key={x} peak={.5} w={2.2} c={fold} p={[[x * ch * .9, 120], [x * ch, 156], [x * hang(210), 210], [x * hang(hem), hem]].map(sway)} />)}
    {t.hood && <><L p={[[-8, 112], [-9, 128], [-7, 142]].map(sway)} w={4} c={fold} /><L p={[[8, 112], [9, 126], [8, 137]].map(sway)} w={4} c={fold} /><Line d={'M' + [[-be * .62, 262], [-be * .4, 226], [be * .4, 226], [be * .62, 262]].map(sway).map(at).join('L')} c={fold} strokeWidth="2.6" /></>}
    {t.rib && <><Band y={264} h={20} c={w.a} /><L p={[[0, 116], [1, 126], [0, 134]].map(sway)} w={7} c={w.a} /></>}
    {t.zip && <><Line d={'M' + [[0, 110], [0, t.zip]].map(sway).map(at).join('L')} c={w.a} strokeWidth="4" /><Line d={'M' + [[0, 110], [0, t.zip]].map(sway).map(at).join('L')} strokeWidth="1.400" strokeDasharray="2.500 2.500" /></>}
    {t.panels && both(k => <L peak={.5} w={4} c={w.a} p={side(k, [[sh * .7, 108], [ch * .78, 150], [ch * .66, 200], [hi * .86, 272]]).map(sway)} />)}
    {t.polo && <><Line d={'M' + [[1, 122], [1, 150]].map(sway).map(at).join('L')} c={fold} strokeWidth="2.200" /><Ink c={w.a} d={circles([[6, 130, 2], [6, 142, 2]])} /></>}
    {t.number && <Text x={0} y={214} size={w.cut === 'gridiron' ? 66 : 58} c={w.p} k={w.c}>{num(w)}</Text>}
    {t.says && sloganOf(w.print).map((l, i) => <Text key={i} x={0} y={197 + i * 25} size={23} w={Math.min(ch * 1.3, l.length * 13)} c={w.p}>{l}</Text>)}
    {t.crest && <><Ink c={w.a} d={O([[-sh, 112], [0, 168], [sh, 112]], [[sh, 126], [0, 186], [-sh, 126]])} /><Ink c={w.p} d={circles([[...sway([0, 166]), 17]])} /><Ink c={INK} d={[[-9, 7, 5, 18], [4, 7, 5, 18], [-14, -2, 28, 4]].map(([x, h, a, b], i) => { const [q, y] = sway([0, 166]), v = i < 2 ? y - 9 : y - 2; return `M${q + x} ${v}h${a}v${b}h${-a}Z` }).join('')} /></>}
    {t.plates && <>{both(k => <L peak={.5} w={5} c={w.p} p={side(k, [[sh * .34, 104], [ch * .5, 150], [ch * .36, 184]]).map(sway)} />)}<Ink c={w.a} d={O([[-150, 188], [0, 196], [150, 188]], [[150, 260], [-150, 260]])} />{[204, 216, 228, 240].map(y => <B key={y} p={[[-ch, y - 4], [0, y + 2], [ch, y - 4]]} w={3} />)}</>}
    {t.core && <><Ink c={w.a} d={circles([[...sway([0, 158]), 13]])} /><Ink c="#22e6ff" d={circles([[...sway([0, 158]), 7.5]])} />{both(k => <><Ink c={w.a} d={O(side(k, [[sh * .36, 112], [ch * .86, 120]]), side(k, [[ch * .8, 134], [sh * .4, 128]]))} /><L peak={.5} w={3} p={side(k, [[14, 160], [ch * .6, 166], [ch * .7, 200]]).map(sway)} /></>)}</>}
    {t.rips && [[-.5, 182, 20], [.45, 206, 16], [-.2, 232, 14]].map(([x, y, r]) => <g key={y}><Ink d={O([[x * ch - r - 3, y], [x * ch, y - 7], [x * ch + r + 3, y + 2]], [[x * ch + r + 3, y + 2], [x * ch + 2, y + 8], [x * ch - r - 3, y]])} /><Ink c={CREAM} d={O([[x * ch - r + 2, y], [x * ch, y - 3], [x * ch + r, y + 2]], [[x * ch + r, y + 2], [x * ch + 2, y + 5.5], [x * ch - r + 2, y]])} /></g>)}
    {t.star && <Ink c={w.a} d={star(...sway([0, 176]), 26)} />}
    {t.sailor && <>{both(k => <Ink c={w.p} d={O(side(k, [[nk + 3, slope - 2], [sh * .66, 103], [sh * .6, 124]]), side(k, [[sh * .6, 124], [ch * .34, 146], [0, 156]]), side(k, [[0, 138], [nk + 3, slope - 2]]))} />)}{both(k => <L w={2.4} c={w.c} p={side(k, [[sh * .55, 112], [sh * .5, 124], [ch * .3, 140], [3, 149]]).map(sway)} />)}<Ink c={RED} d={O([[-5, 148], [5, 148]], [[5, 148], [13, 184]], [[13, 184], [1, 176], [-11, 186]], [[-11, 186], [-5, 148]])} /></>}
    {t.buttons && <><Line d={'M' + [[0, 112], [0, hem]].map(sway).map(at).join('L')} c={fold} strokeWidth="2" /><Ink c={w.a} d={circles([126, 156, 186, 216, 246].map(y => [sway([0, y])[0] + 5, y, 3]))} />{both(k => <Line d={'M' + side(k, [[be * .28, 236], [be * .28, 264], [be * .8, 264], [be * .8, 236], [be * .28, 236]]).map(sway).map(at).join('L')} c={fold} strokeWidth="2.200" />)}</>}
    {t.frogs && <><Line d={'M' + [[0, 112], [0, hem]].map(sway).map(at).join('L')} c={fold} strokeWidth="2" />{[124, 150, 176, 202, 228, 254].map(y => <Line key={y} d={'M' + [[-15, y], [15, y]].map(sway).map(at).join('L')} c={w.a} strokeWidth="4" />)}<Ink c={w.a} d={circles([124, 150, 176, 202, 228, 254].map(y => [sway([0, y])[0], y, 3.6]))} /></>}
    {t.cross && <><L peak={.5} w={9} c={w.p} p={[[nk + 3, slope - 2], [nk * .5, 122], [-ch * .5, 190], [-hang(226) * .6, 228]].map(sway)} /><L peak={.5} w={9} c={w.p} p={[[-nk - 3, slope - 2], [-nk * .6, 118], [-2, vee + 2]].map(sway)} /><B p={[[2, 236], [6, 262], [12, 298]]} w={3.4} c={fold} /></>}
    {t.knot && <><B p={[[-hang(200), 196], [-10, 214], [hi * .5, 226]]} w={4} c={fold} /><B p={[[-hang(216), 214], [-8, 224], [hi * .5, 228]]} w={3} c={fold} /></>}
    {hem < 230 ? !t.knot && <Band y={hem - 10} h={3.5} c={w.a} />
      : t.hood || t.rib || t.frogs || t.buttons || t.cross || t.says || t.number || t.knot ? null : t.plates || t.crest || t.core ? null : f > .45 ? <><B p={[[-be * .85, 238], [-be * .4, 251], [be * .4, 251], [be * .85, 238]]} w={4.5} c={fold} /><B p={[[-ch * .98, 182], [-ch * .72, 189], [-ch * .5, 187]]} w={3.5} c={fold} /></>
        : <><B p={[[-hang(205), 206], [-hang(205) * .5, 216], [-6, 214]]} w={3.6} c={fold} /><B p={[[hang(230), 226], [hang(230) * .5, 240], [hang(230) * .15, 240]]} w={3.6} c={fold} /></>}
  </Cel>
    {t.edge && !sleeved && <B p={[...mir(neck), ...neck.slice(0, -1).reverse()]} w={6} c={w.a} />}
    {t.polo && collar(90, w.a)}
    {t.bow && <><Ink c={w.p} d={O([[-nk - 6, slope], [0, 122], [nk + 6, slope]], [[nk + 14, slope + 4], [0, 140], [-nk - 14, slope + 4]])} /><Bow y={138} k={1.15} c={w.p} /></>}
    {t.cross && <><Cel w={3} c={w.a} dx={-1.4} dy={0} d={pair([[hang(222) + 1, 222], [hang(236) + 2, 236]])} /><Cel w={2.6} c={w.a} dx={-.8} dy={0} d={[O([[-4, 226], [6, 226]], [[6, 226], [22, 272], [12, 276], [-4, 234]]), O([[-6, 226], [6, 226]], [[6, 234], [-14, 282], [-24, 276], [-6, 226]]), O([[-9, 220], [10, 220]], [[10, 220], [10, 238], [-9, 238], [-9, 220]])]} /></>}
    {t.knot && <Cel w={2.8} c={fill} p={print} dx={-1} dy={-1} d={[O([[hi * .46, 222], [hi * .74, 222]], [[hi * .74, 222], [hi * .98, 276], [hi * .74, 282], [hi * .46, 222]]), O([[hi * .42, 224], [hi * .7, 224]], [[hi * .7, 224], [hi * .56, 292], [hi * .34, 284], [hi * .42, 224]])]} />}</>
}
const WRAP = '#fffaf0'
/** The shoulder plates of the armour, over the arms. */
export const Shoulders = ({ g, w }) => topOf(w)?.plates ? both(k => <Cel w={3.5} c={w.c} dx={-1.6} dy={-1.6} d={O([[k * (g.sh * .46), 102], [k * (g.sh * .8), 88], [k * (g.sh + 14), 98], [k * (g.sh + 24), 124]], [[k * (g.sh + 24), 124], [k * (g.sh - 2), 126], [k * (g.sh * .56), 118]], [[k * (g.sh * .56), 118], [k * (g.sh * .46), 102]])}><L peak={.5} w={4.5} c={w.p} p={[[k * (g.sh * .6), 112], [k * g.sh, 112], [k * (g.sh + 22), 121]].map(sway)} /></Cel>) : null
const X0 = (g, y) => g.X(y) + 1.5
const num = w => { const n = [...(w.item?.id || w.item?.name || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 89, 7) + 10; return String(n) }

/* ---- bottoms ---- */
// `end` is the hem, `ease` how loose each leg hangs at a height, [y, px] pairs.
const LOOSE = {
  shortshorts: { end: 318, ease: [[300, 6], [318, 9]], slit: 1 }, basket: { end: 388, ease: [[300, 7], [388, 17]], sides: 1 }, bike: { end: 352, ease: [[300, 1.2], [352, 1.5]], cuff: 1, side: 1 }, capri: { end: 444, ease: [[300, 1.2], [444, 1.2]], side: 1, cuff: 1 },
  twoinone: { end: 326, ease: [[300, 7], [326, 12]], slit: 1, under: 350, liner: 1 }, layered: { end: 330, ease: [[300, 6], [330, 9]], under: 446 }, trackpants: { end: 502, ease: [[300, 5], [396, 8], [440, 9], [502, 11]], sides: 1 }, coverlegs: { end: 502, ease: [[300, 6], [396, 9], [440, 10], [502, 11]] }, baggy: { end: 496, ease: [[300, 8], [350, 16], [400, 21], [450, 20], [484, 8], [496, 4]], rib: 1 },
  parachute: { end: 498, ease: [[300, 9], [360, 15], [430, 18], [480, 15], [498, 7]], rib: 1, pocket: 1, kneeseam: 1 }, cargo: { end: 504, ease: [[300, 6], [380, 11], [440, 14], [504, 14]], pocket: 1 },
  breeches: { end: 406, ease: [[300, 4], [360, 5], [406, 2]], rib: 1, studs: 1 }, kneepants: { end: 416, ease: [[300, 4], [416, 3]], rib: 1 }, flare: { end: 506, ease: [[300, 1.2], [396, 2], [440, 8], [506, 19]] }, bloomers: { end: 412, ease: [[300, 14], [350, 22], [390, 20], [412, 3]], rib: 1, folds: 1 },
  thai: { end: 336, ease: [[300, 9], [336, 16]], band: 1, hem: 10, slit: 1 }, abada: { end: 502, ease: [[300, 5], [400, 7], [502, 9]], cord: 1 }, satba: { end: 322, ease: [[300, 5], [322, 6]], sash: 1 },
  gipants: { end: 494, ease: [[300, 6], [400, 11], [494, 12]] }, herotights: { end: 496, ease: [[300, 1.2], [496, 1.2]], side: 1, brief: 1 }, shinwrap: { end: 502, ease: [[300, 6], [392, 11], [428, 3], [502, 2.5]], wrapped: 1 }, rolled: { end: 372, ease: [[300, 7], [372, 12]], roll: 1, waistsash: 1 },
  board: { end: 378, ease: [[300, 6], [378, 13]], slit: 1, badge: 1 }, posingshorts: { end: 322, ease: [[300, 1.2], [322, 1.5]], badge: 1 },
  bontan: { end: 502, ease: [[300, 9], [390, 17], [460, 14], [492, 4], [502, 3]], chain: 1 }, tassets: { end: 498, ease: [[300, 1.2], [498, 1.2]], tassets: 1 }, trunks: { end: 356, ease: [[300, 8], [356, 17]], band: 1, sides: 1, hem: 9 }, pilotlegs: { end: 500, ease: [[300, 1.6], [500, 1.6]], side: 1, kneepad: 1, holster: 1 },
}
const SKIRTS = { skort: [334, 15, 7], kilt: [376, 20, 9], hakama: [500, 34, 9], sampin: [366, 8, 0], ribbonskirt: [336, 30, 7] }
const lerp = (pts, y) => { const i = pts.findIndex(p => p[0] >= y); if (i <= 0) return pts[i < 0 ? pts.length - 1 : 0][1]; const a = pts[i - 1], b = pts[i]; return mix(a[1], b[1], (y - a[0]) / (b[0] - a[0])) }
/** Whether socks, knee sleeves and tall boots show over it, or go under. */
export const covers = w => !!w && (['cuffed', 'hakama'].includes(w.cut) || (LOOSE[w.cut]?.end > 480))

export function Bottom({ g, w }) {
  const { X, hi, th, kn, calf, legX, foot, lx, lw } = g, cut = w.cut, L0 = LOOSE[cut], skirt = SKIRTS[cut], [defs, fill, print] = useCloth(w, 1, L0?.end || skirt?.[0] || 490), seam = w.k
  const waist = (lo = 309) => pair([[X(256) + 1.5, 256], [hi + 2, 270], [Math.max(hi + 3, legX + th + (L0 ? lerp(L0.ease, 300) : 5) - 2), lo - 13], [legX, lo - 3], [0, lo]])
  const legs = (end, ease) => [-1, 1].map(k => O(g.bone(k, [[legX, 280, th * .9, th * .9], ...[302, 330, 362, 398, 412, 436, 458, 480].filter(y => y < end - 8).concat(end).map(y => [lx(y), y, lw(y) + lerp(ease, y), lw(y) + lerp(ease, y) * .6])])))
  const belt = <Ink d={O([[-150, 267], [150, 267]], [[150, 270], [-150, 270]])} c={w.a} />
  const fly = y => <B p={[[0, 272], [2, 296], [0, y]]} w={3.4} c={seam} />
  const pocket = g.pocket(1) && <B p={[[hi * .55, 276], [hi * .8, 284], [hi + 2, 288]]} w={3.4} c={seam} />

  if (skirt) {
    const [end, flare, folds] = skirt, W = Math.max(hi + 3, legX + th + 2), n = cut === 'hakama' ? [-.86, -.55, -.2, .2, .55, .86] : [-.75, -.5, -.25, 0, .25, .5, .75]
    return <>{cut === 'sampin' && <Cel w={3.5} c={INK} dx={-2.4} dy={0} d={legs(502, [[300, 4], [502, 8]])} />}<Cel w={3.5} c={fill} p={print} dx={-2.4} dy={0} d={O([[-X(256) - 1.5, 256], [-W, 288], [-W - flare, end]], [[-W - flare, end], [0, end + 8], [W + flare, end]], [[W + flare, end], [W, 288], [X(256) + 1.5, 256]])}>{defs}
      {folds > 0 && w.print !== 'pleats' && n.map(x => <B key={x} p={[[x * W * .8, 272], [x * W, (272 + end) / 2], [x * (W + flare), end + 6]]} w={3} c={seam} />)}
      {cut === 'hakama' && <B p={[[0, 300], [1, 400], [0, 508]]} w={8} c={INK} />}
      {cut === 'sampin' && <><B p={[[-W, 262], [W * .3, 320], [W * .5, 374]]} w={6} c={w.a} /><Ink c={w.a} d={O([[-W - 20, end - 8], [0, end], [W + 20, end - 8]], [[W + 20, end - 3], [0, end + 5], [-W - 20, end - 3]])} /></>}
      <Band y={cut === 'hakama' ? 256 : 262} h={cut === 'kilt' || cut === 'hakama' ? 11 : 4} c={w.a} />{cut === 'ribbonskirt' && <Ink c={w.p} d={O([[-W - 50, end - 14], [0, end - 6], [W + 50, end - 14]], [[W + 50, end - 8], [0, end], [-W - 50, end - 8]])} />}</Cel>
      {w.print === 'plaid' && cut === 'kilt' && <Cel w={2.8} c="#7a4a26" dx={-.8} dy={-.8} d={O([[-13, 292], [0, 288], [13, 292]], [[13, 292], [15, 312], [0, 322], [-15, 312], [-13, 292]])}><Ink c={w.a} d={O([[-20, 298], [20, 298]], [[20, 302], [-20, 302]])} />{[-6, 0, 6].map(x => <Ink key={x} c={CREAM} d={circles([[x + 5, 311, 2.4]])} />)}</Cel>}</>
  }
  const badge = <><Ink c={CREAM} d={circles([[...sway([-hi * .62, 287]), 11]])} /><text x={sway([-hi * .62, 287])[0]} y={sway([-hi * .62, 287])[1] + 4.5} textAnchor="middle" fontSize="13" className="medal-div" fill={INK}>{num(w)}</text></>
  if (cut === 'posing') return <Cel w={3.5} c={fill} p={print} dx={-2.4} dy={0} d={pair([[X(262) + 1.5, 262], [hi + 2, 272], [hi + 1, 285], [legX * .8, 304], [6, 316], [0, 317]])}>{defs}<Band y={266} h={3} c={w.a} /><B p={[[-hi, 280], [-hi * .5, 298], [-6, 311]]} w={2.6} c={seam} /><B p={[[hi, 280], [hi * .5, 298], [6, 311]]} w={2.6} c={seam} /></Cel>
  if (cut === 'loin' || cut === 'mawashi') {
    const big = cut === 'mawashi', brief = pair([[X(big ? 244 : 256) + 1.5, big ? 244 : 256], [hi + 2, 270], [hi + 1, big ? 290 : 282], [legX * .8, 304], [6, 316], [0, 317]])
    return <><Cel w={3.5} c={fill} p={print} dx={-2.4} dy={0} d={brief}>{defs}{big ? [252, 261, 270, 279].map(y => <B key={y} p={[[-hi - 4, y], [0, y + 5], [hi + 4, y]]} w={2.2} c={w.p} />) : <><Band y={264} h={4} c={w.a} /><B p={[[-hi, 276], [-hi * .5, 296], [-6, 310]]} w={3} c={seam} /><B p={[[hi, 276], [hi * .5, 296], [6, 310]]} w={3} c={seam} /></>}</Cel>
      {big ? [-34, -24, -14, 14, 24, 34].map(x => <Line key={x} d={'M' + [[x * hi / 48, 290], [x * hi / 46, 334]].map(sway).map(at).join('L')} c={w.a} strokeWidth="3.400" />) : null}
      <Cel w={2.8} c={fill} p={print} dx={-1} dy={0} d={O([[-13, 262], [13, 262]], [[13, 262], [15, 320], [14, big ? 322 : 356]], [[14, big ? 322 : 356], [0, big ? 326 : 360], [-15, big ? 322 : 355]], [[-15, big ? 322 : 355], [-14, 310], [-13, 262]])}><B p={[[-3, 270], [-4, 305], [-3, 350]]} w={3} c={seam} />{!big && <><Band y={342} h={3} c={w.a} x={30} /><Band y={348} h={3} c={w.a} x={30} /></>}</Cel></>
  }
  if (!L0) {   // gym shorts, joggers and tights: the three cuts of the free wardrobe
    const tight = cut === 'tights', short = cut === 'gymshorts', q = tight ? 1.2 : 5
    const leg = k => g.bone(k, [[legX, 280, th * .9, th * .9], [legX, 302, th + q, th + q], [mix(legX, foot, short ? .3 : .5), 336, mix(th, kn, .26) + q + (short ? 2 : 0), mix(th, kn, .26) + q],
      ...(short ? [] : [[foot - 1, 396, kn + q + 1, kn + q + 1], [foot + 1, 438, calf + q, calf * .94 + q], [foot, 486, calf * .5 + q + 1, calf * .5 + q + 1], [foot, 496, calf * .5 + q * .4 + 1, calf * .5 + q * .4 + 1]])])
    return <Cel w={3.5} c={fill} p={print} dx={-2.4} dy={0} d={[O(leg(-1)), O(leg(1)), pair([[X(256) + 1.5, 256], [hi + 2, 270], [Math.max(hi + 3, legX + th + q - 2), 296], [legX, 306], [0, 309]])]}>{defs}{belt}{fly(short ? 322 : tight ? 306 : 330)}
      {both(k => <>{short && <B p={[[k * hi * .9, 300], [k * hi * .97, 318], [k * hi * .94, 336]]} w={3.6} c={seam} />}
        {cut === 'cuffed' && <><B p={[[k * (foot - kn), 394], [k * foot, 402], [k * (foot + kn), 395]]} w={4} c={seam} /><Ink d={O([[k * (foot - 40), 484], [k * (foot + 40), 484]], [[k * (foot + 40), 487], [k * (foot - 40), 487]])} c={seam} /></>}
        {tight && <B p={[[k * hi * .92, 296], [k * hi * .88, 330], [k * (foot + kn * .5), 392], [k * (foot + calf * .7), 440]]} w={3.4} c={w.item ? w.a : CREAM} />}</>)}{pocket}</Cel>
  }
  const { end, ease } = L0, outer = (k, y, d = 0) => k * (lx(y) + lw(y) + lerp(ease, y) - d), rule = [300, 340, 380, 420, 460, 490].filter(y => y < end - 10).concat(end)
  const across = (k, y, h, c) => <Ink key={y} c={c} d={O([[k * (lx(y) - 46), y], [k * (lx(y) + 46), y]], [[k * (lx(y) + 46), y + h], [k * (lx(y) - 46), y + h]])} />
  return <>{L0.under && <Cel w={3.5} c={L0.liner && w.a !== RED ? w.a : w.c === INK ? '#4d4855' : INK} dx={-2.4} dy={0} d={legs(L0.under, [[300, 1], [446, 1]])}>{!L0.liner && both(k => <B p={[[k * (foot + 1), 340], [k * (foot + kn * .5), 392], [k * (foot + calf * .6), 436]]} w={3} c={CREAM} />)}</Cel>}
    <Cel w={3.5} c={fill} p={print} dx={-2.4} dy={0} d={[...legs(end, ease), waist()]}>{defs}{belt}{fly(Math.min(end, 326))}
      {both(k => <>
        {L0.sides && Array.from({ length: L0.sides + 1 }, (_, i) => <L key={i} peak={.5} w={4.4} c={w.a} p={rule.map(y => [outer(k, y, 5 + i * 7), y]).map(sway)} />)}
        {L0.side && <L peak={.4} w={3.6} c={w.a} p={rule.map(y => [outer(k, y, 7), y]).map(sway)} />}
        {L0.slit && <Ink c={w.a} d={O([[outer(k, end - 26, 3), end - 26], [outer(k, end, 13), end + 2]], [[outer(k, end, -6), end + 2], [outer(k, end - 26, -6), end - 26]])} />}
        {L0.hem && across(k, end - L0.hem, 8, w.a)}{L0.cuff && across(k, end - 6, 3, w.a)}
        {L0.rib && <>{across(k, end - 9, 2.6, seam)}{L0.studs && <Ink c={w.a} d={circles([376, 386, 396].map(y => [...sway([outer(k, y, 5), y]), 2.4]))} />}</>}
        {L0.wrapped && [432, 443, 454, 465, 476, 487, 498].map((y, i) => <g key={y}>{across(k, y, 11.5, w.p)}<B p={[[k * (lx(y) - 24), y + (i % 2 ? 2 : -3)], [k * lx(y), y], [k * (lx(y) + 24), y + (i % 2 ? -3 : 2)]]} w={2.4} /></g>)}
        {L0.roll && <>{across(k, end - 13, 13, w.p)}{across(k, end - 13, 2.4, INK)}</>}
        {L0.folds && [-.5, 0, .5].map(x => <B key={x} p={[[k * (legX + x * th), 300], [k * (legX + x * th * 1.5), 350], [k * (foot + x * kn), 402]]} w={3} c={seam} />)}
        {L0.kneeseam && <><B p={[[k * (lx(390) - lw(390) - 12), 386], [k * lx(390), 394], [k * (lx(390) + lw(390) + 12), 384]]} w={3} c={seam} /><B p={[[k * (lx(420) - lw(420) - 12), 420], [k * lx(420), 414], [k * (lx(420) + lw(420) + 12), 422]]} w={3} c={seam} /></>}
        {L0.pocket && <Cel w={2.6} c={fill} p={print} dx={-.6} dy={-.8} d={O([[outer(k, 340, 20), 340], [outer(k, 340, -1), 338]], [[outer(k, 340, -1), 338], [outer(k, 378, -2), 376], [outer(k, 378, 20), 378]], [[outer(k, 378, 20), 378], [outer(k, 340, 20), 340]])}><Ink c={w.a} d={O([[outer(k, 350, 30), 349], [outer(k, 350, -8), 347]], [[outer(k, 350, -8), 350], [outer(k, 350, 30), 352]])} /></Cel>}
        {end > 420 && !L0.kneeseam && !L0.side && <B p={[[k * (lx(396) - lw(396) - 4), 394], [k * lx(400), 402], [k * (lx(396) + lw(396) * .4), 398]]} w={3.4} c={seam} />}
        {end < 400 && end > 320 && !L0.side && <B p={[[k * (legX - th * .4), 306], [k * (legX - th * .3), 322], [k * lx(end), end - 8]]} w={3} c={seam} />}</>)}
      {L0.band && <><Ink c={w.a} d={O([[-150, 250], [150, 250]], [[150, 270], [-150, 270]])} /><Band y={258} h={4} c={w.c} /></>}{L0.badge && badge}{pocket}</Cel>
    {L0.cord && <><Line d={'M' + [[-hi, 264], [0, 269], [hi, 264]].map(sway).map(at).join('L')} strokeWidth="8" /><Line d={'M' + [[-hi, 264], [0, 269], [hi, 264]].map(sway).map(at).join('L')} c={w.a} strokeWidth="5" />{[[14, 340], [26, 326]].map(([x, y]) => <g key={x}><Line d={'M' + [[10, 268], [x, 300], [x + 2, y]].map(sway).map(at).join('L')} strokeWidth="7" /><Line d={'M' + [[10, 268], [x, 300], [x + 2, y]].map(sway).map(at).join('L')} c={w.a} strokeWidth="4" /></g>)}</>}
    {L0.brief && <Cel w={3} c={w.a} dx={-2} dy={0} d={pair([[X(258) + 2, 258], [hi + 3, 270], [hi + 3, 284], [legX * .9, 302], [7, 316], [0, 317]])}><Band y={262} h={9} c={w.p} /></Cel>}
    {L0.tassets && <>{both(k => <Cel w={3.2} c={w.p} dx={-1.6} dy={-.8} d={O([[k * hi * .42, 262], [k * (hi + 6), 256]], [[k * (hi + 6), 256], [k * (hi + 15), 318]], [[k * (hi + 15), 318], [k * hi * .62, 326]], [[k * hi * .62, 326], [k * hi * .42, 262]])}><L peak={.5} w={4.5} c={w.a} p={[[k * hi * .6, 312], [k * hi, 311], [k * (hi + 16), 304]].map(sway)} /></Cel>)}<Cel w={3} c={w.p} dx={-1} dy={-.6} d={O([[-14, 264], [14, 264]], [[14, 264], [12, 318], [0, 332], [-12, 318], [-14, 264]])}><L peak={.5} w={4.5} c={w.a} p={[[-14, 306], [0, 314], [14, 306]].map(sway)} /></Cel><Cel w={3} c={w.a} dx={-1.6} dy={0} d={pair([[X(252) + 3, 252], [hi + 4, 268]])} /></>}
    {L0.waistsash && <><Cel w={3} c={w.a} dx={-1.6} dy={-.8} d={O([[-hi * .8, 262], [-hi * .5, 264]], [[-hi * .5, 264], [-hi * .36, 318], [-hi * .6, 326]], [[-hi * .6, 326], [-hi * .9, 312], [-hi * .8, 262]])} /><Cel w={3} c={w.a} dx={-1.6} dy={0} d={pair([[X(244) + 4, 244], [hi + 5, 256], [hi + 5, 268]])}><B p={[[-hi, 252], [0, 258], [hi, 250]]} w={2.6} /><B p={[[-hi, 262], [0, 265], [hi, 259]]} w={2.2} /></Cel></>}
    {L0.chain && <Line d={'M' + [[hi * .3, 272], [hi * .5, 300], [hi * .85, 304], [hi + 4, 280]].map(sway).map(at).join('L')} c={w.a} strokeWidth="3.600" strokeDasharray="1 5.500" />}
    {L0.kneepad && both(k => <Cel w={2.8} c={w.a} dx={-1} dy={-1} d={O([[k * (lx(384) - lw(384) * .7), 380], [k * lx(380), 374], [k * (lx(384) + lw(384) * .7), 380]], [[k * (lx(384) + lw(384) * .7), 380], [k * (lx(410) + lw(410) * .6), 410], [k * lx(416), 418], [k * (lx(410) - lw(410) * .6), 410]], [[k * (lx(410) - lw(410) * .6), 410], [k * (lx(384) - lw(384) * .7), 380]])} />)}
    {L0.holster && <Cel w={2.8} c={w.p} dx={-1.6} dy={0} d={pair([[X(254) + 3, 254], [hi + 4, 268]])}><Ink c={w.a} d={O([[-9, 250], [9, 250]], [[9, 274], [-9, 274]])} /></Cel>}
    {L0.sash && <><Cel w={3} c={w.p} dx={-1.6} dy={0} d={pair([[X(246) + 2, 246], [hi + 4, 264]])}><B p={[[-hi, 254], [0, 259], [hi, 254]]} w={2.4} /></Cel><Cel w={3} c={w.p} dx={-1} dy={0} d={O([[-legX - th - 6, 304], [-legX, 312], [-legX + th + 3, 308]], [[-legX + th + 3, 322], [-legX, 327], [-legX - th - 6, 319]])} /><Cel w={3} c={w.p} dx={-1} dy={0} d={O([[-hi + 2, 260], [-hi + 16, 262]], [[-hi + 16, 262], [-legX + 2, 314], [-legX - 12, 314], [-hi + 2, 260]])} /></>}</>
}
