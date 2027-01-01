// The Trophies tab of Stats: a big entrance, then the lifter and every medal. The entrance plays each
// time the tab is tapped, in the colours of the overall rank; a tap skips it, and it stays away
// for anyone who asked for less motion.
import { useEffect, useState } from 'react'
import { gymRanks } from '../lib/gym-rank.ts'
import { throwPlates } from '../lib/confetti.ts'
import { vibrate } from '../lib/sound.js'
import { trophiesOf } from '../lib/trophies.ts'
import { tl } from '../lib/local-build.js'
import Burst from './Burst.jsx'
import { GymRankCard } from './GymRank.jsx'
import { LifterCard } from './LifterSheet.jsx'
import RankMedal, { LOOK } from './RankMedal.jsx'

const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion')
const LASTS = 2300, SLAM = 380

function Entrance({ S, onDone }) {
  const [rank] = useState(() => gymRanks(S)?.overall), [n] = useState(() => trophiesOf(S))
  const look = LOOK[rank?.tier || 'wood']
  useEffect(() => {
    const slam = setTimeout(() => { vibrate([60, 40, 120]); throwPlates([...look.metal, '#ffffff']).catch(() => {}) }, SLAM)
    const end = setTimeout(onDone, LASTS)
    return () => { clearTimeout(slam); clearTimeout(end) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="moment hof" onClick={onDone} aria-hidden="true">
    <Burst color="#1d1440" line={look.metal[2]} />
    <div className="hof-shake">
      <div className="impact">HALL OF FAME</div>
      <div className="hof-medal">
        {[0, 1].map(i => <i key={i} className="hof-ring" style={{ borderColor: look.metal[i], animationDelay: SLAM + i * 160 + 'ms' }} />)}
        <div className="hof-slam"><RankMedal tier={rank?.tier || 'wood'} division={rank?.division} locked={!rank} size={300} show /></div>
      </div>
      <div className="hof-count"><b>{n.got}</b>/{n.total}</div>
    </div>
    <div className="hof-flash" />
  </div>
}

export default function HallOfFame({ S, grand }) {
  const [open, setOpen] = useState(() => grand && !still())
  return <>
    {open && <Entrance S={S} onDone={() => setOpen(false)} />}
    <LifterCard S={S} />
    <GymRankCard S={S} />
  </>
}
