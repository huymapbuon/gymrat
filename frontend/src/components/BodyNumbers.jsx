// Sex, age, height, weight and training: what the app needs to work out a day's calories
// (lib/energy.ts). Asked once after the first-open screen, and always there on Home.
import { useMemo, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { ACTIVITY, bodyNumbers } from '../lib/energy.ts'
import { bodyFatOf, bodyTypeOf, logBody, lookOf, newest, shapeOf } from '../lib/lifter.ts'
import { ownBody } from '../lib/wardrobe.ts'
import { logWeighIn } from '../lib/bodyweight.js'
import { lengthUnitOf } from '../lib/measurements.js'
import { fmtNum } from '../lib/format.ts'
import { MOOD_TEXT, moodOf } from '../lib/mood.ts'
import { tl } from '../lib/local-build.js'
import CardHead from './CardHead.jsx'
import Icon from './Icon.jsx'
import Lifter from './Lifter.jsx'
import { BODY_NAME } from './LifterSheet.jsx'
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
  const [waist, setWaist] = useState(() => { const cm = newest(S, 'waist'); return cm ? round1(cm / inches) : null })
  const [fat, setFat] = useState(() => newest(S, 'bodyFat') || null)
  // Untouched numbers are left alone: a height in inches or a birthday later this year stays exact.
  const put = s => {
    if (sex) s.sex = sex
    if (age && age !== had.age) s.birthYear = new Date().getFullYear() - age
    if (height && height !== (had.heightCm && round1(had.heightCm / inches))) s.heightCm = round1(height * inches)
    if (activity) s.activity = activity
    return s
  }
  const woman = sex === 'female'
  const draft = put({ ...S, bodyweight: weight ? [{ w: weight, d: '2000-01-01' }] : [] })
  const now = bodyNumbers(draft), me = { ...draft, lifter: { ...S.lifter, body: sex || 'male' }, measurements: [...(S.measurements || []).map(m => ({ ...m, waist: null, bodyFat: null })), { d: '9999', waist: waist && waist * inches, bodyFat: fat }] }
  const known = bodyFatOf(me), type = sex && bodyTypeOf(me, known)
  const save = () => {
    update(s => {
      put(s)
      if (now.weightKg && weight !== s.bodyweight?.at(-1)?.w) logWeighIn(s, weight)
      const news = {}
      if (waist && waist !== round1(newest(S, 'waist') / inches)) news.waist = round1(waist * inches)
      if (fat && fat !== newest(S, 'bodyFat')) news.bodyFat = fat
      if (news.waist || news.bodyFat) logBody(s, news)
      if (!now.age) s.birthYear = S.birthYear
      if (!now.heightCm) s.heightCm = S.heightCm
    })
    onDone()
  }
  // The first press starts from a usual size, not from zero.
  const field = (label, unit, value, set, usual, step = 1) => <div className="row between rank-field"><span>{label}</span>
    <Stepper ariaLabel={label} unit={unit} value={value} nullable placeholder="–" step={step} min={0} max={400} decimal={step < 1}
      onStep={(v, by, dir) => (v ? v + dir * by : usual)} onChange={v => set(v || null)} /></div>
  return <div className="body-form">
    <div className="body-top">
      <Lifter look={ownBody(lookOf(me))} shape={shapeOf(me)} crop="knee" mood={now.tdee ? 'hungry' : undefined} />
      <div className="body-now" aria-live="polite">
        <span>{tl('You burn a day')}</span>
        <b>{now.tdee ? '~' + fmtNum(now.tdee) : '?'}<i>kcal</i></b>
        <span>BMI {now.bmi ? fmtNum(now.bmi) : '?'}</span>
        {type && <span className="body-type">{tl(BODY_NAME[type])}<small>{tl('{0}% fat', fmtNum(known.pct))}</small></span>}
      </div>
    </div>
    <Segmented className={sex ? '' : 'unset'} value={sex} onChange={setSex} options={[{ value: 'male', label: tl('Male') }, { value: 'female', label: tl('Female') }]} />
    {field(tl('Age'), '', age, setAge, 25)}
    {field(tl('Height'), inches > 1 ? 'in' : 'cm', height, setHeight, Math.round((woman ? 156 : 168) / inches))}
    {field(tl('Weight'), S.unit === 'lb' ? 'lb' : 'kg', weight, setWeight, Math.round((woman ? 52 : 65) / pounds), 0.5)}
    <h4>{tl('For your real build')}</h4>
    {field(tl('Waist at the navel'), inches > 1 ? 'in' : 'cm', waist, setWaist, Math.round((woman ? 72 : 80) / inches), 0.5)}
    {field(tl('Body fat, if you know it'), '%', fat, setFat, woman ? 28 : 20, 0.5)}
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
  const mood = moodOf(S), shape = useMemo(() => shapeOf(S), [S])
  const title = tdee ? tl('You burn ~{0} kcal a day', fmtNum(tdee)) : missing.length ? tl('How much do you burn a day?') : tl('Your numbers')
  return <div className="card tap-host">
    <CardHead className="body-card" glyph={<Lifter look={lookOf(S)} shape={shape} crop="face" mood={mood} />} title={title} sub={missing.length ? tl('Age, height, weight') : mood ? tl(MOOD_TEXT[mood]) : 'BMI ' + fmtNum(bmi)}
      open={{ onClick: bodySheet, haspopup: 'dialog' }} action={<Icon name="chevronRight" className="chev" />} />
  </div>
}
