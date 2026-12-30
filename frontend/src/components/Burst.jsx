// The page behind a big moment (RankUp.jsx, PlateUp.jsx): a flat colour and manga speed lines, two
// drawings of them shown in turn.
import { speedLines } from '../lib/emblems.ts'

export default function Burst({ color, line }) {
  return <svg className="moment-bg" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="800" height="800" fill={color} />
    {[0, 1].map(i => <path key={i} className={'bg-line bg-line-' + i} d={speedLines(64, 800, 190, i)} fill={line} />)}
  </svg>
}
