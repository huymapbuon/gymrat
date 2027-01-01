// Friends on Home: everyone's face in the order of this week's workouts (views/Friends.jsx). This fork only.
import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { cardOf, weekBoard } from '../lib/friends.ts'
import { tl } from '../lib/local-build.js'
import { useFriends } from '../store/useFriends.ts'
import { useStore } from '../store/useStore.js'
import CardHead from './CardHead.jsx'
import Icon from './Icon.jsx'
import Lifter from './Lifter.jsx'
import { lookOf, shapeOf } from '../lib/lifter.ts'
import '../views/Friends.css'

const SHOWN = 5
export const BLANK = { look: lookOf({}), shape: shapeOf({}, null, null) }
export const Face = ({ card }) => <span className="fr-face"><Lifter look={(card || BLANK).look} shape={(card || BLANK).shape} crop="head" still /></span>

/** This week's board for whoever is signed in, null without friends. */
export function useBoard() {
  const S = useStore(s => s.S), user = useStore(s => s.user)
  const { uid, list, load } = useFriends()
  useEffect(() => { load() }, [user?.id, load])
  return useMemo(() => (user && uid === user.id && list?.length ? weekBoard({ id: user.id, name: user.name, card: cardOf(S) }, list) : null), [S, user, uid, list])
}

export default function FriendsCard() {
  const nav = useNavigate(), board = useBoard(), me = board?.find(p => p.me)
  return <div className="card tap-host">
    <CardHead icon="people" tint="var(--teal)" title={tl('Friends')} sub={me ? tl('This week: #{0} of {1}', me.place, board.length) : tl('Train together, see who shows up most')}
      open={{ onClick: () => nav('/friends') }} action={<Icon name="chevronRight" className="chev" />} />
    {board && <div className="fr-faces" aria-hidden="true">{board.slice(0, SHOWN).map(p => <span key={p.id} className={p.me ? 'me' : ''}><Face card={p.card} /><b>{p.n}</b></span>)}</div>}
  </div>
}
