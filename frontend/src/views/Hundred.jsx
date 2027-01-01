// 100 days of change (lib/hundred.ts): pick a cut or a bulk and how often you train, then follow the
// 100 squares. Home → 100 days. This fork only. Pictures first, words where a picture will not do.
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { confirmSheet } from '../sheets.jsx'
import { DAYS as TOTAL, DELOAD_WEEKS, SPLITS, SPLIT_NAME, buildRoutines, cells, endHundred, hundredOf, hundredStatus, kcalFor, noCut, proteinFor, rirOf, startHundred, swapDays, targetWeight, weekOf } from '../lib/hundred.ts'
import { bodyNumbers } from '../lib/energy.ts'
import { bodyFatOf, lookOf, shapeOf } from '../lib/lifter.ts'
import { moodOf } from '../lib/mood.ts'
import { currentSchedule } from '../lib/programmes.js'
import { fmtNum } from '../lib/format.ts'
import { lastBW } from '../lib/history.ts'
import { t } from '../lib/i18n.js'
import { tl } from '../lib/local-build.js'
import { PlanCard, WeekStrip, suggestedDaySheet } from '../components/HundredWeek.jsx'
import { bodySheet } from '../components/BodyNumbers.jsx'
import Icon from '../components/Icon.jsx'
import Lifter from '../components/Lifter.jsx'
import WeightRate from '../components/WeightRate.jsx'
import { Button, Segmented } from '../components/ui.jsx'
import './Hundred.css'

const MODES = { cut: { name: 'CUT', about: 'Less fat, same muscle' }, bulk: { name: 'BULK', about: 'More muscle, little fat' } }
const SOURCES = [
  ['Helms 2014', 'cut: calories, protein', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4033492'],
  ['Iraki 2019', 'bulk: calories, protein', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6680710'],
  ['Helms 2023', 'gaining fast adds mostly fat', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10620361'],
  ['Murphy & Koehler 2021', '500 kcal under at most', 'https://portal.fis.tum.de/en/publications/energy-deficiency-impairs-resistance-training-gains-in-lean-mass-/'],
  ['Helms 2015', 'reps, and each muscle twice a week', 'https://ro.ecu.edu.au/ecuworkspost2013/1869'],
  ['Pelland 2024', 'how many sets a week', 'https://sportrxiv.org/index.php/server/preprint/view/460'],
  ['Plotkin 2022', 'more reps or more weight', 'https://peerj.com/articles/14142'],
  ['Rogerson 2024', 'when to deload', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10948666'],
]

/** Your lifter as the 100 days aim to leave it: a drawing, not a forecast. */
const later = (shape, mode) => Object.fromEntries(Object.entries(shape).map(([k, v]) =>
  [k, k === 'fat' || k === 'mass' ? Math.max(0, v - (mode === 'cut' ? 0.35 : 0)) : Math.min(1, v + (mode === 'bulk' ? 0.28 : 0.04))]))

/** Calories, protein and the third number, side by side. */
const Tiles = ({ items }) => <div className="hd-tiles">{items.map(([icon, value, label]) => <div key={label}><Icon name={icon} /><b>{value}</b><span>{label}</span></div>)}</div>

/** The whole stretch on one line: three blocks of work, a light week between them. */
function Road({ mode, weeks, now = 0 }) {
  const [a, b] = DELOAD_WEEKS
  const parts = [[1, a - 1, 0], [a, a], [a + 1, b - 1, 1], [b, b], [b + 1, weeks, 2]]
  return <ol className="hd-road">{parts.map(([from, to, block]) => <li key={from} style={{ flexGrow: to - from + 1 }}
    className={(block == null ? 'light' : '') + (now >= from && now <= to ? ' now' : '')} aria-current={now >= from && now <= to ? 'step' : undefined}>
    {block == null ? <Icon name="battery" /> : <b>{tl('Leave {0}', rirOf(mode, block))}</b>}
    <span className={block == null ? 'hd-sr' : ''}>{block == null ? tl('Light week') : tl('Weeks {0}', `${from}–${to}`)}</span></li>)}</ol>
}

/** How the next weight is found, as steps: reps up to the top, then more weight. */
function Climb({ beginner }) {
  const steps = beginner ? [8, 8, 8, 8] : [6, 7, 8, 9, 10, 6]
  const kg = beginner ? [0, 2.5, 5, 7.5] : [0, 0, 0, 0, 0, 2.5]
  return <div className="hd-climb" role="img" aria-label={tl(beginner ? 'Every clean session: more weight' : 'More reps first, then more weight')}>
    {steps.map((r, i) => <div key={i} className={kg[i] ? 'up' : ''} style={{ height: (beginner ? 44 + i * 16 : kg[i] ? 104 : 40 + i * 13) + 'px' }}>
      {!!kg[i] && <b>+{fmtNum(kg[i])}</b>}<span>×{r}</span></div>)}
  </div>
}

const Why = () => <details className="card hd-why">
  <summary>{tl('Based on these studies')}<Icon name="chevronDown" className="chev" /></summary>
  <ul>{SOURCES.map(([who, what, url]) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{who}</a><span className="small muted">{tl(what)}</span></li>)}</ul>
  <p className="small muted">{tl('Numbers are estimates for healthy adults. Pregnant, ill or on medication: ask your doctor first.')}</p>
</details>

function Pick({ S }) {
  const update = useStore(s => s.update)
  const body = bodyNumbers(S), ban = noCut(body, body.age)
  const mine = currentSchedule(S), days = mine.sequence ? 0 : Object.keys(mine.days || {}).length
  const [picked, setMode] = useState(null)
  const [split, setSplit] = useState(() => Math.max(3, Math.min(6, days || 4)))
  const [moved, setMoved] = useState(null) // the suggested week with its days moved about
  const [beginner, setBeginner] = useState(false)
  const mode = picked === 'cut' && ban ? null : picked
  const week = split === 'own' ? null : moved || weekOf(split)
  const built = mode && week && buildRoutines(mode, split, beginner, week)
  const by = built && Object.fromEntries(Object.entries(built.days).map(([d, [id]]) => [d, [built.routines.find(r => r.id === id)]]))
  const choose = v => { setSplit(v); setMoved(null) }
  const look = lookOf(S), shape = shapeOf(S)
  const w = lastBW(S)?.w || null
  const kcal = mode && kcalFor(mode, body), protein = mode && proteinFor(mode, body.weightKg, bodyFatOf(S)?.pct ?? null), target = mode && targetWeight(mode, w, S.unit, body)
  const start = () => {
    update(s => { startHundred(s, { mode, split, week, beginner, w, energy: body }) })
    useUI.getState().toast(tl('Day 1. Go!'))
    window.scrollTo(0, 0)
  }
  return <>
    <div className="hd-modes" role="radiogroup" aria-label={tl('Cut or bulk')}>{Object.entries(MODES).map(([id, m]) => <button key={id} type="button" role="radio" aria-checked={mode === id}
      disabled={id === 'cut' && !!ban} className={'hd-mode ' + id} onClick={() => setMode(id)}>
      <Lifter look={look} shape={later(shape, id)} mood={mode === id ? 'pumped' : undefined} />
      <b>{m.name}</b><span>{id === 'cut' && ban ? tl(ban === 'age' ? 'From 18 on' : 'You are light already') : tl(m.about)}</span></button>)}</div>
    {mode && <>
      <section className="card">
        <h2>{tl('Workouts a week')}</h2>
        <div className="chips hd-split">{SPLITS.map(n => <button key={n} type="button" className={'chip' + (split === n ? ' on' : '')} aria-pressed={split === n} onClick={() => choose(n)}>{n}</button>)}
          {(days > 0 || mine.sequence) && <button type="button" className={'chip nocap' + (split === 'own' ? ' on' : '')} aria-pressed={split === 'own'} onClick={() => choose('own')}>{tl('My plan')}</button>}</div>
        {split !== 'own' && <><WeekStrip by={by} restOff onDay={d => suggestedDaySheet(d, by, to => setMoved(swapDays(week, d, to)))} /><p className="small muted hd-name">{SPLIT_NAME[split]} · {tl('Tap a day to change it.')}</p></>}
      </section>
      {split !== 'own' && <section className="card">
        <h2>{tl('How the weight goes up')}</h2>
        {mode === 'bulk' && <Segmented value={beginner ? 'new' : 'old'} onChange={v => setBeginner(v === 'new')} options={[{ value: 'new', label: tl('Under a year') }, { value: 'old', label: tl('Over a year') }]} />}
        <Climb beginner={mode === 'bulk' && beginner} />
        <p className="small muted">{tl(mode === 'bulk' && beginner ? 'Big lifts: all reps done, add weight next time.' : 'Fill the reps, then add weight.')}</p>
      </section>}
      <section className="card">
        <h2>{tl('Reps left in the tank')}</h2>
        <Road mode={mode} weeks={15} />
        <p className="small muted hd-key"><Icon name="battery" />{tl(mode === 'cut' ? 'Light week: 10% off the weight, eat at maintenance' : 'Light week: 10% off the weight')}</p>
      </section>
      <section className="card">
        <h2>{tl('Every day')}</h2>
        {kcal ? <Tiles items={[['flame', fmtNum(kcal), 'kcal'], ['arm', protein + ' g', tl('Protein')], ['target', '~' + fmtNum(target) + ' ' + S.unit, tl('Day 100')]]} />
          : body.minor ? <p className="small muted">{tl('The calorie formula is for adults only, so there is no number under 18.')}</p>
            : <Button variant="tinted" icon="calculator" onClick={bodySheet}>{tl('Enter your numbers')}</Button>}
      </section>
      <Button variant="primary" icon="flag" onClick={start}>{tl('Start day 1')}</Button>
      {split !== 'own' && (days > 0 || mine.sequence) && <p className="small dim hd-note">{tl('Your plan is kept and comes back at the end.')}</p>}
    </>}
    <Why />
  </>
}

function Running({ S, st }) {
  const update = useStore(s => s.update), nav = useNavigate()
  const h = hundredOf(S), body = bodyNumbers(S), board = cells(S), look = lookOf(S)
  const now = lastBW(S)?.w || null, kcal = kcalFor(st.mode, body, st.deload), protein = proteinFor(st.mode, body.weightKg, bodyFatOf(S)?.pct ?? null)
  const trained = board.filter(c => c.trained).length
  const moved = h.startW && now ? Math.round((now - h.startW) * 10) / 10 : 0
  const share = h.startW && h.targetW && now ? Math.max(0, Math.min(1, (now - h.startW) / (h.targetW - h.startW))) : 0
  const end = () => { update(s => { endHundred(s) }) }
  const stop = () => confirmSheet({ title: tl('Stop the 100 days?'), message: tl('Your old plan comes back. Your workouts stay.'), confirmText: tl('Stop'), danger: true, onConfirm: end })
  return <>
    <section className={'hd-stage ' + st.mode}>
      <Lifter look={look} shape={shapeOf(S)} mood={st.done ? 'joy' : moodOf(S)} />
      <div><span>{MODES[st.mode].name}</span><b>{st.done ? tl('Done!') : st.day}</b><span>{st.done ? tl('{0} workouts', trained) : '/ ' + TOTAL}</span></div>
    </section>
    <section className="card">
      <div className="hd-board" role="img" aria-label={tl('Day {0} of 100, {1} workouts', st.day, trained)}>{board.map(c => <i key={c.d} className={[c.when, c.trained && 'trained', c.deload && 'light'].filter(Boolean).join(' ')} />)}</div>
      <p className="small muted hd-key"><i className="trained" />{tl('{0} workouts', trained)}<i className="light" />{tl('Light week')}</p>
    </section>
    {st.done ? <Button variant="primary" icon="check" onClick={end}>{tl('Finish, back to my plan')}</Button> : <section className="card">
      <h2>{st.deload ? tl('Light week') : tl('Today')}</h2>
      {kcal ? <Tiles items={[['flame', fmtNum(kcal), 'kcal'], ['arm', protein + ' g', tl('Protein')], ['battery', st.rir, tl('reps left')]]} />
        : <><Tiles items={[['battery', st.rir, tl('reps left')]]} />{!body.minor && <Button variant="tinted" icon="calculator" onClick={bodySheet}>{tl('Enter your numbers')}</Button>}</>}
      <Road mode={st.mode} weeks={st.weeks} now={st.week} />
      <Button size="sm" variant="ghost" trailingIcon="chevronRight" onClick={() => nav('/meals')}>{tl('What to eat out?')}</Button>
    </section>}
    {!st.done && <PlanCard S={S} nav={nav} />}
    {h.startW && now && <section className="card">
      <h2>{t('Body weight')}</h2>
      <div className="hd-scale"><span>{fmtNum(h.startW)}</span><b>{fmtNum(now)} {S.unit}{moved ? ` (${moved > 0 ? '+' : '−'}${fmtNum(Math.abs(moved))})` : ''}</b><span>{h.targetW ? '~' + fmtNum(h.targetW) : ''}</span></div>
      {h.targetW && <div className="hd-bar"><span style={{ width: share * 100 + '%' }} /></div>}
      <WeightRate S={S} />
    </section>}
    <Why />
    {!st.done && <Button variant="ghost" className="dim" onClick={stop}>{tl('Stop the 100 days')}</Button>}
  </>
}

export default function Hundred() {
  const nav = useNavigate()
  const S = useStore(s => s.S), st = hundredStatus(S)
  return <div className="narrow hundred">
    <div className="hdr"><button className="iconbtn" data-back="/home" onClick={() => nav('/home')} aria-label={t('Home')}><Icon name="chevronLeft" /></button>
      <div style={{ flex: 1, marginInlineStart: 12 }}><h1>{tl('100 days')}</h1></div></div>
    {st ? <Running S={S} st={st} /> : <Pick S={S} />}
  </div>
}
