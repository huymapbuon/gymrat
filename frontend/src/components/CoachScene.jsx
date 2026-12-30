// The plate moment as two manga panels (PlateUp.jsx). First the internet's shot, over the shoulder:
// a big hand lands on you from behind and a very pleased face looks at you. Then you, with the iron.
// The framing is the meme's, the drawing is this app's own: Coach Buffalo, a gym rat looking on, and
// the lifter the person set up, seen from behind, as broad as they are.
import { INK } from './RankMedal.jsx'
import { tone } from '../lib/lifter.ts'
import { brush, curve, limb, lock, outline } from '../lib/ink.ts'
import Lifter, { Cel } from './Lifter.jsx'

const ink = (w = 5) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round' })
const Line = ({ p, w = 3, c = INK }) => <path d={brush(p, w)} fill={c} />
/** A straight limb with round ends. */
const tube = (x1, y1, a, x2, y2, b) => {
  const d = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / d, v = (y2 - y1) / d
  return outline(limb([[x1 - u * a * 0.8, y1 - v * a * 0.8, a * 0.6, a * 0.6], [x1, y1, a, a], [x2, y2, b, b], [x2 + u * b * 0.8, y2 + v * b * 0.8, b * 0.6, b * 0.6]]))
}
const HIDE = '#7d7aa6', HIDE_D = '#5a5685', HIDE_L = '#a9a6cf'

const horn = 'M104 74C64 76 26 52 22 6C40 38 72 48 112 50Z'
const Coach = () => <g transform="translate(-62 -34) scale(1.32)">
    <path d="M92 74L48 104L62 106L54 122L98 90Z" fill="#d3122f" {...ink()} />
    <Cel d="M10 330Q0 236 46 194Q74 168 104 160H166Q196 166 212 184Q226 250 212 330Z" c={HIDE} dark={HIDE_D} dx={-8} w={6.4} />
    <Cel d="M78 172Q92 210 136 212Q180 210 192 172L206 180Q196 250 206 330H64Q76 250 64 180Z" c="#ffd21f" dark="#d99200" dx={-9} dy={0} />
    <path d="M100 140Q98 166 88 176Q110 200 136 200Q162 200 184 176Q172 166 170 140Z" fill={HIDE_D} {...ink()} />
    {[1, -1].map(s => <g key={s} transform={s < 0 ? 'translate(270 0) scale(-1 1)' : undefined}>
      <path d={horn} fill="#f4ead2" {...ink()} /><path d="M104 74C64 76 26 52 22 6C34 50 70 64 108 64Z" fill="#c9b48c" />
      <path d="M56 40L68 58M40 24L48 42" fill="none" {...ink(3)} />
      <path d="M100 82Q66 78 58 100Q80 112 102 100Z" fill={HIDE} {...ink()} /><path d="M94 88Q76 88 70 98Q84 102 96 97Z" fill="#e79ab0" />
    </g>)}
    {/* head */}
    <Cel d="M92 64Q135 34 178 64Q190 96 176 126Q168 164 135 166Q102 164 94 126Q80 96 92 64Z" c={HIDE} dark={HIDE_D} dx={-10} dy={0} w={6.4} />
    {/* topknot */}
    <Cel d={[lock(108, 52, 128, 42, 104, 16, 0.1), lock(118, 48, 146, 42, 126, 0, 0.1), lock(130, 44, 160, 46, 152, 2, -0.1), lock(146, 44, 166, 54, 174, 22, -0.1)]} c="#4b3f78" dark="#2a2050" dx={-4} dy={-4} />
    {/* headband with the star */}
    <path d="M90 66Q135 42 180 66L183 84Q135 60 87 84Z" fill="#e5192f" {...ink()} />
    <polygon points="135,51 138,59 147,59 140,65 142,73 135,68 128,73 130,65 123,59 132,59" fill="#ffe14a" />
    {/* half-shut eyes on the lifter, one brow up: very pleased with himself */}
    <path d="M97 98L125 92M147 84L173 80" fill="none" {...ink(7)} />
    {[112, 159].map(x => <g key={x}><path d={`M${x - 14} 103H${x + 14}Q${x + 12} 118 ${x} 118Q${x - 12} 118 ${x - 14} 103Z`} fill="#fff" {...ink(4)} /><circle cx={x + 6} cy="109" r="5" fill={INK} /><path d={`M${x - 16} 103H${x + 16}`} {...ink(6)} /></g>)}
    {/* muzzle */}
    <Cel d="M102 132Q106 118 135 118Q164 118 168 132Q172 160 135 164Q98 160 102 132Z" c="#e9dcec" dark="#b39dbd" dx={-5} />
    <ellipse cx="121" cy="131" rx="6" ry="4.500" fill={INK} /><ellipse cx="149" cy="131" rx="6" ry="4.500" fill={INK} />
    <path d="M108 141Q130 160 163 138M160 133Q167 136 166 143" fill="none" {...ink(5)} />
    <circle cx="135" cy="140" r="7" fill="none" stroke="#ffc928" strokeWidth="4" /><circle cx="135" cy="140" r="9.500" fill="none" stroke={INK} strokeWidth="1.500" />
</g>

/** The one in the middle who says nothing. */
const Rat = () => <g transform="translate(212 22)">
  <path d="M-14 128Q-6 84 22 78H42Q70 84 78 128Z" fill="#e5192f" {...ink(4)} />
  {[4, 60].map(x => <g key={x}><circle cx={x} cy="16" r="17" fill="#b7b2dc" {...ink(4)} /><circle cx={x} cy="17" r="9" fill="#ff9fb2" /></g>)}
  <path d="M32 18Q66 20 66 46Q62 62 48 74Q40 86 32 86Q24 86 16 74Q2 62 -2 46Q-2 20 32 18Z" fill="#b7b2dc" {...ink(4)} />
  <path d="M8 44L24 50M56 44L40 50" {...ink(5)} /><circle cx="18" cy="55" r="3.500" fill={INK} /><circle cx="46" cy="55" r="3.500" fill={INK} />
  <path d="M26 66Q32 62 38 66Q37 71 32 72Q27 71 26 66Z" fill="#ff9fb2" {...ink(3)} /><path d="M25 78H39" {...ink(3.500)} />
</g>

const SKULL = 'M-54 24Q-62 -56 2 -58Q66 -56 58 24Q50 44 40 50Q0 40 -36 50Q-48 44 -54 24Z'
/* The hair from behind: locks that fall from the crown to the neck. */
const NAPE = {
  spiky: [SKULL, lock(-52, 0, -44, -34, -84, -26, 0.1), lock(-46, -26, -22, -52, -66, -66, 0.1), lock(-26, -46, 6, -56, -20, -92, 0.1), lock(-2, -54, 30, -50, 28, -94, 0.12), lock(22, -52, 50, -26, 68, -72, 0.1), lock(46, -34, 58, 4, 88, -34, 0.1), lock(-56, 4, -46, 30, -76, 22, 0.1), lock(48, 30, 58, 0, 80, 18, -0.1),
    lock(-52, 24, -28, 40, -44, 66, 0.1), lock(-34, 38, -10, 42, -20, 76, 0.08), lock(-14, 40, 12, 42, 2, 80, 0), lock(8, 42, 34, 38, 26, 74, -0.08), lock(30, 38, 56, 20, 50, 62, -0.1)],
  curly: [SKULL, ...[[-52, 20, 17], [-58, -4, 18], [-48, -30, 19], [-26, -48, 20], [2, -56, 21], [30, -48, 20], [50, -28, 19], [60, -2, 18], [54, 22, 17], [-34, 38, 17], [-10, 44, 17], [16, 44, 17], [38, 38, 16]].map(([x, y, r]) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`)],
  bob: ['M-56 30Q-66 -56 2 -58Q70 -56 60 30Q68 66 58 88Q2 100 -54 88Q-64 66 -56 30Z', lock(-54, 60, -30, 84, -56, 104, 0.1), lock(34, 84, 58, 60, 62, 104, -0.1)],
  long: ['M-56 30Q-66 -56 2 -58Q70 -56 60 30Q70 90 78 140H-70Q-64 90 -56 30Z'],
}
const CURLS = [[-44, -2], [-36, 24], [-20, -10], [-10, 18], [8, -4], [20, 28], [34, 2], [46, -16], [44, 26]]
const FALL = [[[-6, -50], [-34, -20], [-42, 34]], [[0, -50], [-14, -10], [-16, 40]], [[6, -50], [16, -10], [16, 40]], [[12, -50], [40, -20], [46, 34]]]

/** The lifter from behind: hair, ear, and a back as wide as their own. */
function FromBehind({ look, shape: s }) {
  const k = look.body === 'female' ? 0.62 : 1, c = look.hairColor, x = 348, bare = look.hair === 'bald', cl = look.topColor, skin = look.skin, mark = tone(skin, -0.46)
  const wide = 4 + (23 * s.shoulders + 6 * s.back) * k + 6 * s.fat, trap = 20 * k * s.back, neck = (k < 1 ? 27 : 32) + 9 * k * (s.back + s.shoulders) / 2 + 5 * s.fat
  const edge = [[x - neck, 60], [x - neck - 1, 96 - trap * 0.5], [x - neck - 22, 128 - trap * 0.8], [272 - wide * 0.5, 141 - trap * 0.3], [238 - wide, 156], [220 - wide, 190], [212 - wide, 250]], tee = look.top === 'tee'
  const back = outline(edge, [[430, 250], [430, 122 - trap * 0.8], [x + neck + 1, 96 - trap * 0.5], [x + neck, 60]])
  return <g>
    <Cel d={back} c={skin} dx={-9} w={5.6}>
      <path d={curve([[x - neck, 92], [x, 116], [x + neck, 92], [x + neck, 60], [x - neck, 60]])} fill={tone(skin, -0.24)} />
      {s.back > 0.15 && <><Line p={[[x - neck + 2, 104], [x - neck * 0.5, 132], [x - 8, 176], [x, 230]]} w={2 + 3 * s.back} c={mark} /><Line p={[[262 - wide * 0.4, 158], [286 - wide * 0.2, 176], [322, 178]]} w={2 + 2.5 * s.back} c={mark} /></>}
      {s.shoulders > 0.15 && <Line p={[[262 - wide * 0.55, 150], [258 - wide * 0.6, 176], [240 - wide * 0.8, 204]]} w={2 + 2.5 * s.shoulders} c={mark} />}
    </Cel>
    {tee ? <Cel d={outline([[x - neck - 8, 116 - trap * 0.75], ...edge.slice(3).map(([a, b]) => [a - 3, b])], [[430, 250], [430, 112]], [[430, 112], [x, 134], [x - neck - 8, 116 - trap * 0.75]])} c={cl} dx={-9} w={5.6}><Line p={[[230 - wide * 0.7, 206], [264 - wide * 0.4, 196], [286, 206]]} w={3} c={tone(cl, -0.5)} /></Cel>
      : look.top === 'tank' || k < 1 ? <Cel d={outline([[x - neck - 14, 121 - trap * 0.78], [x - neck - 40, 136 - trap * 0.6]], [[x - neck - 40, 136 - trap * 0.6], [x - neck - 26, 190], [x - neck - 56, 252]], [[430, 252], [430, 172]], [[430, 172], [x, 178], [x - neck - 14, 121 - trap * 0.78]])} c={cl} dx={-9} /> : null}
    <g transform={`translate(${x} 34)`}>
      <Cel d="M-50 34Q-68 32 -67 14Q-66 0 -50 4Z" c={skin} dx={-3} dy={-2} /><Line p={[[-61, 12], [-55, 14], [-58, 24]]} w={2.6} c={mark} />
      <Cel d="M-52 10Q-60 -54 2 -56Q64 -54 56 10Q52 58 32 66Q0 76 -28 66Q-50 54 -52 10Z" c={skin} dx={-9} />
      {bare ? <path d="M-34 -24Q-22 -42 0 -44" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".8" />
        : <Cel d={NAPE[look.hair] || SKULL} c={c} dark={tone(c, -0.3)} dx={-10} dy={-9} w={5.6}>
          <path d="M-46 -14Q-34 -44 0 -48Q34 -46 46 -24L38 -26L30 -36L24 -24L14 -38L4 -24L-6 -38L-16 -22L-22 -34L-32 -14L-36 -24Z" fill={tone(c, 0.38)} />
          {look.hair === 'curly' ? CURLS.map(([a, b]) => <Line key={a} p={[[a - 9, b + 3], [a, b - 5], [a + 9, b + 6]]} w={3} c={tone(c, -0.62)} />) : look.hair !== 'buzz' && FALL.map((p, i) => <Line key={i} p={p} w={3} c={tone(c, -0.62)} />)}
          {look.hair === 'undercut' && <path d="M-70 16Q0 36 70 16V60H-70Z" fill={tone(c, -0.36)} />}
        </Cel>}
      {look.hair === 'ponytail' && <Cel d={outline([[-14, -36], [14, -52], [40, -30], [58, 30], [30, 112]], [[30, 112], [8, 70], [6, 20], [-14, -36]])} c={c} dark={tone(c, -0.3)} dx={-8} w={5.6}><Line p={[[10, -36], [32, 10], [30, 80]]} w={3} c={tone(c, -0.62)} /></Cel>}
      {look.hair === 'bun' && <Cel d="M-22 -48A26 26 0 1 1 30 -48A26 26 0 1 1 -22 -48Z" c={c} dark={tone(c, -0.3)} w={5.6}><Line p={[[-10, -44], [-4, -62], [14, -64]]} w={3} c={tone(c, -0.62)} /></Cel>}
      {look.extra === 'headband' && <Cel d="M-56 -14Q0 -2 60 -14V3Q0 15 -56 3Z" c="#e5192f" w={3.6} dx={-3} dy={-3} />}
    </g>
  </g>
}

/** The hand. It has to be too big. */
const Hand = ({ drop }) => <g transform={`translate(0 ${drop})`}>
  <Cel d={tube(70, 262, 42, 192, 178, 31)} c={HIDE} dark={HIDE_D} dx={-7} dy={-9} w={6} />
  {[[262, 192, 14, 20], [286, 178, 10, 22], [302, 160, 6, 23], [298, 140, 0, 23]].map(([x, y, r, w]) => <g key={y}>
    <Cel d={tube(x - 62, y - 8 - r * 0.6, w * 0.62, x, y, w * 0.52)} c={HIDE} dark={HIDE_D} dx={-3} dy={-5} />
    <Cel d={`M${x - 3} ${y - 8}Q${x + 11} ${y - 7} ${x + 9} ${y + 5}Q${x - 2} ${y + 5} ${x - 3} ${y - 8}Z`} c="#e9dcec" dark="#bba4c6" w={2.8} dx={-2} dy={-2} />
    <Line p={[[x - 34, y - 13 - r * 0.3], [x - 31, y - 6], [x - 34, y + 1]]} w={2.6} c={HIDE_D} /></g>)}
  <path d="M168 158Q194 129 236 129Q256 134 250 154Q256 170 242 182Q222 199 196 201Q164 190 168 158Z" fill={HIDE} />
  <path d="M168 176Q196 196 250 160Q254 172 242 182Q222 199 196 201Q172 194 168 176Z" fill={HIDE_D} />
  <Line p={[[162, 158], [196, 131], [240, 128]]} w={6.5} /><Line p={[[244, 180], [222, 199], [190, 205]]} w={6.5} />
  <Line p={[[188, 154], [206, 141], [228, 141]]} w={7} c={HIDE_L} />
</g>

export default function CoachScene({ look, shape, label, bell = false, says }) {
  const trap = 13 * (look.body === 'female' ? 0.62 : 1) * shape.back
  return <div className="panels">
    <svg className="panel shot" viewBox="0 0 420 236" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="420" height="236" fill="#8ed8c8" /><path d="M0 150H420V236H0Z" fill="#5fb3a6" />
      {[214, 250, 286].map((x, i) => <circle key={x} cx={x} cy="134" r={30 - i * 5} fill="#3f8f86" />)}
      <g className="coach-in"><Coach /></g>
      <Rat />
      <FromBehind look={look} shape={shape} />
      <g className="hand-in"><Hand drop={-trap * 0.5} /></g>
    </svg>
    <div className="panel you">
      <Lifter look={look} shape={shape} pose="hold" crop="bust" joy label={label} bell={bell} className="lifter-in" />
      <p className="coach-says">{says}</p>
    </div>
  </div>
}
