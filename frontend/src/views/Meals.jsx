// One lean dish or drink to get out in Vietnam, and what to say to the cook (lib/meals.ts).
// Home → What to eat out? This fork only.
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUI } from '../store/useUI.js'
import { PARTS, TRAPS } from '../lib/meals-data.ts'
import { asOrdered, dishTier, dishesIn, inFilter, isUnsure, kcalText, mapsUrl, pickDish, spread } from '../lib/meals.ts'
import { t } from '../lib/i18n.js'
import { tl } from '../lib/local-build.js'
import Icon from '../components/Icon.jsx'
import DishArt from '../components/DishArt.jsx'
import { Button } from '../components/ui.jsx'
import './Meals.css'

const FILTERS = [['food', 'All food'], ['drink', 'Drinks'], ['vn', 'Vietnamese'], ['th', 'Thai'], ['jp', 'Japanese'], ['in', 'Indian'], ['west', 'Western'], ['soup', 'Noodle soup, porridge'], ['rice', 'Rice, noodles, rolls'], ['protein', 'Grilled, steamed'], ['light', 'Light bites']]
const SPIN_MS = 5000   // Meals.css .reel-strip.run0
const FROM = 2         // where on the strip the dish shown until now sits, with what stood on either side
const LAND = 34        // where the answer sits
const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion')

const isDrink = d => d.group === 'drink'
const tierName = d => tl(isDrink(d) ? (dishTier(d) === 'lean' ? 'Almost no calories' : 'Low in calories') : dishTier(d) === 'lean' ? 'Lean' : 'Fairly lean')
const proteinText = p => { const s = p < 20 ? 1 : 5; return tl('{0} g protein', spread(p, s).join('–')) }

function Facts({ dish }) {
  const [kcal, p] = asOrdered(dish)
  return <div className="meal-facts"><span className={'tag' + (dishTier(dish) === 'lean' ? ' acc' : '')}>{tierName(dish)}</span>
    <span>{kcalText(kcal)}</span>{(p >= 3 || !isDrink(dish)) && <b>{proteinText(p)}</b>}</div>
}

const Say = ({ dish }) => <div className="meal-say"><div className="small muted">{tl(isDrink(dish) ? 'How to order' : 'Tell the cook')}</div>“{dish.order}”</div>

const FindPlace = ({ dish, label = 'Places nearby', className }) => !isDrink(dish) && <a className={'btn ' + className} href={mapsUrl(dish)}
  target="_blank" rel="noopener noreferrer"><Icon name="mapPin" /><span>{tl(label)}</span></a>

const Disclaimer = () => <p className="small muted">{tl('Vietnamese dishes mostly from the table of Vietnam’s National Institute of Nutrition, the others worked out from US Department of Agriculture figures. Every place cooks differently. With kidney disease, diabetes or gout, ask your doctor first.')}</p>

function DishSheet({ dish, close }) {
  const after = asOrdered(dish)
  const changed = dish.tweaks.some(w => w.part)
  const about = (m, i) => '~' + (i ? Math.round(m[i]) + ' g' : m[0] < 100 ? m[0] : Math.round(m[0] / 10) * 10)
  const row = (label, i) => <tr><th scope="row">{label}</th><td>{about(dish.base, i)}</td>{changed && <td><b>{about(after, i)}</b></td>}</tr>
  return <>
    <div className="meal-pic"><DishArt art={dish.art} tint={dish.tint} size={132} /></div>
    <h3>{dish.name}</h3>
    <Facts dish={dish} />
    <Say dish={dish} />
    <FindPlace dish={dish} className="plain meal-find" />
    {!isDrink(dish) && <table className="meal-table">
      <thead><tr><td /><th scope="col">{tl('Usual serving')}</th>{changed && <th scope="col">{tl('Ordered this way')}</th>}</tr></thead>
      <tbody>{row('kcal', 0)}{row(tl('Protein'), 1)}{row(tl('Fat'), 2)}{row(tl('Carbs'), 3)}</tbody>
    </table>}
    <ul className="meal-tweaks">{dish.tweaks.map(w => {
      const kcal = w.part && PARTS[w.part][0]
      return <li key={w.say}><span>{w.say}</span>
        {kcal && <span className="small muted">{kcal > 0 ? '+' : '−'}{Math.round(Math.abs(kcal) / 10) * 10} kcal</span>}</li>
    })}</ul>
    {isUnsure(dish) && <p className="small muted">{tl('Sources disagree a lot on this one, or the serving size is unclear.')}</p>}
    <Disclaimer />
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </>
}
const openDish = dish => useUI.getState().openSheet(close => <DishSheet dish={dish} close={close} />)

// The tiles around the last answer open the next strip and keep their keys, so a spin leaves from what
// is on screen. Two names for one animation: another name is what starts it again.
function Reel({ strip, spins, off, spinning }) {
  return <div className={'reel' + (spinning ? ' on' : '')} aria-hidden="true">
    <div className={'reel-strip' + (spinning ? ' run' + spins % 2 : '')} style={{ '--from': FROM, '--land': LAND, '--off': off }}>
      {strip.map((d, i) => <div key={spins * (LAND - FROM) + i} className={'reel-tile ' + dishTier(d) + (spins && !spinning && i === LAND ? ' hit' : '')}>
        <DishArt art={d.art} tint={d.tint} /><span>{d.name}</span></div>)}
    </div>
  </div>
}

export default function Meals() {
  const nav = useNavigate()
  const seen = useRef([])
  const timer = useRef(0)
  const [filter, setFilter] = useState('food')
  const draw = (f, last) => {
    const dish = pickDish(f, seen.current)
    seen.current = [...seen.current, dish.id].slice(-100)
    const strip = last ? last.strip.slice(LAND - FROM) : []
    while (strip.length < LAND + 3) strip.push(strip.length === LAND ? dish : pickDish(f, [...strip.map(d => d.id), dish.id]))
    // off: how far from the middle of its tile the reel first stops, before it slides over
    return { dish, strip, before: last?.dish, spins: last ? last.spins + 1 : 0, off: Math.random() * .7 - .35 }
  }
  const [drawn, setDrawn] = useState(() => draw('food'))
  const [spinning, setSpinning] = useState(false)
  const dish = spinning ? drawn.before : drawn.dish   // the answer stays secret until the reel stops
  useEffect(() => () => clearTimeout(timer.current), [])

  const suggest = f => {
    setDrawn(draw(f, drawn))
    clearTimeout(timer.current)
    if (still()) return
    setSpinning(true)
    timer.current = setTimeout(() => setSpinning(false), SPIN_MS)
  }
  const skip = () => { clearTimeout(timer.current); setSpinning(false) }
  const choose = f => { if (f !== filter) { setFilter(f); suggest(f) } }

  const list = dishesIn(filter)
  const traps = TRAPS.filter(d => inFilter(d, filter))

  return <div className="narrow">
    <div className="hdr"><button className="iconbtn" data-back="/home" onClick={() => nav('/home')} aria-label={t('Home')}><Icon name="chevronLeft" /></button>
      <div style={{ flex: 1, marginInlineStart: 12 }}><h1>{tl('What to eat out?')}</h1><div className="sub">{tl('Lean food and drinks around Vietnam')}</div></div></div>

    <div className="chips meal-chips">{FILTERS.map(([id, name]) => <button key={id} type="button" className={'chip nocap' + (filter === id ? ' on' : '')}
      aria-pressed={filter === id} onClick={() => choose(id)}>{tl(name)}</button>)}</div>

    <section className={'card meal' + (spinning ? ' spin' : '')} aria-labelledby="meal-now" aria-busy={spinning}>
      <Reel strip={drawn.strip} spins={drawn.spins} off={drawn.off} spinning={spinning} />
      <div className="meal-result" aria-live="polite" inert={spinning}>
        <h2 id="meal-now" className="meal-name">{dish.name}</h2>
        <Facts dish={dish} />
        <Say dish={dish} />
        <div className="meal-links"><Button size="sm" variant="ghost" trailingIcon="chevronRight" onClick={() => openDish(dish)}>{tl('What this changes')}</Button>
          <FindPlace dish={dish} label="Find a place" className="ghost sm" /></div>
      </div>
      <Button variant="primary" icon={spinning ? undefined : 'shuffle'} onClick={() => (spinning ? skip() : suggest(filter))}>{tl(spinning ? 'Skip to the dish' : 'Suggest another')}</Button>
    </section>

    {traps.length > 0 && <details className="card meal-more">
      <summary>{tl('Look lean, but are not')}<Icon name="chevronDown" className="chev" /></summary>
      <ul>{traps.map(d => <li key={d.name}>
        <div className="row between"><b>{d.name}</b><span className="small muted">~{d.base[0]} kcal</span></div>
        <div className="small">{d.why}</div>
        <div className="small muted">{tl('Instead: {0}', d.instead)}</div>
      </li>)}</ul>
    </details>}

    <section className="card meal-list" aria-labelledby="meal-list">
      <h2 id="meal-list">{tl('{0} to choose from', list.length)}</h2>
      {list.map(d => <button key={d.id} type="button" className="meal-row" onClick={() => openDish(d)}>
        <DishArt art={d.art} tint={d.tint} size={48} />
        <span className="meal-row-t"><b>{d.name}</b><span className="small muted">{tierName(d)} · {kcalText(asOrdered(d)[0])}{!isDrink(d) && ' · ' + proteinText(asOrdered(d)[1])}</span></span>
        <Icon name="chevronRight" className="chev" />
      </button>)}
    </section>
    <Disclaimer />
  </div>
}
