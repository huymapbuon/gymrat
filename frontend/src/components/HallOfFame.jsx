// The Trophies tab of Stats: a big entrance, then the lifter and every medal. The entrance opens like a
// pack of player cards: a dark stage, three clues one after the other (best muscle, best lift, medals
// won), then the card of the overall rank. It plays each time the tab is tapped; a tap skips it, and
// it stays away for anyone who asked for less motion. The layers are in HallOfFame.css.
import { useEffect, useState } from 'react'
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
      {BEAMS.map(([x, a, b], i) => <div key={i} className="hof-beam" style={{ '--x': x + 'vw', '--a': a + 'deg', '--b': b + 'deg', animationDelay: -i * 0.4 + 's' }} />)}
      <div className="hof-rays" /><div className="hof-rays two" />
      <div className="hof-floor" />
      <div className="hof-smoke" style={{ left: '-60vmax' }} /><div className="hof-smoke" style={{ left: '0' }} />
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
