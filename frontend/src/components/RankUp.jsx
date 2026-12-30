// The moment after a workout: when it lifted something to a new rank, the medal takes the screen.
import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { gymRanks, rankName, rankUps } from '../lib/gym-rank.ts'
import { tl } from '../lib/local-build.js'
import RankMedal from './RankMedal.jsx'
import { shortName } from './GymRank.jsx'
import { Button } from './ui.jsx'

export default function RankUp() {
  const S = useStore(s => s.S)
  const count = S.workouts?.length || 0, active = !!S.active
  const was = useRef({ count, active })
  const [ups, setUps] = useState([])
  useEffect(() => {
    const before = was.current
    was.current = { count, active }
    // Only a workout finished here: an import or a restored backup adds them without a live one.
    if (!before.active || active || count !== before.count + 1) return
    const last = S.workouts.reduce((a, b) => ((b.end || 0) > (a.end || 0) ? b : a))
    setUps(rankUps(gymRanks({ ...S, workouts: S.workouts.filter(w => w !== last) }), gymRanks(S)))
  }, [S, count, active])
  if (!ups.length) return null
  const [top, ...rest] = ups
  return <div className="rank-up" role="dialog" aria-modal="true" aria-label={tl('Rank up!')}>
    <div className="rank-up-flash" />
    <div className="rank-up-title">{tl('Rank up!')}</div>
    <div className="rank-up-medal"><RankMedal tier={top.rank.tier} division={top.rank.division} lift={top.lift} size={320} show /></div>
    <div className="rank-up-text">
      <div className="rank-up-name">{rankName(top.rank)}</div>
      <div>{shortName(top)}</div>
      {rest.length > 0 && <div className="rank-up-rest">{rest.slice(0, 4).map(l => <div key={l.lift}>
        <RankMedal tier={l.rank.tier} division={l.rank.division} lift={l.lift} size={76} /><span className="small">{shortName(l)}</span></div>)}</div>}
      <Button variant="primary" onClick={() => setUps([])}>{tl('Continue')}</Button>
    </div>
  </div>
}
