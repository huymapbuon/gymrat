// A gym rank's medal, drawn like an anime cel: ink outline, two flat tones and a hard highlight. A
// lift's medal is the kit it is done with, breaking out of a round frame, with more of the gym piled
// up round it; a muscle group's is that muscle lit up on a shield; a plate milestone's is two fists
// on the loaded bar; the overall one is a calibrated steel plate. The iron
// gets heavier with the tier, and the aura grows from nothing (Wood) and a wisp (Iron) to a blaze
// with lightning (Challenger). All drawn here; the muscles are the body map's (lib/body-geometry.js).
import { useEffect, useId, useState } from 'react'
import { GROUP_SLUGS, GROUP_VIEW, PLATES_BY_TIER, STACK_STEP, auraOf, auraPath, boltPoints, kitOf } from '../lib/emblems.ts'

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

/** A competition kettlebell standing at (x, y), `k` its size: a square steel handle, colour bands, a round badge. */
function Kettle({ look, x, y, k = 1 }) {
  const [light, mid, dark] = look.metal, handle = 'M-24 -4V-34Q-24 -48 -10 -48H10Q24 -48 24 -34V-4'
  return <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d={handle} fill="none" {...ink(20)} /><path d={handle} fill="none" stroke="#dfe3f2" strokeWidth="11" /><path d="M-10 -45H10" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    <path d="M-30 -12H-18M18 -12H30" stroke={light} strokeWidth="7" />
    <path d="M-31 -6H-15Q0 -1 15 -6H31V6Q43 18 40 32Q36 46 24 51H-24Q-36 46 -40 32Q-43 18 -31 6Z" fill={mid} {...ink(6)} />
    <path d="M28 -3V8Q39 19 37 31Q33 44 23 48H-18Q32 40 26 -3Z" fill={dark} />
    <circle cy="24" r="16" fill={dark} stroke={light} strokeWidth="4" /><path d="M-31 20Q-31 11 -25 6" fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" />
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

/** The rest of the gym at the medal's feet, a piece more every other tier: a plate, a kettlebell, a dumbbell, a second bell. */
function Pile({ rank, look, kit }) {
  const [, mid, dark] = look.metal, alt = { metal: [mid, dark, INK] }
  return <g>
    {rank >= 6 && !kit.startsWith('bell') && kit !== 'hand' && <g transform="translate(226 206) scale(.36) translate(-140 -106)"><Bell look={look} rank={4} turn={-14} /></g>}
    {rank >= 8 && <Kettle look={alt} x={92} y={186} k={0.5} />}
    {rank >= 2 && <g transform="translate(54 186) scale(.37)"><Face look={look} /></g>}
    {rank >= 4 && <Kettle look={look} x={rank >= 6 && !kit.startsWith('bell') && kit !== 'hand' ? 192 : 224} y={180} k={0.62} />}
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

// The stack says it all: nothing is piled in front of its kilos.
const CABLES = ['latbar', 'rope', 'grip', 'stack']
/** A machine's weight stack: slabs with their kilos on, more and heavier with the tier, on two rods, the pin in the last one. */
function Slabs({ rank, look, w = 124 }) {
  const n = 3 + Math.min(3, Math.floor(rank / 3)), h = 22, bottom = 203, top = bottom - n * h, [light, mid, dark] = look.metal
  return <g>
    {[-1, 1].map(s => <g key={s}><path d={`M${CX + s * 40} 30V${top}`} {...ink(13)} /><path d={`M${CX + s * 40} 30V${top}`} stroke="#dfe3f2" strokeWidth="6" /></g>)}
    {Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${CX} ${top + i * h})`}>
      <rect x={-w / 2} width={w} height={h} rx="3" fill={i === n - 1 ? mid : dark} {...ink(4)} />
      <path d={`M${-w / 2 + 5} 4.5H${w / 2 - 5}`} stroke={i === n - 1 ? light : mid} strokeWidth="3" strokeLinecap="round" />
      <text x={-w / 2 + 30} y="19" textAnchor="middle" fontSize="18" className="medal-div" fill="#fff" stroke={INK} strokeWidth="4" paintOrder="stroke">{(i + 1) * STACK_STEP[rank]}</text>
      <circle cy="12.5" r="3.5" fill={INK} /></g>)}
    <path d={`M${CX} ${bottom - 9.5}H${CX + 34}`} {...ink(12)} /><path d={`M${CX} ${bottom - 9.5}H${CX + 34}`} stroke="#dfe3f2" strokeWidth="5" />
    <circle cx={CX + 38} cy={bottom - 9.5} r="9" fill="#ffe14a" {...ink(4)} /></g>
}

function LiftKit({ lift, rank, look }) {
  const kit = kitOf(lift), [light, mid, dark] = look.metal
  const post = (x, y, h) => <g key={x}><rect x={x - 8} y={y} width="16" height={h} rx="3" fill={dark} {...ink(5)} /><path d={`M${x} ${y + 12}V${y + h - 8}`} stroke={INK} strokeWidth="4" strokeDasharray="1 11" strokeLinecap="round" /></g>
  const pad = (d, key) => <g key={key}><path d={d} fill="none" {...ink(30)} /><path d={d} fill="none" stroke={mid} strokeWidth="20" strokeLinecap="round" /><path d={d} fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" transform="translate(0 -5)" /></g>
  if (kit === 'rack') return <g>{post(CX - 36, 28, 166)}{post(CX + 36, 28, 166)}<path d={`M${CX - 36} 40H${CX + 36}`} {...ink(18)} /><path d={`M${CX - 34} 40H${CX + 34}`} stroke={mid} strokeWidth="9" />
    <Bar rank={rank} look={look} y={98} from={52} w={13} big={112} />{[-1, 1].map(s => <path key={s} d={`M${CX + s * 36 - 12} 92V112H${CX + s * 36 + 12}V92`} fill="none" stroke={light} strokeWidth="5" strokeLinejoin="round" />)}</g>
  if (kit === 'bench') return <g><path d={`M${CX} 160V200M${CX - 34} 200H${CX + 34}`} {...ink(18)} /><path d={`M${CX} 160V200M${CX - 34} 200H${CX + 34}`} stroke={dark} strokeWidth="9" strokeLinecap="round" />
    {pad(lift === 'incline' ? `M${CX - 50} 168H${CX - 4}L${CX + 46} 122` : `M${CX - 56} 158H${CX + 56}`)}<Bar rank={rank} look={look} y={88} from={52} w={13} big={104} /></g>
  if (kit === 'floor') return <g><path d={`M${CX - 116} 176H${CX + 116}L${CX + 96} 200H${CX - 96}Z`} fill={dark} {...ink(6)} />
    <path d={`M${CX - 70} 178L${CX - 58} 188L${CX - 66} 199M${CX + 66} 178L${CX + 54} 187L${CX + 64} 199M${CX - 4} 178L${CX + 6} 188L${CX - 2} 199`} fill="none" {...ink(4)} />
    <Bar rank={rank} look={look} y={118} from={48} w={13} big={118} />
    <g fill="#fff" opacity=".9">{[[52, 168, 7], [70, 160, 5], [228, 168, 7], [210, 160, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g></g>
  if (kit === 'bar') return <SlantBar rank={rank} look={look} />
  if (kit === 'ez') return <SlantBar rank={rank} look={look} ez />
  if (kit === 'bell') return <Bell rank={rank} look={look} />
  if (kit === 'hand') return <Bell rank={rank} look={look} round />
  if (kit === 'bells') return <g><g transform="translate(140 106) scale(.88) translate(-140 -106)"><Bell rank={rank} look={{ metal: [mid, dark, INK] }} turn={34} /><Bell rank={rank} look={look} turn={-34} /></g></g>
  if (kit === 'sled') return <g><path d={`M${CX - 88} 196L${CX + 74} 34`} {...ink(24)} /><path d={`M${CX - 88} 196L${CX + 74} 34`} stroke="#dfe3f2" strokeWidth="13" strokeLinecap="round" />
    <g transform={`rotate(45 ${CX + 6} 96)`}><rect x={CX - 66} y="84" width="144" height="26" rx="6" fill={mid} {...ink(7)} /><path d={`M${CX - 56} 91H${CX + 20}`} stroke={light} strokeWidth="5" strokeLinecap="round" />
      {[-1, 1].map(s => Array.from({ length: Math.min(4, PLATES_BY_TIER[rank]) }, (_, i) => <Plate key={s + '-' + i} x={CX + 6 + s * (34 + i * 13)} y={56} h={58 - (i % 2) * 8} w={13} look={look} alt={i % 2 === 1} />))}</g></g>
  // Cables: a handle on its steel rope over the stack it lifts.
  const hang = {
    latbar: <Steel d={`M${CX - 88} 96L${CX - 58} 66H${CX + 58}L${CX + 88} 96`} w={11} />,
    rope: <g>{[-1, 1].map(s => <g key={s}><path d={`M${CX} 56Q${CX + s * 14} 84 ${CX + s * 36} 116`} fill="none" {...ink(20)} /><path d={`M${CX} 56Q${CX + s * 14} 84 ${CX + s * 36} 116`} fill="none" stroke={mid} strokeWidth="11" strokeDasharray="7 3" /><circle cx={CX + s * 38} cy="120" r="12" fill={dark} {...ink(6)} /></g>)}</g>,
    grip: <g><Steel d={`M${CX} 54L${CX - 42} 112H${CX + 42}Z`} w={10} /><path d={`M${CX - 28} 112H${CX + 28}`} {...ink(24)} /><path d={`M${CX - 26} 112H${CX + 26}`} stroke={mid} strokeWidth="14" strokeLinecap="round" /></g>,
  }[kit]
  return <g><Slabs rank={rank} look={look} />{hang
    ? <g transform={`translate(${CX} -8) scale(.86) translate(${-CX} -48)`}><path d={`M${CX} 4V58`} {...ink(10)} /><path d={`M${CX} 4V58`} stroke="#dfe3f2" strokeWidth="4" />{hang}<circle cx={CX} cy="58" r="9" fill={light} {...ink(5)} /></g>
    : <g transform={`translate(${CX} 40)`}><circle r="30" fill={mid} {...ink(7)} /><circle r="19" fill={dark} stroke={light} strokeWidth="4" /><circle r="7" fill="#dfe3f2" {...ink(4)} /></g>}</g>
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
 * `division` I up to V, '' for Challenger. `lift` shows that lift's kit, `group` that muscle, `grip`
 * two fists on a bar with that many plates, none of them the overall plate. `locked`: not earned yet. `show`: the fire burns and the iron moves; without it
 * the medal is one still drawing. `plain`, for a list: no ribbon, no aura.
 */
export default function RankMedal({ tier, division = '', size = 72, lift, group, grip = 0, locked = false, show = false, plain = false }) {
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
    </> : lift ? <>
      <Frame d={DISC} look={look} /><Rim d={DISC} look={look} />
      <g className="medal-iron"><LiftKit lift={lift} rank={rank} look={look} /></g>
      {!plain && !CABLES.includes(kitOf(lift)) && <Pile rank={rank} look={look} kit={kitOf(lift)} />}
    </> : <g className="medal-iron"><Bumper rank={rank} look={look} /></g>}
    {!locked && !plain && division && <g transform={`translate(${CX} 224)`}>
      <path d="M-33 -15H37L30 15H-40Z" fill={INK} /><path d="M-30 -11H31L26 11H-35Z" fill={look.metal[0]} />
      <text x="-1" y="7.500" textAnchor="middle" fontSize="21" className="medal-div" fill={INK}>{division}</text></g>}
    {live && SPARKS.slice(0, 2 + Math.floor(rank / 2)).map(([x, y], i) =>
      <path key={i} className="medal-spark" style={{ animationDelay: i * 0.45 + 's' }} fill="#fff" d={`M${x} ${y - 12}Q${x} ${y} ${x + 12} ${y}Q${x} ${y} ${x} ${y + 12}Q${x} ${y} ${x - 12} ${y}Q${x} ${y} ${x} ${y - 12}Z`} />)}
  </svg>
}
