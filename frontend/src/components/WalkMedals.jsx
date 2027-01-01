// Walking: the road from Saigon to the place ahead, and three medals for the minutes, the distance and
// the metres climbed on a slope. Numbers in lib/walk-club.ts.
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { fmtNum } from '../lib/format.ts'
import { distUnitOf, toDist } from '../lib/distance.js'
import { LANDMARKS, PLACES, headTo, landmarksAt, tripAt, walkTier, walkTotals } from '../lib/walk-club.ts'
import { climbLines, fmtHeight, fmtKm } from '../lib/walk-words.js'
import { tl } from '../lib/local-build.js'
import RankMedal from './RankMedal.jsx'
import ClimbPicture, { ClimbArt } from './ClimbArt.jsx'
import PlaceScene, { Road } from './PlaceScene.jsx'
import { Button } from './ui.jsx'

function medalsOf(S, w) {
  const unit = distUnitOf(S), km = toDist(w.km, unit)
  return [
    { what: 'min', kit: 'treadmill', load: Math.round(w.min), name: tl('Minutes walked') },
    { what: 'km', kit: 'shoe', load: km >= 100 ? Math.round(km) : Math.round(km * 10) / 10, name: unit === 'mi' ? tl('Miles walked') : tl('Kilometres walked') },
    { what: 'up', art: <ClimbArt name={(landmarksAt(w.up).passed || LANDMARKS[0]).name} />, load: Math.round(w.up), name: tl('Metres climbed') },
  ].map(m => ({ ...m, tier: walkTier(m.what, w[m.what]) }))
}

export default function WalkMedals({ S }) {
  const w = walkTotals(S), trip = tripAt(S, w.km)
  return <>
    <h3 className="medal-h">{tl('Walking')}</h3>
    <button type="button" className="trip" onClick={() => useUI.getState().openSheet(close => <PlaceSheet close={close} />)}>
      <Road scene={trip.to.scene} done={trip.gone / trip.to.km} />
      <span><b>{tl('Saigon to {0}', tl(trip.to.name))}</b><b>{fmtNum(Math.round(toDist(trip.gone, distUnitOf(S)) * 10) / 10)} / {fmtKm(S, trip.to.km)}</b></span>
      <span className="small muted"><span>{tl('{0} to go', fmtKm(S, trip.left))}{w.n > 0 && ' · ' + tl('about {0} more walks', fmtNum(Math.ceil(trip.left / (w.km / w.n))))}</span><span>{tl('Change')}</span></span>
    </button>
    {w.min > 0 && <div className="medal-grid">{medalsOf(S, w).map(m => <button key={m.what} type="button" className="medal-cell" onClick={() => useUI.getState().openSheet(close => <WalkSheet what={m.what} close={close} />)}>
      <RankMedal tier={m.tier} kit={m.kit} art={m.art} load={m.load} locked={!m.load} size={108} /><span className="medal-name">{m.name}</span></button>)}</div>}
  </>
}

function PlaceSheet({ close }) {
  const S = useStore(s => s.S), update = useStore(s => s.update), { been, to } = tripAt(S, walkTotals(S).km)
  return <div className="medal-hero">
    <div className="rank-name">{tl('Where to?')}</div>
    <div className="small muted">{tl('No need to pick: on arrival the app suggests the next place. Kilometres already walked are kept.')}</div>
    <div className="places">{PLACES.map(p => <button key={p.id} type="button" aria-pressed={p === to} onClick={() => { if (p !== to) update(s => { s.walkTo = headTo(s, p.id) }); close() }}>
      <PlaceScene scene={p.scene} /><b>{tl(p.name)}</b><span className="small muted">{been.includes(p) ? tl('Been there') : fmtKm(S, p.km)}</span></button>)}</div>
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </div>
}

function WalkSheet({ what, close }) {
  const S = useStore(s => s.S), w = walkTotals(S), been = tripAt(S, w.km).been
  const m = medalsOf(S, w).find(x => x.what === what), say = climbLines(w.up)
  return <div className="medal-hero">
    <RankMedal tier={m.tier} kit={m.kit} art={m.art} load={m.load} locked={!m.load} size={280} show />
    <div className="rank-name">{m.name}</div>
    <div className="small muted">{[tl('{0} min', fmtNum(Math.round(w.min))), fmtKm(S, w.km), tl('climbed {0}', fmtHeight(w.up))].join(' · ')}</div>
    {been.length > 0 && <div className="small muted">{tl('Reached on foot: {0}', been.map(p => tl(p.name)).join(', '))}</div>}
    {w.up > 0
      ? <div className="small muted">{tl('Highest climb in one workout: {0}', fmtHeight(w.best))}</div>
      : <div className="small muted">{tl('Set an incline on the treadmill to start climbing.')}</div>}
    {w.up > 0 && say.next && <div className="small muted">{say.next}</div>}
    {what === 'up' && <ul className="climbs">{LANDMARKS.map(l => <li key={l.name} className={w.up >= l.m ? 'on' : ''}><ClimbPicture name={l.name} /><b>{tl(l.name)}</b><span className="small muted">{fmtHeight(l.m)}</span></li>)}</ul>}
    <div style={{ height: 16 }} />
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </div>
}
