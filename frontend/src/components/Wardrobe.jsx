// The wardrobe: everything that came out of the blind bags (MysteryBag.jsx), by slot, and a tap puts it
// on the lifter. Its card sits under the lifter in the Trophies tab.
import { useMemo, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { fmtNum, todayISO } from '../lib/format.ts'
import { gymRanks, tierName } from '../lib/gym-rank.ts'
import { BOTTOMS, EXTRAS, SHOES, TOPS, lookOf, shapeOf } from '../lib/lifter.ts'
import { CUTS, SLOTS, bagProgress, closedBags, dress, lockOf, ownedItems, setsOf, sizeOf } from '../lib/wardrobe.ts'
import { tl } from '../lib/local-build.js'
import { cropOf, tryOn } from './Footwear.jsx'
import Lifter from './Lifter.jsx'
import { LOOK_NAME } from './LifterSheet.jsx'
import BagArt from './BagArt.jsx'
import Icon from './Icon.jsx'
import { itemLook, itemName } from './item-name.js'
import { Button, Segmented } from './ui.jsx'
import './Wardrobe.css'

/** What a rarity is called, and its light: bright, middle, deep. */
export const RARITY = {
  common: { name: 'Common', light: ['#fff1dc', '#c9b79a', '#5c5146'] }, rare: { name: 'Rare', light: ['#9fe4ff', '#2f9bf0', '#123f8c'] },
  epic: { name: 'Epic', light: ['#f0b8ff', '#a63cf0', '#3f1180'] }, legend: { name: 'Legendary', light: ['#fff0a0', '#ffb61f', '#a33d00'] },
  pro: { name: 'S+', light: ['#ffe08a', '#ff3b3b', '#7a0016'] }, secret: { name: 'SS+', light: ['#ffffff', '#d5d0e2', '#08060d'] },
}
const FREE = { top: TOPS, bottom: BOTTOMS, shoes: SHOES, extra: EXTRAS }
const SLOT_NAME = { top: 'Top', bottom: 'Bottoms', shoes: 'Shoes', extra: 'Extras' }

export function WardrobeCard({ S }) {
  const shape = useMemo(() => shapeOf(S), [S]), own = ownedItems(S), look = lookOf(S), waiting = closedBags(S).length, today = todayISO(), p = bagProgress(S, today), opened = S.bags?.[today]?.v
  return <div className="card wardrobe-card">
    <div className="row between"><h2>{tl('Wardrobe')}</h2><b className="wd-count">{fmtNum(own.length)}<small>/{fmtNum(SLOTS.reduce((n, s) => n + sizeOf(s, look.body), 0))}</small></b></div>
    <div className={'wd-bag' + (waiting ? ' full' : '')}>
      <BagArt />
      {waiting ? <Button variant="primary" onClick={() => useUI.setState({ bag: true })}>{waiting > 1 ? tl('{0} bags waiting', waiting) : tl('Tap to open')}</Button>
        : opened ? <b>{tl('Opened today')}</b>
          : p.need ? <span className="wd-pips" role="img" aria-label={tl('Exercises today: {0} of {1}', p.done, p.need)}>{Array.from({ length: p.need }, (_, i) => <i key={i} className={i < p.done ? 'on' : ''} />)}</span>
            : <b>{tl('No plan today')}</b>}
    </div>
    {own.length > 0 && <div className="wd-new">{own.slice(0, 4).map(i => <span key={i.id} style={{ '--m': RARITY[i.rarity].light[1] }}><Lifter look={tryOn(look, i)} shape={shape} crop={cropOf(i)} still /></span>)}</div>}
    {own.length > 0 && <Button variant="tinted" size="sm" onClick={wardrobeSheet}>{tl('Open wardrobe')}</Button>}
  </div>
}

/** How much of an outfit is owned: one pip a piece. */
export const SetPips = ({ set }) => <span className="wd-pips" style={{ '--on': set.c }}>{set.pieces.map(p => <i key={p.slot} className={p.have ? 'on' : ''} />)}</span>
/** An outfit as a look: its owned pieces, or all of it while none is (drawn as a shadow). */
const setLook = (look, set) => ({ ...look, top: 'bare', bottom: 'shorts', shoes: 'classic', extra: 'none', ...Object.fromEntries(set.pieces.filter(p => p.have || !set.n).map(p => [p.slot, p.have?.id || (CUTS[p.ids[0]] ? p.ids[0] + '.plain.black' : p.ids[0])])) })

/** What a locked piece asks for: the rank, next to a lock. */
export const Lock = ({ tier, long }) => <em className="wd-lock"><Icon name="lock" />{long ? tl('Needs {0} rank', tierName(tier)) : tierName(tier)}</em>

const PAGE = 18
function WardrobeSheet({ close }) {
  const S = useStore(s => s.S), update = useStore(s => s.update)
  const look = lookOf(S), all = ownedItems(S).filter(i => !i.who || i.who === look.body)
  const sets = setsOf(all, look.body), [slot, setSlot] = useState(all[0]?.slot || 'top'), [shown, setShown] = useState(PAGE)
  const shape = useMemo(() => shapeOf(S), [S]), rank = useMemo(() => gymRanks(S)?.overall, [S]), own = all.filter(i => i.slot === slot), free = FREE[slot] || [], inSets = slot === 'sets'
  const wear = v => update(s => { s.lifter = { ...s.lifter, ...dress(look, { [slot]: v }) } })
  const cell = (v, item) => { const need = item && look[slot] !== v && lockOf(item, rank); return <button key={v} type="button" role="radio" aria-checked={look[slot] === v} className={'wd-item' + (item ? ' ' + item.rarity : '')} style={item && { '--m': RARITY[item.rarity].light[1] }} disabled={!!need} onClick={() => wear(v)}>
    <Lifter look={tryOn(look, item || { slot, id: v })} shape={shape} crop={item ? cropOf(item) : cropOf({ slot, cut: v === 'towel' ? 'gymtowel' : v === 'belt' ? '' : 'sweatband' })} still />
    <b>{item ? itemName(item) : tl(LOOK_NAME[v] || 'Classic')}</b>{need ? <Lock tier={need} /> : item && <span>{itemLook(item)}</span>}</button> }
  const outfit = s => { const need = s.pieces.map(p => p.have && lockOf(p.have, rank)).find(Boolean); return <button key={s.id} type="button" className={'wd-item wd-set' + (s.n ? '' : ' none')} style={s.full ? { '--m': s.c } : undefined} disabled={!s.n || !!need}
    onClick={() => update(d => { d.lifter = { ...d.lifter, ...dress(look, Object.fromEntries(s.pieces.filter(p => p.have).map(p => [p.slot, p.have.id]))) } })}>
    <Lifter look={setLook(look, s)} shape={shape} still /><b>{tl(s.name)}</b><SetPips set={s} />{need && <Lock tier={need} />}</button> }
  return <>
    <h3>{tl('Wardrobe')}</h3>
    <div className="lf-stage"><Lifter look={look} shape={shape} /></div>
    <Segmented value={slot} onChange={v => { setSlot(v); setShown(PAGE) }} options={[...SLOTS.map(s => ({ value: s, label: tl(SLOT_NAME[s]) })), { value: 'sets', label: tl('Sets') }]} />
    <div className="wd-sum">{inSets ? sets.filter(s => s.full).length : own.length}<small>/{fmtNum(inSets ? sets.length : sizeOf(slot, look.body))}</small></div>
    {inSets ? <div className="wd-grid">{sets.map(outfit)}</div> : <div className="wd-grid" role="radiogroup" aria-label={tl(SLOT_NAME[slot])}>{own.slice(0, shown).map(i => cell(i.id, i))}{shown >= own.length && free.map(v => cell(v))}</div>}
    {shown < own.length && <Button variant="ghost" onClick={() => setShown(shown + PAGE)}>{tl('Show more')}</Button>}
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </>
}
export const wardrobeSheet = () => useUI.getState().openSheet(close => <WardrobeSheet close={close} />)
