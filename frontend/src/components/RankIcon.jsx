// The rank medals: a bronze-drum (trống đồng) ring in the tier's colour, and in the middle one
// Vietnamese motif per tier. All drawn here, nothing taken from another game or app.
const P = a => (Math.PI * a) / 180
const pt = (r, a) => `${(50 + r * Math.sin(P(a))).toFixed(1)},${(50 - r * Math.cos(P(a))).toFixed(1)}`
const star = (n, R, r) => Array.from({ length: n * 2 }, (_, i) => pt(i % 2 ? r : R, (i * 180) / n)).join(' ')
const around = (n, f) => Array.from({ length: n }, (_, i) => <g key={i} transform={`rotate(${(i * 360) / n} 50 50)`}>{f(i)}</g>)

export const TIER_COLOR = {
  iron: ['#8d8783', '#4d4845'], bronze: ['#d08a52', '#6e3d1d'], silver: ['#c3ced8', '#5f6d7a'], gold: ['#f2c14e', '#8a5a0c'],
  platinum: ['#5fd0c5', '#1b5f63'], emerald: ['#3fce7f', '#0f5a35'], diamond: ['#86a8ff', '#2f3f9e'], master: ['#c77bf0', '#5a1f86'],
  grandmaster: ['#ff6b5e', '#861a1a'], challenger: ['#ffe27a', '#b3261e'],
}

const MOTIF = {
  // nón lá, the conical hat
  iron: <><path d="M50 31 74 60Q50 70 26 60Z" /><path className="cut" d="M43 41Q50 44 57 41M36 50Q50 55 64 50" /></>,
  // the star at the centre of a bronze drum
  bronze: <><polygon points={star(12, 23, 10)} /><circle className="hole" cx="50" cy="50" r="5" /></>,
  // cá chép, the carp
  silver: <><path d="M25 50Q41 33 61 47L75 37Q70 50 75 63L61 53Q41 67 25 50Z" /><circle className="hole" cx="35" cy="48" r="2.4" /><path className="cut" d="M43 42Q48 50 43 58M51 43Q55 50 51 57" /></>,
  // bông lúa, the ear of rice
  gold: <><path className="line" d="M42 74Q46 50 60 30" />{[[46, 60], [49, 51], [53, 42], [58, 33]].map(([x, y]) => <g key={y}>
    <ellipse cx={x - 7} cy={y - 3} rx="3.4" ry="7" transform={`rotate(-28 ${x - 7} ${y - 3})`} /><ellipse cx={x + 8} cy={y + 2} rx="3.4" ry="7" transform={`rotate(62 ${x + 8} ${y + 2})`} /></g>)}</>,
  // chim Lạc, the long-billed bird of the Đông Sơn drums
  platinum: <><path d="M22 43 43 45Q47 39 53 44L62 27Q66 41 61 50L79 58 60 59Q50 63 44 53Z" /><circle className="hole" cx="47" cy="46.500" r="1.800" /><path className="line thin" d="M52 60 48 71M57 60 55 71" /></>,
  // tre, bamboo
  emerald: <><path d="M44 27h9v13h-9zM44 42h9v14h-9zM44 58h9v16h-9z" /><path d="M54 41Q63 28 75 30 70 42 54 41ZM43 57Q34 44 23 47 28 58 43 57ZM54 58Q64 50 75 55 67 64 54 58Z" /></>,
  // hoa sen, the lotus
  diamond: <><path d="M50 28Q61 43 50 64 39 43 50 28Z" /><path d="M34 36Q48 45 47 65 32 57 34 36ZM66 36Q52 45 53 65 68 57 66 36Z" /><path d="M22 49Q38 49 45 67 28 68 22 49ZM78 49Q62 49 55 67 72 68 78 49Z" /></>,
  // trâu, the water buffalo
  master: <><path d="M40 43Q24 43 23 27 14 47 37 53L42 70Q50 76 58 70L63 53Q86 47 77 27 76 43 60 43 50 38 40 43Z" /><circle className="hole" cx="43" cy="54" r="2.300" /><circle className="hole" cx="57" cy="54" r="2.300" /><path className="cut" d="M46 67h1.500M52.500 67h1.500" /></>,
  // rồng, the winding Lý-dynasty dragon
  grandmaster: <><path className="line fat" d="M27 68Q36 76 41 65T54 57 58 43 47 36" /><path d="M54 39Q45 43 33 38L40 35 31 31Q44 25 53 28L62 21 59 29 70 27 61 35Q60 40 54 39Z" /><circle className="hole" cx="48" cy="32.500" r="1.900" /><path d="M59 46 67 43 61 51ZM55 58 63 60 53 62ZM41 66 45 74 37 71Z" /></>,
  // the drum's sun, with its birds' feathers as a crown of rays
  challenger: <>{around(14, () => <path d="M50 22 52.600 34H47.400Z" />)}<polygon points={star(5, 16, 6.500)} /></>,
}

export default function RankIcon({ tier, size = 56 }) {
  const [light, dark] = TIER_COLOR[tier]
  return <svg className="rank-icon" viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" style={{ '--rl': light, '--rd': dark }}>
    <circle cx="50" cy="50" r="48" fill={light} />
    <circle cx="50" cy="50" r="45" fill={dark} />
    {/* The drum's comb-tooth and dotted-circle bands. */}
    <g fill={light}>{around(36, () => <rect x="49.300" y="6.500" width="1.400" height="4" />)}{around(18, () => <circle cx="50" cy="14" r="1.300" />)}</g>
    <circle cx="50" cy="50" r="32.500" fill="none" stroke={light} strokeWidth="1.200" />
    <g className="rank-motif">{MOTIF[tier]}</g>
  </svg>
}
