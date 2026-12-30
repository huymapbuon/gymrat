// The lifter showing an exercise from the side (lib/moves.ts has the joints), in the pen and tones of
// Lifter.jsx. The muscles that work are red. The near plate is left out so the body stays in view.
import { useEffect, useState } from 'react'
import { figureOf, tone } from '../lib/lifter.ts'
import { brush, limb, lock, outline } from '../lib/ink.ts'
import { MOVES, FLOOR, BONE, PLATE, phase } from '../lib/moves.ts'
import { INK } from './RankMedal.jsx'
import { Cel } from './Lifter.jsx'

const Line = ({ p, w = 3, c = INK, o }) => <path d={brush(p, w)} fill={c} opacity={o} />
const HOT = '#ff4d3d', HOT_D = '#c81f2e'
const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** A limb between two joints from [how far along, width in front, width behind]. */
const bone = (a, b, w) => outline(limb(w.map(([t, f, k]) => [...along(a, b, t), f, k])))
/** A muscle on a limb: a spindle between two places along it, `f` out in front and `k` behind (below 0: the other side). */
const belly = (a, b, t0, t1, f, k) => { const c = (f - k) / 2; return bone(a, b, [[t0, c, -c], [t0 + (t1 - t0) * 0.28, c + (f - c) * 0.85, k * 0.85 - c * 0.15], [t0 + (t1 - t0) * 0.6, f, k], [t1, c * 0.8, -c * 0.8]]) }
/** Points given in the torso's own frame (up it, in front of it) put where the torso is. */
const frame = (hip, lean) => { const s = Math.sin(lean * Math.PI / 180), c = Math.cos(lean * Math.PI / 180); return pts => pts.map(([u, v]) => [hip[0] + u * s + v * c, hip[1] - u * c + v * s]) }

/* The head from the side, in the front view's measures: top 20, chin 113, facing right. */
const FACE = outline([[-6, 19], [18, 23], [32, 44], [33.5, 62], [32, 72], [36, 82], [41.5, 90]], [[41.5, 90], [35, 94.5]], [[35, 94.5], [37, 99], [34.5, 101.5], [36, 105], [33, 109], [31, 115], [22, 117]], [[22, 117], [2, 109], [-9, 96], [-20, 92], [-34, 84], [-41, 60], [-33, 32], [-6, 19]])
const SIDE = {
  spiky: { d: ['M-40 78Q-50 14 -4 13Q34 14 34 50L24 46L10 60L-2 62L-10 78L-22 92Z', lock(-34, 74, -26, 90, -52, 104, -0.1), lock(-42, 56, -34, 80, -64, 84, -0.1), lock(-42, 40, -38, 62, -72, 58, -0.1), lock(-36, 24, -40, 48, -70, 28, -0.1), lock(-26, 16, -36, 34, -54, 0, -0.1), lock(-14, 12, -30, 22, -32, -16, -0.1), lock(4, 13, -18, 14, -4, -20, -0.1), lock(18, 17, 0, 12, 24, -10, -0.1), lock(28, 30, 10, 14, 46, 8, -0.12), lock(33, 44, 22, 22, 54, 34, -0.12),
    lock(20, 34, 34, 44, 38, 72, 0.12), lock(8, 36, 26, 40, 26, 74, 0.12), lock(-6, 40, 14, 40, 10, 78, 0.12), lock(-14, 46, 0, 46, -8, 100, 0.06)], lines: [[[-8, 20], [-26, 26], [-44, 30]], [[-14, 34], [-32, 44], [-50, 56]], [[6, 20], [18, 34], [24, 54]], [[-2, 26], [6, 42], [8, 62]]], shine: 'M-30 34Q-16 20 4 21Q18 23 26 36L19 33L14 27L8 34L1 25L-6 34L-12 27L-20 38L-23 32Z' },
  ponytail: { back: outline([[-30, 26], [-58, 14], [-84, 40], [-86, 92], [-70, 134]], [[-70, 134], [-62, 96], [-56, 66], [-34, 48]]), d: ['M-41 70Q-50 13 -4 12Q34 13 35 52L20 40L-2 58L-8 76L-24 92Q-40 86 -41 70Z', lock(12, 28, 34, 44, 38, 76, 0.14), lock(0, 30, 24, 36, 24, 76, 0.14), lock(-10, 44, 2, 48, -4, 112, 0.08)], lines: [[[8, 18], [-14, 22], [-36, 30]], [[2, 26], [-18, 36], [-36, 46]], [[12, 20], [24, 34], [30, 52]]], shine: 'M-28 34Q-14 21 4 21Q18 23 26 36L19 33L14 27L8 34L1 25L-6 34L-12 27L-20 38L-23 32Z' },
}
function SideHead({ look, effort }) {
  const skin = look.skin, c = look.hairColor, h = SIDE[look.hair] || SIDE.spiky, sd = tone(skin, -0.24), female = look.body === 'female'
  return <g transform="scale(.94)">
    {h.back && <Cel d={h.back} c={tone(c, -0.14)} dark={tone(c, -0.36)}><Line p={[[-48, 24], [-70, 50], [-72, 100]]} w={2.4} c={tone(c, -0.62)} /></Cel>}
    <Cel d={FACE} c={skin} dx={4} dy={-5}><g transform="translate(2 5)" fill={sd}>{h.d.map((d, i) => <path key={i} d={d} />)}</g><Line p={[[14, 95], [19, 94], [24, 95]]} w={5} c="#ff5d5d" o=".3" /></Cel>
    <path d="M18 74Q26 70 31.500 73Q32 82 27 87Q20 88 18 74Z" fill="#fff" /><path d="M23 72Q30 70 31.500 74Q31 83 27 86.500Q22 84 23 72Z" fill={INK} /><path d="M25 78Q30 76 30.500 79Q30 84 27 85.500Q24 83 25 78Z" fill="#b5651d" /><circle cx="27" cy="75" r="1.800" fill="#fff" />
    <Line p={[[13, 77], [19, 71.5], [27, 69.5], [34, 73]]} w={female ? 5 : 4.4} />{female && <Line p={[[17, 73], [13, 71], [10, 67]]} w={2.6} />}
    <Line p={effort ? [[15, 62], [24, 63], [33, 67.5]] : [[15, 64], [24, 60], [33, 62]]} w={female ? 2.8 : 4.4} c={tone(c, -0.5)} />
    {effort ? <><path d="M36 100L24 99Q23 106 34 106.500Z" fill="#fff" stroke={INK} strokeWidth="2.200" strokeLinejoin="round" /><path d="M29 99.500V106" stroke={INK} strokeWidth="1.200" /></> : <Line p={[[36, 101], [30, 102.5], [25, 100.5]]} w={2.4} />}
    <Cel d={h.d} c={c} dark={tone(c, -0.3)} dx={4} dy={-7}><path d={h.shine} fill={tone(c, 0.42)} />{h.lines.map((p, i) => <Line key={i} p={p} w={2.4} c={tone(c, -0.62)} />)}</Cel>
    <Cel d={outline([[-3, 74], [-12, 66], [-19, 74], [-14, 88], [-5, 92], [-3, 74]])} c={skin} w={4} dx={2} dy={-2} /><Line p={[[-7, 74], [-14, 74], [-11, 84]]} w={1.8} c={tone(skin, -0.5)} />
    {effort && <Cel d="M9 74Q19 88 10 93Q1 90 9 74Z" c="#aef0ff" dark="#5cc4f0" w={2.6} dx={-2} dy={-2} />}
  </g>
}

const Plate = ({ at, r = PLATE }) => <g transform={`translate(${at[0]} ${at[1]})`}>
  <Cel d={`M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`} c="#ea1c33" dark="#9f0c28" dx={-7} dy={-5}><circle r={r * 0.74} fill="none" stroke="#ffd9c4" strokeWidth="3" /><path d={brush([[-r * 0.8, -r * 0.3], [-r * 0.58, -r * 0.67], [-r * 0.2, -r * 0.85]], 5)} fill="#ff9a9a" /></Cel>
</g>
const Collar = ({ at }) => <g transform={`translate(${at[0]} ${at[1]})`}><circle r="9" fill="#e6e9f6" stroke={INK} strokeWidth="3.400" /><circle r="3.200" fill={INK} /></g>
const Bell = ({ at, turn }) => <g transform={`translate(${at[0]} ${at[1]}) rotate(${turn})`}><Cel d="M-21 -11L-11 -21H11L21 -11V11L11 21H-11L-21 11Z" c="#4a4273" dark="#2c2550" /><path d="M-10 -13H10L14 -8" fill="none" stroke="#8d84c4" strokeWidth="3.500" strokeLinecap="round" /></g>

function Leg({ p, g, look, hot, far, s }) {
  const off = far ? [16, -5] : [0, 0], at = q => [q[0] + off[0], q[1] + off[1]], hip = far ? [p.hip[0] + 5, p.hip[1] - 1] : p.hip, knee = at(p.knee), ankle = at(p.ankle)
  const T = g.thigh, K = g.knee, Q = g.calf, skin = far ? tone(look.skin, -0.2) : look.skin, mark = tone(look.skin, -0.46), c = far ? tone(look.shorts, -0.3) : look.shorts, bent = Math.hypot(hip[0] - ankle[0], hip[1] - ankle[1]) < 170
  const thigh = [[0, T * 0.95, T * 1.05], [0.3, T * 1.02, T * 0.98], [0.65, T * 0.86, T * 0.72], [0.92, K + 1, K], [1.06, K * 0.8, K * 0.7]], half = [[0, T * 1.02, T * 1.1], [0.25, T * 1.1, T * 1.08], [0.5, T * 1.06, T]]
  return <g>
    <Cel d={[bone(hip, knee, thigh), bone(knee, ankle, [[-0.05, K * 0.7, K * 0.7], [0.06, K, K * 0.9], [0.28, Q * 0.66, Q * 1.25], [0.55, Q * 0.6, Q * 0.95], [0.9, 7, 7.5], [1.04, 7, 8]])]} c={skin}>
      {!far && hot.includes('thigh') && <><path d={belly(hip, knee, 0.2, 0.93, T * 0.92, -T * 0.02)} fill={HOT} /><Line p={[along(hip, knee, 0.42), along(hip, knee, 0.68), along(hip, knee, 0.88)]} w={3} c={HOT_D} /></>}
      {!far && hot.includes('ham') && <path d={belly(hip, knee, 0.2, 0.94, -T * 0.1, T * 0.9)} fill={HOT} />}
      {!far && <Line p={[along(knee, ankle, 0.12), along(knee, ankle, 0.36), along(knee, ankle, 0.62)].map(([x, y]) => [x - 2, y])} w={1.5 + 2 * s.calves} c={mark} />}
    </Cel>
    {/* shoe, flat on the floor */}
    <g transform={`translate(${ankle[0]} ${FLOOR - 14 + off[1]})`}><Cel d={outline([[-11, -6], [-15, 6], [-13, 13]], [[-13, 13], [12, 14], [42, 13]], [[42, 13], [42, 4], [26, -1], [10, -8]])} c={far ? '#d5d1ec' : '#ffffff'} dark="#a9a3d0" /><Line p={[[-13, 8], [14, 9.5], [42, 8]]} w={2.6} /><Line p={[[12, -4], [16, -1], [20, 1]]} w={2.2} /></g>
    <Cel d={[bone(hip, knee, half), `M${hip[0] - T * 1.06} ${hip[1]}A${T * 1.06} ${T * 1.06} 0 1 1 ${hip[0] + T * 1.06} ${hip[1]}A${T * 1.06} ${T * 1.06} 0 1 1 ${hip[0] - T * 1.06} ${hip[1]}Z`]} c={c} dark={tone(c, -0.34)}>
      {!far && <Line p={[along(hip, knee, 0.02), along(hip, knee, 0.25), along(hip, knee, 0.5)]} w={5} c="#fff" o=".85" />}
      {!far && hot.includes('glute') && <path d={bone(hip, knee, [[-0.2, -T * 0.6, T * 0.75], [0, -T * 0.42, T * 1.2], [0.2, -T * 0.5, T * 1.15], [0.36, -T * 0.86, T * 0.92]])} fill={HOT} />}
      {!far && bent && <Line p={[[hip[0] + T * 0.9, hip[1] - T * 0.7], [hip[0] + T * 0.5, hip[1] - T * 0.35], [hip[0] + T * 0.1, hip[1] - T * 0.25]]} w={3} c={tone(c, -0.6)} />}
    </Cel>
  </g>
}

function Arm({ p, g, look, hot, far, s, bell }) {
  const off = far ? [6, -3] : [0, 0], at = q => [q[0] + off[0], q[1] + off[1]], S = at(p.shoulder), E = at(p.elbow), H = at(p.hand), A = g.arm, F = g.fore, D = g.delt
  const skin = far ? tone(look.skin, -0.2) : look.skin, mark = tone(look.skin, -0.46), on = m => !far && hot.includes(m), dir = Math.atan2(H[1] - E[1], H[0] - E[0]) * 180 / Math.PI
  const fold = Math.max(0, 1 - Math.hypot(H[0] - S[0], H[1] - S[1]) / 125) * (bell ? 1 : 0.4)
  return <g>
    <Cel d={[bone(S, E, [[-0.23, D * 0.3, D * 0.3], [-0.16, D * 0.72, D * 0.72], [0, D, D], [0.3, A * 1.02, A * 1.04], [0.55, A * (1 + 0.55 * fold), A * 1.02], [0.85, A * 0.72 + 1, A * 0.7 + 1], [1.02, g.elbow, g.elbow]])]} c={skin}>
      {on('biceps') && <path d={belly(S, E, 0.18, 0.96, A * (1.15 + 0.6 * fold), -A * 0.05)} fill={HOT} />}
      {on('triceps') && <path d={belly(S, E, 0.1, 0.95, -A * 0.05, A * 1.15)} fill={HOT} />}
      {!far && <><Line p={[along(S, E, 0.3), along(S, E, 0.6), along(S, E, 0.9)]} w={1.6 + 2 * s.biceps} c={on('biceps') || on('triceps') ? HOT_D : mark} /></>}
    </Cel>
    <Cel d={bone(E, H, [[-0.12, g.elbow * 0.7, g.elbow * 0.7], [0.04, g.elbow * 1.05, g.elbow * 1.05], [0.3, F, F * 1.05], [0.65, F * 0.78, F * 0.76], [0.98, g.wrist + 0.5, g.wrist + 0.5]])} c={skin}>{!far && <Line p={[along(E, H, 0.15), along(E, H, 0.4), along(E, H, 0.7)]} w={1.4 + 1.8 * s.biceps} c={mark} />}</Cel>
    {fold < 0.35 && <path d={bone(along(S, E, 0.86), along(E, H, 0.14), [[0, g.elbow * 0.6, g.elbow * 0.6], [0.5, g.elbow * 0.86, g.elbow * 0.7], [1, g.elbow * 0.6, g.elbow * 0.6]])} fill={skin} />}
    {!far && <g transform={`translate(${H[0]} ${H[1]}) rotate(${dir})`}><Cel d={outline([[-9, -8], [2, -11], [11, -6], [12, 5], [5, 11], [-6, 9], [-9, -8]])} c={skin} dx={-2} dy={-3} />{[-5, 0, 5].map(y => <Line key={y} p={[[11, y], [5, y + 0.6], [0, y]]} w={2} />)}</g>}
  </g>
}

/** One still moment, `at` 0 to 1 into the way down. */
export function MoveFrame({ move, look, shape: s, at, className = '', title }) {
  const m = MOVES[move], p = m.pose(at), g = figureOf(s, look.body), k = look.body === 'female' ? 0.62 : 1, on = x => m.hot.includes(x), T = BONE.torso
  const cl = look.top === 'bare' ? look.skin : look.topColor, mark = tone(cl, look.top === 'bare' ? -0.46 : -0.52), put = frame(p.hip, p.lean), effort = at > 0.25 && move !== 'curl' || at > 0.6
  const front = 20 + 6 * k * s.chest + 4 * s.fat + (k < 1 ? 3 : 0), back = 19 + 8 * k * s.back + 3 * s.fat, tum = 15 + 26 * s.fat
  const torso = outline(put([[12, -g.thigh * 1.02], [T * 0.24, -17 - 3 * s.fat], [T * 0.42, -15 - 4 * s.back], [T * 0.72, -back], [T * 0.94, -back * 0.86], [T * 1.07, -13], [T * 1.13, 2]]), put([[T * 1.13, 2], [T * 1.02, 11], [T * 0.86, front * 0.92], [T * 0.7, front + 1], [T * 0.55, front * 0.9], [T * 0.3, tum], [T * 0.18, tum * 1.05], [10, Math.max(tum, g.thigh * 0.9)]]))
  const [hx, hy] = put([[T * 1.17, 0]])[0], nk = g.neck * 0.86, neck = outline(put([[T * 0.98, -nk - 5], [T * 1.14, -nk + 1], [T * 1.36, -nk + 4]]), put([[T * 1.36, nk + 6], [T * 1.14, nk + 2], [T * 0.98, nk + 4]]))
  const [x, y, w, h] = m.view
  return <svg className={('move ' + className).trim()} viewBox={`${x} ${y} ${w} ${h}`} {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}>
    <ellipse cx={p.ankle[0] + (p.bench ? -110 : 14)} cy={FLOOR + 1} rx={p.bench ? 170 : 92} ry="7" fill={INK} opacity=".22" />
    {m.kg === 'plate' ? <Plate at={[p.bar[0] + 5, p.bar[1] - 3]} /> : <Bell at={[p.bar[0] + 7, p.bar[1] - 4]} turn={0} />}
    <Arm far p={p} g={g} look={look} hot={[]} s={s} bell={m.kg === 'bell'} />
    <Leg far p={p} g={g} look={look} hot={[]} s={s} />
    {p.bench && <><Cel d={`M${p.bench.x1 + 28} ${p.bench.y + 8}H${p.bench.x1 + 40}V${FLOOR}H${p.bench.x1 + 28}ZM${p.bench.x2 - 40} ${p.bench.y + 8}H${p.bench.x2 - 28}V${FLOOR}H${p.bench.x2 - 40}Z`} c="#8d86b8" dark="#5b5488" /><Cel d={`M${p.bench.x1} ${p.bench.y - 2}Q${p.bench.x1} ${p.bench.y - 7} ${p.bench.x1 + 6} ${p.bench.y - 7}H${p.bench.x2 - 6}Q${p.bench.x2} ${p.bench.y - 7} ${p.bench.x2} ${p.bench.y - 2}V${p.bench.y + 9}H${p.bench.x1}Z`} c="#3a3356" dark="#221b3c" /></>}
    <Cel d={neck} c={tone(look.skin, -0.12)} dark={tone(look.skin, -0.28)} />
    <g transform={`translate(${hx} ${hy}) rotate(${p.head}) translate(-1 -115)`}><SideHead look={look} effort={effort} /></g>
    <Leg p={p} g={g} look={look} hot={m.hot} s={s} />
    <Cel d={torso} c={cl} dx={-7} dy={-2}>
      {on('chest') && <path d={outline(put([[T * 0.58, front * 0.2], [T * 0.56, front + 6], [T * 0.75, front + 6], [T * 0.98, 16]]), put([[T * 0.9, 0], [T * 0.74, -2]]))} fill={HOT} />}
      {on('back') && <path d={outline(put([[T * 0.3, -8], [T * 0.28, -30], [T * 0.7, -40], [T * 1, -30]]), put([[T * 0.88, -6], [T * 0.6, -4]]))} fill={HOT} />}
      <Line p={put([[T * 0.58, front], [T * 0.55, front * 0.55], [T * 0.6, front * 0.1]])} w={2 + 2 * s.chest} c={on('chest') ? HOT_D : mark} />
      <Line p={put([[T * 0.34, tum - 2], [T * 0.29, tum * 0.4], [T * 0.31, -2]])} w={2.6} c={mark} /><Line p={put([[T * 0.2, -16], [T * 0.23, -4], [T * 0.2, 6]])} w={2.6} c={mark} />
    </Cel>
    {m.kg === 'plate' && !p.bench && move === 'squat' && <Collar at={p.bar} />}
    {m.kg === 'bell' && <Bell at={p.bar} turn={0} />}
    <Arm p={p} g={g} look={look} hot={m.hot} s={s} bell={m.kg === 'bell'} />
    {move !== 'squat' && m.kg === 'plate' && <Collar at={p.bar} />}
  </svg>
}

/** The exercise, moving; still when the system asks for less motion. */
export default function Move(props) {
  const [t, setT] = useState(0), m = MOVES[props.move]
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    let id, from
    const tick = now => { from ??= now; setT((now - from) / 1000); id = requestAnimationFrame(tick) }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [])
  return <MoveFrame {...props} at={phase(m, t)} />
}
