// Three medals for walking: minutes, distance, and the metres climbed on a slope, told as towers and
// peaks. Numbers in lib/walk-club.ts.
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { fmtNum } from '../lib/format.ts'
import { distLabel, distUnitOf, toDist } from '../lib/distance.js'
import { LANDMARKS, landmarksAt, walkTier, walkTotals } from '../lib/walk-club.ts'
import { tl } from '../lib/local-build.js'
import RankMedal from './RankMedal.jsx'
import { Button } from './ui.jsx'

const metres = m => `${fmtNum(Math.round(m))} m`
/** "238 m: higher than X" and what is left to the next one; `rate` metres a minute adds how long that takes. */
export function climbLines(up, rate = 0) {
  const { passed, next } = landmarksAt(up), left = next ? Math.ceil(next.m - up) : 0
  return {
    passed: passed && tl('Higher than {0} ({1})', tl(passed.name), metres(passed.m)),
    next: next && (rate > 0 ? tl('{0} more to {1}, about {2} min', metres(left), tl(next.name), fmtNum(Math.ceil(left / rate))) : tl('{0} more to {1}', metres(left), tl(next.name))),
  }
}

function medalsOf(S, w) {
  const unit = distUnitOf(S), km = toDist(w.km, unit)
  return [
    { what: 'min', kit: 'treadmill', load: Math.round(w.min), name: tl('Minutes walked') },
    { what: 'km', kit: 'shoe', load: km >= 100 ? Math.round(km) : Math.round(km * 10) / 10, name: unit === 'mi' ? tl('Miles walked') : tl('Kilometres walked') },
    { what: 'up', kit: 'tower', load: Math.round(w.up), name: tl('Metres climbed') },
  ].map(m => ({ ...m, tier: walkTier(m.what, w[m.what]) }))
}

export default function WalkMedals({ S }) {
  const w = walkTotals(S)
  if (!(w.min > 0) && !(w.km > 0)) return null
  return <>
    <h3 className="medal-h">{tl('Walking')}</h3>
    <div className="medal-grid">{medalsOf(S, w).map(m => <button key={m.what} type="button" className="medal-cell" onClick={() => useUI.getState().openSheet(close => <WalkSheet what={m.what} close={close} />)}>
      <RankMedal tier={m.tier} kit={m.kit} load={m.load} locked={!m.load} size={108} /><span className="medal-name">{m.name}</span></button>)}</div>
  </>
}

function WalkSheet({ what, close }) {
  const S = useStore(s => s.S), w = walkTotals(S), unit = distUnitOf(S)
  const m = medalsOf(S, w).find(x => x.what === what), say = climbLines(w.up)
  return <div className="medal-hero">
    <RankMedal tier={m.tier} kit={m.kit} load={m.load} locked={!m.load} size={280} show />
    <div className="rank-name">{m.name}</div>
    <div className="small muted">{[tl('{0} min', fmtNum(Math.round(w.min))), `${fmtNum(Math.round(toDist(w.km, unit) * 10) / 10)} ${distLabel(unit)}`, tl('climbed {0}', metres(w.up))].join(' · ')}</div>
    {w.up > 0
      ? <div className="small muted">{tl('Highest climb in one workout: {0}', metres(w.best))}</div>
      : <div className="small muted">{tl('Set an incline on the treadmill to start climbing.')}</div>}
    <ul className="climbs">{LANDMARKS.map(l => <li key={l.name} className={w.up >= l.m ? 'on' : ''}><span>{tl(l.name)}</span><b>{metres(l.m)}</b></li>)}</ul>
    {say.next && <div className="small muted">{say.next}</div>}
    <div style={{ height: 16 }} />
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </div>
}
