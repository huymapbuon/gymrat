// The blind bag of a day with every exercise done (lib/wardrobe.ts). It comes up by itself after the
// workout that earned it, or from its card on Home. A tap opens it: the light in the bag climbs from common
// up to what is inside, the piece passes as a shadow, then the lifter wears it. The stage is the one of
// HallOfFame.css, in the colours of the rarity. What was drawn is saved on the tap, so a closed app loses nothing.
import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { throwPlates } from '../lib/confetti.ts'
import { gymRanks } from '../lib/gym-rank.ts'
import { lookOf, shapeOf } from '../lib/lifter.ts'
import { vibrate } from '../lib/sound.js'
import { todayISO } from '../lib/format.ts'
import { ODDS, closedBags, dress, itemOf, lockOf, openBag, ownedItems, setWith, setsOf } from '../lib/wardrobe.ts'
import { tl } from '../lib/local-build.js'
import { cropOf, tryOn } from './Footwear.jsx'
import BagArt from './BagArt.jsx'
import { Beams, Rays, Smoke, dust, still } from './HallOfFame.jsx'
import Lifter from './Lifter.jsx'
import { itemFrom, itemLook, itemName } from './item-name.js'
import { Lock, RARITY, SetPips } from './Wardrobe.jsx'
import { Button } from './ui.jsx'
import './HallOfFame.css'
import './MysteryBag.css'

const TIERS = Object.keys(ODDS), OUT = TIERS.length + 1   // the step it comes out on
const CLIMB = 480, SHADOW = 1050   // ms: one step of the light, the shadow passing

/** The card on Home while a bag waits. */
export function BagCard({ S }) {
  const n = closedBags(S).length
  if (!n) return null
  return <button type="button" className="card bag-card" onClick={() => useUI.setState({ bag: true })}>
    <BagArt /><span className="grow"><b>{tl('Blind bag')}</b><span className="small muted">{n > 1 ? tl('{0} bags waiting', n) : tl('1 bag waiting')}</span></span>
    <span className="btn primary sm">{tl('Open')}</span>
  </button>
}

export default function MysteryBag() {
  const S = useStore(s => s.S), update = useStore(s => s.update)
  const asked = useUI(s => s.bag)
  const count = S.workouts?.length || 0, active = !!S.active
  const was = useRef({ count, active })
  const [got, setGot] = useState(null)   // what came out: { item, shape, need: the rank it is still locked behind }
  const [step, setStep] = useState(0)    // 0 closed, then the light climbing, OUT the shadow and the piece
  useEffect(() => {
    const before = was.current
    was.current = { count, active }
    // Only a workout finished here opens it by itself, like RankUp.jsx.
    if (before.active && !active && count === before.count + 1 && closedBags(S).includes(todayISO())) useUI.setState({ bag: true })
  }, [S, count, active])
  const top = got ? TIERS.indexOf(got.item.rarity) + 1 : 0
  useEffect(() => {
    if (!got || step >= OUT) return
    if (step) vibrate(20 + step * 15)
    const id = setTimeout(() => setStep(step >= top ? OUT : step + 1), CLIMB)
    return () => clearTimeout(id)
  }, [got, step, top])
  useEffect(() => {
    if (step !== OUT || !got) return
    const id = setTimeout(() => { vibrate([60, 40, 120]); throwPlates([...RARITY[got.item.rarity].light, '#ffffff']).catch(() => {}) }, still() ? 0 : SHADOW)
    return () => clearTimeout(id)
  }, [step, got])
  if (!asked) return null

  const days = closedBags(S), look = lookOf(S)
  // The outfit it goes with; the piece that completes one is shown with the rest of it on.
  const set = got && setWith(got.item.id, setsOf(ownedItems(S), look.body)), outfit = set?.full && { ...Object.fromEntries(set.pieces.map(p => [p.slot, p.have.id])), [got.item.slot]: got.item.id }
  const open = () => {
    if (got || !days.length) return
    let id
    update(s => { id = openBag(s, days[0], look.body) })
    const item = itemOf(id)
    setGot({ item, shape: shapeOf(S), need: lockOf(item, gymRanks(S)?.overall) })
    setStep(still() ? OUT : 1)
  }
  const leave = wear => {
    if (wear) update(s => { s.lifter = { ...s.lifter, ...dress(look, set?.full ? outfit : { [got.item.slot]: got.item.id }) } })
    setGot(null); setStep(0)
    if (!got || !days.length) useUI.setState({ bag: false })
  }
  if (!got && !days.length) return null
  const shown = RARITY[step === OUT ? got.item.rarity : TIERS[Math.max(0, step - 1)]], [m0, m1, m2] = shown.light
  return <div className={'moment hof bag-moment' + (step === OUT ? ' out' : step ? ' rip' : '')} role="dialog" aria-modal="true" aria-label={tl('Blind bag')}
    style={{ '--m0': m0, '--m1': m1, '--m2': m2, '--card': '0ms', '--hit': SHADOW + 'ms' }}>
    <div className="hof-far" key={step === OUT ? 'out' : 'in'}>
      <div className="hof-stage" />
      <Beams of={[[-42, -6, 26], [42, 6, -26]]} c={m0} />
      {step === OUT && <Rays c={m1} two={m0} />}
      <div className="hof-floor" /><Smoke c={m1} />
      {dust(12, 3, 3)}
    </div>
    {step < OUT ? <>
      <button type="button" className="bag-open" key={step} onClick={open} aria-label={tl('Tap to open')}><span className="bag-glow" /><BagArt /></button>
      {step === 0 && <div className="bag-foot"><b>{tl('Tap to open')}</b><Button variant="ghost" onClick={() => leave()}>{tl('Later')}</Button></div>}
    </> : <>
      <div className="bag-torn" aria-hidden="true"><BagArt part="strip" /><BagArt part="body" /></div>
      <div className="bag-shadow" aria-hidden="true"><Lifter look={tryOn(look, got.item)} shape={got.shape} crop={got.item.slot === 'top' ? 'bust' : cropOf(got.item).replace('chest', 'bust')} still /></div>
      <div className="hof-ring" /><div className="hof-ring two" />
      <div className="hof-shake bag-prize">
        <div className="impact">{set?.full ? tl('Set complete') : tl(shown.name)}</div>
        <div className="bag-stage">
          <Lifter look={dress(look, { [got.item.slot]: got.item.id, ...outfit })} shape={got.shape} mood="joy" />
          {got.item.cut !== 'suit' && <span className="bag-close"><Lifter look={tryOn(look, got.item)} shape={got.shape} crop={cropOf(got.item)} still /></span>}
        </div>
        <div className="moment-box">
          <div className="moment-name">{itemName(got.item)}</div>
          {[itemLook(got.item), itemFrom(got.item)].filter(Boolean).map(l => <div key={l} className="small">{l}</div>)}
          {set && <div className="bag-set"><b>{tl(set.name)}</b><SetPips set={set} /></div>}
          {got.need && <Lock tier={got.need} long />}
          <div className="bag-btns"><Button variant={got.need ? 'primary' : 'plain'} onClick={() => leave(false)}>{tl('Keep it')}</Button>{!got.need && <Button variant="primary" onClick={() => leave(true)}>{set?.full ? tl('Wear the set') : tl('Put it on')}</Button>}</div>
        </div>
      </div>
      <div className="hof-flash" />
    </>}
  </div>
}
