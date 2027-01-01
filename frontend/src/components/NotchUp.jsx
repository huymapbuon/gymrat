// The last planned set of a lift ticked at its reps, heavier than ever: its medal slides in with the
// new kilos on and goes by itself, so the rest timer and the next set stay in reach. Rules in
// lib/weight-notch.ts. A walk ticked gets the same card with what it climbed and how far the trip is (lib/walk-club.ts). The full stop of a whole plate is PlateUp.jsx.
import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { fmtNum } from '../lib/format.ts'
import { EXIDX } from '../lib/exercises.ts'
import { kitFor } from '../lib/exercise-kit.ts'
import { gymRanks, tierFor } from '../lib/gym-rank.ts'
import { liftOf } from '../lib/strength-level.js'
import { bestNotch, entryNotch } from '../lib/weight-notch.ts'
import { tl } from '../lib/local-build.js'
import { isWalk, tripAt, walkOf, walkTier, walkTotals } from '../lib/walk-club.ts'
import { SIGHTS, marksAt } from '../lib/sights.ts'
import { arrivedAt, climbLines, climbPicture, fmtKm, markLine, tripLeft } from '../lib/walk-words.js'
import { ClimbArt } from './ClimbArt.jsx'
import ParkMap from './ParkMap.jsx'
import PlaceScene from './PlaceScene.jsx'
import RankMedal from './RankMedal.jsx'
import { shortName } from './GymRank.jsx'

const SHOWN_MS = 5000

export default function NotchUp() {
  const S = useStore(s => s.S)
  const seen = useRef(null)   // { start, mark by exercise }: what this workout has shown already
  const [queue, setQueue] = useState([])
  const active = S.active
  useEffect(() => {
    if (!active) { seen.current = null; return }
    const fresh = seen.current?.start !== active.start
    if (fresh) seen.current = { start: active.start, mark: {}, walked: 0, km: 0, up: 0 }
    const mark = seen.current.mark, news = []
    for (const e of active.entries || []) {
      const n = entryNotch(S, e)
      if (!n || n.mark <= (mark[n.id] || 0)) continue
      mark[n.id] = n.mark
      // A workout picked up again after a reload has had its moment.
      if (!fresh && n.mark > (bestNotch(S, n.id)?.mark || 0)) {
        const lift = liftOf(n.id), ranks = gymRanks(S)
        news.push({ ...n, rank: ranks?.lifts.find(l => l.lift === lift)?.rank || { tier: tierFor(ranks, EXIDX[n.id]?.tg) } })
      }
    }
    // A walk ticked: what this workout has climbed so far, or how far it went when it was flat.
    const now = { min: 0, km: 0, up: 0 }
    for (const e of active.entries || []) if (isWalk(S, e)) { const w = walkOf(e); now.min += w.min; now.km += w.km; now.up += w.up }
    if (!fresh && now.min > seen.current.walked) news.push({ id: 'walk', mark: now.min, walk: now, total: walkTotals(S), from: { ...seen.current } })
    seen.current.walked = Math.max(seen.current.walked, now.min)
    seen.current.km = Math.max(seen.current.km, now.km)
    seen.current.up = Math.max(seen.current.up, now.up)
    if (news.length) setQueue(q => [...q, ...news])
  }, [S, active])
  const n = queue[0]
  useEffect(() => {
    if (!n) return
    const id = setTimeout(() => setQueue(q => q.slice(1)), SHOWN_MS)
    return () => clearTimeout(id)
  }, [n])
  if (!n) return null
  if (n.walk) return <WalkUp key={n.mark} S={S} n={n} onClick={() => setQueue(q => q.slice(1))} />
  const u = kg => `${fmtNum(kg)} ${S.unit || 'kg'}`
  return <button key={n.id + n.mark} type="button" className="notch-up" onClick={() => setQueue(q => q.slice(1))}>
    <RankMedal tier={n.rank.tier} division={n.rank.division} kit={kitFor(EXIDX[n.id])} load={n.mark} size={92} show />
    <span role="status"><b>{tl('{0} unlocked!', u(n.mark))}</b><span>{shortName(n)}</span><span className="small">{tl('Next notch: {0}', u(n.next))}</span></span>
  </button>
}

function WalkUp({ S, n: { walk, total, from }, onClick }) {
  const up = walk.up > 0, climb = total.up + walk.up, trip = tripAt(S, total.km + walk.km)
  const there = trip.been.length > tripAt(S, total.km + from.km).been.length && trip.been.at(-1)
  const opened = SIGHTS.slice(marksAt(total.up + from.up).open, marksAt(climb).open)
  const sight = opened.length > 0 && tl('{0} opened', opened.at(-1).name) + (opened.length > 1 ? ' ' + tl('and {0} more', opened.length - 1) : '')
  return <button type="button" className="notch-up" onClick={onClick}>
    {there ? there.scene ? <PlaceScene scene={there.scene} size={92} /> : <ParkMap mini className="park" id={there.id} done={1} />
      : <RankMedal tier={up ? walkTier('up', climb) : walkTier('min', total.min + walk.min)} kit="treadmill" art={up && <ClimbArt name={climbPicture(climb)} />} load={Math.round(up ? walk.up : walk.min)} size={92} show />}
    <span role="status"><b>{there ? arrivedAt(there) : up ? tl('Climbed {0}!', fmtNum(Math.round(walk.up)) + ' m') : `${tl('{0} min', fmtNum(Math.round(walk.min)))} · ${fmtKm(S, walk.km)}`}</b>
      {sight && <span>{sight}</span>}
      {up && <span className="small">{climbLines(walk.up).passed}</span>}
      {up && !there && <span className="small">{markLine(climb, walk.up / walk.min)}</span>}
      {(!up || there) && <span className="small">{tripLeft(S, trip)}</span>}</span>
  </button>
}
