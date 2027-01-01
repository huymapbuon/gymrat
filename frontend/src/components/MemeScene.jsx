// The plate moment as two manga panels (PlateUp.jsx): on top one of the internet's memes, redrawn here
// as an animal of this app's own, a different one each time (lib/plate-club.ts nextMeme). Then you, with
// the iron. Every scene fills a 420 by 236 box; `me` is what the lifter in it needs to be drawn.
import { useId } from 'react'
import { INK } from './RankMedal.jsx'
import { brush } from '../lib/ink.ts'
import { tone } from '../lib/lifter.ts'
import Lifter from './Lifter.jsx'

const list = d => (Array.isArray(d) ? d : [d])
/** The two flat tones: the shape in shadow, and itself again in light, moved towards the sun and cut to
 *  the shape. The light covers the inner half of the line, so the line is heavier on the shadow side. */
function Cel({ d, c, dark = tone(c, -0.24), dx = -5, dy = -4, w = 4.6, line = true, children }) {
  const id = 'c' + useId().replace(/\W/g, ''), ds = list(d)
  return <>
    {line && ds.map((p, i) => <path key={i} d={p} fill={INK} stroke={INK} strokeWidth={w} strokeLinejoin="round" />)}
    <clipPath id={id}>{ds.map((p, i) => <path key={i} d={p} />)}</clipPath>
    <g clipPath={`url(#${id})`}>
      {ds.map((p, i) => <path key={i} d={p} fill={dark} />)}
      <g transform={`translate(${dx} ${dy})`}>{ds.map((p, i) => <path key={i} d={p} fill={c} />)}</g>
      {children}
    </g>
  </>
}

const ink = (w = 5) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round' })
const Line = ({ p, w = 4, c = INK }) => <path d={brush(p, w)} fill={c} />
const Me = ({ x, y, w, h, me, ...o }) => <svg x={x} y={y} width={w} height={h} overflow="visible"><Lifter look={me.look} shape={me.shape} crop="bust" mood="joy" {...o} /></svg>
const Bg = ({ a, b, y = 160 }) => <><rect width="420" height="236" fill={a} /><path d={`M0 ${y}H420V236H0Z`} fill={b} /></>
/** `children` and its mirror image about `x`. */
const Both = ({ x, children }) => <>{children}<g transform={`translate(${2 * x} 0) scale(-1 1)`}>{children}</g></>

/** A bumper plate, face on. */
const Plate = ({ x, y, R = 44, label }) => <g transform={`translate(${x} ${y})`}><circle r={R} fill="#a80f22" {...ink(5)} /><circle cx={-R * .06} cy={-R * .06} r={R * .86} fill="#e5192f" /><circle r={R * .5} fill="none" {...ink(2.5)} /><circle r={R * .2} fill="#dfe3f2" {...ink(4)} /><text y={-R * .58} textAnchor="middle" className="medal-div" fontSize={R * .3} fill="#fff0dc">{label}</text></g>

const FUR = '#4d4766', FUR_D = '#302a48', SKIN = '#a59bb8', SKIN_D = '#7b7093'
const Gorilla = ({ me }) => <><Bg a="#ffd76b" b="#eeb535" y={176} />
  {[...Array(14)].map((_, i) => <path key={i} d="M150 110L560 88V132Z" fill="#ffe7a3" transform={`rotate(${i * 25.7} 150 110)`} opacity=".7" />)}
  <Cel d="M-30 260Q-26 146 34 118Q88 96 150 96Q212 96 266 118Q326 146 330 260Z" c={FUR} dark={FUR_D} dx={-9} w={6} />
  <Cel d="M62 150Q100 130 150 150Q200 130 238 150Q242 200 226 250H74Q58 200 62 150Z" c={SKIN} dark={SKIN_D} dx={-6} w={4} />
  <Line p={[[150, 152], [152, 176], [150, 200]]} w={5} />
  {/* head: a tall crest, a heavy brow */}
  <Cel d="M84 92Q78 34 116 10Q150 -10 184 10Q222 34 216 92Q208 140 150 144Q92 140 84 92Z" c={FUR} dark={FUR_D} dx={-9} dy={-3} w={6} />
  <Both x={150}><path d="M88 66Q66 60 66 80Q68 98 88 96Z" fill={SKIN} {...ink(5)} /></Both>
  <Cel d="M100 66Q106 42 134 46Q150 52 166 46Q194 42 200 66Q206 88 194 98Q212 134 150 138Q88 134 106 98Q94 88 100 66Z" c={SKIN} dark={SKIN_D} dx={-6} dy={-3} w={4.5} />
  <Both x={150}><path d="M108 72Q122 66 140 74Q138 86 124 86Q111 85 108 72Z" fill="#fff" {...ink(4)} /></Both>
  <circle cx="131" cy="79" r="5" fill={INK} /><circle cx="177" cy="79" r="5" fill={INK} />
  <path d="M102 72Q122 58 144 74M156 74Q178 54 200 62" fill="none" {...ink(9)} />
  <path d="M136 98Q142 90 150 95Q158 90 164 98Q160 105 150 103Q140 105 136 98Z" fill={INK} />
  <path d="M116 116Q150 128 184 110M180 105Q188 108 188 116" fill="none" {...ink(5)} /><path d="M140 130Q150 133 160 130" fill="none" {...ink(3)} />
  {/* whistle on a red cord */}
  <path d="M96 136Q110 176 148 182Q190 176 204 136" fill="none" stroke={INK} strokeWidth="10" /><path d="M96 136Q110 176 148 182Q190 176 204 136" fill="none" stroke="#e5192f" strokeWidth="5" />
  {/* folded arms */}
  <Cel d="M330 176Q344 232 296 238L96 226Q78 208 96 190L244 186Q262 150 296 140Q322 146 330 176Z" c={FUR} dark={FUR_D} dx={-5} dy={-8} w={6} />
  <Cel d="M-30 176Q-44 236 10 244L210 236Q236 226 228 206Q222 194 204 196L60 192Q40 152 6 142Q-22 146 -30 176Z" c={FUR} dark={FUR_D} dx={-5} dy={-8} w={6} />
  <Cel d="M202 194Q232 182 252 194Q262 206 254 222Q236 240 208 236Q194 216 202 194Z" c={SKIN} dark={SKIN_D} dx={-4} dy={-5} w={5} />
  <path d="M226 204H252M226 216H254M224 227H246" {...ink(3)} />
  {[[40, 158], [58, 168], [270, 158], [286, 166]].map(([x, y]) => <path key={x} d={`M${x} ${y}l6 9l5 -8`} fill="none" stroke={FUR_D} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />)}
  <Me me={me} x={272} y={56} w={170} h={196} pose="hold" label={me.label} bell={me.bell} />
  <path d="M46 22Q34 36 40 52M28 18Q12 38 22 62" fill="none" {...ink(4)} /><path d="M246 20Q256 34 252 48M262 14Q276 34 268 56" fill="none" {...ink(4)} />
</>

const CAP = '#b57b46', CAP_D = '#84522b', CAP_L = '#d9a56c'
const Capy = ({ me }) => <><Bg a="#9fdcf2" b="#4fb0d6" y={158} />
  {[[40, 40, 1], [330, 28, .8]].map(([x, y, s]) => <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M0 20Q-22 18 -18 2Q-10 -10 4 -4Q16 -20 32 -6Q50 -8 48 10Q46 20 34 20Z" fill="#fff" />)}
  {/* steam bath water with the body in it */}
  <Cel d="M20 250Q8 150 78 122Q150 104 208 128Q262 150 262 250Z" c={CAP} dark={CAP_D} dx={-8} dy={-7} w={6} />
  {/* head in profile: a long square muzzle to the right */}
  <path d="M92 66Q80 46 96 40Q112 40 114 62Z" fill={CAP_D} {...ink(5)} />
  <Cel d="M78 156Q66 88 96 64Q128 46 164 56L230 70Q256 78 256 108Q258 142 232 150Q200 158 176 160Q150 186 112 182Q84 176 78 156Z" c={CAP} dark={CAP_D} dx={-6} dy={-8} w={6} />
  <path d="M116 66Q108 42 126 40Q144 44 140 64Q130 74 116 66Z" fill={CAP} {...ink(5)} /><path d="M122 62Q119 50 127 48Q135 52 132 62Z" fill={CAP_D} />
  <path d="M212 70L232 72Q254 80 254 108Q254 126 244 136Q218 118 212 70Z" fill={CAP_D} opacity=".7" />
  <path d="M236 88Q246 88 246 98" fill="none" {...ink(6)} />
  <path d="M248 120Q226 130 198 124Q188 122 184 114" fill="none" {...ink(5)} />
  {/* eye: at peace */}
  <path d="M150 90Q162 100 178 92" fill="none" {...ink(6.5)} /><path d="M148 76Q162 70 176 76" fill="none" {...ink(4)} />
  <ellipse cx="164" cy="112" rx="13" ry="7" fill="#f28a6a" opacity=".75" />
  {[[104, 100], [96, 122], [118, 132], [108, 154], [134, 152]].map(([x, y]) => <Line key={y} p={[[x, y], [x + 8, y + 4], [x + 15, y + 2]]} w={4} c={CAP_D} />)}
  {/* the plate, flat on the head where the orange goes */}
  <g transform="rotate(5 160 40)"><path d="M100 26V42Q100 56 160 56Q220 56 220 42V26Z" fill="#a80f22" {...ink(5)} /><ellipse cx="160" cy="26" rx="60" ry="15" fill="#e5192f" {...ink(5)} /><ellipse cx="160" cy="25" rx="30" ry="7.5" fill="none" {...ink(2.5)} /><ellipse cx="160" cy="25" rx="11" ry="3.6" fill="#dfe3f2" {...ink(3)} /><text x="160" y="53" textAnchor="middle" className="medal-div" fontSize="11" fill="#fff0dc">{me.label} {me.unit}</text></g>
  {/* gym towel */}
  <Cel d="M74 150Q110 184 176 160L190 178Q130 210 66 176Z" c="#fff" dark="#c9d3ea" w={5} dy={-6} /><Cel d="M78 172L112 186L104 226L70 216Z" c="#fff" dark="#c9d3ea" w={5} /><path d="M75 204L107 213" stroke="#e5192f" strokeWidth="6" />
  <path d="M-20 206Q20 192 60 202T120 202T180 202T240 202T300 202T360 202T440 202V260H-20V202Z" fill="#7cd0ea" {...ink(5)} /><path d="M30 218H86M150 222H220M330 220H380" stroke="#d8f5ff" strokeWidth="5" strokeLinecap="round" />
  <Me me={me} x={274} y={50} w={150} h={172} />
  <path d="M286 192Q306 186 326 194T366 194T412 192L440 200V260H276V204Z" fill="#7cd0ea" /><path d="M284 193Q306 186 326 194T366 194T412 192" fill="none" {...ink(5)} /><path d="M330 220H380" stroke="#d8f5ff" strokeWidth="5" strokeLinecap="round" />
</>

const SH = '#f0a24a', SH_D = '#c26f22', CR = '#fff3dc', CR_D = '#e0c49a'
const DogHead = ({ sad }) => <g>
  <Both x={0}><path d="M-46 -26Q-54 -66 -44 -74Q-26 -68 -14 -44Z" fill={SH} {...ink(5)} /><path d="M-40 -36Q-44 -56 -40 -62Q-30 -56 -24 -44Z" fill="#7a3f1c" /></Both>
  <Cel d="M-50 -14Q-46 -50 0 -52Q46 -50 50 -14Q62 6 46 24Q28 44 0 44Q-28 44 -46 24Q-62 6 -50 -14Z" c={SH} dark={SH_D} dx={-5} dy={-3} w={5.5} />
  <path d="M-52 10Q-34 2 -20 6Q-12 -8 0 -8Q12 -8 20 6Q34 2 52 10Q46 40 0 42Q-46 40 -52 10Z" fill={CR} />
  <Both x={0}><ellipse cx="-22" cy="-26" rx="8" ry="5" fill={CR} /></Both>
  {sad ? <><Both x={0}><ellipse cx="-23" cy="-8" rx="9" ry="10" fill={INK} /></Both>{[-26, 20].map(x => <g key={x}><circle cx={x} cy="-12" r="3.6" fill="#fff" /><circle cx={x + 6} cy="-4" r="2" fill="#fff" /></g>)}<path d="M-34 -22L-18 -28M34 -22L18 -28" {...ink(4)} /></>
    : <><path d="M-36 -10Q-24 -18 -10 -6L-34 -4ZM36 -10Q24 -18 10 -6L34 -4Z" fill="#fff" {...ink(4)} /><circle cx="-19" cy="-8" r="4" fill={INK} /><circle cx="25" cy="-8" r="4" fill={INK} /><path d="M-40 -16L-10 -9M40 -16L10 -9" {...ink(7)} /></>}
  <path d="M-10 6Q0 0 10 6Q8 15 0 17Q-8 15 -10 6Z" fill={INK} />
  {sad ? <path d="M-14 30Q-7 22 0 28Q7 22 14 30" fill="none" {...ink(4)} /> : <path d="M0 17V24Q-8 32 -18 26M0 24Q10 32 24 20" fill="none" {...ink(4.5)} />}
</g>
const Dogs = ({ me }) => <><Bg a="#b9a4ff" b="#7a5cff" y={190} />
  {/* the big one */}
  <Cel d="M92 250L86 190Q56 166 40 122Q48 92 84 86L142 80L200 86Q238 92 244 122Q228 166 198 190L192 250Z" c={SH} dark={SH_D} dx={-7} dy={-4} w={6} />
  <Cel d="M104 92Q142 80 180 92Q206 112 192 146Q184 170 182 250H102Q100 170 92 146Q78 112 104 92Z" c={CR} dark={CR_D} dx={-5} w={4} />
  <Line p={[[142, 104], [144, 130], [142, 150]]} w={5} /><Line p={[[96, 142], [118, 156], [140, 148]]} w={6} /><Line p={[[188, 142], [166, 156], [144, 148]]} w={6} />
  {[172, 192, 212].map(y => <g key={y}><Line p={[[112, y], [124, y + 5], [138, y]]} w={4} /><Line p={[[172, y], [160, y + 5], [146, y]]} w={4} /></g>)}<path d="M142 160V230" {...ink(3)} />
  {/* fists on the hips */}
  <Cel d="M62 92Q24 88 6 128Q-6 160 24 190Q46 214 84 214Q100 204 92 190Q66 182 58 166Q78 148 82 122Q80 98 62 92Z" c={SH} dark={SH_D} dx={-6} dy={-5} w={6} />
  <Cel d="M222 92Q260 88 278 128Q290 160 260 190Q238 214 200 214Q184 204 192 190Q218 182 226 166Q206 148 202 122Q204 98 222 92Z" c={SH} dark={SH_D} dx={-6} dy={-5} w={6} />
  <Line p={[[22, 146], [38, 162], [60, 160]]} w={5} /><Line p={[[262, 146], [246, 162], [224, 160]]} w={5} />
  <path d="M96 84Q142 116 188 84L186 100Q142 128 98 100Z" fill="#e5192f" {...ink(5)} /><circle cx="142" cy="114" r="9" fill="#ffc928" {...ink(4)} />
  <g transform="translate(142 66) scale(.86)"><DogHead /></g>
  {/* the small one */}
  <Cel d="M322 246Q312 196 340 180H368Q396 196 386 246Z" c={SH} dark={SH_D} dx={-4} w={5} /><path d="M338 190Q354 184 370 190Q376 214 366 246H342Q332 214 338 190Z" fill={CR} />
  <g transform="translate(354 146) scale(.88)"><DogHead sad /></g>
  <g transform="translate(354 214)"><path d="M-22 0H22" {...ink(10)} /><path d="M-22 0H22" stroke="#dfe3f2" strokeWidth="4" />{[-26, 26].map(x => <rect key={x} x={x - 8} y="-13" width="16" height="26" rx="4" fill="#ff7fb5" {...ink(4)} />)}<ellipse cx="-9" cy="0" rx="8" ry="9" fill={CR} {...ink(4)} /><ellipse cx="9" cy="0" rx="8" ry="9" fill={CR} {...ink(4)} /></g>
</>

const CT = '#f4f2fc', CT_D = '#bdb6dc'
const Cat = ({ me }) => <><Bg a="#ff9fc4" b="#f06a9c" y={196} />
  {[...Array(16)].map((_, i) => <path key={i} d="M160 120L600 102V138Z" fill="#ffc2d9" transform={`rotate(${i * 22.5} 160 120)`} opacity=".75" />)}
  <Cel d="M38 260Q40 186 104 172H212Q276 186 280 260Z" c="#e5192f" dark="#a80f22" w={6} /><path d="M112 168Q160 206 206 168L200 156H118Z" fill={CT_D} {...ink(5)} />
  <Both x={160}><path d="M76 84Q62 30 74 8Q104 18 128 48Z" fill={CT} {...ink(6)} /><path d="M84 62Q78 36 82 26Q98 34 110 50Z" fill="#ff9fb2" /></Both>
  <Cel d="M68 104Q70 44 160 42Q250 44 252 104Q258 146 222 164Q196 178 160 178Q124 178 98 164Q62 146 68 104Z" c={CT} dark={CT_D} dx={-8} dy={-5} w={6} />
  <path d="M176 44Q216 46 238 72Q214 84 190 72Q176 60 176 44Z" fill="#ff9d3c" /><path d="M126 46L134 66M146 42L149 64" {...ink(4)} />
  {/* brimming eyes */}
  <Both x={160}><ellipse cx="118" cy="106" rx="23" ry="24" fill={INK} /><path d="M97 112Q118 100 139 112Q138 129 118 130Q99 129 97 112Z" fill="#6fcaf5" /><circle cx="110" cy="96" r="7.5" fill="#fff" /><circle cx="127" cy="104" r="3.5" fill="#fff" /><path d="M92 76Q106 66 126 74" fill="none" {...ink(5)} /></Both>
  <Both x={160}><path d="M100 130Q92 152 98 168Q108 176 116 166Q118 150 112 131Z" fill="#8fdcff" {...ink(3.5)} /><path d="M103 140Q100 152 104 160" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></Both>
  <path d="M152 126H168L160 135Z" fill="#ff7f9f" {...ink(3.5)} /><path d="M160 135V142Q150 154 138 146M160 142Q170 154 182 146" fill="none" {...ink(4.5)} />
  <path d="M60 122L30 116M62 136L32 142M260 122L290 116M258 136L288 142" {...ink(3.5)} />
  {/* the thumb */}
  <Cel d="M262 262Q262 214 292 194L356 198Q374 226 370 262Z" c={CT} dark={CT_D} w={6} />
  <Cel d="M286 194Q272 164 290 142Q306 126 306 98Q304 74 322 72Q342 74 342 102Q342 118 338 132H372Q390 136 384 152Q396 160 386 172Q392 184 378 190Q378 204 360 206H312Q294 206 286 194Z" c={CT} dark={CT_D} dx={-6} w={6} />
  <path d="M344 152H382M344 171H384M346 189H376" {...ink(4)} /><path d="M316 86Q322 80 328 86" fill="none" {...ink(3)} />
  <Plate x={52} y={206} label={me.label} />
  {[[36, 40], [384, 48], [300, 34]].map(([x, y]) => <path key={x} d={`M${x} ${y - 14}Q${x} ${y} ${x + 14} ${y}Q${x} ${y} ${x} ${y + 14}Q${x} ${y} ${x - 14} ${y}Q${x} ${y} ${x} ${y - 14}Z`} fill="#fff" {...ink(3)} />)}
</>
const Rays = ({ x, y, c, n = 16 }) => [...Array(n)].map((_, i) => <path key={i} d={`M${x} ${y}L${x + 460} ${y - 18}V${y + 18}Z`} fill={c} opacity=".75" transform={`rotate(${i * 360 / n} ${x} ${y})`} />)

/* never trains legs */
const RO = '#fff3dc', RO_D = '#dcbf95', W = '#d8642a', W_D = '#9c3f16'
const Rooster = () => <><Bg a="#8fe0b0" b="#45b878" y={192} />
  {/* mirror behind, squat rack nobody uses */}
  <path d="M318 196V44M392 196V44M318 72H392M318 120H392" fill="none" {...ink(9)} /><path d="M318 196V44M392 196V44M318 72H392M318 120H392" fill="none" stroke="#dfe3f2" strokeWidth="3.500" />
  {/* tail */}
  {[['M74 118Q6 112 4 40Q36 62 84 92Z', '#2f6fe0'], ['M78 110Q22 84 34 18Q60 50 96 88Z', '#19a57a'], ['M88 98Q56 60 78 12Q92 50 112 86Z', '#7a5cff']].map(([d, c]) => <path key={c} d={d} fill={c} {...ink(5)} />)}
  {/* legs: two sticks */}
  {[138, 180].map(x => <g key={x}><path d={`M${x} 168V212M${x} 212L${x - 16} 222M${x} 212L${x + 16} 222M${x} 212V224`} fill="none" {...ink(10)} /><path d={`M${x} 168V212M${x} 212L${x - 16} 222M${x} 212L${x + 16} 222M${x} 212V224`} fill="none" stroke="#ffc928" strokeWidth="4" strokeLinecap="round" /></g>)}
  <Cel d="M116 160H202Q206 178 190 184Q176 188 170 178H148Q142 188 128 184Q112 178 116 160Z" c="#3a3356" dark="#221c38" w={5} />
  {/* a barrel of a chest */}
  <Cel d="M126 168Q76 146 74 106Q80 72 122 70H196Q238 72 244 106Q242 146 192 168Q160 176 126 168Z" c={RO} dark={RO_D} dx={-7} w={6} />
  <Line p={[[159, 90], [161, 112], [159, 132]]} w={5} /><Line p={[[108, 118], [132, 134], [156, 124]]} w={6} /><Line p={[[210, 118], [186, 134], [162, 124]]} w={6} />{[146, 158].map(y => <g key={y}><Line p={[[136, y], [146, y + 4], [156, y]]} /><Line p={[[182, y], [172, y + 4], [162, y]]} /></g>)}
  {/* wings flexed like arms */}
  <Both x={159}><Cel d="M104 84Q84 66 56 74Q30 82 30 102Q38 124 70 122Q98 120 106 104Z" c={W} dark={W_D} dx={-4} dy={-5} w={5.5} /><Cel d="M30 108Q14 84 18 54Q20 36 32 22L42 32L50 18L58 32L70 28Q76 44 66 58Q60 74 64 92Q52 116 30 108Z" c={W} dark={W_D} dx={-4} dy={-4} w={5.5} /><Line p={[[52, 106], [70, 113], [88, 106]]} w={5} /></Both>
  {/* head */}
  <path d="M132 34Q122 10 140 14Q144 -2 158 8Q172 -4 178 12Q196 10 186 36Z" fill="#e5192f" {...ink(5)} />
  <Cel d="M130 82Q124 26 160 26Q194 26 190 82Q160 98 130 82Z" c={RO} dark={RO_D} w={5.5} />
  <path d="M148 58H176L162 76Z" fill="#ffc928" {...ink(4.5)} /><path d="M154 74Q148 92 158 94Q164 88 162 78Q166 90 172 92Q180 86 170 72" fill="#e5192f" {...ink(4)} />
  <path d="M136 46L152 52L138 56ZM186 46L172 52L184 56Z" fill="#fff" {...ink(3.5)} /><circle cx="145" cy="52" r="3" fill={INK} /><circle cx="180" cy="52" r="3" fill={INK} /><path d="M132 40L154 49M190 40L170 49" {...ink(6)} />
  {/* where to look */}
  <path d="M262 176Q236 170 214 190M226 178L212 192L230 198" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" /><path d="M262 176Q236 170 214 190M226 178L212 192L230 198" fill="none" stroke="#ffe14a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
</>

/* sips, says nothing */
const G = '#6fcf4f', G_D = '#3f9438', GL = '#d9f2a8'
const Frog = () => <><Bg a="#ffb37a" b="#c96a3a" y={178} />
  <path d="M260 0H420V130H260Z" fill="#8fdcff" {...ink(5)} /><path d="M340 0V130M260 66H420" {...ink(5)} /><path d="M276 40L300 12M360 110L392 78" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
  <Cel d="M34 250Q36 166 96 152H196Q256 166 258 250Z" c="#ffd21f" dark="#d99200" w={6} /><path d="M104 152Q146 186 190 152L196 170Q146 204 96 170Z" fill="#fff" {...ink(5)} />
  <Cel d="M48 104Q46 74 72 62Q66 26 98 22Q126 22 130 50Q148 46 164 50Q168 22 196 22Q228 26 222 62Q248 74 246 104Q242 158 147 160Q52 158 48 104Z" c={G} dark={G_D} dx={-7} dy={-5} w={6} />
  <Both x={147}><circle cx="98" cy="52" r="21" fill="#fff" {...ink(4.5)} /></Both>
  {[98, 196].map(x => <g key={x}><path d={`M${x - 22} 50Q${x} 22 ${x + 22} 50Z`} fill={G} {...ink(4.5)} /><circle cx={x + 11} cy="58" r="7" fill={INK} /><circle cx={x + 13} cy="55" r="2.500" fill="#fff" /></g>)}
  <path d="M58 118Q100 142 160 134" fill="none" {...ink(5.5)} /><path d="M56 112Q52 116 54 122" fill="none" {...ink(4)} /><circle cx="140" cy="92" r="3" fill={INK} /><circle cx="154" cy="92" r="3" fill={INK} />
  <ellipse cx="76" cy="104" rx="12" ry="7" fill="#f28a6a" opacity=".7" />
  {/* a cup, lifted */}
  <g transform="rotate(-14 214 130)"><path d="M250 112Q280 110 276 134Q272 152 244 148" fill="none" {...ink(13)} /><path d="M250 112Q280 110 276 134Q272 152 244 148" fill="none" stroke="#fff" strokeWidth="5" /><Cel d="M170 98H254L246 158Q212 172 178 158Z" c="#fff" dark="#c9d3ea" w={5.5} /><ellipse cx="212" cy="98" rx="42" ry="9" fill="#b0682c" {...ink(5)} /><g transform="translate(212 132)"><circle r="17" fill="#e5192f" {...ink(4)} /><circle r="5" fill="#dfe3f2" {...ink(3)} /></g></g>
  <Cel d="M262 250Q286 206 266 170Q258 150 238 154Q220 160 226 172Q208 172 212 186Q202 194 214 204Q226 212 226 250Z" c={G} dark={G_D} dx={-4} w={5.5} /><path d="M228 172L244 174M214 188L236 189" {...ink(4)} />
  <path d="M246 76Q236 66 246 54T246 32M238 0" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".9" />
  {/* the bar with one plate a side, outside the window */}
  <g transform="translate(340 192)"><path d="M-70 0H70" {...ink(12)} /><path d="M-70 0H70" stroke="#dfe3f2" strokeWidth="5" /><Both x={0}><rect x="-54" y="-32" width="17" height="64" rx="6" fill="#e5192f" {...ink(5)} /></Both></g>
</>

/* the stare */
const HM = '#f3b765', HM_D = '#c98334'
const Hamster = () => <><Bg a="#5a46c9" b="#3a2b94" y={206} /><Rays x={210} y={120} c="#6f5ae0" />
  <Cel d="M70 260Q50 190 96 160H324Q370 190 350 260Z" c={HM} dark={HM_D} w={6} /><path d="M130 176Q210 210 290 176Q316 214 306 260H114Q104 214 130 176Z" fill="#fff6e6" />
  <Both x={210}><path d="M96 66Q70 34 98 18Q130 12 142 40Z" fill={HM} {...ink(6)} /><path d="M104 54Q90 36 104 30Q120 28 126 42Z" fill="#ff9fb2" /></Both>
  <Cel d="M78 116Q76 32 210 28Q344 32 342 116Q356 150 334 172Q300 202 210 202Q120 202 86 172Q64 150 78 116Z" c={HM} dark={HM_D} dx={-8} dy={-5} w={6.5} />
  <path d="M210 60Q218 96 244 118Q330 112 332 148Q322 192 210 196Q98 192 88 148Q90 112 176 118Q202 96 210 60Z" fill="#fff6e6" />
  <Both x={210}><circle cx="146" cy="100" r="35" fill={INK} /><circle cx="134" cy="86" r="11" fill="#fff" /><circle cx="158" cy="112" r="5" fill="#fff" /><path d="M116 50Q136 38 158 46" fill="none" {...ink(6)} /><ellipse cx="112" cy="152" rx="17" ry="9" fill="#ff9a8a" opacity=".8" /></Both>
  <path d="M202 126H218L210 134Z" fill="#ff7f9f" {...ink(3.5)} /><ellipse cx="210" cy="156" rx="11" ry="15" fill="#7a1530" {...ink(5)} /><path d="M204 146H216V153H204Z" fill="#fff" {...ink(2.5)} />
  {/* small hands on a very small dumbbell */}
  <path d="M176 214H244" {...ink(12)} /><path d="M176 214H244" stroke="#dfe3f2" strokeWidth="5" /><Both x={210}><rect x="150" y="194" width="22" height="40" rx="6" fill="#e5192f" {...ink(5)} /><ellipse cx="192" cy="212" rx="12" ry="11" fill="#ffc9b5" {...ink(4.5)} /></Both>
  <Both x={210}><path d="M44 60L66 74M30 112H56M44 164L64 152" {...ink(6)} stroke="#fff" /></Both>
</>

/* bamboo bar */
const PW = '#fdfbff', PW_D = '#c4bddb', PB = '#3a3356', PB_D = '#1e1833'
const Panda = () => <><Bg a="#ffe08a" b="#7cc65a" y={186} />
  {[24, 60, 372, 402].map((x, i) => <g key={x}><path d={`M${x} 200V${-10}`} {...ink(17)} /><path d={`M${x} 200V${-10}`} stroke="#58b04a" strokeWidth="9" />{[30, 84, 138].map(y => <path key={y} d={`M${x - 6} ${y + i * 9}H${x + 6}`} {...ink(4)} />)}</g>)}
  {/* the bar across the shoulders */}
  <Cel d="M96 250Q78 176 120 148H300Q342 176 324 250Z" c={PB} dark={PB_D} w={6} /><path d="M128 196Q210 168 292 196Q304 226 298 250H122Q116 226 128 196Z" fill={PW} {...ink(5)} />
  <path d="M-10 142H430" {...ink(24)} /><path d="M-10 142H430" stroke="#8fd45a" strokeWidth="14" /><path d="M-10 146H430" stroke="#58a03a" strokeWidth="5" />{[96, 160, 262, 326].map(x => <path key={x} d={`M${x} 134V150`} {...ink(5)} />)}
  <Both x={210}>{[[44, 62], [22, 50]].map(([x, h]) => <g key={x}><rect x={x - 10} y={142 - h} width="20" height={h * 2} rx="8" fill="#e5192f" {...ink(5.5)} /><path d={`M${x - 4} ${152 - h}V${132 + h * .4}`} stroke="#ff7a86" strokeWidth="4" strokeLinecap="round" /></g>)}</Both>
  <Both x={210}><circle cx="140" cy="38" r="25" fill={PB} {...ink(5)} /></Both>
  <Cel d="M114 92Q112 28 210 26Q308 28 306 92Q304 152 210 156Q116 152 114 92Z" c={PW} dark={PW_D} dx={-8} dy={-4} w={6} />
  <Both x={210}><path d="M146 74Q170 58 188 78Q192 98 174 112Q152 118 142 102Q138 86 146 74Z" fill={PB} /><path d="M154 94Q166 82 178 92" fill="none" stroke="#fff" strokeWidth="5.500" strokeLinecap="round" /><ellipse cx="142" cy="122" rx="13" ry="7" fill="#ff9a8a" opacity=".8" /></Both>
  <path d="M198 104Q210 98 222 104Q220 114 210 116Q200 114 198 104Z" fill={INK} /><path d="M192 122H228V136Q210 142 192 136Z" fill="#fff" {...ink(4)} /><path d="M192 129H228M201 122V137M210 122V139M219 122V137" {...ink(2.5)} />
  <Both x={210}><Cel d="M104 184Q88 158 92 136Q100 122 118 126Q132 132 128 150Q136 172 134 186Q118 196 104 184Z" c={PB} dark={PB_D} dx={-4} w={5.500} /></Both>
  <path d="M296 44Q284 62 294 70Q306 70 304 56Q302 48 296 44Z" fill="#8fdcff" {...ink(3.5)} /><path d="M322 30Q312 44 320 51Q330 51 328 40Z" fill="#8fdcff" {...ink(3.5)} />
</>

export const MEMES = [Gorilla, Capy, Dogs, Cat, Rooster, Frog, Hamster, Panda]

export default function MemeScene({ meme, look, shape, label, unit, bell = false, says }) {
  const Meme = MEMES[meme]
  return <div className="panels">
    <svg className="panel shot meme-in" viewBox="0 0 420 236" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Meme me={{ look, shape, label, unit, bell }} /></svg>
    <div className="panel you">
      <Lifter look={look} shape={shape} pose="hold" crop="bust" mood="joy" label={label} bell={bell} className="lifter-in" />
      <p className="coach-says">{says}</p>
    </div>
  </div>
}
