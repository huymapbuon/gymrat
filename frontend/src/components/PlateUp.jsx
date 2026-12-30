// "Your first plate": ticking the set that puts a full plate on each side of the bar for the first
// time (or the first 20s in your hands) stops the show, once per exercise and plate. A meme
// animal turns up, never the same one twice running, and says what comes next. Rules in
// lib/plate-club.ts.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { fmtNum } from '../lib/format.ts'
import { bestMark, entryMark, nextMeme } from '../lib/plate-club.ts'
import { throwPlates } from '../lib/confetti.ts'
import { tl } from '../lib/local-build.js'
import Burst from './Burst.jsx'
import MemeScene, { MEMES } from './MemeScene.jsx'
import { lookOf, shapeOf } from '../lib/lifter.ts'
import { shortName } from './GymRank.jsx'
import { Button } from './ui.jsx'

export const PLATE_TITLE = ['First plate', 'Second plate', 'Third plate', 'Fourth plate', 'Fifth plate']
export const plateTitle = level => (PLATE_TITLE[level - 1] ? tl(PLATE_TITLE[level - 1]) : tl('{0} plates', level))
const SAYS = [
  'That is your first plate. Now go get the second!',
  'Two plates a side! People are starting to look.',
  'Three plates? The bar is begging for mercy.',
  'Four plates… From now on you coach me.',
]
const COLOR = [['#ffc928', '#ffe27a'], ['#3aa6ff', '#8fd0ff'], ['#c874ff', '#e6bcff'], ['#ff5340', '#ff9a7a']]

let lastMeme = -1

export default function PlateUp() {
  const S = useStore(s => s.S)
  const seen = useRef(null)   // { start, level by exercise }: what this workout has shown already
  const [queue, setQueue] = useState([])
  const active = S.active
  useEffect(() => {
    if (!active) { seen.current = null; return }
    const fresh = seen.current?.start !== active.start
    if (fresh) seen.current = { start: active.start, level: {} }
    const level = seen.current.level, news = []
    for (const e of active.entries || []) {
      const m = entryMark(S, e)
      if (!m || m.level <= (level[m.id] || 0)) continue
      level[m.id] = m.level
      // A workout picked up again after a reload has had its moment.
      if (!fresh && m.level > (bestMark(S, m.id)?.level || 0)) news.push(m)
    }
    if (news.length) setQueue(q => [...q, ...news])
  }, [S, active])
  const m = queue[0]
  const tone = COLOR[Math.min(COLOR.length, m?.level || 1) - 1]
  useEffect(() => { if (m) throwPlates([...tone, '#ffffff', '#e5192f']).catch(() => {}) }, [m, tone])
  const shape = useMemo(() => (m ? shapeOf(S) : null), [m]) // eslint-disable-line react-hooks/exhaustive-deps
  const meme = useMemo(() => (m ? (lastMeme = nextMeme(lastMeme, MEMES.length)) : 0), [m])
  if (!m) return null
  const unit = S.unit || 'kg', u = n => `${fmtNum(n)} ${unit}`
  return <div className="moment plate-up" role="dialog" aria-modal="true" aria-label={tl('New plate milestone')}>
    <Burst color={tone[0]} line={tone[1]} />
    <div className="impact">{m.bell ? tl('First {0}s', fmtNum(m.mark)) : plateTitle(m.level)}</div>
    <MemeScene meme={meme} look={lookOf(S)} shape={shape} label={fmtNum(m.bell ? m.mark : unit === 'lb' ? 45 : 20)} unit={unit.toUpperCase()} bell={m.bell}
      says={m.bell ? tl('Hold on tight. The {0}s are waiting on the rack!', fmtNum(m.next)) : tl(SAYS[Math.min(SAYS.length, m.level) - 1])} />
    <div className="moment-box">
      <div className="moment-name">{shortName(m)} {u(m.w)}</div>
      <div className="small">{m.bell ? tl('Next: {0} in each hand', u(m.next)) : tl('{0} a side. Next plate at {1}', u(m.load), u(m.next))}</div>
      <Button variant="primary" onClick={() => setQueue(q => q.slice(1))}>{tl('Keep lifting')}</Button>
    </div>
  </div>
}
