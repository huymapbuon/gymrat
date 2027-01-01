// The places of lib/walk-club.ts PLACES as small drawings, and the road there.
import { INK } from './RankMedal.jsx'

const ink = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }
const pine = (x, y, k = 1) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M0 0V-10" {...ink} /><path d="M-11 -8L0 -36L11 -8Z" fill="#2fb56a" {...ink} /></g>
// Each stands on the line y = 0, in a box 80 wide and 64 high.
const SCENES = {
  city: <g><path d="M-30 0V-28H-12V0ZM12 0V-34H30V0Z" fill="#8fb4ff" {...ink} /><path d="M-13 0V-54H13V0Z" fill="#ffd84d" {...ink} /><path d="M-6 -42H6M-6 -30H6M-6 -18H6M-25 -18H-18M18 -22H25" {...ink} /></g>,
  river: <g><path d="M-38 -8Q-28 -16 -19 -8T0 -8T19 -8T38 -8V2H-38Z" fill="#39c5f0" {...ink} /><path d="M-26 -24H26L17 -11H-17Z" fill="#c0693a" {...ink} /><path d="M-10 -24Q0 -48 12 -24Z" fill="#ffd84d" {...ink} /></g>,
  sea: <g><circle cx="12" cy="-34" r="15" fill="#ffb02e" {...ink} /><path d="M-38 -16Q-28 -25 -19 -16T0 -16T19 -16T38 -16V2H-38Z" fill="#39c5f0" {...ink} /><path d="M-24 -10Q-18 -34 -22 -42" fill="none" {...ink} strokeWidth="5" /><path d="M-22 -42Q-36 -52 -40 -36Q-30 -40 -22 -42Q-26 -58 -10 -54Q-16 -46 -22 -42Q-8 -44 -8 -32Q-16 -38 -22 -42Z" fill="#2fb56a" {...ink} /></g>,
  bridge: <g><path d="M-38 -8Q-28 -16 -19 -8T0 -8T19 -8T38 -8V2H-38Z" fill="#39c5f0" {...ink} /><path d="M-34 -20Q0 -72 34 -20M-18 -36V-18M0 -44V-18M18 -36V-18" fill="none" {...ink} strokeWidth="9" /><path d="M-34 -20Q0 -72 34 -20M-18 -36V-18M0 -44V-18M18 -36V-18" fill="none" stroke="#ffb02e" strokeWidth="4" /><path d="M-40 -22H40V-15H-40Z" fill="#ff4d5e" {...ink} /></g>,
  peak: <g><path d="M-38 0L-4 -56L10 -34L18 -42L38 0Z" fill="#7f8cff" {...ink} /><path d="M-15 -38L-4 -56L6 -40L-2 -34L-8 -40Z" fill="#fff" {...ink} /></g>,
  pine: <g><path d="M-38 0Q-10 -26 38 0Z" fill="#9be15d" {...ink} />{pine(-18, -6, 1.1)}{pine(18, -4, .9)}{pine(0, -8, 1.3)}</g>,
  gate: <g><path d="M-28 0V-26H28V0H10V-12Q0 -22 -10 -12V0Z" fill="#e8574a" {...ink} /><path d="M-38 -32Q-28 -28 -22 -40H22Q28 -28 38 -32L30 -24H-30Z" fill="#ffb02e" {...ink} /><path d="M-22 -46Q-14 -44 -10 -56H10Q14 -44 22 -46L16 -40H-16Z" fill="#ffb02e" {...ink} /></g>,
}

export default function PlaceScene({ scene, size = 72 }) {
  return <svg width={size} height={size * .85} viewBox="-42 -64 84 71" aria-hidden="true">{SCENES[scene]}</svg>
}

export const Shoe = () => <g><path d="M-15 -9Q-10 -5 -6 -10L-2 -11Q1 -4 9 -1Q17 1 17 6H-16Q-18 -2 -15 -9Z" fill="#fff" {...ink} /><path d="M-17 6H17Q18 11 14 11H-14Q-18 11 -17 6Z" fill="#ff4d5e" {...ink} /></g>

const roadY = x => 78 + 9 * Math.sin(x / 26)
const FROM = 22, TO = 246, ROAD = Array.from({ length: 57 }, (_, i) => FROM + i * 4).map((x, i) => `${i ? 'L' : 'M'}${x} ${roadY(x).toFixed(1)}`).join('')
/** The road to a place, lit as far as it has been walked (`done`, 0 to 1), with a shoe where that is. */
export function Road({ scene, done }) {
  const at = FROM + (TO - FROM) * Math.min(1, done)
  const lane = (stroke, strokeWidth, rest) => <path d={ROAD} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" {...rest} />
  return <svg className="road" viewBox="0 18 320 82" aria-hidden="true">
    <clipPath id="road-done"><rect width={at} height="100" /></clipPath>
    {lane(INK, 20)}{lane('#6b6390', 14)}<g clipPath="url(#road-done)">{lane('#ffb02e', 14)}</g>{lane('#fff', 2, { strokeDasharray: '7 8' })}
    <g transform={`translate(${FROM} ${roadY(FROM)})`}><path d="M0 0V-34" {...ink} strokeWidth="4" /><path d="M0 -34H24L17 -26L24 -18H0Z" fill="#ff4d5e" {...ink} /></g>
    <g transform="translate(276 84) scale(1.02)">{SCENES[scene]}</g>
    <g transform={`translate(${at} ${roadY(at) - 15}) rotate(-8)`}><Shoe /></g>
  </svg>
}
