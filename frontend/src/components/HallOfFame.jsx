// The Trophies tab of Stats: a big entrance, then the lifter and every medal. The entrance opens like a
// pack of player cards: a dark stage, three clues one after the other (best muscle, best lift, medals
// won), then the card of the overall rank. It plays each time the tab is tapped; a tap skips it, and
// it stays away for anyone who asked for less motion. The layers are in HallOfFame.css.
import { useEffect, useMemo, useState } from 'react'
import { EXIDX } from '../lib/exercises.ts'
import { kitFor } from '../lib/exercise-kit.ts'
import { gymRanks, rankName, TIERS } from '../lib/gym-rank.ts'
import { lookOf, shapeOf } from '../lib/lifter.ts'
import { throwPlates } from '../lib/confetti.ts'
import { vibrate } from '../lib/sound.js'
import { trophiesOf } from '../lib/trophies.ts'
import { bestNotch } from '../lib/weight-notch.ts'
import { tl } from '../lib/local-build.js'
import { GymRankCard, shortName } from './GymRank.jsx'
import Lifter from './Lifter.jsx'
import { LifterCard } from './LifterSheet.jsx'
import RankMedal, { LOOK } from './RankMedal.jsx'
import { WardrobeCard } from './Wardrobe.jsx'
import './HallOfFame.css'

export const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion')
const FIRST = 350, CLUE = 620, SPIN = 700, HOLD = 2200   // ms: the dark before the first clue, a clue, the card's spin, its time in the light
const BEAMS = [[-42, -6, 26], [42, 6, -26], [-16, 20, -12], [16, -20, 12]]
export const dust = (n, size, slow) => Array.from({ length: n }, (_, i) => <i key={i} className="hof-dust" style={{ '--x': (i * 61 + 7) % 100 + '%', '--s': size + i % 3 * size / 2 + 'px', '--t': slow + i % 4 * 0.5 + 's', '--d': -(i * 0.7) + 's' }} />)

// The big lights are small pictures, painted once and stretched: a phone keeps a picture at its own size. As CSS
// gradients with a mask they were layers wider than the screen is high, kept at three pixels a point, and an iPhone
// shut the page down when the card landed.
const PAINT = {
  rays: (x, c, w, h, [on, every]) => {
    x.fillStyle = c
    for (let a = 0; a < 360; a += every) { x.beginPath(); x.moveTo(w / 2, h / 2); x.arc(w / 2, h / 2, w / 2, (a - 90) * Math.PI / 180, (a + on - 90) * Math.PI / 180); x.fill() }
    const fade = x.createRadialGradient(w / 2, h / 2, w * 0.11, w / 2, h / 2, w * 0.5)
    fade.addColorStop(0, '#000'); fade.addColorStop(1, 'transparent')
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = fade; x.fillRect(0, 0, w, h)
  },
  beam: (x, c, w, h) => {
    const fade = x.createLinearGradient(0, 0, 0, h)
    fade.addColorStop(0, c); fade.addColorStop(0.75, c + '00')
    x.fillStyle = fade; x.beginPath(); x.moveTo(w * 0.48, 0); x.lineTo(w * 0.52, 0); x.lineTo(w, h); x.lineTo(0, h); x.fill()
  },
  smoke: (x, c, w, h) => {
    const fade = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
    fade.addColorStop(0, c); fade.addColorStop(1, c + '00')
    x.scale(1, h / w); x.fillStyle = fade; x.fillRect(0, 0, w, w)
  },
}
const SIZE = { rays: [640, 640], beam: [128, 348], smoke: [128, 60] }
const light = (kind, c, rays) => {
  const [w, h] = SIZE[kind], canvas = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = canvas.getContext('2d')
  if (!x) return undefined
  PAINT[kind](x, c, w, h, rays)
  return canvas.toDataURL()
}
/** One light: `c` its colour as #rrggbb. */
function Light({ kind, c, rays, className = '', style }) {
  const src = useMemo(() => light(kind, c, rays), [kind, c]) // eslint-disable-line react-hooks/exhaustive-deps
  return <img src={src} alt="" className={`hof-${kind} ${className}`} style={style} />
}
export const Beams = ({ of, c }) => of.map(([x, a, b], i) => <Light key={i} kind="beam" c={c} style={{ '--x': x + 'vw', '--a': a + 'deg', '--b': b + 'deg', animationDelay: -i * 0.4 + 's' }} />)
export const Rays = ({ c, two }) => <><Light kind="rays" c={c} rays={[7, 20]} /><Light kind="rays" c={two} rays={[3, 30]} className="two" /></>
export const Smoke = ({ c }) => <><Light kind="smoke" c={c} /><Light kind="smoke" c={c} className="two" /></>

function Entrance({ S, onDone }) {
  const [{ r, n, look, shape }] = useState(() => { const r = gymRanks(S); return { r, n: trophiesOf(S), look: lookOf(S), shape: shapeOf(S) } })
  const rank = r?.overall, tier = rank?.tier || 'wood', [m0, m1, m2] = LOOK[tier].metal
  const won = n.muscles.filter(g => g.best).sort((a, b) => b.best.score - a.best.score), top = won[0], lift = r?.lifts[0]
  const medal = l => ({ tier: l.rank.tier, division: l.rank.division, size: 210, show: true })
  const clues = [
    top && <><RankMedal {...medal(top.best)} group={top.group} /><b>{tl(top.name)}</b><span>{rankName(top.best.rank)}</span></>,
    lift && <><RankMedal {...medal(lift)} kit={kitFor(EXIDX[lift.id])} load={bestNotch(S, lift.id)?.mark} /><b>{shortName(lift)}</b><span>{rankName(lift.rank)}</span></>,
    <><b className="hof-big">{n.got}/{n.total}</b><span>{tl('medals')}</span></>,
  ].filter(Boolean)
  const card = FIRST + clues.length * CLUE, hit = card + SPIN, end = hit + HOLD
  useEffect(() => {
    const slam = setTimeout(() => { vibrate([60, 40, 120]); throwPlates([m0, m1, m2, '#ffffff']).catch(() => {}) }, hit)
    const over = setTimeout(onDone, end + 350)
    return () => { clearTimeout(slam); clearTimeout(over) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="moment hof" onClick={onDone} aria-hidden="true" style={{ '--m0': m0, '--m1': m1, '--m2': m2, '--card': card + 'ms', '--end': end + 'ms' }}>
    <div className="hof-far">
      <div className="hof-stage" />
      <Beams of={BEAMS} c={m0} />
      <Rays c={m1} two={m0} />
      <div className="hof-floor" />
      <Smoke c={m1} />
      {dust(14, 3, 3)}
    </div>
    {clues.map((c, i) => <div key={i} className="hof-clue" style={{ '--at': FIRST + i * CLUE + 'ms', '--for': CLUE + 60 + 'ms' }}>{c}</div>)}
    <div className="hof-ring" /><div className="hof-ring two" />
    <div className="hof-shake">
      <div className="impact">HALL OF FAME</div>
      <div className="hof-card">
        <div className="hof-face hof-back"><div className="hof-in" /><RankMedal tier={tier} size={150} plain /></div>
        <div className="hof-face"><div className="hof-in">
          <div className="hof-top"><b>{rank ? rank.index + 1 : '–'}</b><small>/{TIERS.length}</small><RankMedal tier={tier} division={rank?.division} locked={!rank} size={84} /></div>
          <Lifter look={look} shape={shape} crop="knee" still />
          <div className="hof-plate">
            <b>{rank ? rankName(rank) : tl('Not ranked')}</b>
            <div className="hof-stats">{n.muscles.slice(0, 6).map(g => <span key={g.group}><b>{g.best ? g.best.rank.index + 1 : '–'}</b>{tl(g.name)}</span>)}</div>
          </div>
          <div className="hof-sheen" />
        </div></div>
      </div>
      <div className="hof-count"><b>{n.got}</b>/{n.total}</div>
    </div>
    <div className="hof-near">{dust(5, 26, 2)}</div>
    <div className="hof-flash" />
  </div>
}

export default function HallOfFame({ S, grand }) {
  const [open, setOpen] = useState(() => grand && !still())
  return <>
    {open && <Entrance S={S} onDone={() => setOpen(false)} />}
    <LifterCard S={S} />
    <WardrobeCard S={S} />
    <GymRankCard S={S} />
  </>
}
