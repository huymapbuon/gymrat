// The week of the 100 days and the ways to change it (views/Hundred.jsx). Before day 1 a tap on a day
// shows its exercises and moves it; once it runs the same tap also swaps the session, opens it in the
// routine editor or makes a new one. Everything here writes the plan itself, so Plan and Home follow.
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { dayAssignSheet } from '../sheets.jsx'
import { folderFor, moveDay } from '../lib/hundred.ts'
import { exerciseNameFor, t } from '../lib/i18n.js'
import { DAYN, DAYS, uid, weekOrder, weekStartOf } from '../lib/format.ts'
import { exOr } from '../lib/exercises.ts'
import { DEFAULT_GLYPH, glyphOf } from '../lib/glyphs.js'
import { tl } from '../lib/local-build.js'
import { tappable } from '../lib/use-sheet-keyboard.js'
import Icon from './Icon.jsx'
import { Button } from './ui.jsx'

const sheet = render => useUI.getState().openSheet(render)
const short = rs => rs[0].name.replace('Full Body', 'Full') + (rs.length > 1 ? ' +' + (rs.length - 1) : '')

/** Seven days, each a button. `by`: weekday to its routines. `restOff`: a rest day has nothing to open. */
export function WeekStrip({ by, onDay, restOff }) {
  const ws = useStore(s => weekStartOf(s.S))
  return <div className="hd-week">{weekOrder(ws).map(d => {
    const rs = by[d] || [], what = rs.length ? short(rs) : tl('Rest')
    return <button key={d} type="button" className={rs.length ? 'on' : ''} disabled={restOff && !rs.length} aria-haspopup="dialog" aria-label={t(DAYN[d]) + ', ' + what} onClick={() => onDay(d)}>
      <span>{t(DAYS[d])}</span><Icon name={rs.length ? glyphOf(rs[0].emoji) : 'moon'} /><small>{what}</small></button>
  })}</div>
}

function MoveTo({ day, by, onMove }) {
  const ws = useStore(s => weekStartOf(s.S))
  return <>
    <h4 className="sec">{tl('Move to')}</h4>
    <div className="hd-move">{weekOrder(ws).map(d => <button key={d} type="button" disabled={d === day} aria-label={t(DAYN[d])} onClick={() => onMove(d)}>
      <span>{t(DAYS[d])}</span>{d !== day && by[d]?.length ? <Icon name="swap" /> : <Icon name={d === day ? 'check' : 'moon'} />}</button>)}</div>
  </>
}

/** A name on a line of its own, the English one in its brackets under it. */
function Name({ ex }) {
  const full = exerciseNameFor(ex), tail = ` (${ex.n})`, two = full.endsWith(tail)
  return <><b>{two ? full.slice(0, -tail.length) : full}</b>{two && <small>{ex.n}</small>}</>
}

/** Before day 1: what the session holds, and another day for it. */
export const suggestedDaySheet = (day, by, onMove) => sheet(close => <>
  <h3>{t(DAYN[day])} · {by[day][0].name}</h3>
  <table className="hd-ex"><thead><tr><th>{t('Exercise')}</th><th>{t('Sets')}</th><th>{t('Reps')}</th></tr></thead>
    <tbody>{by[day][0].ex.map(c => <tr key={c.id}><td><Name ex={exOr(c.id)} /></td><td>{c.sets}</td><td>{c.repsMin ? c.repsMin + '–' + c.reps : c.reps}</td></tr>)}</tbody></table>
  <MoveTo day={day} by={by} onMove={d => { onMove(d); close() }} />
</>)

/** Once it runs: everything about one weekday. */
function PlanDay({ day, close, nav }) {
  const S = useStore(s => s.S), update = useStore(s => s.update)
  const by = plannedDays(S), rs = by[day] || []
  const edit = id => { close(); nav('/plan/r/' + id, { state: { back: '/hundred' } }) }
  const fresh = () => {
    const id = uid()
    update(s => {
      s.routines.push({ id, name: t('New routine'), emoji: DEFAULT_GLYPH, folder: folderFor(s.hundred.mode), ex: [] })
      s.week[day] = [...[].concat(s.week[day] || []), id]
    })
    edit(id)
  }
  const row = (key, icon, title, onClick) => <div key={key} className="item menu-item" {...tappable(onClick)}>
    <span className="lrow-i"><Icon name={icon} /></span><div className="grow"><div className="tt">{title}</div></div><Icon name="chevronRight" className="chev" /></div>
  return <>
    <h3>{t(DAYN[day])}</h3>
    <div className="list menu-list">
      {rs.map(r => row(r.id, glyphOf(r.emoji), r.name, () => edit(r.id)))}
      {row('pick', 'repeat', tl(rs.length ? 'Another workout, or rest' : 'Pick a workout'), () => { close(); dayAssignSheet(day) })}
      {row('new', 'plus', tl('Make a new workout'), fresh)}
    </div>
    {rs.length > 0 && <MoveTo day={day} by={by} onMove={d => { update(s => { moveDay(s, day, d) }); close() }} />}
  </>
}

/** The plan's weekdays as routines; a routine deleted since is left out. */
const plannedDays = S => Object.fromEntries(Object.entries(S.week || {})
  .map(([d, ids]) => [d, [].concat(ids || []).map(id => S.routines.find(r => r.id === id)).filter(Boolean)]))

export function PlanCard({ S, nav }) {
  const loop = S.scheduleMode === 'rotation'
  return <section className="card">
    <h2>{tl('My week')}</h2>
    {loop ? <Button variant="tinted" icon="repeat" onClick={() => nav('/plan')}>{tl('Change my loop in Plan')}</Button>
      : <WeekStrip by={plannedDays(S)} onDay={d => sheet(close => <PlanDay day={d} close={close} nav={nav} />)} />}
  </section>
}
