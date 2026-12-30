// Coach Buffalo with a hand on the shoulder of a lifter who just earned a plate (PlateUp.jsx). An
// original drawing: the pose is the internet's, the characters are this app's. `label` is written on
// the plate, or on the dumbbell when `bell`.
import { INK } from './RankMedal.jsx'

const ink = (w = 5) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round' })
const HIDE = '#7d7aa6', HIDE_D = '#5a5685', HIDE_L = '#a9a6cf', SKIN = '#ffd3b0', SKIN_D = '#f0a67e', HAIR = '#ff8a2a', HAIR_D = '#d85a12'

function Coach() {
  const horn = 'M104 74C64 76 26 52 22 6C40 38 72 48 112 50Z'
  return <g>
    {/* tail of the headband, behind */}
    <path d="M92 74L48 104L62 106L54 122L98 90Z" fill="#d3122f" {...ink()} />
    {/* body and singlet */}
    <path d="M22 330Q8 236 46 194Q74 168 104 160H166Q196 166 212 184Q226 250 212 330Z" fill={HIDE} {...ink(6)} />
    <path d="M22 330Q8 236 46 194Q60 182 74 174Q50 230 60 330Z" fill={HIDE_D} />
    <path d="M78 172Q92 210 136 212Q180 210 192 172L206 180Q196 250 206 330H64Q76 250 64 180Z" fill="#ffd21f" {...ink()} />
    <path d="M64 330Q76 250 64 180L78 172Q84 188 96 198Q86 260 96 330Z" fill="#f09a00" />
    <polygon points="135,232 142,252 163,252 146,265 152,286 135,273 118,286 124,265 107,252 128,252" fill="#ff5340" {...ink(4)} />
    {/* neck */}
    <path d="M100 140Q98 166 88 176Q110 200 136 200Q162 200 184 176Q172 166 170 140Z" fill={HIDE_D} {...ink()} />
    {/* horns, ears */}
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
    {/* proud eyes, thick brows, one manly tear */}
    <path d="M100 92L124 97M170 92L146 97" fill="none" {...ink(7)} />
    <path d="M102 110Q113 98 124 110M146 110Q157 98 168 110" fill="none" {...ink(6)} />
    <path d="M168 114Q178 128 170 134Q161 131 168 114Z" fill="#8fe3ff" {...ink(3)} />
    {/* muzzle */}
    <path d="M102 132Q106 118 135 118Q164 118 168 132Q172 160 135 164Q98 160 102 132Z" fill="#d9c7dc" {...ink()} />
    <path d="M102 132Q104 124 112 121Q110 150 128 163Q98 158 102 132Z" fill="#b39dbd" />
    <ellipse cx="121" cy="131" rx="6" ry="4.500" fill={INK} /><ellipse cx="149" cy="131" rx="6" ry="4.500" fill={INK} />
    <path d="M116 146Q138 158 158 142" fill="none" {...ink(4.500)} />
    <circle cx="135" cy="140" r="7" fill="none" stroke="#ffc928" strokeWidth="4" /><circle cx="135" cy="140" r="9.500" fill="none" stroke={INK} strokeWidth="1.500" />
  </g>
}

/** The arm across and the hand on the shoulder: drawn over the lifter. */
function CoachArm() {
  return <g>
    <path d="M184 176Q226 160 262 190Q290 200 300 214L286 240Q262 236 242 236Q222 242 208 236Q190 214 184 176Z" fill={HIDE} />
    <path d="M176 172Q226 160 262 190Q290 200 300 214M286 240Q262 236 242 236Q222 242 208 234" fill="none" {...ink(6)} />
    <path d="M206 214Q222 228 246 222Q268 220 290 232L284 237Q262 233 242 233Q222 239 211 232Z" fill={HIDE_D} />
    <path d="M214 190Q232 178 252 192" fill="none" stroke={HIDE_L} strokeWidth="6" strokeLinecap="round" />
    {[[312, 212, 24], [308, 226, 18], [300, 239, 10], [289, 249, 0]].map(([x, y, r]) => <rect key={y} x={x - 21} y={y - 8} width="36" height="16" rx="8" transform={`rotate(${r} ${x} ${y})`} fill={HIDE} {...ink(4.500)} />)}
    <path d="M276 198Q292 186 306 196" fill="none" {...ink(16)} /><path d="M276 198Q292 186 306 196" fill="none" stroke={HIDE} strokeWidth="8" strokeLinecap="round" />
  </g>
}

function Lifter({ label, bell }) {
  return <g>
    {/* body */}
    <path d="M256 330Q254 262 274 236Q300 220 336 220Q374 220 396 240Q414 268 412 330Z" fill="#3aa6ff" {...ink(6)} />
    <path d="M256 330Q254 262 274 236Q284 230 296 226Q280 270 288 330Z" fill="#1f6fd6" />
    <path d="M318 200V224Q336 240 354 224V200Z" fill={SKIN_D} {...ink()} />
    {/* back hair */}
    <path d="M276 160Q262 100 296 88Q288 66 312 76Q322 48 342 68Q366 48 368 78Q396 74 386 100Q412 112 396 132Q408 152 394 168Q396 190 380 192H292Q276 186 276 160Z" fill={HAIR_D} {...ink(6)} />
    {/* face */}
    <path d="M288 134Q286 184 312 202Q336 216 360 202Q386 184 384 134Q336 96 288 134Z" fill={SKIN} {...ink()} />
    <path d="M288 134Q288 122 300 118Q298 180 326 208Q290 196 288 134Z" fill={SKIN_D} opacity=".55" />
    {/* eyes: big, wet, shining */}
    {[313, 360].map(x => <g key={x}>
      <ellipse cx={x} cy="157" rx="12" ry="16" fill="#fff" {...ink(4)} />
      <ellipse cx={x} cy="159" rx="9" ry="13" fill="#7a3b12" /><ellipse cx={x} cy="165" rx="6" ry="6" fill="#ffb648" />
      <circle cx={x - 3.500} cy="152" r="4.500" fill="#fff" /><circle cx={x + 4} cy="164" r="2.500" fill="#fff" />
      <path d={`M${x - 14} 147Q${x} 134 ${x + 14} 147`} fill="none" {...ink(5)} />
    </g>)}
    <path d="M300 170Q290 188 300 192Q311 188 304 171ZM372 170Q382 188 372 192Q361 188 368 171Z" fill="#8fe3ff" {...ink(3)} />
    <path d="M299 132L322 128M375 132L352 128" fill="none" stroke={HAIR_D} strokeWidth="6" strokeLinecap="round" />
    <path d="M322 180Q337 187 352 180Q350 200 337 200Q324 200 322 180Z" fill="#a3182c" {...ink(4)} /><path d="M326 183Q337 188 348 183L347 188H327Z" fill="#fff" />
    <ellipse cx="302" cy="179" rx="7" ry="4" fill="#ff7f7f" opacity=".7" /><ellipse cx="372" cy="179" rx="7" ry="4" fill="#ff7f7f" opacity=".7" />
    {/* fringe */}
    <path d="M280 146Q274 100 306 94Q300 78 320 84Q332 66 346 82Q368 70 366 90Q394 96 392 146Q384 132 378 124Q376 136 368 140Q364 126 354 118Q350 134 338 140Q336 126 328 118Q322 136 308 140Q308 130 304 124Q290 130 280 146Z" fill={HAIR} {...ink()} />
    <path d="M308 104Q316 94 326 98M348 98Q360 94 368 104" fill="none" stroke="#ffd08a" strokeWidth="5" strokeLinecap="round" />
    {/* the iron, held up to be seen */}
    {bell
      ? <g transform="rotate(-10 336 282)"><rect x="296" y="273" width="80" height="18" fill="#dfe3f2" {...ink()} />
        {[-1, 1].map(s => <path key={s} d={`M${336 + s * 34} 252L${336 + s * 78} 252L${336 + s * 90} 268V296L${336 + s * 78} 312H${336 + s * 34}L${336 + s * 26} 296V268Z`} fill="#3c3560" {...ink(6)} />)}
        {[-1, 1].map(s => <text key={s} x={336 + s * 58} y="290" textAnchor="middle" fontSize="24" className="medal-div" fill="#fff">{label}</text>)}</g>
      : <g><circle cx="336" cy="284" r="52" fill="#e5192f" {...ink(6)} /><path d="M336 232A52 52 0 0 0 300 321Q286 270 336 232Z" fill="#a80d28" />
        <circle cx="336" cy="284" r="38" fill="none" stroke="#ffd9c4" strokeWidth="4" /><circle cx="336" cy="284" r="8" fill="#dfe3f2" {...ink(4)} />
        <text x="336" y="271" textAnchor="middle" fontSize="23" className="medal-div" fill="#fff">{label}</text>
        <text x="336" y="312" textAnchor="middle" fontSize="10" className="medal-div" fill="#fff">GYMRAT</text></g>}
    {(bell ? [[338, 286, -10]] : [[286, 290, -20], [386, 290, 20]]).map(([x, y, r]) => <g key={x} transform={`rotate(${r} ${x} ${y})`}>
      <rect x={x - 14} y={y - 17} width="28" height="36" rx="12" fill={SKIN} {...ink()} /><path d={`M${x - 12} ${y - 6}h12M${x - 12} ${y + 3}h12M${x - 12} ${y + 11}h11`} {...ink(3)} fill="none" /></g>)}
  </g>
}

export default function CoachScene({ label, bell = false }) {
  return <svg className="coach-scene" viewBox="0 0 420 326" aria-hidden="true">
    <g className="coach-in"><Coach /></g>
    <g className="lifter-in"><Lifter label={label} bell={bell} /></g>
    <g className="coach-in"><CoachArm /></g>
  </svg>
}
