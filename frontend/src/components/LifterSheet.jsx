// Your lifter on the Stats page, and the sheet that sets it up. The look is a choice; the body is
// earned: muscle by muscle from the gym rank, the belly from body fat (lib/lifter.ts).
import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { fmtNum } from '../lib/format.ts'
import { lengthUnitOf } from '../lib/measurements.js'
import { BEARDS, BOTTOMS, EXTRAS, FACES, HAIRS, SHOES, TOPS, bodyFatOf, bodyTypeOf, logBody, lookOf, shapeOf } from '../lib/lifter.ts'
import { MOOD_TEXT, moodOf } from '../lib/mood.ts'
import { tl } from '../lib/local-build.js'
import { gymRanks } from '../lib/gym-rank.ts'
import { dress, itemOf, lockOf, ownBody, ownedItems } from '../lib/wardrobe.ts'
import { cropOf, tryOn } from './Footwear.jsx'
import Lifter from './Lifter.jsx'
import { Button, Segmented, Stepper } from './ui.jsx'
import { itemName } from './item-name.js'

export const LOOK_NAME = {
  spiky: 'Spiky', quiff: 'Blond quiff', twoblock: 'Two-block', undercut: 'Undercut', buzz: 'Buzz cut', bald: 'Bald', curly: 'Curly', cap: 'Cap', manbun: 'Top knot', ponytail: 'Ponytail',
  sidepart: 'Side part', mullet: 'Mullet', dreads: 'Dreads', beanie: 'Beanie', wavy: 'Wavy', lowbun: 'Low bun', pigtails: 'Pigtails',
  classic: 'Classic', smile: 'Smiling', calm: 'Calm', happy: 'Beaming', focus: 'Focused',
  long: 'Long hair', bob: 'Bob', bun: 'Bun', braid: 'Braid', pixie: 'Pixie', twobuns: 'Two buns', afro: 'Big curls', feathered: 'Seventies sweep', longblond: 'Long blond',
  none: 'None', stubble: 'Stubble', goatee: 'Goatee', moustache: 'Moustache', full: 'Full beard', headband: 'Headband', glasses: 'Glasses', headphones: 'Headphones', towel: 'Towel', belt: 'Lifting belt',
  tank: 'Black tank', vest: 'White tank', stringer: 'Stringer', tee: 'White tee', blacktee: 'Black tee', striped: 'Striped tee', hoodie: 'Hoodie', bare: 'Bare', shorts: 'Black shorts', whiteshorts: 'White shorts', joggers: 'White joggers', blackjoggers: 'Black joggers', leggings: 'Leggings',
}
const FAT_FROM = { logged: 'logged', tape: 'from your tape measure', waist: 'from your waist', bmi: 'guessed from height and weight' }

export const BODY_NAME = { thin: 'Thin', skinnyfat: 'Skinny fat', slim: 'Slim', even: 'Balanced', fit: 'Toned', muscular: 'Muscular', shredded: 'Shredded', big: 'Big and strong', heavy: 'Carrying extra fat' }

export function LifterCard({ S }) {
  const look = lookOf(S), fat = bodyFatOf(S), type = bodyTypeOf(S, fat), shape = useMemo(() => shapeOf(S), [S]), mood = moodOf(S)
  const [poked, setPoked] = useState(null)   // a tap gets a reaction, each time the next one
  useEffect(() => { if (poked == null) return; const id = setTimeout(() => setPoked(null), 2200); return () => clearTimeout(id) }, [poked])
  const [pokes, setPokes] = useState(0), poke = () => { setPoked(['wow', 'love', 'joy'][pokes % 3]); setPokes(pokes + 1) }
  return <div className="card lifter-card" data-lifter>
    <button type="button" className="lf-poke" aria-label={tl('Your lifter')} onClick={poke}><Lifter key={pokes} look={look} shape={shape} mood={poked || mood} /></button>
    <div className="grow">
      <h2>{type ? tl(BODY_NAME[type]) : tl('Your lifter')}</h2>
      <p className="small muted">{tl(mood ? MOOD_TEXT[mood] : 'Rank a muscle group up and that muscle grows here too.')}</p>
      <p className="small muted">{fat ? tl('Body fat {0}%, {1}.', fmtNum(fat.pct), tl(FAT_FROM[fat.source])) : tl('Add your height or body fat to give the belly its real size.')}</p>
      <Button variant="tinted" size="sm" icon="pencil" onClick={lifterSheet}>{tl('Edit lifter')}</Button>
    </div>
  </div>
}

function LifterSheet({ close }) {
  const S = useStore(s => s.S), update = useStore(s => s.update)
  const saved = lookOf(S), [look, setLook] = useState(saved)
  const inches = lengthUnitOf(S) === 'in', known = bodyFatOf(S)
  const [height, setHeight] = useState(() => (Number(S.heightCm) > 0 ? Math.round(S.heightCm / (inches ? 2.54 : 1)) : 0))
  const [fat, setFat] = useState(null)   // null: not touched, the known or guessed one stands
  const heightCm = height ? (Number(S.heightCm) > 0 && Math.round(S.heightCm / (inches ? 2.54 : 1)) === height ? S.heightCm : Math.round(height * (inches ? 2.54 : 1) * 10) / 10) : undefined
  const draft = { ...S, lifter: look, heightCm }
  const guess = bodyFatOf(draft), shape = shapeOf(draft, undefined, fat ?? guess?.pct ?? null, fat != null || guess?.source !== 'bmi')
  const set = patch => setLook(l => dress(l, patch))
  const anyOf = list => list[Math.floor(Math.random() * list.length)]
  const rank = gymRanks(S)?.overall, mine = ownedItems(S).filter(i => !lockOf(i, rank))
  // The free ones, what is worn or was when this opened, and the newest from the bags; the rest is in the wardrobe.
  const wearable = (slot, free) => [...new Set([...[look[slot], saved[slot]].filter(id => itemOf(id, look.body)), ...mine.filter(i => i.slot === slot && itemOf(i.id, look.body)).slice(0, 10).map(i => i.id), ...free])]
  const shuffle = () => set({ hair: anyOf(HAIRS), face: anyOf(FACES), beard: anyOf(BEARDS), top: anyOf(wearable('top', TOPS)), bottom: anyOf(wearable('bottom', BOTTOMS)), shoes: anyOf(wearable('shoes', SHOES)), extra: anyOf(wearable('extra', EXTRAS)) })
  const save = () => {
    update(s => {
      s.lifter = { ...s.lifter, ...look }
      if (heightCm) s.heightCm = heightCm
      if (fat != null && fat > 0) logBody(s, { bodyFat: fat })
    })
    close()
  }
  const heads = (key, list, label) => <div className="lf-row"><h4>{label}</h4><div className="lf-opts" role="radiogroup" aria-label={label}>
    {list.map(v => <button key={v} type="button" role="radio" aria-checked={look[key] === v} className="lf-pick" onClick={() => set({ [key]: v })}>
      <Lifter look={itemOf(v) || key === 'shoes' ? tryOn(look, itemOf(v) || { slot: key, id: v }) : { ...ownBody(look), [key]: v }} shape={shape} crop={itemOf(v) ? cropOf(itemOf(v)) : key === 'shoes' ? 'feet' : key === 'top' || v === 'towel' || v === 'belt' ? 'bust' : key === 'bottom' ? 'legs' : 'head'} still /><span>{itemOf(v) ? itemName(itemOf(v)) : tl(key === 'top' && v === 'bare' && look.body === 'female' ? 'Sports bra' : LOOK_NAME[v])}</span></button>)}</div></div>
  return <>
    <h3>{tl('Your lifter')}</h3>
    <div className="lf-stage"><Lifter look={look} shape={shape} /></div>
    <Segmented value={look.body} onChange={body => setLook(l => lookOf({ lifter: { ...l, body } }))} options={[{ value: 'male', label: tl('Male') }, { value: 'female', label: tl('Female') }]} />
    {heads('hair', HAIRS, tl('Hair'))}
    {heads('face', FACES, tl('Face'))}
    {look.body === 'male' && heads('beard', BEARDS, tl('Beard'))}
    {heads('extra', wearable('extra', EXTRAS), tl('Accessory'))}
    {heads('top', wearable('top', TOPS), tl('Top'))}
    {heads('bottom', wearable('bottom', BOTTOMS), tl('Bottoms'))}
    {wearable('shoes', SHOES).length > 1 && heads('shoes', wearable('shoes', SHOES), tl('Shoes'))}
    <h4>{tl('Body')}</h4>
    <div className="row between rank-field"><span>{tl('Height')} ({inches ? 'in' : 'cm'})</span><Stepper ariaLabel={tl('Height')} value={height || null} nullable placeholder="–" step={1} min={0} max={inches ? 100 : 250} decimal={false} onChange={v => setHeight(v || 0)} /></div>
    <div className="row between rank-field"><span>{tl('Body fat')} (%)</span><Stepper ariaLabel={tl('Body fat')} value={fat ?? guess?.pct ?? null} nullable placeholder="–" step={0.5} min={0} max={60} onChange={setFat} /></div>
    <p className="small dim">{tl('A body fat you change here is saved to today in Measurements.')}{!known && fat == null && ' ' + tl('Without one, the app guesses from height and weight, and guesses too high for muscular people.')}</p>
    <Button variant="primary" onClick={save}>{tl('Save')}</Button>
    <Button variant="ghost" icon="shuffle" onClick={shuffle}>{tl('Surprise me')}</Button>
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </>
}
export const lifterSheet = () => useUI.getState().openSheet(close => <LifterSheet close={close} />)
