// Friends: who trained most this week, and each friend's lifter, rank and workouts. Home → Friends.
// This fork only, and only with sync on: the sync server is where friends find each other
// (cloudflare/dong-bo). What they see of you is decided in lib/friends.ts.
import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { useFriends, acceptInvite, friendLog, makeInvite, readInvite, removeFriend } from '../store/useFriends.ts'
import { confirmSheet } from '../sheets.jsx'
import { appBase } from '../lib/app-base.js'
import { webauthnOK } from '../lib/api.js'
import { copyText } from '../lib/clipboard.js'
import { EXIDX } from '../lib/exercises.ts'
import { fmtDaysAgo, todayISO } from '../lib/format.ts'
import { inviteCode, inviteLink, showInvite, streakNow } from '../lib/friends.ts'
import { rankName } from '../lib/gym-rank.ts'
import { lookOf, shapeOf } from '../lib/lifter.ts'
import { t } from '../lib/i18n.js'
import { tl } from '../lib/local-build.js'
import CameraScan from '../components/CameraScan.jsx'
import { codeSignIn, otherDevice, turnOnSync } from '../components/CloudSync.jsx'
import { BLANK, Face, useBoard } from '../components/FriendsCard.jsx'
import { shortName } from '../components/GymRank.jsx'
import Icon from '../components/Icon.jsx'
import Lifter from '../components/Lifter.jsx'
import { Thumb } from '../components/Media.jsx'
import QrCanvas from '../components/QrCanvas.jsx'
import RankMedal from '../components/RankMedal.jsx'
import { shareLink } from '../components/RoutineShare.jsx'
import { Button, TextField } from '../components/ui.jsx'
import './Friends.css'

const toast = m => useUI.getState().toast(m)
const sheet = make => useUI.getState().openSheet(make)
const linkOf = code => inviteLink(code, location.origin + appBase())
const installed = () => !!(window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true)
const WHY = { 'invite-ended': 'This invite has ended. Ask for a new one.', 'invite-own': 'That is your own invite. Send it to a friend.', 'friends-full': 'One of you has 100 friends already.' }
const why = e => tl(WHY[e?.data?.code] || 'Could not reach the server. Try again when you are online.')

const Head = ({ title, back }) => {
  const nav = useNavigate()
  return <div className="hdr"><button className="iconbtn" data-back={back} onClick={() => nav(back)} aria-label={t('Back')}><Icon name="chevronLeft" /></button>
    <div style={{ flex: 1, minWidth: 0, marginInlineStart: 12 }}><h1>{title}</h1></div></div>
}
/** You and a friend (or the shape of one) side by side. */
function Duo({ friend = BLANK, unknown }) {
  const S = useStore(s => s.S)
  return <section className="fr-duo" aria-hidden="true"><Lifter look={lookOf(S)} shape={shapeOf(S)} mood="joy" /><span className={unknown ? 'unknown' : ''}><Lifter look={friend.look} shape={friend.shape} /></span></section>
}
const Seen = () => <div className="fr-seen">
  {[['Friends see', 'check', [['person', 'Lifter'], ['medal', 'Rank'], ['dumbbell', 'Workouts']]], ['They never see', 'lock', [['scale', 'Weight'], ['ruler', 'Measurements'], ['flame', 'Meals']]]].map(([title, mark, items]) => <div key={title}>
    <b><Icon name={mark} />{tl(title)}</b><ul>{items.map(([icon, name]) => <li key={name}><Icon name={icon} /><span>{tl(name)}</span></li>)}</ul></div>)}
</div>

/* ------------------------------- inviting ------------------------------- */

function InviteSheet({ close }) {
  const [code, setCode] = useState(null)
  useEffect(() => { makeInvite().then(r => setCode(r.code)).catch(e => { close(); toast(why(e)) }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return <>
    <h3>{tl('Invite a friend')}</h3>
    <div className="fr-qr">{code ? <QrCanvas value={linkOf(code)} size={220} /> : null}</div>
    <p className="small muted fr-mid">{tl('Scan it with a phone camera, or send the link. Good for 7 days.')}</p>
    <div translate="no" className="fr-code">{code ? showInvite(code) : '…'}</div>
    <Button variant="primary" icon="share" disabled={!code} onClick={() => shareLink(linkOf(code), tl('Train with me on GYMRAT'), 'GYMRAT')}>{tl('Send the link')}</Button>
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </>
}
function CodeSheet({ onCode, close }) {
  const [text, setText] = useState(''), code = inviteCode(text)
  return <>
    <h3>{tl('Enter an invite')}</h3>
    <TextField value={text} onChange={e => setText(e.target.value)} placeholder="XXXX-XXXX-XXXX" aria-label={tl('Invite link or code')} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
    <div style={{ height: 12 }} /><Button variant="primary" disabled={!code} onClick={() => { close(); onCode(code) }}>{tl('Continue')}</Button>
  </>
}
function Ways() {
  const nav = useNavigate(), onCode = code => nav('/friends?add=' + code, { replace: true })
  const scan = () => sheet(close => <CameraScan importPhoto onImportError={toast} onCancel={close} onFound={found => {
    close()
    const code = inviteCode(found?.value)
    if (code) onCode(code); else toast(tl('That is not a GYMRAT invite.'))
  }} />)
  return <div className="fr-ways"><Button icon="qr" onClick={scan}>{tl('Scan a code')}</Button><Button icon="key" onClick={() => sheet(close => <CodeSheet onCode={onCode} close={close} />)}>{tl('Enter a code')}</Button></div>
}

/* ------------------------------- arriving by an invite ------------------------------- */

function TurnOn() {
  return webauthnOK() ? <><Button variant="primary" icon="cloud" onClick={turnOnSync}>{tl('Turn on sync')}</Button><Button variant="ghost" onClick={otherDevice}>{tl('I already have an account')}</Button></>
    : <><p className="small muted fr-mid">{tl('This browser cannot make an account. Open the link in Safari or Chrome.')}</p><Button variant="ghost" onClick={codeSignIn}>{tl('Enter a sync code')}</Button></>
}
function Invite({ code, user }) {
  const nav = useNavigate()
  const [from, setFrom] = useState(null), [error, setError] = useState(null), [busy, setBusy] = useState(false), [tries, setTries] = useState(0)
  const done = () => nav('/friends', { replace: true })
  useEffect(() => {
    let here = true
    setError(null)
    readInvite(code).then(r => here && setFrom(r)).catch(e => here && setError({ text: why(e), ended: !!e?.data?.code }))
    return () => { here = false }
  }, [code, user?.id, tries])
  const accept = async () => {
    setBusy(true)
    try { const who = await acceptInvite(code); toast(tl('You and {0} are friends now!', who.name)); done() } catch (e) { toast(why(e)); setBusy(false) }
  }
  const settled = error?.text || (from?.self && tl(WHY['invite-own'])) || (from?.friends && tl('You and {0} are friends already.', from.name))
  return <section className="card">
    <h2 className="fr-mid">{error ? tl('Invite') : from ? tl('{0} wants to train with you', from.name) : '…'}</h2>
    {settled ? <><p className="muted fr-mid">{settled}</p>{error && !error.ended && <Button variant="primary" onClick={() => setTries(n => n + 1)}>{tl('Try again')}</Button>}<Button variant="ghost" onClick={done}>{tl('Continue')}</Button></> : <>
      <Seen />
      {user ? <Button variant="primary" icon="people" disabled={!from || busy} onClick={accept}>{tl('Be friends')}</Button> : <>
        <TurnOn />
        {!installed() && <div className="fr-app"><p className="small muted">{tl('GYMRAT already on your home screen? Copy the code, open it there, then Friends, Enter a code.')}</p>
          <Button size="sm" icon="copy" onClick={async () => { if (await copyText(showInvite(code))) toast(tl('Code copied')) }}>{showInvite(code)}</Button></div>}
      </>}
      <Button variant="ghost" className="dim" onClick={done}>{tl('Later')}</Button>
    </>}
  </section>
}

/* ------------------------------- the screens ------------------------------- */

function Board({ board }) {
  const nav = useNavigate(), today = todayISO(), top = Math.max(1, board[0].n)
  return <section className="card">
    <h2>{tl('Workouts this week')}</h2>
    <ol className="fr-board">{board.map(p => {
      const streak = p.card ? streakNow(p.card) : 0
      const row = <><b className={'fr-place p' + (p.n ? p.place : 0)}>{p.place}</b><Face card={p.card} />
        <span className="grow"><b>{p.me ? tl('You') : p.name}</b><span className="fr-bar"><i style={{ width: p.n / top * 100 + '%' }} /></span>
          <span className="small muted">{[streak > 0 && tl('{0} weeks in a row', streak), p.card?.last ? fmtDaysAgo(p.card.last, today) : tl('No workout yet')].filter(Boolean).join(' · ')}</span></span>
        <b className="fr-n">{p.n}</b></>
      return <li key={p.id} className={p.me ? 'me' : ''}>{p.me ? <div>{row}</div> : <button type="button" onClick={() => nav('/friends/' + p.id)}>{row}</button>}</li>
    })}</ol>
  </section>
}

export default function Friends() {
  const user = useStore(s => s.user), board = useBoard(), { list, failed, load } = useFriends()
  const code = inviteCode(new URLSearchParams(useLocation().search).get('add'))
  return <div className="narrow friends">
    <Head title={tl('Friends')} back="/home" />
    {code ? <><Duo unknown /><Invite key={code} code={code} user={user} /></> : !user ? <>
      <Duo unknown />
      <section className="card"><Seen /><p className="small muted fr-mid">{tl('Friends find you through sync, so turn it on first.')}</p><TurnOn /></section>
      <Ways />
    </> : <>
      {board ? <Board board={board} /> : <><Duo unknown />
        {failed ? <section className="card"><p className="muted fr-mid">{why()}</p><Button onClick={() => load(true)}>{tl('Try again')}</Button></section> : list && <section className="card"><Seen /></section>}</>}
      <Button variant="primary" icon="people" onClick={() => sheet(close => <InviteSheet close={close} />)}>{tl('Invite a friend')}</Button>
      <Ways />
    </>}
  </div>
}

const nameOf = e => e.n || (EXIDX[e.id] ? shortName(e) : tl('Exercise'))
function Day({ w, open }) {
  return <details className="card fr-day" open={open}>
    <summary><span className="grow"><b>{w.name || tl('Workout')}</b><span className="small muted">{[fmtDaysAgo(w.d), w.min > 0 && tl('{0} min', w.min), tl('{0} exercises', w.ex.length)].filter(Boolean).join(' · ')}</span></span><Icon name="chevronDown" className="chev" /></summary>
    <ul>{w.ex.map((e, i) => <li key={i}><Thumb ex={EXIDX[e.id] || { id: e.id, n: nameOf(e) }} />
      <div className="grow"><b>{nameOf(e)}{e.pr && <Icon name="trophy" role="img" aria-label={tl('New record')} aria-hidden={undefined} />}</b><div className="fr-sets">{e.sets.map((s, k) => <span key={k}>{s}</span>)}</div></div></li>)}</ul>
  </details>
}

export function FriendPage() {
  const { id } = useParams(), nav = useNavigate()
  const user = useStore(s => s.user), { uid, list, load } = useFriends()
  const friend = user && uid === user.id ? list?.find(f => f.id === id) : null
  const [log, setLog] = useState(null), [failed, setFailed] = useState(false)
  useEffect(() => { load() }, [load])
  useEffect(() => { let here = true; friendLog(id).then(l => here && setLog(l)).catch(() => here && setFailed(true)); return () => { here = false } }, [id])
  const gone = !user || (uid === user.id && list && !friend)
  useEffect(() => { if (gone) nav('/friends', { replace: true }) }, [gone, nav])
  if (!friend) return <div className="narrow friends"><Head title="…" back="/friends" /></div>
  const card = friend.card
  const remove = () => confirmSheet({
    title: tl('Remove {0}?', friend.name), message: tl('You stop seeing each other’s workouts. {0} is not told.', friend.name), confirmText: tl('Remove'), danger: true,
    onConfirm: async () => { try { await removeFriend(id) } catch (e) { toast(why(e)) } },
  })
  return <div className="narrow friends">
    <Head title={friend.name} back="/friends" />
    <section className="fr-stage"><Lifter look={(card || BLANK).look} shape={(card || BLANK).shape} title={friend.name} />
      <div><RankMedal tier={card?.rank?.tier || 'wood'} division={card?.rank?.division} locked={!card?.rank} size={120} show /><b>{card?.rank ? rankName(card.rank) : tl('Not ranked')}</b></div></section>
    {card && <div className="fr-tiles">{[['flame', streakNow(card), 'weeks in a row'], ['trophy', `${card.cups[0]}/${card.cups[1]}`, 'medals']].map(([icon, n, label]) => <div key={label}><Icon name={icon} /><b>{n}</b><span>{tl(label)}</span></div>)}</div>}
    <h4 className="sec">{tl('Workouts')}</h4>
    {failed ? <p className="muted">{why()}</p> : log && (log.length ? log.map((w, i) => <Day key={i} w={w} open={i === 0} />) : <p className="muted">{tl('No workout yet')}</p>)}
    <Button variant="ghost" className="dim" onClick={remove}>{tl('Remove friend')}</Button>
  </div>
}
