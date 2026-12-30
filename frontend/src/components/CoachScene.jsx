// The plate moment as two manga panels (PlateUp.jsx). First the internet's shot, over the shoulder:
// a big hand lands on you from behind and a very pleased face looks at you. Then you, with the iron.
// The framing is the meme's, the drawing is this app's own: Coach Buffalo, a gym rat looking on, and
// the lifter the person set up, seen from behind, as broad as they are.
import { INK } from './RankMedal.jsx'
import { figureOf, limb, tone } from '../lib/lifter.ts'
import Lifter from './Lifter.jsx'

const ink = (w = 5) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round' })
const HIDE = '#7d7aa6', HIDE_D = '#5a5685', HIDE_L = '#a9a6cf'

const horn = 'M104 74C64 76 26 52 22 6C40 38 72 48 112 50Z'
const Coach = () => <g transform="translate(-62 -34) scale(1.32)">
    <path d="M92 74L48 104L62 106L54 122L98 90Z" fill="#d3122f" {...ink()} />
    <path d="M10 330Q0 236 46 194Q74 168 104 160H166Q196 166 212 184Q226 250 212 330Z" fill={HIDE} {...ink(6)} />
    <path d="M78 172Q92 210 136 212Q180 210 192 172L206 180Q196 250 206 330H64Q76 250 64 180Z" fill="#ffd21f" {...ink()} />
    <path d="M100 140Q98 166 88 176Q110 200 136 200Q162 200 184 176Q172 166 170 140Z" fill={HIDE_D} {...ink()} />
    {[1, -1].map(s => <g key={s} transform={s < 0 ? 'translate(270 0) scale(-1 1)' : undefined}>
      <path d={horn} fill="#f4ead2" {...ink()} /><path d="M104 74C64 76 26 52 22 6C34 50 70 64 108 64Z" fill="#c9b48c" />
      <path d="M56 40L68 58M40 24L48 42" fill="none" {...ink(3)} />
      <path d="M100 82Q66 78 58 100Q80 112 102 100Z" fill={HIDE} {...ink()} /><path d="M94 88Q76 88 70 98Q84 102 96 97Z" fill="#e79ab0" />
    </g>)}
    {/* head */}
    <path d="M92 64Q135 34 178 64Q190 96 176 126Q168 164 135 166Q102 164 94 126Q80 96 92 64Z" fill={HIDE} {...ink(6)} />
    <path d="M92 64Q100 58 110 54Q98 100 116 162Q98 154 94 126Q80 96 92 64Z" fill={HIDE_D} />
    {/* topknot */}
    <path d="M112 50Q108 22 124 28Q126 8 140 22Q156 8 154 30Q168 28 160 52Q136 40 112 50Z" fill={INK} {...ink(4)} />
    <path d="M124 40Q124 28 132 34Q136 22 142 34" fill="none" stroke="#4b3f78" strokeWidth="4" strokeLinecap="round" />
    {/* headband with the star */}
    <path d="M90 66Q135 42 180 66L183 84Q135 60 87 84Z" fill="#e5192f" {...ink()} />
    <polygon points="135,51 138,59 147,59 140,65 142,73 135,68 128,73 130,65 123,59 132,59" fill="#ffe14a" />
    {/* half-shut eyes on the lifter, one brow up: very pleased with himself */}
    <path d="M97 98L125 92M147 84L173 80" fill="none" {...ink(7)} />
    {[112, 159].map(x => <g key={x}><path d={`M${x - 14} 103H${x + 14}Q${x + 12} 118 ${x} 118Q${x - 12} 118 ${x - 14} 103Z`} fill="#fff" {...ink(4)} /><circle cx={x + 6} cy="109" r="5" fill={INK} /><path d={`M${x - 16} 103H${x + 16}`} {...ink(6)} /></g>)}
    {/* muzzle */}
    <path d="M102 132Q106 118 135 118Q164 118 168 132Q172 160 135 164Q98 160 102 132Z" fill="#d9c7dc" {...ink()} />
    <path d="M102 132Q104 124 112 121Q110 150 128 163Q98 158 102 132Z" fill="#b39dbd" />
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

const NAPE = {
  long: 'M-58 30Q-66 -50 0 -54Q66 -50 60 30Q70 90 78 130H-66Q-58 90 -58 30Z', bob: 'M-58 26Q-66 -50 0 -54Q66 -50 60 26Q68 62 60 84Q0 98 -58 84Q-66 60 -58 26Z',
  spiky: 'M-56 36Q-66 10 -58 -14L-72 -22L-54 -32L-60 -50L-36 -46L-26 -66L-4 -54L14 -70L26 -52L52 -56L50 -34L68 -28L56 -10Q64 14 54 36L42 26L34 46L20 30L6 50L-8 30L-22 46L-34 28Z',
  curly: 'M-54 40Q-72 32 -62 14Q-76 -2 -60 -16Q-66 -40 -44 -42Q-36 -64 -14 -54Q4 -70 20 -54Q44 -60 48 -38Q68 -32 60 -12Q74 4 60 18Q66 36 48 42Q38 56 24 46Q8 60 -8 47Q-24 58 -34 46Q-46 52 -54 40Z',
}
/** The lifter from behind: hair, ear, and a shoulder as wide as their own. */
function FromBehind({ look, shape }) {
  const g = figureOf(shape, look.body), wide = (g.shoulder - 38) * 0.95, trap = g.trap * 1.5, neck = 30 + (g.neck - 9) * 1.3, c = look.hairColor
  const cloth = look.top !== 'bare', x = 348, hairy = look.hair !== 'bald'
  const back = `M430 ${104 - trap}L${x + neck} 96Q${x} 116 ${x - neck} ${104 - trap * 0.4}Q${x - neck - 26} ${132 - trap} ${264 - wide * 0.6} ${140 - trap * 0.4}Q${222 - wide} 152 ${212 - wide} 250H430Z`
  return <g>
    <path d={`M${x - neck} 60V${114 - trap * 0.4}Q${x} 132 ${x + neck} 110V60Z`} fill={tone(look.skin, -0.24)} {...ink()} />
    <path d={back} fill={look.top === 'tee' ? look.topColor : look.skin} {...ink(6)} />
    {look.top === 'tee' ? <path d={`M${x - neck - 6} ${108 - trap * 0.4}Q${x} 142 430 108`} fill="none" stroke={tone(look.topColor, -0.3)} strokeWidth="7" />
      : cloth && <path d={`M${x - neck - 22} ${124 - trap * 0.8}L${x - neck - 50} ${134 - trap * 0.7}Q${x - neck - 30} 200 ${x - neck - 62} 250H430V190Q${x - neck + 4} 190 ${x - neck - 22} ${124 - trap * 0.8}Z`} fill={look.topColor} {...ink()} />}
    <g transform={`translate(${x} 34)`}>
      <ellipse cx="-54" cy="18" rx="11" ry="17" fill={look.skin} {...ink()} /><path d="M-58 12Q-50 16 -54 26" fill="none" {...ink(3)} />
      <path d="M-50 10Q-58 -52 2 -54Q62 -52 54 10Q50 58 30 66Q0 76 -28 66Q-48 54 -50 10Z" fill={look.skin} {...ink()} />
      {hairy && (NAPE[look.hair] ? <path d={NAPE[look.hair]} fill={c} {...ink()} />
        : <path d="M-52 24Q-60 -54 2 -56Q64 -54 56 24Q50 46 40 52Q0 40 -36 52Q-46 44 -52 24Z" fill={c} {...ink()} />)}
      {look.hair === 'ponytail' && <path d="M-10 -34Q18 -52 34 -30Q58 20 36 100Q14 80 14 40Q12 0 -10 -34Z" fill={tone(c, -0.2)} {...ink()} />}
      {look.hair === 'bun' && <circle cx="4" cy="-44" r="25" fill={c} {...ink()} />}
      {hairy && <path d="M-34 -22Q-22 -40 0 -42" fill="none" stroke={tone(c, 0.35)} strokeWidth="6" strokeLinecap="round" />}
      {look.extra === 'headband' && <path d="M-54 -14Q0 -2 57 -14V2Q0 14 -54 2Z" fill="#e5192f" {...ink(4)} />}
    </g>
  </g>
}

/** The hand. It has to be too big. */
const Hand = ({ drop }) => <g transform={`translate(0 ${drop})`}>
  <path d={limb(70, 262, 40, 196, 176, 30)} fill={HIDE_D} {...ink(6)} />
  <path d={limb(66, 254, 28, 194, 168, 20)} fill={HIDE} />
  {[[262, 192, 14, 20], [286, 178, 10, 22], [302, 160, 6, 23], [298, 140, 0, 23]].map(([x, y, r, w]) => <g key={y}>
    <path d={limb(x - 62, y - 8 - r * 0.6, w * 0.62, x, y, w * 0.52)} fill={HIDE} {...ink()} />
    <path d={`M${x - 3} ${y - 8}Q${x + 11} ${y - 7} ${x + 9} ${y + 5}Q${x - 2} ${y + 5} ${x - 3} ${y - 8}Z`} fill="#d9c7dc" {...ink(3)} /></g>)}
  <path d="M172 158Q196 128 236 128Q256 134 250 154Q256 170 242 182Q222 200 196 202Q168 190 172 158Z" fill={HIDE} />
  <path d="M176 150Q196 128 238 129M240 184Q222 200 200 203" fill="none" {...ink(6)} />
  <path d="M190 154Q206 140 226 142" fill="none" stroke={HIDE_L} strokeWidth="6" strokeLinecap="round" />
</g>

export default function CoachScene({ look, shape, label, bell = false, says }) {
  const trap = figureOf(shape, look.body).trap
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
