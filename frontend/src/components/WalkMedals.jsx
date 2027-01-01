// Walking: the trip under way, a road from Saigon or a lap of a park on its real map, and three medals for the
// minutes, the distance and the metres climbed on a slope. Numbers in lib/walk-club.ts, the sights in lib/sights.ts.
import { useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { fmtNum } from '../lib/format.ts'
import { distUnitOf, toDist } from '../lib/distance.js'
import { MARK, SIGHTS, marksAt } from '../lib/sights.ts'
import { LANDMARKS, PLACES, headTo, tripAt, walkTier, walkTotals } from '../lib/walk-club.ts'
import { beenNames, climbLines, climbPicture, fmtHeight, fmtKm, markLine, tripTitle } from '../lib/walk-words.js'
import { TIERS, tierName } from '../lib/gym-rank.ts'
import { tl } from '../lib/local-build.js'
import RankMedal from './RankMedal.jsx'
import MedalSection from './MedalSection.jsx'
import ClimbPicture, { ClimbArt } from './ClimbArt.jsx'
import ParkMap from './ParkMap.jsx'
import PlaceScene, { Road } from './PlaceScene.jsx'
import { Button, Segmented } from './ui.jsx'

function medalsOf(S, w) {
  const unit = distUnitOf(S), km = toDist(w.km, unit)
  return [
    { what: 'min', kit: 'treadmill', load: Math.round(w.min), name: tl('Minutes walked') },
    { what: 'km', kit: 'shoe', load: km >= 100 ? Math.round(km) : Math.round(km * 10) / 10, name: unit === 'mi' ? tl('Miles walked') : tl('Kilometres walked') },
    { what: 'up', art: <ClimbArt name={climbPicture(w.up)} />, load: Math.round(w.up), name: tl('Metres climbed') },
  ].map(m => ({ ...m, tier: walkTier(m.what, w[m.what]) }))
}

export default function WalkMedals({ S }) {
  const w = walkTotals(S), trip = tripAt(S, w.km)
  const cell = m => <button key={m.what} type="button" className="medal-cell" onClick={() => useUI.getState().openSheet(close => <WalkSheet what={m.what} close={close} />)}>
    <RankMedal tier={m.tier} kit={m.kit} art={m.art} load={m.load} locked={!w[m.what]} size={108} /><span className="medal-name">{m.name}</span>{w[m.what] > 0 && <span className="small muted">{tierName(m.tier)}<b className="medal-rung">{TIERS.indexOf(m.tier) + 1}/{TIERS.length}</b></span>}</button>
  const medals = medalsOf(S, w)
  return <MedalSection title={tl('Walking')} got={medals.filter(m => w[m.what] > 0).map(cell)} locked={medals.filter(m => !w[m.what]).map(cell)}>
    <button type="button" className="trip" onClick={() => useUI.getState().openSheet(close => <PlaceSheet close={close} />)}>
      {trip.to.scene ? <Road scene={trip.to.scene} done={trip.gone / trip.to.km} /> : <><ParkMap className="park" id={trip.to.id} done={trip.gone / trip.to.km} /><span className="osm">© OpenStreetMap</span></>}
      <span><b>{tripTitle(trip.to)}</b><b>{fmtNum(Math.round(toDist(trip.gone, distUnitOf(S)) * 10) / 10)} / {fmtKm(S, trip.to.km)}</b></span>
      <span className="small muted"><span>{tl('{0} to go', fmtKm(S, trip.left))}{w.n > 0 && ' · ' + tl('about {0} more walks', fmtNum(Math.ceil(trip.left / (w.km / w.n))))}</span><span>{tl('Change')}</span></span>
    </button>
  </MedalSection>
}

const GROUPS = [['city', 'Cities'], ['fun', 'Theme parks'], ['park', 'Parks']]
function PlaceSheet({ close }) {
  const S = useStore(s => s.S), update = useStore(s => s.update), { been, to } = tripAt(S, walkTotals(S).km)
  const [group, setGroup] = useState(to.group), list = PLACES.filter(p => p.group === group)
  return <div className="medal-hero">
    <div className="rank-name">{tl('Where to?')}</div>
    <div className="small muted">{tl('No need to pick: on arrival the app suggests the next place. Kilometres already walked are kept.')}</div>
    <div className="place-tabs"><Segmented options={GROUPS.map(([value, name]) => ({ value, label: tl(name) }))} value={group} onChange={setGroup} /></div>
    <div className="small muted">{tl('{0} of {1} done', list.filter(p => been.includes(p)).length, list.length)}</div>
    <div className="places">{list.map(p => <button key={p.id} type="button" aria-pressed={p === to} onClick={() => { if (p !== to) update(s => { s.walkTo = headTo(s, p.id) }); close() }}>
      {p.scene ? <PlaceScene scene={p.scene} /> : <ParkMap mini className="park" id={p.id} done={been.includes(p) ? 1 : 0} />}<b>{tl(p.name)}</b><span className="small muted">{p.at && p.at + ' · '}{been.includes(p) ? tl('Been there') : fmtKm(S, p.km).replace(' ', '\u00a0')}</span></button>)}</div>
    {group !== 'city' && <a className="small muted" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">{tl('Maps © OpenStreetMap contributors')}</a>}
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </div>
}

/** What the metres climbed have opened: a sight of Viet Nam for every 50 m, and how high that is against the world. */
function Climbs({ up }) {
  const [tab, setTab] = useState('sights'), { mark, next, left, open } = marksAt(up)
  const cell = (name, note, on) => <li key={name} className={on ? 'on' : ''}><ClimbPicture name={name} /><b>{tl(name)}</b><span className="small muted">{note}</span></li>
  return <>
    <div className="mark-bar" aria-hidden="true"><b>{fmtNum(mark)} m</b><span><i style={{ width: 100 - left / (next - mark) * 100 + '%' }} /></span><b>{fmtNum(next)} m</b></div>
    <div className="small muted">{markLine(up)}</div>
    <div className="place-tabs"><Segmented options={[{ value: 'sights', label: tl('63 provinces') }, { value: 'heights', label: tl('How high') }]} value={tab} onChange={setTab} /></div>
    {tab === 'sights' && <div className="small muted">{tl('Every 50 m climbed opens a sight, from Ca Mau to Ha Giang.')} {tl('{0} of {1} done', open, SIGHTS.length)}</div>}
    {tab === 'sights' ? SIGHTS.map((s, i) => i % 2 === 0 && <section key={s.at} className="sights"><h4>{s.at}</h4>
      <ul className="climbs two">{[i, i + 1].map(k => cell(SIGHTS[k].name, `${fmtNum((k + 1) * MARK)} m`, k < open))}</ul></section>)
      : <ul className="climbs">{LANDMARKS.map(l => cell(l.name, fmtHeight(l.m), up >= l.m))}</ul>}
  </>
}

function WalkSheet({ what, close }) {
  const S = useStore(s => s.S), w = walkTotals(S), been = tripAt(S, w.km).been
  const m = medalsOf(S, w).find(x => x.what === what), say = climbLines(w.up)
  return <div className="medal-hero">
    <RankMedal tier={m.tier} kit={m.kit} art={m.art} load={m.load} locked={!m.load} size={280} show />
    <div className="rank-name">{m.name}</div>
    <div className="small muted">{[tl('{0} min', fmtNum(Math.round(w.min))), fmtKm(S, w.km), tl('climbed {0}', fmtHeight(w.up))].join(' · ')}</div>
    {been.length > 0 && <div className="small muted">{tl('Reached on foot: {0}', beenNames(been))}</div>}
    {w.up > 0
      ? <div className="small muted">{tl('Highest climb in one workout: {0}', fmtHeight(w.best))}</div>
      : <div className="small muted">{tl('Set an incline on the treadmill to start climbing.')}</div>}
    {w.up > 0 && say.next && <div className="small muted">{say.next}</div>}
    {what === 'up' && <Climbs up={w.up} />}
    <div style={{ height: 16 }} />
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </div>
}
