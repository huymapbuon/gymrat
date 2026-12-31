// The last planned set of a lift ticked at its reps, heavier than ever: its medal slides in with the
// new kilos on and goes by itself, so the rest timer and the next set stay in reach. Rules in
// lib/weight-notch.ts; the full stop of a whole plate is PlateUp.jsx.
import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { fmtNum } from '../lib/format.ts'
import { gymRanks } from '../lib/gym-rank.ts'
import { liftOf } from '../lib/strength-level.js'
import { bestNotch, entryNotch, notchStep } from '../lib/weight-notch.ts'
import { tl } from '../lib/local-build.js'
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
    if (fresh) seen.current = { start: active.start, mark: {} }
    const mark = seen.current.mark, news = []
    for (const e of active.entries || []) {
      const lift = liftOf(e?.id), n = lift && entryNotch(S, e)
      if (!n || n.mark <= (mark[n.id] || 0)) continue
      mark[n.id] = n.mark
      // A workout picked up again after a reload has had its moment.
      if (!fresh && n.mark > (bestNotch(S, n.id)?.mark || 0)) news.push({ ...n, lift, rank: gymRanks(S)?.lifts.find(l => l.lift === lift)?.rank })
    }
    if (news.length) setQueue(q => [...q, ...news])
  }, [S, active])
  const n = queue[0]
  useEffect(() => {
    if (!n) return
    const id = setTimeout(() => setQueue(q => q.slice(1)), SHOWN_MS)
    return () => clearTimeout(id)
  }, [n])
  if (!n) return null
  const u = kg => `${fmtNum(kg)} ${S.unit || 'kg'}`
  return <button key={n.id + n.mark} type="button" className="notch-up" onClick={() => setQueue(q => q.slice(1))}>
    <RankMedal tier={n.rank?.tier || 'wood'} division={n.rank?.division} lift={n.lift} load={n.mark} step={notchStep(S)} size={92} />
    <span role="status"><b>{tl('{0} unlocked!', u(n.mark))}</b><span>{shortName(n)}</span><span className="small">{tl('Next notch: {0}', u(n.next))}</span></span>
  </button>
}
