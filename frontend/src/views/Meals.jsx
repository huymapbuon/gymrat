// Three lean Vietnamese meals out for today, and what to say to the cook (lib/meals.ts).
// Home → Eating out today. This fork only.
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { lastBW } from '../lib/history.ts'
import { todayISO } from '../lib/format.ts'
import { LB_PER_KG } from '../lib/calculators.js'
import { DISHES, PARTS, TRAPS } from '../lib/meals-data.ts'
import { SLOTS, asOrdered, dayTotal, dishOf, dishTier, isUnsure, loadDay, pickDish, proteinGoal, rollDay, saveDay, spread } from '../lib/meals.ts'
import { t } from '../lib/i18n.js'
import { tl } from '../lib/local-build.js'
import Icon from '../components/Icon.jsx'
import DishArt from '../components/DishArt.jsx'
import { Button } from '../components/ui.jsx'
import './Meals.css'

const SPIN_MS = 700
const range = ([lo, hi]) => `${lo}–${hi}`
const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion')

function DishSheet({ dish, close }) {
  const after = asOrdered(dish)
  const about = (m, i) => '~' + (i ? m[i] + ' g' : Math.round(m[0] / 10) * 10)
  const row = (label, i) => <tr><th scope="row">{label}</th><td>{about(dish.base, i)}</td><td><b>{about(after, i)}</b></td></tr>
  return <>
    <h3>{dish.name}</h3>
    <table className="meal-table">
      <thead><tr><th /><th scope="col">{tl('Usual serving')}</th><th scope="col">{tl('Ordered this way')}</th></tr></thead>
      <tbody>{row('kcal', 0)}{row(tl('Protein'), 1)}{row(tl('Fat'), 2)}{row(tl('Carbs'), 3)}</tbody>
    </table>
    <ul className="meal-tweaks">{dish.tweaks.map(w => {
      const kcal = w.part && PARTS[w.part][0]
      return <li key={w.say}><span>{w.say}</span>
        <span className="small muted">{kcal ? `${kcal > 0 ? '+' : '−'}${Math.round(Math.abs(kcal) / 10) * 10} kcal` : tl('not measured')}</span></li>
    })}</ul>
    {isUnsure(dish) && <p className="small muted">{tl('Sources disagree a lot on this dish.')}</p>}
    <p className="small dim">{tl('Estimates from published figures, not lab tests. Every place cooks differently. With kidney disease, diabetes or gout, ask your doctor first.')}</p>
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </>
}

function MealCard({ slot, dish, spinning, onSwap }) {
  const [kcal, p] = asOrdered(dish)
  const lean = dishTier(dish) === 'lean'
  return <section className={'card meal' + (spinning ? ' spin' : '')} aria-labelledby={'meal-' + slot}>
    <div className="row between">
      <span className="lbl2">{tl('Meal {0}', slot)}</span>
      <Button size="sm" variant="ghost" icon="shuffle" disabled={spinning} onClick={onSwap} aria-label={`${tl('Another dish')}, ${tl('Meal {0}', slot)}`}>{tl('Another dish')}</Button>
    </div>
    <div className="meal-main">
      <DishArt shape={dish.shape} />
      <div className="meal-text">
        <h2 id={'meal-' + slot} className="meal-name">{dish.name}</h2>
        <div className="meal-facts"><span className={'tag' + (lean ? ' acc' : '')}>{tl(lean ? 'Lean' : 'Fairly lean')}</span>
          <span>{range(spread(kcal, 50))} kcal</span><b>{tl('{0} g protein', range(spread(p, 5)))}</b></div>
      </div>
    </div>
    <div className="meal-say"><div className="small muted">{tl('Tell the cook')}</div>“{dish.order}”</div>
    <Button size="sm" variant="ghost" trailingIcon="chevronRight" disabled={spinning}
      onClick={() => useUI.getState().openSheet(close => <DishSheet dish={dish} close={close} />)}>{tl('What this changes')}</Button>
  </section>
}

export default function Meals() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const [ids, setIds] = useState(() => loadDay(todayISO()))
  // While a card spins it flicks through dishes: `reel` is what shows, `ids` is already the answer.
  const [spin, setSpin] = useState([])
  const [reel, setReel] = useState(0)
  const timer = useRef(0)
  useEffect(() => () => clearInterval(timer.current), [])

  const change = (next, slots) => {
    setIds(next)
    saveDay(todayISO(), next)
    if (still()) return
    clearInterval(timer.current)
    setSpin(slots)
    const end = Date.now() + SPIN_MS
    timer.current = setInterval(() => {
      if (Date.now() >= end) { clearInterval(timer.current); setSpin([]) } else setReel(n => n + 1)
    }, 70)
  }

  const toKg = v => (S.unit === 'lb' ? v / LB_PER_KG : v)
  const bw = Number(lastBW(S)?.w) || null
  const goal = proteinGoal(bw && toKg(bw), S.targetW ? toKg(Number(S.targetW)) : null)
  const [kcal, protein] = dayTotal(ids)
  const short = Math.round((goal - protein) / 5) * 5

  return <div className="narrow">
    <div className="hdr"><button className="iconbtn" data-back="/home" onClick={() => nav('/home')} aria-label={t('Home')}><Icon name="chevronLeft" /></button>
      <div style={{ flex: 1, marginInlineStart: 12 }}><h1>{tl('Eating out')}</h1><div className="sub">{tl('Lean Vietnamese food for 3 meals')}</div></div></div>

    {SLOTS.map(s => <MealCard key={s} slot={s} spinning={spin.includes(s)}
      dish={spin.includes(s) ? DISHES[(reel + s * 5) % DISHES.length] : dishOf(ids[s - 1])}
      onSwap={() => change(ids.map((id, i) => (i === s - 1 ? pickDish(s, ids) : id)), [s])} />)}

    <Button variant="primary" icon="shuffle" disabled={spin.length > 0} onClick={() => change(rollDay(), SLOTS)}>{tl('Pick all 3 again')}</Button>

    <section className="card meal-total" aria-labelledby="meal-total">
      <h2 id="meal-total">{tl('All 3 meals')}</h2>
      <div className="meal-sum">{range(spread(kcal, 50))} kcal · {tl('{0} g protein', range(spread(protein, 5)))}</div>
      <div className="small muted">{tl('Protein goal: about {0} g a day', goal)}. {short > 0 ? tl('About {0} g short. Add boiled eggs, chicken breast or whey.', short) : tl('Enough protein for the day.')}
        {!bw && ' ' + tl('Log your weight to get a goal of your own.')}</div>
    </section>

    <details className="card meal-traps">
      <summary>{tl('Look lean, but are not')}<Icon name="chevronDown" className="chev" /></summary>
      <ul>{TRAPS.map(d => <li key={d.name}>
        <div className="row between"><b>{d.name}</b><span className="small muted">{d.base[0]} kcal · {tl('{0} g protein', d.base[1])}</span></div>
        <div className="small">{d.why}</div>
        <div className="small muted">{tl('Instead: {0}', d.instead)}</div>
      </li>)}</ul>
    </details>
    <p className="small dim">{tl('Estimates from published figures, not lab tests. Every place cooks differently. With kidney disease, diabetes or gout, ask your doctor first.')}</p>
  </div>
}
