// A gym rank's medal, drawn like an anime cel: ink outline, two flat tones and a hard highlight. A
// lift's medal is the kit it is done with, breaking out of a round frame, with more of the gym piled
// up round it; a muscle group's is that muscle lit up on a shield; a plate milestone's is two fists
// on the loaded bar; the overall one is a bumper plate. The iron gets
// heavier with the tier, and the aura grows from nothing (Wood) to a blaze with lightning
// (Challenger). All drawn here; the muscles are the body map's (lib/body-geometry.js).
import { useEffect, useId, useState } from 'react'
import { GROUP_SLUGS, GROUP_VIEW, PLATES_BY_TIER, auraPath, boltPoints, kitOf } from '../lib/emblems.ts'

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

/** The fire, three drawings of it when it burns (`show`), shown in turn like cels. */
function Aura({ look, rank, show }) {
  const reach = 26 + rank * 6, rx = 88 + rank * 1.6, ry = 84 + rank
  const cel = frame => <>
    <path d={auraPath(CX, 112, rx, ry, reach, frame)} fill={look.aura[0]} />
    <path d={auraPath(CX, 114, rx * 0.97, ry * 0.97, reach * 0.66, frame + 1)} fill={look.aura[1]} />
    <path d={auraPath(CX, 116, rx * 0.95, ry * 0.95, reach * 0.34, frame + 2)} fill={look.aura[2]} />
  </>
  if (!show) return <g>{cel(0)}</g>
  return <>{[0, 1, 2].map(i => <g key={i} className="cel" style={{ animationDelay: `${i * 0.12}s` }}>{cel(i)}</g>)}</>
}

/** A steel bar through `d`: ink, steel, and its shadow side. */
const Steel = ({ d, w = 9 }) => <g fill="none" strokeLinecap="round" strokeLinejoin="round">
  <path d={d} stroke={INK} strokeWidth={w + 8} /><path d={d} stroke="#dfe3f2" strokeWidth={w} />
  <path d={d} stroke="#8f93b3" strokeWidth={w * 0.32} transform={`translate(0 ${w * 0.3})`} /></g>

/** One plate seen edge on, `h` high, standing on the bar at (x, y) and leaning with it. */
function Plate({ x, y, h, w, tilt = 0, look, alt }) {
  const [light, mid, dark] = look.metal
  return <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w / 3} fill={alt ? dark : mid} {...ink(4.500)} />
    <rect x={-w / 2 + 3} y={-h / 2 + 6} width={w / 4} height={h * 0.5} rx={w / 8} fill={light} />
  </g>
}

/** A loaded bar, level: `y` its height, `from` where the plates start, `big` the plates' height. Heavier bars bend. */
function Bar({ rank, look, y, from, w = 13, big }) {
  const n = PLATES_BY_TIER[rank], bend = 3 + rank * 2.6, end = from + n * w + 14
  const d = `M${CX - end} ${y + bend}Q${CX} ${y - bend} ${CX + end} ${y + bend}`
  return <g><Steel d={d} w={8} />
    {[-1, 1].map(s => Array.from({ length: n }, (_, i) => {
      const x = from + i * w + w / 2, h = big + rank * 1.2 - (i === n - 1 && n > 1 ? big * 0.26 : 0) - i * 2 - (rank === 0 ? big * 0.35 : 0)
      return <Plate key={s + '-' + i} x={CX + s * x} y={y + bend * (x / end) ** 2 * 1.4 - bend * 0.4} h={h} w={w} tilt={s * bend * 2 * x / end ** 2 * 46} look={look} alt={i % 2 === 1} />
    }))}
  </g>
}

/** The bar at a slant, big: pressed overhead, thrust up, or the EZ bar of a curl. */
function SlantBar({ rank, look, ez }) {
  const n = PLATES_BY_TIER[rank]
  return <g transform={`rotate(-24 ${CX} 106)`}>
    <Steel d={ez ? `M${CX - 126} 106H${CX - 34}L${CX - 20} 120L${CX - 7} 98H${CX + 7}L${CX + 20} 120L${CX + 34} 106H${CX + 126}` : `M${CX - 126} 106H${CX + 126}`} w={10} />
    {[-1, 1].map(s => Array.from({ length: n }, (_, i) =>
      <Plate key={s + '-' + i} x={CX + s * (46 + i * 14)} y={106} h={(ez ? 104 : 126) - (i === n - 1 && n > 1 ? 34 : i * 3) - (rank === 0 ? 40 : 0)} w={15} look={look} alt={i % 2 === 1} />))}
  </g>
}

function Bell({ look, rank, turn = -28, round = false }) {
  const [light, mid, dark] = look.metal, k = 0.86 + rank * 0.03
  return <g transform={`rotate(${turn} ${CX} 106) translate(${CX} 106) scale(${k})`}>
    <rect x="-50" y="-13" width="100" height="26" fill="#dfe3f2" {...ink(7)} /><path d="M-30 -5H30" stroke="#8f93b3" strokeWidth="4" strokeDasharray="5 5" />
    {[-1, 1].map(s => <g key={s} transform={`scale(${s} 1)`}>
      {round ? <><rect x="30" y="-50" width="26" height="100" rx="12" fill={mid} {...ink(7)} /><rect x="54" y="-40" width="24" height="80" rx="11" fill={dark} {...ink(7)} /><path d="M76 -8H92V8H76Z" fill="#dfe3f2" {...ink(6)} /><path d="M39 -34V6M62 -26V0" stroke={light} strokeWidth="6" strokeLinecap="round" /></> : <>
      <path d="M34 -52H78L98 -30V30L78 52H34L24 40V-40Z" fill={mid} {...ink(7)} /><path d="M27 14H95V29L77 49H35L27 39Z" fill={dark} />
      <path d="M50 -52V52M74 -52V52" {...ink(4)} /><path d="M36 -38V-6M60 -38V-10" stroke={light} strokeWidth="6" strokeLinecap="round" /></>}</g>)}
  </g>
}

/** A kettlebell standing at (x, y), `k` its size. */
function Kettle({ look, x, y, k = 1, label }) {
  const [light, mid, dark] = look.metal
  return <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-17 4L-22 -24Q-24 -46 0 -46Q24 -46 22 -24L17 4" fill="none" {...ink(19)} /><path d="M-17 4L-22 -24Q-24 -46 0 -46Q24 -46 22 -24L17 4" fill="none" stroke={mid} strokeWidth="9" strokeLinejoin="round" />
    <path d="M-20 -8H20Q38 6 38 26Q38 44 24 50H-24Q-38 44 -38 26Q-38 6 -20 -8Z" fill={mid} {...ink(6)} /><path d="M20 -5Q35 8 35 26Q35 42 23 47H-20Q24 40 20 -5Z" fill={dark} />
    <path d="M-27 24Q-28 10 -17 3" fill="none" stroke={light} strokeWidth="6" strokeLinecap="round" />
    {label && <text y="33" textAnchor="middle" fontSize="22" className="medal-div" fill="#fff" stroke={INK} strokeWidth="5" paintOrder="stroke">{label}</text>}
  </g>
}

/** The rest of the gym at the medal's feet, a piece more every other tier: a plate, a kettlebell, a dumbbell, a second bell. */
function Pile({ rank, look, kit }) {
  const [light, mid, dark] = look.metal, alt = { metal: [mid, dark, INK] }
  return <g>
    {rank >= 6 && !kit.startsWith('bell') && kit !== 'hand' && <g transform="translate(226 206) scale(.36) translate(-140 -106)"><Bell look={look} rank={4} turn={-14} /></g>}
    {rank >= 8 && <Kettle look={alt} x={92} y={186} k={0.5} />}
    {rank >= 2 && <g transform="translate(54 186)"><circle r="30" fill={mid} {...ink(6)} /><path d="M12 -25A27 27 0 0 1 -14 24Q16 14 12 -25Z" fill={dark} /><circle r="19" fill="none" stroke={light} strokeWidth="3" /><circle r="6" fill="#dfe3f2" {...ink(4)} /></g>}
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

/** A machine's weight stack, a slab more every other tier, with the pin in. */
function Slabs({ rank, look, bottom = 206, w = 104 }) {
  const n = 2 + Math.ceil(PLATES_BY_TIER[rank] * 0.7), h = 14, top = bottom - n * h, [light, mid, dark] = look.metal
  return <g>{Array.from({ length: n }, (_, i) => <g key={i}>
    <rect x={CX - w / 2} y={top + i * h} width={w} height={h} rx="3" fill={i % 2 ? dark : mid} {...ink(4)} />
    <rect x={CX - w / 2 + 7} y={top + i * h + 4} width="30" height="3" rx="1.500" fill={light} /></g>)}
    <path d={`M${CX} ${bottom - h / 2}H${CX + w / 2 + 16}`} {...ink(10)} /><path d={`M${CX} ${bottom - h / 2}H${CX + w / 2 + 14}`} stroke="#ffe14a" strokeWidth="4" />
    <circle cx={CX + w / 2 + 18} cy={bottom - h / 2} r="8" fill="#ffe14a" {...ink(4)} /></g>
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
  return <g><Slabs rank={rank} look={look} w={hang ? 96 : 116} />{hang
    ? <><path d={`M${CX} -4V58`} {...ink(9)} /><path d={`M${CX} -4V58`} stroke="#dfe3f2" strokeWidth="3" />{hang}<circle cx={CX} cy="58" r="9" fill={light} {...ink(5)} /></>
    : <><path d={`M${CX} 6V130`} {...ink(16)} /><path d={`M${CX} 6V130`} stroke="#dfe3f2" strokeWidth="8" /><circle cx={CX} cy="58" r="30" fill={mid} {...ink(7)} /><circle cx={CX} cy="58" r="17" fill="none" stroke={light} strokeWidth="5" /><circle cx={CX} cy="58" r="7" fill={INK} /></>}</g>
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

/** The overall medal's bumper plate, face on, the others racked behind it. */
function Bumper({ rank, look }) {
  const [light, mid, dark] = look.metal, n = PLATES_BY_TIER[rank], word = { textAnchor: 'middle', className: 'medal-div', fill: '#fff', stroke: INK, strokeWidth: 5, paintOrder: 'stroke' }
  return <g><Steel d={`M${CX - n * 9 - 24} ${96 - n * 5}L${CX} 106`} w={17} />
    {Array.from({ length: n - 1 }, (_, i) => n - 1 - i).map(i => <circle key={i} cx={CX - i * 9} cy={106 - i * 5} r="86" fill={i % 2 ? dark : mid} {...ink(6)} />)}
    <circle cx={CX} cy="106" r="86" fill={mid} {...ink(7)} /><path d={`M${CX + 59} 47A83 83 0 1 1 ${CX - 59} 165A110 110 0 0 0 ${CX + 59} 47Z`} fill={dark} />
    <Grain look={look} />
    <circle cx={CX} cy="106" r="66" fill="none" {...ink(5)} /><circle cx={CX} cy="106" r="61" fill="none" stroke={light} strokeWidth="4" />
    <path d={`M${CX - 72} 78A77 77 0 0 1 ${CX - 30} 35`} fill="none" stroke={light} strokeWidth="7" strokeLinecap="round" />
    <text x={CX} y="77" fontSize="19" {...word}>GYM</text><text x={CX} y="152" fontSize="19" {...word}>RAT</text>
    <circle cx={CX} cy="106" r="21" fill="#dfe3f2" {...ink(6)} /><circle cx={CX} cy="106" r="9" fill={INK} /></g>
}

const SHIELD = 'M140 14L224 36Q232 130 198 176L140 220L82 176Q48 130 56 36Z'
const DISC = 'M58 106A82 82 0 1 0 222 106A82 82 0 1 0 58 106Z'
// What the tier is made of, over the frame and the plate: wood grain, a gem's cut; the metals stay smooth.
const GEMS = ['emerald', 'sapphire', 'ruby', 'diamond'].map(t => LOOK[t])
const Grain = ({ look }) => (look === LOOK.wood
  ? <g fill="none" stroke={look.metal[2]} strokeWidth="4" strokeLinecap="round" opacity=".75">
    <path d="M72 78Q104 64 138 74T206 66M64 104Q92 96 112 102M166 104Q190 94 216 102M68 132Q104 144 140 134T212 138M88 160Q120 170 150 162T194 164" /></g>
  : GEMS.includes(look) ? <g stroke={look.metal[look === LOOK.diamond ? 2 : 0]} strokeWidth="3" strokeLinejoin="round" opacity=".8">
    <path d="M140 26L196 50L220 106L196 162L140 186L84 162L60 106L84 50Z" fill="none" />
    <path d="M140 26L108 50H172ZM84 50H108L74 82ZM60 106L74 82V130Z" fill={look.metal[0]} fillOpacity=".55" />
    <path d="M172 50H196L206 82ZM220 106L206 82V130ZM206 130L196 162H172ZM140 186L172 162H108ZM84 162H108L74 130Z" fill={look.metal[2]} fillOpacity=".6" /></g> : null)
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
      {!plain && <Pile rank={rank} look={look} kit={kitOf(lift)} />}
    </> : <g className="medal-iron"><Bumper rank={rank} look={look} /></g>}
    {!locked && !plain && division && <g transform={`translate(${CX} 224)`}>
      <path d="M-33 -15H37L30 15H-40Z" fill={INK} /><path d="M-30 -11H31L26 11H-35Z" fill={look.metal[0]} />
      <text x="-1" y="7.500" textAnchor="middle" fontSize="21" className="medal-div" fill={INK}>{division}</text></g>}
    {live && SPARKS.slice(0, 2 + Math.floor(rank / 2)).map(([x, y], i) =>
      <path key={i} className="medal-spark" style={{ animationDelay: i * 0.45 + 's' }} fill="#fff" d={`M${x} ${y - 12}Q${x} ${y} ${x + 12} ${y}Q${x} ${y} ${x} ${y + 12}Q${x} ${y} ${x - 12} ${y}Q${x} ${y} ${x} ${y - 12}Z`} />)}
  </svg>
}
