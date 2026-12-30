// Your lifter, drawn from numbers: lib/lifter.ts turns ranks and body fat into widths, this file turns
// widths into an anime character, in one of three poses, plus the over-the-shoulder view of the meme
// shot (CoachScene.jsx). Two flat tones and an ink line, like the rest of the fork's art.
import { figureOf, limb, tone } from '../lib/lifter.ts'
import { INK } from './RankMedal.jsx'

const ink = (w = 5) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round' })
const Mirror = ({ children }) => <>{children}<g transform="scale(-1 1)">{children}</g></>

/** One limb in two tones: the shade with the ink round it, the light on the side of the sun. */
function Limb({ p, color, w = 5, sun = -1 }) {
  const [x1, y1, a, x2, y2, b] = p
  return <><path d={limb(...p)} fill={tone(color, -0.24)} {...ink(w)} />
    <path d={limb(x1 + sun * a * 0.2, y1 - a * 0.08, a * 0.74, x2 + sun * b * 0.2, y2, b * 0.7)} fill={color} /></>
}

/* ---- hair: what hangs behind the head, and what sits on it. The head's middle is x 0, its top y 34. ---- */
const HAIR_BACK = {
  long: 'M-44 74Q-50 28 0 26Q50 28 44 74Q48 120 56 164Q34 178 0 172Q-34 178 -56 164Q-48 120 -44 74Z',
  bob: 'M-45 74Q-50 28 0 26Q50 28 45 74Q50 104 46 126Q26 136 0 132Q-26 136 -46 126Q-50 104 -45 74Z',
  ponytail: 'M20 40Q58 14 70 50Q80 96 62 142Q52 128 48 112Q50 76 20 56Z',
}
const HAIR_FRONT = {
  spiky: 'M-42 84Q-50 60 -44 50L-54 40L-38 36L-40 18L-22 26L-10 6L4 22L22 6L26 26L44 20L40 38L54 44L44 54Q50 62 42 84Q38 72 32 66L24 74L18 60L6 72L-2 58L-14 72L-20 60L-32 70Q-38 74 -42 84Z',
  twoblock: 'M-42 88Q-52 24 2 24Q52 24 42 88Q40 74 34 68Q12 64 4 42Q-6 66 -34 68Q-40 74 -42 88Z',
  undercut: 'M-39 66Q-48 34 -30 24Q-22 6 6 6L0 14Q26 2 44 18L34 22Q54 30 41 64Q36 50 26 46L14 52L8 43L-4 51L-12 43Q-30 48 -39 66Z',
  buzz: 'M-40 80Q-44 34 0 33Q44 34 40 80Q36 62 28 57Q0 51 -28 57Q-36 62 -40 80Z',
  curly: 'M-42 84Q-54 78 -48 64Q-58 52 -46 42Q-48 26 -32 26Q-26 12 -10 18Q2 8 14 18Q30 12 34 28Q50 30 46 44Q58 54 48 66Q54 78 42 84Q42 70 32 68Q24 74 16 64Q6 72 -2 62Q-12 72 -20 63Q-28 74 -34 68Q-42 72 -42 84Z',
  bob: 'M-44 92Q-52 26 0 25Q52 26 44 92Q40 80 38 72L26 74L22 68L10 74L4 68L-8 74L-14 68L-26 74L-38 72Q-40 80 -44 92Z',
  long: 'M-44 92Q-52 26 0 25Q52 26 44 92Q42 74 30 62Q14 56 8 42Q-6 64 -34 68Q-42 76 -44 92Z',
  ponytail: 'M-42 86Q-50 27 0 26Q50 27 42 86Q40 70 30 60Q10 56 -6 42Q-10 60 -34 68Q-40 74 -42 86Z',
  bun: 'M-41 82Q-48 30 0 29Q48 30 41 82Q38 66 26 58Q0 48 -26 58Q-38 66 -41 82Z',
}
const SHINE = { undercut: 'M-26 34Q-14 20 8 20M16 28Q26 24 34 32', buzz: null, bald: null }

function HairBack({ look }) {
  const d = HAIR_BACK[look.hair], c = look.hairColor
  return <>
    {d && <path d={d} fill={tone(c, -0.3)} {...ink()} />}
    {look.hair === 'bun' && <><circle cx="0" cy="18" r="19" fill={c} {...ink()} /><path d="M-8 12Q2 4 10 14" fill="none" stroke={tone(c, 0.4)} strokeWidth="4" strokeLinecap="round" /></>}
  </>
}
function HairFront({ look }) {
  const d = HAIR_FRONT[look.hair], c = look.hairColor, shine = look.hair in SHINE ? SHINE[look.hair] : 'M-26 42Q-14 32 0 32'
  return <>
    {(look.hair === 'undercut' || look.hair === 'twoblock') && <path d="M-40 82Q-42 58 -34 52L-32 68ZM40 82Q42 58 34 52L32 68Z" fill={tone(c, -0.2)} {...ink(3)} />}
    {d && <path d={d} fill={c} {...ink()} />}
    {shine && d && <path d={shine} fill="none" stroke={tone(c, 0.4)} strokeWidth="5" strokeLinecap="round" />}
    {look.hair === 'bald' && <path d="M-22 48Q-14 39 -4 38" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />}
  </>
}

/* ---- the face ---- */
const Shine = ({ c }) => <Mirror>
  <ellipse cx="17" cy="86" rx="9.500" ry="12.500" fill="#fff" {...ink(3.500)} /><ellipse cx="16.500" cy="87.500" rx="7" ry="10" fill={c} /><ellipse cx="16.500" cy="92" rx="4.500" ry="4.500" fill={tone(c, 0.5)} />
</Mirror>
const EYE = {
  bright: <><Shine c="#5b2f16" />{[-20, 13].map(x => <g key={x}><circle cx={x} cy="82" r="3.500" fill="#fff" /><circle cx={x + 6} cy="91" r="1.800" fill="#fff" /></g>)}
    <Mirror><path d="M5 78Q17 68 29 79" fill="none" {...ink(5)} /><path d="M8 65L26 63" fill="none" {...ink(4)} /></Mirror></>,
  fierce: <Mirror><path d="M6 86L29 77Q29 95 18 95Q9 94 6 86Z" fill="#fff" {...ink(3.500)} /><circle cx="17.500" cy="88" r="4.500" fill={INK} /><path d="M4 82L31 70" fill="none" {...ink(7)} /></Mirror>,
  cool: <Mirror><path d="M6 85H29Q28 95 18 95Q8 95 6 85Z" fill="#fff" {...ink(3.500)} /><circle cx="17.500" cy="88.500" r="5" fill="#3c6fb8" /><circle cx="17.500" cy="88.500" r="2.200" fill={INK} /><path d="M4 84H31" fill="none" {...ink(5.500)} /><path d="M7 72H27" fill="none" {...ink(4.500)} /></Mirror>,
  happy: <Mirror><path d="M7 90Q17 76 28 90" fill="none" {...ink(5.500)} /><path d="M8 69Q17 63 26 67" fill="none" {...ink(4)} /></Mirror>,
}
function Beard({ look, g }) {
  if (look.body === 'female' || look.beard === 'none') return null
  const c = look.hair === 'bald' && look.hairColor === '#e9e6f6' ? look.hairColor : tone(look.hairColor, -0.1)
  const full = `M${-g.cheek + 1} 88Q${-g.cheek + 6} 102 -18 103Q0 95 18 103Q${g.cheek - 6} 102 ${g.cheek - 1} 88Q${g.cheek - 2} 116 ${g.jaw} 127Q0 142 ${-g.jaw} 127Q${-g.cheek + 2} 116 ${-g.cheek + 1} 88Z`
  if (look.beard === 'goatee') return <path d="M-11 116Q0 111 11 116Q12 132 0 137Q-12 132 -11 116Z" fill={c} {...ink(3.500)} />
  return look.beard === 'full' ? <path d={full} fill={c} {...ink(4)} /> : <path d={full} fill={c} opacity=".28" />
}

function Head({ look, g, joy, fat }) {
  const { cheek: c, jaw: j } = g, sd = tone(look.skin, -0.22)
  const face = `M${-c} 72Q${-c - 1} 104 ${-j} 124Q0 ${134 + fat * 4} ${j} 124Q${c + 1} 104 ${c} 72Q${c} 34 0 34Q${-c} 34 ${-c} 72Z`
  return <g className="lf-head">
    <Mirror><ellipse cx={c + 1} cy="87" rx="8" ry="11" fill={sd} {...ink()} /></Mirror>
    <path d={face} fill={look.skin} {...ink()} />
    <path d={`M${c - 2} 70Q${c - 2} 104 ${j - 1} 121Q14 129 2 129Q28 116 ${c - 13} 74Z`} fill={sd} />
    {fat > 0.72 && <path d={`M${-j * 0.7} 131Q0 142 ${j * 0.7} 131`} fill="none" {...ink(3.500)} />}
    <Beard look={look} g={g} />
    <Mirror><ellipse cx="27" cy="102" rx="6" ry="3.200" fill="#ff6f6f" opacity=".55" /></Mirror>
    {EYE[joy && look.eyes !== 'bright' ? 'happy' : look.eyes]}
    {joy ? <><path d="M-13 104Q0 109 13 104Q12 121 0 121Q-12 121 -13 104Z" fill="#a3182c" {...ink(3.500)} /><path d="M-10 107Q0 110 10 107L9 111H-9Z" fill="#fff" />
      <Mirror><path d="M29 97Q38 111 30 114Q22 112 29 97Z" fill="#8fe3ff" {...ink(3)} /></Mirror></>
      : look.eyes === 'fierce' ? <path d="M-9 112Q2 108 11 109" fill="none" {...ink(4.500)} /> : <path d="M-10 107Q1 117 12 106" fill="none" {...ink(4.500)} />}
    <path d="M-1 97L3 98" fill="none" {...ink(3)} />
    <HairFront look={look} />
    {look.extra === 'headband' && <><path d={`M${-c - 2} 56Q0 40 ${c + 2} 56V67Q0 51 ${-c - 2} 67Z`} fill="#e5192f" {...ink(4)} /><path d="M0 45L2 50H7L3 53L5 58L0 55L-5 58L-3 53L-7 50H-2Z" fill="#ffe14a" /></>}
    {look.extra === 'glasses' && <><Mirror><rect x="4" y="75" width="27" height="23" rx="8" fill="#fff" fillOpacity=".22" {...ink(4)} /><path d={`M31 83L${c} 81`} {...ink(4)} /></Mirror><path d="M-4 84H4" {...ink(4)} /></>}
  </g>
}

/* ---- the body ---- */
const Shoe = ({ x }) => <path d={`M${x - 11} 392Q${x - 13} 408 ${x - 10} 410H${x + 21}Q${x + 22} 398 ${x + 9} 392Z`} fill="#fff" {...ink()} />

function Torso({ look, g, s }) {
  const { shoulder: S, chest: C, waist: W, hip: H, neck: n, trap } = g, female = look.body === 'female'
  const skin = look.skin, sd = tone(skin, -0.24), cl = look.topColor, cd = tone(cl, -0.24)
  const sideTo = (y, x) => `Q${W * 0.98} 222 ${W} 244Q${W + 1} 258 ${x} ${y}`
  const half = k => `${k * n} 128V${142 - trap * 0.5}Q${k * (n + 5)} ${152 - trap * 0.6} ${k * S * 0.74} 158Q${k * S} 162 ${k * (S - 4)} 178L${k * C} 200`
  const body = `M${half(-1)}Q${-W * 0.98} 222 ${-W} 244Q${-W - 1} 258 ${-H} 280H${H}Q${W + 1} 258 ${W} 244Q${W * 0.98} 222 ${C} 200L${S - 4} 178Q${S} 162 ${S * 0.74} 158Q${n + 5} ${152 - trap * 0.6} ${n} ${142 - trap * 0.5}V128Z`
  const st = S * 0.52, dip = 172
  const shirt = look.top === 'tee' ? `M${-n - 4} ${150 - trap * 0.5}Q${-S * 0.5} 156 ${-S * 0.74} 158Q${-S} 162 ${-S + 4} 178L${-C} 200Q${-W * 0.98} 222 ${-W} 244Q${-W - 1} 258 ${-H} 278H${H}Q${W + 1} 258 ${W} 244Q${W * 0.98} 222 ${C} 200L${S - 4} 178Q${S} 162 ${S * 0.74} 158Q${S * 0.5} 156 ${n + 4} ${150 - trap * 0.5}Q0 168 ${-n - 4} ${150 - trap * 0.5}Z`
    : look.top === 'tank' ? `M${-st} 156L${-st * 0.62} 154Q${-st * 0.55} ${dip + 10} 0 ${dip + 12}Q${st * 0.55} ${dip + 10} ${st * 0.62} 154L${st} 156Q${st * 1.05} 184 ${C} 202${sideTo(278, H)}H${-H}Q${-W - 1} 258 ${-W} 244Q${-W * 0.98} 222 ${-C} 202Q${-st * 1.05} 184 ${-st} 156Z`
      : female ? `M${-st} 156L${-st * 0.66} 155Q${-st * 0.5} 178 0 180Q${st * 0.5} 178 ${st * 0.66} 155L${st} 156Q${st * 1.05} 182 ${C} 200Q${C * 0.96} 210 ${W * 0.5 + C * 0.5} 214H${-W * 0.5 - C * 0.5}Q${-C * 0.96} 210 ${-C} 200Q${-st * 1.05} 182 ${-st} 156Z` : null
  const covered = look.top !== 'bare', line = covered ? cd : tone(skin, -0.42)
  const pec = 194 + 7 * s.chest + 4 * s.fat, abs = Math.max(0, 1 - s.fat * 2.6) * (0.35 + s.chest * 0.65)
  return <>
    <path d={body} fill={skin} {...ink()} />
    <path d={`M${n - 1} 130V${144 - trap * 0.5}Q${n + 6} ${154 - trap * 0.6} ${S * 0.74} 161L${S - 7} 178L${C - 2} 200Q${W * 0.96} 222 ${W - 2} 244L${H - 2} 278H${H * 0.45}Q${W * 0.55} 230 ${C * 0.6} 196Q${n + 2} 168 ${-n + 1} 142V130Z`} fill={sd} />
    {!covered && <Mirror><path d={`M${n + 4} 162Q${S * 0.4} 158 ${S * 0.62} 164`} fill="none" stroke={line} strokeWidth="3" strokeLinecap="round" /></Mirror>}
    {shirt && <><path d={shirt} fill={cl} {...ink()} />
      <path d={`M${C - 2} 203Q${W * 0.96} 222 ${W - 2.5} 244${look.top === 'bare' ? `L${C * 0.6} 212Q${C * 0.72} 206 ${C - 2} 203Z` : `L${H - 2.5} 276H${H * 0.42}Q${W * 0.7} 236 ${C * 0.7} 200Z`}`} fill={cd} /></>}
    {/* chest */}
    {!female && (s.chest > 0.12 || s.fat > 0.6) && <Mirror><path d={`M3 ${pec}Q${C * 0.52} ${pec + 9} ${C * 0.88} ${pec - 9}`} fill="none" stroke={line} strokeWidth={2.5 + 2.5 * s.chest} strokeLinecap="round" /></Mirror>}
    {!female && s.chest > 0.3 && <path d={`M0 ${covered && look.top === 'tank' ? 188 : 176}V${pec + 2}`} stroke={line} strokeWidth="3" strokeLinecap="round" />}
    {/* abs, or a belly */}
    {abs > 0.12 && <g stroke={line} strokeWidth="3" strokeLinecap="round" fill="none" opacity={covered && !female ? Math.min(1, abs) * 0.8 : Math.min(1, abs)}>
      <path d="M0 214V262" />{[220, 234, 248].map(y => <Mirror key={y}><path d={`M4 ${y}Q${W * 0.3} ${y + 3} ${W * 0.5} ${y - 1}`} /></Mirror>)}
      <Mirror><path d={`M${W * 0.72} 222Q${W * 0.6} 246 ${W * 0.74} 264`} /></Mirror></g>}
    {s.fat > 0.42 && <path d={`M${-W * 0.78} 256Q0 ${268 + 12 * s.fat} ${W * 0.78} 256`} fill="none" stroke={line} strokeWidth={2 + 3 * s.fat} strokeLinecap="round" />}
    {!covered && <path d="M0 255V259" {...ink(4)} />}
  </>
}

function Legs({ look, g, s }) {
  const { leg: x, thigh: T, knee: K, calf: Q, hip: H, waist: W } = g, c = look.shorts, d = tone(c, -0.28)
  const hem = 322, foot = x + 3
  return <>
    {[-1, 1].map(k => <g key={k}>
      <Shoe x={k * foot - 4} />
      <Limb p={[k * foot, 352, Q, k * foot, 392, 7 + s.fat * 2]} color={look.skin} />
      <Limb p={[k * x, Math.max(292, 279 + T * 0.92), T, k * foot, 346, K]} color={look.skin} />
      {s.quads > 0.3 && <path d={`M${k * (x - T * 0.2)} 328Q${k * (x + T * 0.12)} 344 ${k * (x + T * 0.42)} 326`} fill="none" stroke={tone(look.skin, -0.42)} strokeWidth="3" strokeLinecap="round" />}
    </g>)}
    <path d={`M${-H - 1} 274Q${-x - T - 4} 292 ${-x - T - 3} ${hem}Q${-x} ${hem + 7} ${-Math.max(3, x - T * 0.9)} ${hem}L0 304L${Math.max(3, x - T * 0.9)} ${hem}Q${x} ${hem + 7} ${x + T + 3} ${hem}Q${x + T + 4} 292 ${H + 1} 274Q${W * 0.5} 266 0 268Q${-W * 0.5} 266 ${-H - 1} 274Z`} fill={c} {...ink()} />
    <path d={`M${H - 2} 277Q${x + T + 1} 294 ${x + T} ${hem - 2}Q${x + T * 0.6} ${hem + 2} ${x + T * 0.3} ${hem + 2}Q${x + T * 0.6} 292 ${H * 0.6} 274Z`} fill={d} />
    <path d="M-6 272L-9 288M4 272L8 290" fill="none" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" />
  </>
}

/** Where each pose puts the right elbow and hand (the left mirrors it). */
const POSE = {
  stand: g => ({ e: [g.shoulder + 6 + g.arm * 0.5, 222], h: [g.shoulder + 4 + g.arm * 0.3, 264] }),
  flex: g => ({ e: [g.shoulder + 34 + g.arm * 0.35, 168], h: [g.shoulder + 20 + g.arm * 0.2, 112] }),
  hold: g => ({ e: [g.shoulder + 12 + g.arm * 0.4, 224], h: [44, 232] }),
}
const armOf = (g, pose) => {
  const { e, h } = POSE[pose](g), sx = g.shoulder - g.delt * 0.55, flex = pose === 'flex'
  // Shoulder to the middle of the upper arm, and on to the elbow.
  const mx = sx + (e[0] - sx) * 0.5, my = 172 + (e[1] - 172) * 0.5
  return { e, h, sx, flex, mx, my, delt: [sx, 172, g.delt, mx, my, g.arm], up: [mx, my, g.arm, e[0], e[1], g.elbow], bx: (sx + e[0]) / 2 + 4, by: 166 - g.arm * 0.62 }
}
const flip = (k, [x1, y1, a, x2, y2, b]) => [k * x1, y1, a, k * x2, y2, b]

/** The ink round the upper arm goes behind the body, so the shoulder runs into the chest. */
function ArmInk({ g, s, pose, k, look }) {
  const a = armOf(g, pose), out = { fill: INK, ...ink() }
  return <><path d={limb(...flip(k, a.delt))} {...out} /><path d={limb(...flip(k, a.up))} {...out} />
    {look.top === 'tee' && <path d={sleeveOf(g, a, k)} {...out} />}
    {a.flex && <ellipse cx={k * a.bx} cy={a.by} rx={15 + g.arm * 0.4} ry={peakOf(g, s)} {...out} />}</>
}
const peakOf = (g, s) => 6 + g.arm * (0.45 + 0.35 * s.biceps)
const sleeveOf = (g, a, k) => limb(...flip(k, [a.sx - 1, 172, g.delt + 1.5, a.sx + (a.e[0] - a.sx) * 0.5, 172 + (a.e[1] - 172) * 0.5, g.arm + 3.5]))

function Arm({ look, g, s, pose, k }) {
  const a = armOf(g, pose), { e, h, sx, flex, bx, by } = a, X = v => k * v, peak = peakOf(g, s)
  const mark = tone(look.skin, -0.42), dark = tone(look.skin, -0.24), sun = ([x1, y1, r1, x2, y2, r2]) => [x1 - r1 * 0.2, y1 - r1 * 0.08, r1 * 0.74, x2 - r2 * 0.2, y2, r2 * 0.7]
  const parts = [flip(k, a.delt), flip(k, a.up)]
  return <g>
    {flex && <ellipse cx={X(bx)} cy={by} rx={15 + g.arm * 0.4 - 2.5} ry={peak - 2.5} fill={look.skin} />}
    {parts.map((p, i) => <path key={i} d={limb(p[0], p[1], p[2] - 2.5, p[3], p[4], p[5] - 2.5)} fill={dark} />)}
    {parts.map((p, i) => <path key={i} d={limb(...sun(p))} fill={look.skin} />)}
    {/* where the arm lies on the body, its edge */}
    {!flex && <path d={`M${X(sx - g.delt * 0.6)} ${172 + g.delt * 0.8}Q${X(a.mx - g.arm - 1)} ${a.my - 4} ${X(e[0] - g.elbow)} ${e[1]}`} fill="none" {...ink()} />}
    {flex && <><path d={`M${X(bx - 9)} ${by - peak * 0.45}Q${X(bx)} ${by - peak * 0.75} ${X(bx + 9)} ${by - peak * 0.4}`} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      {s.triceps > 0.25 && <path d={`M${X(bx - 12)} ${174 + g.arm * 0.3}Q${X(bx)} ${176 + g.arm * 0.6} ${X(bx + 13)} ${172 + g.arm * 0.3}`} fill="none" stroke={mark} strokeWidth="3" strokeLinecap="round" />}</>}
    {!flex && g.arm > 13 && <path d={`M${X(a.mx - g.arm * 0.5)} ${a.my + 9}Q${X(a.mx + g.arm * 0.1)} ${a.my + 17} ${X(a.mx + g.arm * 0.6)} ${a.my + 7}`} fill="none" stroke={mark} strokeWidth="3" strokeLinecap="round" />}
    {/* the forearm is thickest just past the elbow */}
    <Limb p={[X(e[0] + (h[0] - e[0]) * 0.2), e[1] + (h[1] - e[1]) * 0.2, g.fore, X(h[0]), h[1], 6.5 + s.fat * 2]} color={look.skin} />
    {pose !== 'hold' && s.biceps > 0.75 && s.fat < 0.3 && <path d={flex ? `M${X(h[0] - 1)} 130Q${X(h[0] + 6)} 140 ${X(h[0] + 4)} 154` : `M${X(e[0] - 4)} 234Q${X(e[0] + 2)} 244 ${X(e[0] - 6)} 252`} fill="none" stroke={mark} strokeWidth="2.500" strokeLinecap="round" />}
    {look.top === 'tee' ? <><path d={sleeveOf(g, a, k)} fill={tone(look.topColor, k > 0 ? -0.24 : 0)} {...ink()} />
        <circle cx={X(sx - g.delt * 0.55)} cy={174} r={g.delt * 0.75} fill={tone(look.topColor, k > 0 ? -0.24 : 0)} /></>
      : <><path d={`M${X(sx - g.delt * 0.5)} ${172 - g.delt * 0.4}Q${X(sx - g.delt * 0.1)} ${172 - g.delt * 0.78} ${X(sx + g.delt * 0.4)} ${172 - g.delt * 0.55}`} fill="none" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" opacity=".85" />
        {s.shoulders > 0.2 && <path d={`M${X(sx - g.delt * 0.75)} ${172 + g.delt * 0.35}Q${X(sx - g.delt * 0.1)} ${172 + g.delt * 1.05} ${X(sx + g.delt * 0.6)} ${172 + g.delt * (flex ? 0.2 : 0.6)}`} fill="none" stroke={mark} strokeWidth="3" strokeLinecap="round" />}</>}
    {pose !== 'hold' && <g transform={`translate(${X(h[0])} ${h[1] + (flex ? -9 : 9)}) scale(${k} ${flex ? -1 : 1})`}><rect x="-12" y="-11" width="24" height="23" rx="9" fill={look.skin} {...ink()} /><path d="M-4 3V11M4 3V11" {...ink(3)} /></g>}
  </g>
}

/** The plate or the dumbbell in both hands, held up to be seen. */
function Held({ label, bell, skin }) {
  return <>
    {bell ? <g transform="translate(0 226) rotate(-8)"><rect x="-30" y="-8" width="60" height="16" fill="#dfe3f2" {...ink()} />
      <Mirror><path d="M26 -28H64L75 -14V14L64 28H26L18 14V-14Z" fill="#3c3560" {...ink()} /></Mirror>
      {[-1, 1].map(k => <text key={k} x={k * 47} y="8" textAnchor="middle" fontSize="22" className="medal-div" fill="#fff">{label}</text>)}</g>
      : <g transform="translate(0 226)"><circle r="47" fill="#e5192f" {...ink()} /><path d="M20 -40A44 44 0 0 1 -24 37Q24 20 20 -40Z" fill="#a80d28" /><circle r="34" fill="none" stroke="#ffd9c4" strokeWidth="3.500" /><circle r="7" fill="#dfe3f2" {...ink(4)} />
        <text y="-12" textAnchor="middle" fontSize="20" className="medal-div" fill="#fff">{label}</text><text y="26" textAnchor="middle" fontSize="9" className="medal-div" fill="#fff">GYMRAT</text></g>}
    {!bell && <Mirror><g transform="translate(46 232) rotate(14)"><rect x="-12" y="-14" width="24" height="29" rx="10" fill={skin} {...ink()} /><path d="M-10 -5H0M-10 2H0M-10 9H-1" fill="none" {...ink(2.500)} /></g></Mirror>}
    {bell && <g transform="translate(0 226) rotate(-8)"><rect x="-15" y="-13" width="30" height="27" rx="10" fill={skin} {...ink()} /><path d="M-6 0V12M1 0V12M8 0V12" {...ink(2.500)} /></g>}
  </>
}

const BOX = { full: '0 0 300 420', bust: '14 2 272 258', head: '88 -4 124 150' }

/**
 * `look` from lookOf(), `shape` from shapeOf(). `pose`: stand, flex or hold (with `label`, and `bell`
 * for a dumbbell). `crop`: full, bust (to the waist) or head. `joy`: the open-mouthed face with the tears.
 */
export default function Lifter({ look, shape: s, pose = 'stand', crop = 'full', joy = false, label, bell, className = '', title }) {
  const g = figureOf(s, look.body)
  const arms = <>{[-1, 1].map(k => <Arm key={k} look={look} g={g} s={s} pose={pose} k={k} />)}</>
  return <svg className={('lifter ' + className).trim()} viewBox={BOX[crop]} overflow={crop === 'full' ? undefined : 'hidden'} {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}>
    <g transform="translate(150 0)">
      <HairBack look={look} />
      {crop === 'full' && <ellipse cx="0" cy="411" rx={g.leg + 40} ry="7" fill={INK} opacity=".25" />}
      {[-1, 1].map(k => <ArmInk key={k} look={look} g={g} s={s} pose={pose} k={k} />)}
      <Legs look={look} g={g} s={s} />
      <Torso look={look} g={g} s={s} />
      {arms}
      <Head look={look} g={g} joy={joy} fat={s.fat} />
      {pose === 'hold' && <Held label={label} bell={bell} skin={look.skin} />}
    </g>
  </svg>
}
