// The gym rank (lib/gym-rank.ts): the Stats card with the overall medal, one medal per muscle group,
// one per lift and one per plate milestone; a sheet that shows one medal off; and the calculator, "this much for that many
// reps, which rank?", with what each tier asks for.
import { useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { fmtNum, exerciseNameText } from '../lib/format.ts'
import { EXIDX } from '../lib/exercises.ts'
import { estimate1RM, formulaOf } from '../lib/onerm.ts'
import { isBellEx } from '../lib/dumbbells.ts'
import { bodyweightAt } from '../lib/bodyweight.js'
import { STANDARDS, liftOf, sexOf, ageOf } from '../lib/strength-level.js'
import { gymRanks, nextRank, rankName, rankOfLift, rankTable, tierFor, tierName, DIVISIONS, GROUPS, TIERS } from '../lib/gym-rank.ts'
import { kitFor } from '../lib/exercise-kit.ts'
import { bestNotch, bestNotches, notchStep } from '../lib/weight-notch.ts'
import { tl } from '../lib/local-build.js'
import RankMedal, { LOOK } from './RankMedal.jsx'
import RankBody from './RankBody.jsx'
import WalkMedals from './WalkMedals.jsx'
import MedalSection from './MedalSection.jsx'
import { trophiesOf } from '../lib/trophies.ts'
import { plateTitle } from './PlateUp.jsx'
import { bestMark } from '../lib/plate-club.ts'
import { Button, SelectRow, Stepper } from './ui.jsx'

const nameOf = id => (EXIDX[id] ? exerciseNameText(EXIDX[id]) : id)
/** Without the English name in brackets, for a caption under a medal. */
export const shortName = l => nameOf(l.id).replace(/ \((?:[^()]|\([^()]*\))*\)$/, '')

/** Which of the ranks it is, counted from Wood: Silver is 4/11. */
const rung = rank => `${rank.index + 1}/${TIERS.length}`

const LpBar = ({ rank }) => <div className="rank-lp" aria-hidden="true"><span style={{ width: Math.min(100, rank.lp) + '%', background: LOOK[rank.tier].metal[1] }} /></div>

function MedalButton({ name, best, kit, group, load, onClick }) {
  return <button type="button" className="medal-cell" onClick={onClick}>
    <RankMedal tier={best ? best.rank.tier : 'wood'} division={best?.rank.division} kit={kit} group={group} load={load} locked={!best} size={108} />
    <span className="medal-name">{name}</span>
    <span className="small muted">{best ? <>{rankName(best.rank)}<b className="medal-rung">{rung(best.rank)}</b></> : tl('Not ranked')}</span>
  </button>
}

export function GymRankCard({ S }) {
  const r = gymRanks(S), all = trophiesOf(S)
  const muscle = g => <MedalButton key={g.group} group={g.group} name={tl(g.name)} best={g.best} onClick={() => openGroup(g)} />
  const lift = l => <MedalButton key={l.lift} kit={kitFor(EXIDX[l.id])} name={shortName(l)} best={l.best} load={l.best ? bestNotch(S, l.id)?.mark : 0} onClick={() => (l.best ? medalSheet({ l: l.best }) : rankSheet({ lift: l.lift }))} />
  return <div className="card" data-gym-rank>
    <div className="row between" style={{ marginBottom: 10 }}>
      <h2 style={{ margin: 0 }}>{tl('Gym rank')}</h2>
      <Button size="sm" icon="medal" onClick={() => rankSheet()}>{tl('Rank table')}</Button>
    </div>
    <div className="trophy-count">
      <div><b>{all.got}</b>/{all.total} <span className="small muted">{tl('medals')}</span></div>
      <div className="rank-lp" aria-hidden="true"><span style={{ width: all.got / all.total * 100 + '%', background: 'var(--acc)' }} /></div>
    </div>
    {!r ? <div className="muted small">{tl('Log a weigh-in and one main lift (bench, squat, deadlift…) to get your rank.')}</div> : <>
      <div className="medal-hero">
        <RankMedal tier={r.overall.tier} division={r.overall.division} size={230} show />
        <div className="rank-name">{rankName(r.overall)}</div>
        <LpBar rank={r.overall} />
        <div className="small muted">{tl('{0} points', r.overall.lp)} · {tl('Average of your best {0} lifts', r.counted)}</div>
      </div>
    </>}
    <MedalSection title={tl('By muscle')} got={all.muscles.filter(g => g.best).map(muscle)} locked={all.muscles.filter(g => !g.best).map(muscle)}>
      {r && <RankBody groups={r.groups} body={S.body} onPick={openGroup} />}
    </MedalSection>
    <MedalSection title={tl('By lift')} got={all.lifts.filter(l => l.best).map(lift)} locked={all.lifts.filter(l => !l.best).map(lift)} />
    <MedalSection title={tl('Plate milestones')} got={all.plates.filter(p => p.mark).map(plateCell)} locked={all.plates.filter(p => !p.mark).map(plateCell)} />
    <NotchMedals S={S} ranks={r} />
    <WalkMedals S={S} />
  </div>
}

const SHOWN = 9
/** Every other exercise with kilos opened, heaviest first: no standard to rank it by, so it wears its muscle's tier. */
function NotchMedals({ S, ranks }) {
  const [all, setAll] = useState(false)
  const got = Object.values(bestNotches(S)).filter(n => EXIDX[n.id] && !liftOf(n.id)).sort((a, b) => b.mark - a.mark)
  if (!got.length) return null
  return <>
    <h3 className="medal-h">{tl('Kilos opened on other exercises')}</h3>
    <div className="medal-grid">{got.slice(0, all ? got.length : SHOWN).map(n => {
      const l = { id: n.id, rank: { tier: tierFor(ranks, EXIDX[n.id].tg), division: '' }, perBell: isBellEx(n.id), ungraded: true }
      return <button key={n.id} type="button" className="medal-cell" onClick={() => medalSheet({ l })}>
        <RankMedal tier={l.rank.tier} kit={kitFor(EXIDX[n.id])} load={n.mark} size={108} />
        <span className="medal-name">{shortName(n)}</span></button>
    })}</div>
    {got.length > SHOWN && !all && <Button variant="ghost" onClick={() => setAll(true)}>{tl('Show all {0}', got.length)}</Button>}
  </>
}

const GRIP_TIER = ['bronze', 'gold', 'emerald', 'ruby', 'challenger']
/** Two fists on the bar for every lift that has its first plate, or the first 20s in hand. */
function plateCell({ lift, id, mark: m }) {
  return <div key={lift} className="medal-cell">
    <RankMedal tier={m ? GRIP_TIER[Math.min(GRIP_TIER.length, m.level) - 1] : 'wood'} grip={m?.level || 1} locked={!m} size={108} />
    <span className="medal-name">{!m ? tl('Not yet') : m.bell ? tl('{0}s in hand', fmtNum(m.mark)) : plateTitle(m.level)}</span>
    <span className="small muted">{shortName({ id })}</span></div>
}

/** Full plates a side so far, and what the next one takes. Nothing for a lift without a bar. */
function PlateLine({ id }) {
  const S = useStore(s => s.S)
  const m = bestMark(S, id)
  if (!m || m.bell) return null
  return <div className="plate-line">
    <span className="plate-dots" aria-hidden="true">{Array.from({ length: Math.max(4, m.level) }, (_, i) => <i key={i} className={i < m.level ? 'on' : ''} />)}</span>
    <span className="small muted">{m.level > 0 && plateTitle(m.level) + ' '}{tl('Next plate at {0}', `${fmtNum(m.next)} ${S.unit || 'kg'}`)}</span>
  </div>
}

/** The kilos opened on a lift, the last three and the next, and what opens that one. */
function NotchLine({ S, notch, each }) {
  const step = notchStep(S), u = kg => `${fmtNum(kg)} ${S.unit || 'kg'}${each}`
  if (!notch) return <div className="small muted">{tl('Do every set of the plan at its reps to put your kilos on this medal.')}</div>
  return <div className="notch-line">
    <div className="notches" aria-hidden="true">{[2, 1, 0].map(i => notch.mark - i * step).filter(kg => kg > 0).map(kg => <b key={kg}>{fmtNum(kg)}</b>)}<i>{fmtNum(notch.next)}</i></div>
    <div className="small muted">{tl('{0} open. For {1}, do {2} reps in every set.', u(notch.mark), u(notch.next), notch.reps)}</div>
  </div>
}

function MedalSheet({ l, group, close }) {
  const S = useStore(s => s.S), unit = S.unit || 'kg'
  const notch = group ? null : bestNotch(S, l.id)
  const next = l.ungraded ? null : nextRank(l)
  const each = l.perBell ? ' ' + tl('each') : ''
  return <div className="medal-hero">
    <RankMedal tier={l.rank.tier} division={l.rank.division} kit={group ? undefined : kitFor(EXIDX[l.id])} group={group} load={notch?.mark} size={280} show />
    <div className="muted">{group ? tl(GROUPS[group].name) : nameOf(l.id)}</div>
    {l.ungraded ? <div className="small muted">{tl('No strength standard for this one: the colour is the rank of its muscle.')}</div> : <>
      <div className="rank-name">{rankName(l.rank)} <span className="small muted">{rung(l.rank)}</span></div>
      <LpBar rank={l.rank} />
      <div className="small muted">{tl('{0} points', l.rank.lp)} · {tl('Estimated 1RM: {0}', fmtNum(l.e1rm) + ' ' + unit + each)}</div>
    </>}
    {group && <div className="small muted">{tl('From your best lift: {0}', nameOf(l.id))}</div>}
    {next && <div style={{ marginTop: 8 }}>{tl('{0} from {1}', rankName(next.rank), `${fmtNum(next.weight)} ${unit}${each}`)}</div>}
    {!group && <NotchLine S={S} notch={notch} each={each} />}
    {!group && <PlateLine id={l.id} />}
    <div style={{ height: 16 }} />
    <Button variant="primary" onClick={() => { close(); rankSheet(l.ungraded ? undefined : l) }}>{tl('Rank table')}</Button>
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </div>
}
const openGroup = g => (g.best ? medalSheet({ l: g.best, group: g.group }) : rankSheet({ lift: GROUPS[g.group].lifts[0] }))
const medalSheet = props => useUI.getState().openSheet(close => <MedalSheet {...props} close={close} />)

function RankSheet({ from, close }) {
  const S = useStore(s => s.S)
  const unit = S.unit || 'kg', plate = unit === 'lb' ? 5 : 2.5
  const [lift, setLift] = useState(from?.lift || 'bench')
  const [bw, setBw] = useState(() => Math.round((bodyweightAt(S.bodyweight || [], Date.now(), Infinity) || (unit === 'lb' ? 155 : 70)) * 10) / 10)
  const [w, setW] = useState(from?.w || (unit === 'lb' ? 135 : 60))
  const [reps, setReps] = useState(Math.min(12, from?.r || 5))
  const who = { sex: sexOf(S), age: ageOf(S) }
  const each = STANDARDS[lift].perBell ? ' ' + tl('each') : ''
  const e1rm = estimate1RM(w, reps, formulaOf(S)) || 0
  const rank = rankOfLift(lift, e1rm, bw || 1, who)
  const field = (label, value, onChange, props) => <div className="row between rank-field">
    <span>{label}</span><Stepper ariaLabel={label} value={value} onChange={onChange} {...props} /></div>
  return <>
    <h3>{tl('Rank table')}</h3>
    <SelectRow title={tl('Lift')} value={lift} onChange={setLift} options={Object.entries(STANDARDS).map(([k, st]) => ({ value: k, label: nameOf(st.ids[0]) }))} />
    {field(tl('Body weight') + ` (${unit})`, bw, setBw, { step: 1, min: 30, max: 700 })}
    {field(tl('Weight lifted') + ` (${unit}${each})`, w, setW, { step: plate, min: 0, max: 1500 })}
    {field(tl('Reps'), reps, setReps, { step: 1, min: 1, max: 12, decimal: false })}
    <div className="rank-top" style={{ margin: '14px 0' }} role="status">
      <RankMedal tier={rank.tier} division={rank.division} kit={kitFor(EXIDX[STANDARDS[lift].ids[0]])} size={128} />
      <div className="grow">
        <div className="small muted">{tl('You would be')}</div>
        <div className="rank-name">{rankName(rank)}</div>
        <LpBar rank={rank} />
        <div className="small muted">{tl('{0} points', rank.lp)} · {tl('Estimated 1RM: {0}', fmtNum(e1rm) + ' ' + unit)}</div>
      </div>
    </div>
    <div className="small muted" style={{ textAlign: 'end' }}>{tl('From (1RM)')}</div>
    {rankTable(lift, bw || 1, who).reverse().map(row => <div key={row.tier} className={'rank-row' + (row.tier === rank.tier ? ' on' : '')}>
      <RankMedal tier={row.tier} size={44} plain />
      <div className="grow">
        <div className="row between"><span>{tierName(row.tier)}</span><span className="small">{`${fmtNum(row.weight)} ${unit}${each}`}</span></div>
        {row.levels.length > 0
          ? <div className="rank-levels">{row.levels.map((kg, i) => <span key={i} className={row.tier === rank.tier && DIVISIONS[i] === rank.division ? 'on' : ''}><b>{DIVISIONS[i]}</b> {fmtNum(kg)}</span>)}</div>
          : <div className="small muted">{tl('No levels up here: 100 points for every 10% more.')}</div>}
      </div>
    </div>)}
    <div className="small dim" style={{ margin: '10px 0 14px' }}>{tl('For fun: tiers are cut from published strength standards, by body weight, sex and age.')}</div>
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </>
}
export const rankSheet = from => useUI.getState().openSheet(close => <RankSheet from={from} close={close} />)
