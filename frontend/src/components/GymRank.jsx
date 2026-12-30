// The gym rank (lib/gym-rank.js): the Stats card with the overall medal and one row per lift, and
// the sheet behind it: "this much for that many reps, which rank?", then what each tier asks for.
import { useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { fmtNum, exerciseNameText } from '../lib/format.ts'
import { EXIDX } from '../lib/exercises.ts'
import { estimate1RM, formulaOf } from '../lib/onerm.ts'
import { bodyweightAt } from '../lib/bodyweight.js'
import { STANDARDS, sexOf, ageOf } from '../lib/strength-level.js'
import { gymRanks, rankName, rankOfLift, rankTable, TIER_NAME } from '../lib/gym-rank.js'
import { tl } from '../lib/local-build.js'
import RankIcon, { TIER_COLOR } from './RankIcon.jsx'
import { Button, SelectRow, Stepper } from './ui.jsx'

const nameOf = id => (EXIDX[id] ? exerciseNameText(EXIDX[id]) : id)

const LpBar = ({ rank }) => <div className="rank-lp" aria-hidden="true"><span style={{ width: rank.lp + '%', background: TIER_COLOR[rank.tier][0] }} /></div>

export function GymRankCard({ S }) {
  const r = gymRanks(S)
  return <div className="card" data-gym-rank>
    <div className="row between" style={{ marginBottom: 10 }}>
      <h2 style={{ margin: 0 }}>{tl('Gym rank')}</h2>
      <Button size="sm" icon="medal" onClick={() => rankSheet()}>{tl('Rank table')}</Button>
    </div>
    {!r ? <div className="muted small">{tl('Log a weigh-in and one main lift (bench, squat, deadlift…) to get your rank.')}</div> : <>
      <div className="rank-top">
        <RankIcon tier={r.overall.tier} size={92} />
        <div className="grow">
          <div className="rank-name">{rankName(r.overall)}</div>
          <LpBar rank={r.overall} />
          <div className="small muted">{r.overall.lp} LP · {tl('Average of your best {0} lifts', r.counted)}</div>
        </div>
      </div>
      {r.lifts.map(l => <button type="button" key={l.lift} className="rank-row" onClick={() => rankSheet(l)}>
        <RankIcon tier={l.rank.tier} size={34} />
        <span className="grow">{nameOf(l.id)}</span>
        <span className="small"><b>{rankName(l.rank)}</b> · {l.rank.lp} LP</span>
      </button>)}
    </>}
  </div>
}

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
      <RankIcon tier={rank.tier} size={92} />
      <div className="grow">
        <div className="small muted">{tl('You would be')}</div>
        <div className="rank-name">{rankName(rank)}</div>
        <LpBar rank={rank} />
        <div className="small muted">{rank.lp} LP · {tl('Estimated 1RM: {0}', fmtNum(e1rm) + ' ' + unit)}</div>
      </div>
    </div>
    <div className="small muted" style={{ textAlign: 'end' }}>{tl('From (1RM)')}</div>
    {rankTable(lift, bw || 1, who).reverse().map(row => <div key={row.tier} className={'rank-row' + (row.tier === rank.tier ? ' on' : '')}>
      <RankIcon tier={row.tier} size={34} />
      <span className="grow">{TIER_NAME[row.tier]}</span>
      <span className="small">{row.index ? `${fmtNum(row.weight)} ${unit}${each}` : `< ${fmtNum(rankTable(lift, bw || 1, who)[1].weight)} ${unit}${each}`}</span>
    </div>)}
    <div className="small dim" style={{ margin: '10px 0 14px' }}>{tl('For fun: tiers are cut from published strength standards, by body weight, sex and age.')}</div>
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </>
}
export const rankSheet = from => useUI.getState().openSheet(close => <RankSheet from={from} close={close} />)
