// A gym rank's medal, drawn like an anime cel: ink outline, two flat tones and a hard highlight. A
// lift's medal is the kit it is done with, breaking out of a round frame, under the kilos it has
// opened (lib/weight-notch.ts); a muscle group's is that muscle lit up on a shield; a plate milestone's is two fists
// on the loaded bar; the overall one is a calibrated steel plate. The iron
// gets heavier with the tier, and the aura grows from nothing (Wood) and a wisp (Iron) to a blaze
// with lightning (Challenger). All drawn here; the muscles are the body map's (lib/body-geometry.js).
import { useEffect, useId, useState } from 'react'
import { GROUP_SLUGS, GROUP_VIEW, PLATES_BY_TIER, auraOf, auraPath, boltPoints } from '../lib/emblems.ts'
import { fmtNum } from '../lib/format.ts'

export const INK = '#160d2b'

// Per tier: `metal` highlight, flat and shadow tone; `aura` outer, middle and core of the flame.
export const LOOK = {
  wood: { metal: ['#ecd6ad', '#b58f5e', '#74572f'], aura: ['#74572f', '#b58f5e', '#ecd6ad'] },
  iron: { metal: ['#c9c3cf', '#8d8697', '#5a5366'], aura: ['#6f6880', '#948da3', '#c9c3cf'] },
  bronze: { metal: ['#ffcf9a', '#d07f3f', '#8a4620'], aura: ['#a8501f', '#ee9148', '#ffd9a8'] },
  silver: { metal: ['#ffffff', '#b9c9dc', '#7488a3'], aura: ['#6d8bb5', '#a9c8ec', '#f1f8ff'] },
  gold: { metal: ['#fff3a6', '#ffc02e', '#d47a08'], aura: ['#f08a00', '#ffc928', '#fff7b8'] },
  platinum: { metal: ['#d9fff6', '#4fd8c4', '#168c8c'], aura: ['#0f9aa0', '#45e3cf', '#dcfff7'] },
  emerald: { metal: ['#dbffd9', '#37d67a', '#0f8a4f'], aura: ['#079a55', '#41ea85', '#e2ffd9'] },
  sapphire: { metal: ['#d3e2ff', '#4a7dff', '#1f3fc0'], aura: ['#1c3fd8', '#5a93ff', '#dbe9ff'] },
  ruby: { metal: ['#ffd0dc', '#f0325c', '#980d38'], aura: ['#b80d3c', '#ff4f73', '#ffd9e2'] },
  diamond: { metal: ['#ffffff', '#a6ebff', '#5a9df0'], aura: ['#4c8cf0', '#97e6ff', '#ffffff'] },
  challenger: { metal: ['#ffe14a', '#9b3dff', '#5512b8'], aura: ['#ff2d55', '#ff9a1f', '#fff6a0'] },
}
const TIER_KEYS = Object.keys(LOOK)

const CX = 140
const ink = w => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round' })

/** The fire, a wisp on Iron and a blaze on Challenger; three drawings of it when it burns (`show`), shown in turn like cels. */
function Aura({ look, rank, show }) {
  const { reach, spread, coats } = auraOf(rank), rx = 82 + spread, ry = 82 + spread * 0.8
  const cel = frame => [1, 0.66, 0.34].slice(0, coats).map((k, i) =>
    <path key={i} d={auraPath(CX, 110 + i * 2, rx * (1 - i * 0.025), ry * (1 - i * 0.025), reach * k, frame + i)} fill={look.aura[i]} />)
  if (!show) return <g>{cel(0)}</g>
  return <>{[0, 1, 2].map(i => <g key={i} className="cel" style={{ animationDelay: `${i * 0.12}s` }}>{cel(i)}</g>)}</>
}

/** A steel bar through `d`: ink, steel, and its shadow side. */
const Steel = ({ d, w = 9 }) => <g fill="none" strokeLinecap="round" strokeLinejoin="round">
  <path d={d} stroke={INK} strokeWidth={w + 8} /><path d={d} stroke="#dfe3f2" strokeWidth={w} />
  <path d={d} stroke="#8f93b3" strokeWidth={w * 0.32} transform={`translate(0 ${w * 0.3})`} /></g>

/** One steel plate seen edge on, `h` high, standing on the bar at (x, y) and leaning with it: thin rims, a groove between. */
function Plate({ x, y, h, w, tilt = 0, look, alt }) {
  const [light, mid, dark] = look.metal
  return <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="3" fill={alt ? dark : mid} {...ink(4.5)} />
    <path d={`M${w / 2 - 3} ${-h / 2 + 4}V${h / 2 - 4}`} stroke={alt ? INK : dark} strokeWidth="3" opacity={alt ? 0.5 : 1} />
    <path d={`M${-w / 2 + 4} ${-h / 2 + 5}V${h / 2 - 14}`} stroke={alt ? mid : light} strokeWidth="3" strokeLinecap="round" />
  </g>
}

/** The clamp that closes a sleeve. */
const Clamp = ({ x, y, tilt = 0, look }) => <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
  <rect x="-6" y="-12" width="12" height="24" rx="3" fill={look.metal[0]} {...ink(4)} /><path d="M0 -12V-19" {...ink(7)} /></g>

/** A loaded bar, level: `y` its height, `from` where the plates start, `big` the plates' height. Heavier bars bend. */
function Bar({ rank, look, y, from, w = 13, big }) {
  const n = PLATES_BY_TIER[rank], bend = 3 + rank * 2.6, end = from + n * w + 14
  const d = `M${CX - end} ${y + bend}Q${CX} ${y - bend} ${CX + end} ${y + bend}`
  return <g><Steel d={d} w={8} />
    {[-1, 1].map(s => Array.from({ length: n }, (_, i) => {
      const x = from + i * w + w / 2, h = (big + rank * 1.2) * (1 - 0.6 * (i / 6) ** 1.6) - (rank === 0 ? big * 0.35 : 0)
      return <Plate key={s + '-' + i} x={CX + s * x} y={y + bend * (x / end) ** 2 * 1.4 - bend * 0.4} h={h} w={w} tilt={s * bend * 2 * x / end ** 2 * 46} look={look} alt={i % 2 === 1} />
    }))}
    {[-1, 1].map(s => <Clamp key={s} x={CX + s * (from + n * w + 7)} y={y + bend * 0.9} tilt={s * bend * 0.8} look={look} />)}
  </g>
}

/** The bar at a slant, big: pressed overhead, thrust up, or the EZ bar of a curl. */
function SlantBar({ rank, look, ez }) {
  const n = PLATES_BY_TIER[rank]
  return <g transform={`rotate(-24 ${CX} 106)`}>
    <Steel d={ez ? `M${CX - 126} 106H${CX - 34}L${CX - 20} 120L${CX - 7} 98H${CX + 7}L${CX + 20} 120L${CX + 34} 106H${CX + 126}` : `M${CX - 126} 106H${CX + 126}`} w={10} />
    {[-1, 1].map(s => Array.from({ length: n }, (_, i) =>
      <Plate key={s + '-' + i} x={CX + s * (46 + i * 13)} y={106} h={(ez ? 104 : 126) * (1 - 0.6 * (i / 6) ** 1.6) - (rank === 0 ? 40 : 0)} w={13} look={look} alt={i % 2 === 1} />))}
  </g>
}

/** Steel discs on one axle, from `x` on, `t` thick each, their right face to us: half a dumbbell. */
function Drum({ x, n, t, rx, ry, look }) {
  const [light, mid, dark] = look.metal
  // A strip of the round side between two heights, for the light on top and the shade below.
  const band = (a, b, y0, y1) => {
    const k = y => rx * Math.sqrt(1 - (y / ry) ** 2)
    return `M${a - k(y0)} ${y0}A${rx} ${ry} 0 0 0 ${a - k(y1)} ${y1}L${b - k(y1)} ${y1}A${rx} ${ry} 0 0 1 ${b - k(y0)} ${y0}Z`
  }
  const end = x + n * t
  return <g>
    {Array.from({ length: n }, (_, i) => { const a = x + i * t, b = a + t; return <g key={i}>
      <path d={`M${a} ${-ry}H${b}A${rx} ${ry} 0 0 1 ${b} ${ry}H${a}A${rx} ${ry} 0 0 1 ${a} ${-ry}Z`} fill={mid} {...ink(4.5)} />
      <path d={band(a, b, ry * 0.3, ry * 0.97)} fill={dark} /><path d={band(a, b, -ry * 0.82, -ry * 0.5)} fill={light} /></g> })}
    <ellipse cx={end} rx={rx} ry={ry} fill={mid} {...ink(5)} />
    <path d={`M${end + rx * 0.5} ${-ry * 0.8}A${rx * 0.9} ${ry * 0.9} 0 0 1 ${end - rx * 0.6} ${ry * 0.72}Q${end + rx * 0.7} ${ry * 0.3} ${end + rx * 0.5} ${-ry * 0.8}Z`} fill={dark} />
    <ellipse cx={end} rx={rx * 0.78} ry={ry * 0.8} fill="none" stroke={light} strokeWidth="2.5" />
  </g>
}

/** A dumbbell: chrome discs with a bolt through them, one more as the tiers go up; `round`, one smooth urethane head. */
function Bell({ look, rank, turn = -28, round = false }) {
  const n = round ? 1 : 1 + PLATES_BY_TIER[rank], t = round ? 34 + rank : 9, rx = 17, ry = 46 + rank, w = n * t, end = 27 + w
  return <g transform={`rotate(${turn} ${CX} 106) translate(${CX} 106) scale(${Math.min(1.08, 104 / (end + 10))})`}>
    <Drum x={-27 - w} n={n} t={t} rx={rx} ry={ry} look={look} />
    <path d="M-27 -11Q0 -17 27 -11V11Q0 17 -27 11A5 11 0 0 1 -27 -11Z" fill="#dfe3f2" {...ink(6)} />
    <path d="M-20 7Q0 12 14 7" fill="none" stroke="#8f93b3" strokeWidth="5" /><path d="M-17 -5H12M-17 0H12" stroke="#8f93b3" strokeWidth="2.5" strokeDasharray="3 3" />
    <Drum x={27} n={n} t={t} rx={rx} ry={ry} look={look} />
    {round ? <ellipse cx={end} rx={rx * 0.42} ry={ry * 0.44} fill={look.metal[0]} {...ink(4)} />
      : <><path d={`M${end} -12H${end + 9}A5 12 0 0 1 ${end + 9} 12H${end}A5 12 0 0 1 ${end} -12Z`} fill="#8f93b3" {...ink(4.5)} /><ellipse cx={end + 9} rx="5" ry="12" fill="#dfe3f2" {...ink(4)} /></>}
  </g>
}

/** A steel plate face on: a thin raised rim, a flat brushed face, a small hub. Drawn round (0, 0) with radius 86. */
function Face({ look }) {
  const [light, mid, dark] = look.metal, gem = GEMS.includes(look), sheen = look === LOOK.challenger ? '#cf9dff' : light
  const at = (r, deg) => { const a = deg * Math.PI / 180; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}` }
  const wedge = (a, b, r0, r1) => `M${at(r0, a)}L${at(r1, a)}A${r1} ${r1} 0 0 1 ${at(r1, b)}L${at(r0, b)}Z`
  return <g>
    <circle r="86" fill={gem ? mid : dark} {...ink(7)} />
    {/* A gem's rim is cut in facets, a metal's is turned smooth. */}
    {gem ? Array.from({ length: 12 }, (_, i) => <path key={i} d={wedge(i * 30, i * 30 + 30, 70, 82)} fill={i > 5 && i < 11 ? light : i > 11 || i < 4 ? dark : mid} stroke={INK} strokeWidth="2" />)
      : <path d={`M${at(77, 170)}A77 77 0 0 1 ${at(77, 290)}`} fill="none" stroke={light} strokeWidth="6" strokeLinecap="round" />}
    <circle r="69" fill={mid} {...ink(4)} />
    {look === LOOK.wood
      ? <path d="M-58 -30Q-28 -44 4 -34T56 -34M-66 -6Q-44 -14 -26 -8M26 -6Q46 -14 66 -4M-62 24Q-30 36 2 26T62 26M-40 50Q-10 60 14 52T44 48" fill="none" stroke={dark} strokeWidth="3.5" strokeLinecap="round" opacity=".7" />
      : <><path d={wedge(205, 238, 20, 67) + wedge(25, 58, 20, 67)} fill={sheen} opacity=".55" /><path d={wedge(244, 250, 20, 67) + wedge(64, 70, 20, 67)} fill={sheen} opacity=".55" />
        <path d={wedge(300, 345, 20, 67) + wedge(120, 165, 20, 67)} fill={dark} opacity=".4" /></>}
    <circle r="21" fill={dark} {...ink(4)} /><circle r="14" fill="#dfe3f2" {...ink(4)} /><circle r="8" fill={INK} />
  </g>
}

/** Two fists closed on a bar with `n` plates a side, chalk in the air: a plate milestone's medal. */
function Grip({ n, look }) {
  const [light, mid, dark] = look.metal, w = 13
  return <g><Steel d={`M${CX - 62 - n * w - 16} 100H${CX + 62 + n * w + 16}`} w={11} />
    {[-1, 1].map(s => Array.from({ length: n }, (_, i) => <Plate key={s + '-' + i} x={CX + s * (68 + i * w)} y={100} h={112 - i * 7} w={w} look={look} alt={i % 2 === 1} />))}
    {[-1, 1].map(s => <g key={s} transform={`translate(${CX} 0) scale(${s} 1)`}>
      <path d="M12 118L8 196H60L66 120Z" fill={mid} {...ink(7)} /><path d="M46 122L44 193H57L63 123Z" fill={dark} />
      <path d="M6 88Q6 74 18 74H56Q66 74 66 88V112Q66 130 48 130H20Q6 130 6 112Z" fill={mid} {...ink(7)} />
      <path d="M21 77V106M36 77V106M51 77V106" {...ink(5)} /><path d="M13 83V94M28 82V94M43 82V94" stroke={light} strokeWidth="5" strokeLinecap="round" />
      <path d="M8 116Q30 100 60 112" fill="none" {...ink(17)} /><path d="M9 116Q30 101 58 112" fill="none" stroke={mid} strokeWidth="9" strokeLinecap="round" /></g>)}
    <g fill="#fff">{[[84, 58, 6], [140, 48, 5], [196, 60, 6], [112, 42, 3], [170, 40, 4]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g></g>
}

/** A few slabs of a machine's weight stack: the one with the pin in is lit and carries the kilos (Kilos, over it), two thin ones on top, two under it. */
function Slabs({ look }) {
  const [light, mid, dark] = look.metal, w = 128
  return <g>
    {[[-1, 14], [13, 14], [75, 20], [95, 20]].map(([y, h]) => <g key={y} transform={`translate(${CX} ${y})`}>
      <rect x={-w / 2} width={w} height={h} rx="3" fill={dark} {...ink(5)} /><path d={`M${-w / 2 + 7} 5H${w / 2 - 7}`} stroke={mid} strokeWidth="3" strokeLinecap="round" />{y > 70 && <circle cy="12" r="3.5" fill={INK} />}</g>)}
    <path d={`M${CX + 60} 52H${CX + 82}`} {...ink(13)} /><path d={`M${CX + 60} 52H${CX + 82}`} stroke={STEEL} strokeWidth="6" /><circle cx={CX + 88} cy="52" r="10" fill="#ffe14a" {...ink(5)} />
    <rect x={CX - w / 2 - 4} y="27" width={w + 8} height="48" rx="6" fill={mid} {...ink(7)} /><rect x={CX - w / 2 + 1} y="32" width={w - 2} height="38" rx="3" fill="none" stroke={light} strokeWidth="3.5" />
  </g>
}

/** What is pulled on, hanging down from its hook at (0, 0). */
const ATTACHMENT = {
  latbar: () => <Steel d="M-78 44L-52 20H52L78 44M0 0V20" w={11} />,
  straight: ([, mid]) => <g><Steel d="M-66 28H66M0 0V28" w={11} />{line('M-64 28H-28M28 28H64', mid, 15, 7)}</g>,
  rope: ([, mid, dark]) => <g>{[-1, 1].map(s => <g key={s}><path d={`M0 0Q${s * 8} 24 ${s * 30} 46`} fill="none" {...ink(20)} /><path d={`M0 0Q${s * 8} 24 ${s * 30} 46`} fill="none" stroke={mid} strokeWidth="12" strokeDasharray="7 3" /><circle cx={s * 33} cy="49" r="11" fill={dark} {...ink(6)} /></g>)}</g>,
  grip: ([, mid]) => <g><Steel d="M0 0L-42 46H42Z" w={9} />{line('M-28 46H28', mid, 14, 9)}</g>,
  handle: ([light, mid]) => <g>{line('M0 0L-24 44M0 0L24 44', mid, 8)}{line('M-26 46H26', light, 13, 9)}</g>,
  cuff: ([light, mid, dark]) => <g><Steel d="M0 0V16" w={8} /><ellipse cy="24" rx="36" ry="12" fill={INK} stroke={dark} strokeWidth="5" /><path d="M-39 24V48A39 13 0 0 0 39 48V24A39 13 0 0 1 -39 24Z" fill={mid} {...ink(6)} /><path d="M-28 53Q0 62 28 53" fill="none" stroke={light} strokeWidth="4" strokeLinecap="round" /></g>,
  stack: ([light, mid]) => <g><circle cy="28" r="29" fill={mid} {...ink(7)} /><circle cy="28" r="19" fill="none" stroke={light} strokeWidth="4" /><circle cy="28" r="7" fill={STEEL} {...ink(4)} /></g>,
}

/** Everything that is neither a bar, a dumbbell nor a cable, drawn round (0, 0) about 160 wide. */
const line = (d, c, w = 12, o = 8) => <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={INK} strokeWidth={w + o} /><path d={d} stroke={c} strokeWidth={w} /></g>
const ball = (r, [light, mid, dark]) => <g><circle r={r} fill={mid} {...ink(7)} /><path d={`M${r * 0.35} ${-r * 0.86}A${r * 0.93} ${r * 0.93} 0 0 1 ${-r * 0.5} ${r * 0.78}Q${r * 0.75} ${r * 0.55} ${r * 0.35} ${-r * 0.86}Z`} fill={dark} /><path d={`M${-r * 0.72} ${-r * 0.2}Q${-r * 0.62} ${-r * 0.62} ${-r * 0.2} ${-r * 0.74}`} fill="none" stroke={light} strokeWidth="7" strokeLinecap="round" /></g>
const STEEL = '#dfe3f2'
const ART = {
  trap: ({ look, n }) => <g transform="scale(.86)"><Steel d="M-118 0H-62L-36 -44H36L62 0L36 44H-36L-62 0M62 0H118M-12 -44H12M-12 44H12" w={10} />
    {[-1, 1].map(s => Array.from({ length: Math.min(4, n) }, (_, i) => <Plate key={s + '-' + i} x={s * (74 + i * 13)} y={0} h={104 - i * 10} w={13} look={look} alt={i % 2 === 1} />))}</g>,
  landmine: ({ look, n, metal: [light, , dark] }) => <g><path d="M-92 72H-40L-50 52H-82Z" fill={dark} {...ink(6)} /><Steel d="M-66 52L84 -48" w={11} />
    <g transform="rotate(-33.7 -66 52)">{Array.from({ length: Math.min(5, n) }, (_, i) => <Plate key={i} x={74 + i * 14} y={52} h={112 - i * 8} w={14} look={look} alt={i % 2 === 1} />)}</g><circle cx="-66" cy="52" r="9" fill={light} {...ink(5)} /></g>,
  kettle: ({ metal: [light, mid, dark] }) => <g transform="translate(0 -4) scale(1.42)"><path d="M-24 -4V-34Q-24 -48 -10 -48H10Q24 -48 24 -34V-4" fill="none" {...ink(20)} /><path d="M-24 -4V-34Q-24 -48 -10 -48H10Q24 -48 24 -34V-4" fill="none" stroke={STEEL} strokeWidth="11" />
    <path d="M-31 -6H-15Q0 -1 15 -6H31V6Q43 18 40 32Q36 46 24 51H-24Q-36 46 -40 32Q-43 18 -31 6Z" fill={mid} {...ink(6)} /><path d="M28 -3V8Q39 19 37 31Q33 44 23 48H-18Q32 40 26 -3Z" fill={dark} />
    <circle cy="24" r="16" fill={dark} stroke={light} strokeWidth="4" /><path d="M-31 20Q-31 11 -25 6" fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" /></g>,
  plate: ({ look }) => <g transform="scale(.9)"><Face look={look} /></g>,
  bottle: ({ metal: [light, mid, dark] }) => <g transform="rotate(18)"><rect x="-14" y="-86" width="28" height="22" rx="4" fill={dark} {...ink(6)} /><path d="M-13 -64H13Q14 -46 30 -36V66Q30 78 18 78H-18Q-30 78 -30 66V-36Q-14 -46 -13 -64Z" fill={STEEL} {...ink(7)} />
    <rect x="-27" y="-16" width="54" height="44" fill={mid} {...ink(4)} /><path d="M-18 -4H18M-18 12H8" stroke={light} strokeWidth="6" strokeLinecap="round" /></g>,
  sandbag: ({ metal: [light, mid, dark] }) => <g>{line('M-34 -34Q-34 -66 0 -66T34 -34', dark, 10)}<path d="M-88 -34Q-98 0 -88 44Q0 62 88 44Q98 0 88 -34Q0 -48 -88 -34Z" fill={mid} {...ink(7)} /><path d="M-86 24Q0 42 90 20L85 40Q0 56 -85 40Z" fill={dark} />
    <path d="M-46 -40V50M46 -40V50" stroke={dark} strokeWidth="13" /><path d="M-76 -22Q-68 -26 -60 -26M-28 -29H20" stroke={light} strokeWidth="6" strokeLinecap="round" /></g>,
  tire: ({ metal: [light, mid, dark] }) => <g><circle r="82" fill={dark} {...ink(7)} strokeDasharray="17 4" /><circle r="70" fill={mid} {...ink(5)} /><path d="M-56 -14A58 58 0 0 1 -8 -57" fill="none" stroke={light} strokeWidth="7" strokeLinecap="round" /><circle r="42" fill={INK} /><circle r="33" fill="none" stroke={dark} strokeWidth="7" /></g>,
  mace: ({ metal: [light, mid, dark] }) => <g transform="rotate(38)"><Steel d="M0 -40V92" w={10} />{line('M0 60V90', dark, 13)}<rect x="-50" y="-82" width="100" height="50" rx="8" fill={mid} {...ink(7)} /><path d="M-40 -72H22" stroke={light} strokeWidth="6" strokeLinecap="round" /><path d="M-28 -79V-35M28 -79V-35" stroke={dark} strokeWidth="6" /></g>,
  // A 45 degree leg press from the side: a seat laid back, the rail, and the footplate sliding on it with its plates.
  sled: ({ rank, n, metal: [light, mid, dark] }) => { const r = 29 + rank * 0.8; return <g transform="translate(0 -9) scale(1.14)">{line('M-84 78H86M72 78V-36M-52 78V44', dark, 11)}<Steel d="M-22 70L88 -54" w={11} />
    {line('M-80 -12L-46 46', mid, 21)}{line('M-44 50L-14 60', mid, 19)}<path d="M-82 -20L-54 28" stroke={light} strokeWidth="5" strokeLinecap="round" />
    {Array.from({ length: Math.min(4, n) }, (_, i) => Math.min(4, n) - 1 - i).map(i => <circle key={i} cx={34 + i * 6} cy={-20 - i * 3} r={r} fill={i % 2 ? dark : mid} {...ink(5)} />)}
    <circle cx="34" cy="-20" r={r - 9} fill="none" stroke={light} strokeWidth="4" /><circle cx="34" cy="-20" r="9" fill={STEEL} {...ink(5)} />
    {line('M29 26L-26 -24', light, 15, 9)}</g> },
  prowler: ({ look, n, metal: [light, mid, dark] }) => <g>{line('M-88 58Q-96 58 -96 46M-88 58H92', mid, 13)}{line('M-52 52V-66M52 52V-66', STEEL, 9)}{line('M-52 -42V-64M52 -42V-64', dark, 12)}
    {Array.from({ length: Math.min(5, n) }, (_, i) => <g key={i} transform={`translate(0 ${38 - i * 15})`}><rect x="-36" y="-7" width="72" height="15" rx="3" fill={i % 2 ? dark : mid} {...ink(4.5)} /><path d="M-29 -2H20" stroke={i % 2 ? mid : light} strokeWidth="3" /></g>)}<Clamp x={0} y={60 - Math.min(5, n) * 15 - 28} look={look} /></g>,
  band: ({ metal: [light, mid, dark] }) => <g transform="rotate(-32)"><rect x="-84" y="-34" width="168" height="68" rx="34" fill="none" stroke={INK} strokeWidth="30" /><rect x="-84" y="-34" width="168" height="68" rx="34" fill="none" stroke={mid} strokeWidth="20" /><path d="M-50 40H50A34 34 0 0 0 88 6" fill="none" stroke={dark} strokeWidth="7" strokeLinecap="round" /><path d="M-88 -4A34 34 0 0 1 -50 -40H40" fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" /></g>,
  straps: ({ metal: [light, mid, dark] }) => <g>{line('M0 -78L-46 26M0 -78L46 26', mid, 11)}{[-1, 1].map(s => <g key={s}>{line(`M${s * 46} 26L${s * 46 - 24} 66M${s * 46} 26L${s * 46 + 24} 66`, light, 6)}{line(`M${s * 46 - 24} 68H${s * 46 + 24}`, dark, 14)}</g>)}<circle cy="-78" r="11" fill={STEEL} {...ink(6)} /></g>,
  battle: ({ metal: [, mid, dark] }) => <g>{[[-22, dark], [22, mid]].map(([y, c]) => <g key={y}>{line(`M-92 ${y}Q-62 ${y - 58} -32 ${y}T28 ${y}T84 ${y}`, c, 16)}<path d={`M-92 ${y}Q-62 ${y - 58} -32 ${y}T28 ${y}T84 ${y}`} fill="none" stroke={INK} strokeWidth="16" strokeDasharray="2.500 11" />{line(`M72 ${y + 14}L88 ${y - 6}`, STEEL, 17)}</g>)}</g>,
  jump: ({ metal: [light, mid, dark] }) => <g>{line('M-42 -34C-120 60 -40 84 0 78S120 60 42 -34', mid, 8)}{[-1, 1].map(s => <g key={s} transform={`translate(${s * 42} -36) rotate(${s * -22})`}><rect x="-10" y="-46" width="20" height="50" rx="8" fill={dark} {...ink(6)} /><path d="M-3 -36V-10" stroke={light} strokeWidth="5" strokeLinecap="round" /></g>)}</g>,
  pullup: ({ metal: [light, mid, dark] }) => <g>{line('M-76 -60V84M76 -60V84', dark, 13)}<Steel d="M-92 -56H92" w={12} />{line('M-46 -56H-22M22 -56H46', mid, 15)}{line('M0 -50V2', STEEL, 5)}<circle cy="36" r="36" fill={mid} {...ink(6)} /><circle cy="36" r="26" fill="none" stroke={light} strokeWidth="4" /><circle cy="36" r="9" fill={STEEL} {...ink(5)} /></g>,
  dip: ({ metal: [light, mid, dark] }) => <g>{line('M-58 -30V80M-84 80H-32M58 -30V80M32 80H84', dark, 12)}{line('M-84 -8L-34 -52M34 -52L84 -8', STEEL, 13)}{line('M-78 -13L-56 -33M56 -33L78 -13', mid, 16)}{line('M-58 46H58', light, 7)}</g>,
  mat: ({ metal: [light, mid, dark] }) => <g><path d="M-44 62H96L74 24H-44Z" fill={mid} {...ink(7)} /><path d="M-20 52H78" stroke={dark} strokeWidth="6" strokeLinecap="round" /><circle cx="-44" cy="16" r="47" fill={mid} {...ink(7)} /><path d="M-44 16A8 8 0 0 1 -28 16A18 18 0 0 1 -64 16A28 28 0 0 1 -8 16A37 37 0 0 1 -60 49" fill="none" stroke={dark} strokeWidth="7" strokeLinecap="round" /><path d="M-79 -3Q-70 -22 -52 -25" fill="none" stroke={light} strokeWidth="6" strokeLinecap="round" /></g>,
  medball: ({ metal }) => <g>{ball(76, metal)}<path d="M-66 -34Q0 6 66 -34M-66 34Q0 -6 66 34M0 -74V74" fill="none" {...ink(6)} /><circle r="20" fill={metal[0]} {...ink(6)} /></g>,
  swissball: ({ metal }) => <g>{ball(82, metal)}<path d="M-72 -34Q0 -14 72 -34M-81 0Q0 26 81 0M-72 36Q0 62 72 36" fill="none" stroke={INK} strokeWidth="4" opacity=".7" /></g>,
  bosu: ({ metal: [light, mid, dark] }) => <g><path d="M-80 34A80 80 0 0 1 80 34Z" fill={mid} {...ink(7)} /><path d="M30 -38Q66 -14 72 30H40Q46 -10 30 -38Z" fill={dark} /><path d="M-58 6Q-48 -24 -18 -34" fill="none" stroke={light} strokeWidth="7" strokeLinecap="round" /><rect x="-94" y="32" width="188" height="20" rx="8" fill={dark} {...ink(6)} /></g>,
  roller: ({ metal: [light, mid, dark] }) => <g transform="rotate(-24)"><path d="M-66 -38H62A20 38 0 0 1 62 38H-66A20 38 0 0 1 -66 -38Z" fill={mid} {...ink(7)} /><path d="M-70 18H76Q72 34 62 35H-66Z" fill={dark} />{[-46, -18, 10, 38].map(x => <path key={x} d={`M${x} -24V-8M${x + 12} 0V14`} stroke={INK} strokeWidth="8" strokeLinecap="round" />)}<path d="M-58 -29H38" stroke={light} strokeWidth="5" strokeLinecap="round" />
    <ellipse cx="62" rx="20" ry="38" fill={mid} {...ink(6)} /><ellipse cx="62" rx="10" ry="20" fill={INK} /></g>,
  massage: ({ metal }) => <g>{ball(60, metal)}{[[-24, -18], [4, -34], [30, -14], [-34, 14], [-6, 0], [20, 18], [-12, 34], [38, 14]].map(([x, y]) => <circle key={x + ' ' + y} cx={x} cy={y} r="8" fill={metal[0]} {...ink(4)} />)}</g>,
  abwheel: ({ metal: [light, mid, dark] }) => <g><Steel d="M-96 0H96" w={11} />{line('M-94 0H-62M62 0H94', dark, 20)}<circle r="58" fill={dark} {...ink(7)} /><circle r="44" fill={mid} {...ink(5)} /><path d="M-32 -8A33 33 0 0 1 -6 -32" fill="none" stroke={light} strokeWidth="6" strokeLinecap="round" /><circle r="15" fill={STEEL} {...ink(6)} /></g>,
  treadmill: ({ metal: [light, mid, dark] }) => <g>{line('M-88 78H88M-70 66V78M64 44V78', dark, 11)}{line('M56 34L74 -48', STEEL, 11)}{line('M70 -30L22 -20', STEEL, 9)}
    <path d="M-92 50L60 22L84 30V46L64 52L-88 72Q-98 62 -92 50Z" fill={mid} {...ink(7)} /><path d="M-82 55L52 31" stroke={INK} strokeWidth="9" strokeLinecap="round" /><path d="M-66 52L44 32" stroke={light} strokeWidth="3.5" strokeDasharray="12 10" strokeLinecap="round" />
    <g transform="rotate(14 72 -58)"><rect x="42" y="-78" width="56" height="34" rx="7" fill={dark} {...ink(6)} /><path d="M52 -62H74M52 -54H66" stroke={light} strokeWidth="5" strokeLinecap="round" /><circle cx="86" cy="-61" r="5" fill="#ff3b4e" /></g></g>,
  shoe: ({ metal: [light, mid, dark] }) => <g transform="rotate(-10) translate(0 6)"><path d="M-74 -46Q-54 -30 -30 -50L-10 -54Q4 -18 42 -6Q82 2 86 32H-82Q-90 -6 -74 -46Z" fill={mid} {...ink(7)} /><path d="M-76 -28Q-50 -18 -46 30H-80Q-86 0 -76 -28Z" fill={dark} /><path d="M44 2Q72 8 78 28H48Q34 18 44 2Z" fill={dark} />
    <path d="M-88 30H88Q92 54 72 56H-74Q-92 54 -88 30Z" fill={light} {...ink(7)} /><path d="M-78 46H78" stroke={dark} strokeWidth="5" strokeLinecap="round" />{line('M-14 -28L8 -38M-2 -14L18 -24M12 -2L30 -14', STEEL, 6, 7)}</g>,
  // What the metres climbed have passed (lib/walk-club.ts LANDMARKS): a tree, the Eiffel Tower, a peak, a planet. No exercise's kit.
  tree: ({ metal: [light, mid, dark] }) => <g><path d="M-9 80V40H9V80Z" fill={dark} {...ink(7)} /><path d="M0 -84L26 -44H14L42 -4H24L60 46H-60L-24 -4H-42L-14 -44H-26Z" fill={mid} {...ink(7)} /><path d="M4 -72L20 -48H9L34 -8H18L50 42H14Q26 0 4 -72Z" fill={dark} />{line('M-10 -40L-4 -52M-22 2L-14 -12M-36 34L-26 18', light, 6, 0)}</g>,
  peak: ({ metal: [light, mid, dark] }) => <g><path d="M-88 76L-14 -70L22 -12L38 -32L90 76Z" fill={mid} {...ink(7)} /><path d="M-10 -58L22 -4L38 -24L82 70H20Q20 0 -10 -58Z" fill={dark} /><path d="M-42 -16L-14 -70L14 -25L0 -12L-12 -26L-24 -8Z" fill={light} {...ink(6)} /></g>,
  planet: ({ metal: [light, mid, dark] }) => <g transform="rotate(-18)"><path d="M-62 4A94 24 0 0 1 62 4" fill="none" {...ink(22)} /><path d="M-62 4A94 24 0 0 1 62 4" fill="none" stroke={light} strokeWidth="9" />{ball(54, [light, mid, dark])}<path d="M-50 -18Q0 2 50 -18M-40 34Q0 50 40 34" fill="none" stroke={dark} strokeWidth="8" /><path d="M-56 -6Q-96 6 -84 18Q-40 40 40 28Q104 12 84 0Q74 -6 56 -6" fill="none" {...ink(22)} /><path d="M-56 -6Q-96 6 -84 18Q-40 40 40 28Q104 12 84 0Q74 -6 56 -6" fill="none" stroke={light} strokeWidth="9" /></g>,
  tower: ({ metal: [light, mid, dark] }) => <g>{line('M0 -62V-84', light, 5)}<path d="M-7 -66H7Q14 -8 62 80H30Q22 46 0 46T-30 80H-62Q-14 -8 -7 -66Z" fill={mid} {...ink(7)} /><path d="M3 -62H5Q14 -6 56 76H46Q12 14 3 -62Z" fill={dark} />
    <path d="M-16 -8L14 20M16 -8L-14 20M-5 -46L8 -24M5 -46L-8 -24" stroke={INK} strokeWidth="4" strokeLinecap="round" />{line('M-22 -12H22M-38 30H38', light, 8, 8)}{line('M-12 -62H12', light, 6, 7)}</g>,
  cardio: ({ metal: [light, mid, dark] }) => <g>{line('M-52 80H68M-38 80L-18 20L38 20L52 80M-18 20L-30 -34M38 20L50 -54', dark, 11)}{line('M-54 -38H-10', mid, 15)}{line('M50 -54H76L84 -38', STEEL, 9)}<circle cx="34" cy="36" r="36" fill={mid} {...ink(7)} /><circle cx="34" cy="36" r="23" fill="none" stroke={light} strokeWidth="5" /><circle cx="34" cy="36" r="7" fill={STEEL} {...ink(5)} /></g>,
}

/**
 * The kilos opened on the lift: one size and one place on every medal, the kit stays below. Cast in
 * the tier's metal with its thickness showing; `live`, it lands with a punch and a glint runs over it.
 */
function Kilos({ load, look, id, live }) {
  const [light, mid] = look.metal, text = fmtNum(load)
  const at = { x: CX, y: 63, textAnchor: 'middle', fontSize: 37, className: 'medal-div' }
  return <g className="medal-kilos">
    <linearGradient id={id + 'm'} x1="0" y1="36" x2="0" y2="64" gradientUnits="userSpaceOnUse">
      <stop offset=".45" stopColor="#fff" /><stop offset="1" stopColor={light} /></linearGradient>
    <text {...at} y="68" fill={INK} {...ink(11)}>{text}</text>
    <text {...at} fill={INK} {...ink(11)}>{text}</text>
    <text {...at} y="67" fill={mid} stroke={mid} strokeWidth="2">{text}</text>
    <text {...at} fill={`url(#${id}m)`}>{text}</text>
    {live && <><mask id={id + 'k'}><text {...at} fill="#fff">{text}</text></mask>
      <g mask={`url(#${id}k)`}><path className="medal-glint" d="M66 74L82 28H100L84 74Z" fill={mid} opacity=".5" /></g></>}
  </g>
}

function LiftKit({ kit, rank, look, load }) {
  const [light, mid, dark] = look.metal
  const post = (x, y, h) => <g key={x}><rect x={x - 8} y={y} width="16" height={h} rx="3" fill={dark} {...ink(5)} /><path d={`M${x} ${y + 12}V${y + h - 8}`} stroke={INK} strokeWidth="4" strokeDasharray="1 11" strokeLinecap="round" /></g>
  const pad = (d, key) => <g key={key}><path d={d} fill="none" {...ink(30)} /><path d={d} fill="none" stroke={mid} strokeWidth="20" strokeLinecap="round" /><path d={d} fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" transform="translate(0 -5)" /></g>
  if (kit === 'rack') return <g>{post(CX - 36, 78, 118)}{post(CX + 36, 78, 118)}
    <Bar rank={rank} look={look} y={108} from={54} w={13} big={112} />{[-1, 1].map(s => <path key={s} d={`M${CX + s * 36 - 12} 100V120H${CX + s * 36 + 12}V100`} fill="none" stroke={light} strokeWidth="5" strokeLinejoin="round" />)}</g>
  if (kit === 'smith') return <g>{[-1, 1].map(s => <g key={s}><Steel d={`M${CX + s * 40} 82V196`} w={8} /><path d={`M${CX + s * 40 - 20} 199H${CX + s * 40 + 20}`} {...ink(17)} /><path d={`M${CX + s * 40 - 20} 199H${CX + s * 40 + 20}`} stroke={mid} strokeWidth="9" strokeLinecap="round" /></g>)}
    <Bar rank={rank} look={look} y={118} from={56} w={13} big={104} />{[-1, 1].map(s => <rect key={s} x={CX + s * 40 - 11} y="106" width="22" height="28" rx="5" fill={mid} {...ink(5)} />)}</g>
  if (kit === 'bench' || kit === 'incline') return <g><path d={`M${CX} 160V200M${CX - 34} 200H${CX + 34}`} {...ink(18)} /><path d={`M${CX} 160V200M${CX - 34} 200H${CX + 34}`} stroke={dark} strokeWidth="9" strokeLinecap="round" />
    {pad(kit === 'incline' ? `M${CX - 50} 168H${CX - 4}L${CX + 46} 122` : `M${CX - 56} 158H${CX + 56}`)}<Bar rank={rank} look={look} y={98} from={54} w={13} big={104} /></g>
  if (kit === 'floor') return <g><path d={`M${CX - 116} 176H${CX + 116}L${CX + 96} 200H${CX - 96}Z`} fill={dark} {...ink(6)} />
    <path d={`M${CX - 70} 178L${CX - 58} 188L${CX - 66} 199M${CX + 66} 178L${CX + 54} 187L${CX + 64} 199M${CX - 4} 178L${CX + 6} 188L${CX - 2} 199`} fill="none" {...ink(4)} />
    <Bar rank={rank} look={look} y={118} from={54} w={13} big={112} />
    <g fill="#fff" opacity=".9">{[[52, 168, 7], [70, 160, 5], [228, 168, 7], [210, 160, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g></g>
  const under = el => (load ? <g transform="translate(140 140) scale(.76) translate(-140 -106)">{el}</g> : el)
  if (kit === 'bar') return under(<SlantBar rank={rank} look={look} />)
  if (kit === 'ez') return under(<SlantBar rank={rank} look={look} ez />)
  if (kit === 'bell') return under(<Bell rank={rank} look={look} />)
  if (kit === 'hand') return under(<Bell rank={rank} look={look} round />)
  if (kit === 'bells') return under(<g><g transform="translate(140 106) scale(.88) translate(-140 -106)"><Bell rank={rank} look={{ metal: [mid, dark, INK] }} turn={34} /><Bell rank={rank} look={look} turn={-34} /></g></g>)
  if (ART[kit]) return under(<g transform={`translate(${CX} 106)`}>{ART[kit]({ look, metal: look.metal, rank, n: PLATES_BY_TIER[rank] })}</g>)
  // Cables and machines: the stack on its steel rope, and under it what is pulled on.
  return <g><path d={`M${CX} -22V2`} {...ink(12)} /><path d={`M${CX} -22V2`} stroke={STEEL} strokeWidth="5" />
    <g transform={`translate(${CX} 128)`}>{ATTACHMENT[kit](look.metal)}<circle r="7" fill={light} {...ink(5)} /></g><Slabs look={look} /></g>
}

let bodies = null
function Muscle({ group, look }) {
  const [body, setBody] = useState(null)
  useEffect(() => {
    let gone = false
    bodies ??= import('../lib/body-geometry.js').then(m => m.default.male)
    bodies.then(b => { if (!gone) setBody(b) }, () => { bodies = null })
    return () => { gone = true }
  }, [])
  const v = GROUP_VIEW[group], [light, mid, dark] = look.metal
  if (!v || !body) return null
  const parts = Object.entries(body[v.side].p), lit = GROUP_SLUGS[group]
  return <svg x="44" y="14" width="192" height="200" viewBox={v.box} preserveAspectRatio="xMidYMid slice">
    <g stroke={INK} strokeWidth="12" strokeLinejoin="round" fill={INK}>{parts.map(([slug, list]) => list.map((d, i) => <path key={slug + i} d={d} />))}</g>
    {parts.map(([slug, list]) => list.map((d, i) => (lit.includes(slug)
      ? <path key={slug + i} d={d} fill={mid} stroke={light} strokeWidth="5" />
      : <path key={slug + i} d={d} fill={dark} opacity=".5" />)))}
  </svg>
}

/** A flexed arm, for the two groups the body map shows too small: the biceps lights up, or the triceps under it. */
function FlexedArm({ group, look }) {
  const [light, mid, dark] = look.metal
  const lit = { fill: mid, stroke: light, strokeWidth: 4, strokeLinejoin: 'round' }, dim = { fill: dark, ...ink(4) }
  return <g transform="translate(0 -6)">
    <path d="M44 146Q72 116 100 112Q124 78 156 104Q152 78 156 62H200Q214 92 210 126Q206 160 186 172Q150 192 112 182Q80 190 44 196Z" fill={dark} {...ink(8)} />
    <path d="M160 74Q160 96 164 112Q176 128 186 160Q204 146 204 118Q206 92 196 72Z" fill={mid} opacity=".45" />
    <path d="M150 34Q152 22 166 24H196Q210 26 210 40V56Q208 70 194 70H164Q150 68 150 54Z" {...dim} />
    <path d="M166 26V46M180 25V46M194 26V46M152 50Q172 44 184 54" fill="none" {...ink(4)} />
    <path d="M94 128Q122 76 160 112Q154 142 124 144Q102 142 94 128Z" {...(group === 'biceps' ? lit : dim)} />
    <path d="M74 172Q118 148 178 154Q184 160 182 167Q150 186 112 176Q92 180 74 172Z" {...(group === 'triceps' ? lit : dim)} />
    {group === 'biceps' && <path d="M108 122Q120 102 136 102" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />}
    {group === 'triceps' && <path d="M108 166Q126 160 146 160" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />}
  </g>
}

/** The overall medal: a calibrated steel plate face on, small lettering above and below the hub, the others racked behind it. */
function Bumper({ rank, look }) {
  const [light, mid, dark] = look.metal, n = PLATES_BY_TIER[rank]
  const word = { textAnchor: 'middle', className: 'medal-div', fill: INK }
  const side = turn => <g transform={`rotate(${turn})`}><text y="-38" fontSize="13" {...word}>GYMRAT</text><text x="-43" y="5.5" fontSize="15" {...word}>25</text></g>
  return <g><Steel d={`M${CX - n * 7 - 24} ${98 - n * 4}L${CX} 106`} w={15} />
    {Array.from({ length: n - 1 }, (_, i) => n - 1 - i).map(i => <g key={i} transform={`translate(${CX - i * 7} ${106 - i * 4})`}><circle r="86" fill={i % 2 ? light : dark} {...ink(5)} /><circle r="82" fill={i % 2 ? mid : dark} /></g>)}
    <g transform={`translate(${CX} 106)`}><Face look={look} />{side(0)}{side(180)}</g></g>
}

const SHIELD = 'M140 14L224 36Q232 130 198 176L140 220L82 176Q48 130 56 36Z'
const DISC = 'M58 106A82 82 0 1 0 222 106A82 82 0 1 0 58 106Z'
// Cut like stones, where the metals are turned smooth.
const GEMS = ['emerald', 'sapphire', 'ruby', 'diamond'].map(t => LOOK[t])
const Frame = ({ d, look }) => <g>
  <path d={d} fill={look.metal[2]} {...ink(10)} />
  <path d={d} fill={INK} opacity=".42" transform="translate(140 110) scale(.88) translate(-140 -110)" />
</g>
const Rim = ({ d, look }) => <g fill="none"><path d={d} {...ink(10)} /><path d={d} stroke={look.metal[0]} strokeWidth="4" /></g>

// Sparks around the medal, on its own grid.
const SPARKS = [[34, 40], [246, 32], [236, 196], [40, 190], [140, -30], [262, 114], [16, 114]]

/**
 * `division` I up to V, '' for Challenger. `kit` (lib/exercise-kit.ts) shows what an exercise is done with, with `load` the kilos opened on it, `group` that muscle, `grip`
 * two fists on a bar with that many plates, none of them the overall plate. `locked`: not earned yet. `show`: the fire burns and the iron moves; without it
 * the medal is one still drawing. `plain`, for a list: no ribbon, no aura.
 */
export default function RankMedal({ tier, division = '', size = 72, kit, group, grip = 0, load = 0, locked = false, show = false, plain = false }) {
  const id = useId().replace(/[^\w-]/g, '')
  const look = LOOK[tier], rank = TIER_KEYS.indexOf(tier), live = show && !locked
  return <svg className={'medal' + (locked ? ' locked' : '') + (live ? ' show' : '')} viewBox="0 -58 280 308" width={size} height={size} aria-hidden="true">
    {!locked && !plain && rank > 0 && <Aura look={look} rank={rank} show={live} />}
    {!locked && !plain && rank >= 8 && [[34, -20, 92, 1], [246, -26, 98, -1]].slice(0, rank - 7).map(([x, y, h, s]) =>
      <polygon key={x} className="medal-bolt" points={boltPoints(x, y, h, s)} fill="#fffbd6" {...ink(5)} paintOrder="stroke" />)}
    {group ? <>
      <Frame d={SHIELD} look={look} />
      <clipPath id={id}><path d={SHIELD} /></clipPath>
      <g clipPath={`url(#${id})`}>{GROUP_VIEW[group] ? <Muscle group={group} look={look} /> : <FlexedArm group={group} look={look} />}</g>
      <Rim d={SHIELD} look={look} />
    </> : grip ? <>
      <Frame d={DISC} look={look} /><Rim d={DISC} look={look} />
      <g className="medal-iron"><Grip n={Math.min(6, grip)} look={look} /></g>
    </> : kit ? <>
      <Frame d={DISC} look={look} /><Rim d={DISC} look={look} />
      <g className="medal-iron"><LiftKit kit={kit} rank={rank} look={look} load={load} /></g>
      {load > 0 && <Kilos load={load} look={look} id={id} live={live} />}
    </> : <g className="medal-iron"><Bumper rank={rank} look={look} /></g>}
    {!locked && !plain && division && <g transform={`translate(${CX} 224)`}>
      <path d="M-33 -15H37L30 15H-40Z" fill={INK} /><path d="M-30 -11H31L26 11H-35Z" fill={look.metal[0]} />
      <text x="-1" y="7.500" textAnchor="middle" fontSize="21" className="medal-div" fill={INK}>{division}</text></g>}
    {live && SPARKS.slice(0, 2 + Math.floor(rank / 2)).map(([x, y], i) =>
      <path key={i} className="medal-spark" style={{ animationDelay: i * 0.45 + 's' }} fill="#fff" d={`M${x} ${y - 12}Q${x} ${y} ${x + 12} ${y}Q${x} ${y} ${x} ${y + 12}Q${x} ${y} ${x - 12} ${y}Q${x} ${y} ${x} ${y - 12}Z`} />)}
  </svg>
}
