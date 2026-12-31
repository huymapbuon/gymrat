// Sex, age, height, weight and training: what the app needs to work out a day's calories
// (lib/energy.ts). Asked once after the first-open screen, and always there on Home.
import { useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { ACTIVITY, bodyNumbers } from '../lib/energy.ts'
import { lookOf, shapeOf } from '../lib/lifter.ts'
import { logWeighIn } from '../lib/bodyweight.js'
import { lengthUnitOf } from '../lib/measurements.js'
import { fmtNum } from '../lib/format.ts'
import { tl } from '../lib/local-build.js'
import CardHead from './CardHead.jsx'
import Icon from './Icon.jsx'
import Lifter from './Lifter.jsx'
import { Button, Segmented, Stepper } from './ui.jsx'

const round1 = n => Math.round(n * 10) / 10

export function BodyForm({ onDone, later }) {
  const S = useStore(s => s.S), update = useStore(s => s.update)
  const [had] = useState(() => bodyNumbers(S))
  const inches = lengthUnitOf(S) === 'in' ? 2.54 : 1, pounds = S.unit === 'lb' ? 0.45359237 : 1
  const [sex, setSex] = useState(had.sex)
  const [age, setAge] = useState(had.age)
  const [height, setHeight] = useState(had.heightCm && round1(had.heightCm / inches))
  const [weight, setWeight] = useState(() => (had.weightKg ? S.bodyweight.at(-1).w : null))
  const [activity, setActivity] = useState(had.activity)
  // Untouched numbers are left alone: a height in inches or a birthday later this year stays exact.
  const put = s => {
    if (sex) s.sex = sex
    if (age && age !== had.age) s.birthYear = new Date().getFullYear() - age
    if (height && height !== (had.heightCm && round1(had.heightCm / inches))) s.heightCm = round1(height * inches)
    if (activity) s.activity = activity
    return s
  }
  const draft = put({ ...S, bodyweight: weight ? [{ w: weight, d: '2000-01-01' }] : [] })
  const now = bodyNumbers(draft)
  const save = () => {
    update(s => {
      put(s)
      if (now.weightKg && weight !== s.bodyweight?.at(-1)?.w) logWeighIn(s, weight)
      if (!now.age) s.birthYear = S.birthYear
      if (!now.heightCm) s.heightCm = S.heightCm
    })
    onDone()
  }
  // The first press starts from a usual size, not from zero.
  const field = (label, unit, value, set, usual, step = 1) => <div className="row between rank-field"><span>{label}</span>
    <Stepper ariaLabel={label} unit={unit} value={value} nullable placeholder="–" step={step} min={0} max={400} decimal={step < 1}
      onStep={(v, by, dir) => (v ? v + dir * by : usual)} onChange={v => set(v || null)} /></div>
  const woman = sex === 'female'
  return <div className="body-form">
    <div className="body-top">
      <Lifter look={lookOf({ ...draft, lifter: { ...S.lifter, ...(sex && sex !== S.sex ? { body: sex } : {}) } })} shape={shapeOf({ ...draft, measurements: S.measurements })} pose="flex" />
      <div className="body-now" aria-live="polite">
        <span>{tl('You burn a day')}</span>
        <b>{now.tdee ? '~' + fmtNum(now.tdee) : '?'}<i> kcal</i></b>
        <span>BMI {now.bmi ? fmtNum(now.bmi) : '?'}</span>
      </div>
    </div>
    <Segmented className={sex ? '' : 'unset'} value={sex} onChange={setSex} options={[{ value: 'male', label: tl('Male') }, { value: 'female', label: tl('Female') }]} />
    {field(tl('Age'), '', age, setAge, 25)}
    {field(tl('Height'), inches > 1 ? 'in' : 'cm', height, setHeight, Math.round((woman ? 156 : 168) / inches))}
    {field(tl('Weight'), S.unit === 'lb' ? 'lb' : 'kg', weight, setWeight, Math.round((woman ? 52 : 65) / pounds), 0.5)}
    <h4>{tl('Workouts a week')}</h4>
    <div className="body-act" role="radiogroup" aria-label={tl('Workouts a week')}>{ACTIVITY.map((a, i) => <button key={a.id} type="button" role="radio" aria-checked={activity === a.id} onClick={() => setActivity(a.id)}>
      <span aria-hidden="true">{[0, 1, 2].map(n => <Icon key={n} name="dumbbell" className={n < i ? 'on' : ''} />)}</span>{a.sessions}</button>)}</div>
    <p className="small dim">{now.minor ? tl('The calorie formula is for adults only, so there is no number under 18.')
      : tl('Eat that much and your weight holds. It is an estimate, about 10% either way. BMI reads high on muscular people.')}</p>
    <Button variant="primary" disabled={now.missing.length > 0} onClick={save}>{tl('Save')}</Button>
    <Button variant="ghost" className="dim" onClick={onDone}>{later || tl('Close')}</Button>
  </div>
}

export const bodySheet = () => useUI.getState().openSheet(close => <><h3>{tl('Your numbers')}</h3><BodyForm onDone={close} /></>)

export function BodyCard({ S }) {
  const { tdee, bmi, missing } = bodyNumbers(S)
  const title = tdee ? tl('You burn ~{0} kcal a day', fmtNum(tdee)) : missing.length ? tl('How much do you burn a day?') : tl('Your numbers')
  return <div className="card tap-host">
    <CardHead icon="figureStrength" tint="var(--red)" title={title} sub={missing.length ? tl('Age, height, weight') : 'BMI ' + fmtNum(bmi)}
      open={{ onClick: bodySheet, haspopup: 'dialog' }} action={<Icon name="chevronRight" className="chev" />} />
  </div>
}
