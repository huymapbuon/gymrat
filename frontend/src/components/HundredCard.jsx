// 100 days on Home: the way in, or where you stand today (views/Hundred.jsx). This fork only.
import { useNavigate } from 'react-router-dom'
import { hundredStatus, kcalFor, proteinFor } from '../lib/hundred.ts'
import { bodyNumbers } from '../lib/energy.ts'
import { bodyFatOf } from '../lib/lifter.ts'
import { fmtNum } from '../lib/format.ts'
import { tl } from '../lib/local-build.js'
import CardHead from './CardHead.jsx'
import Icon from './Icon.jsx'

export default function HundredCard({ S }) {
  const nav = useNavigate(), st = hundredStatus(S)
  let title = tl('100 days: cut or bulk'), sub = tl('Plan, weights and calories included')
  if (st) {
    const body = bodyNumbers(S), kcal = kcalFor(st.mode, body, st.deload)
    title = st.done ? tl('100 days done!') : `${st.mode === 'cut' ? 'Cut' : 'Bulk'} · ${tl('day {0}/100', st.day)}`
    sub = st.done ? tl('See how it went') : [kcal && fmtNum(kcal) + ' kcal', kcal && tl('{0} g protein', proteinFor(st.mode, body.weightKg, bodyFatOf(S)?.pct ?? null)), st.deload ? tl('Light week') : tl('leave {0} reps', st.rir)].filter(Boolean).join(' · ')
  }
  return <div className="card tap-host">
    <CardHead icon="flag" tint="var(--indigo)" title={title} sub={sub} open={{ onClick: () => nav('/hundred') }} action={<Icon name="chevronRight" className="chev" />} />
    {st && <div className="prog-bar" aria-hidden="true"><span style={{ width: st.day + '%' }} /></div>}
  </div>
}
