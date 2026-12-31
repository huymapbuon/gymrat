// "Send to AI", on the finish summary and in a past workout's options: the workout and the last
// sessions of the same exercises as one message (lib/send-to-ai.ts). A phone's share sheet picks an
// app, never a conversation in it, so whoever keeps one conversation for training saves its address
// here once; the button then copies the message and opens it. It is pasted and sent by hand: no
// assistant lets a web page do that part.
import { useMemo, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { t, exerciseNameFor } from '../lib/i18n.js'
import { tl } from '../lib/local-build.js'
import { EXIDX } from '../lib/exercises.ts'
import { countsWarmups } from '../lib/history.ts'
import { speedUnitOf } from '../lib/speed.js'
import { copyText, copySelection } from '../lib/clipboard.js'
import { aiChatLink, aiMessage } from '../lib/send-to-ai.ts'
import { Button, TextField } from './ui.jsx'
import Icon from './Icon.jsx'
import copyArt from '../anime/ai/chep.svg?inline'
import pasteArt from '../anime/ai/dan.svg?inline'
import replyArt from '../anime/ai/nhan.svg?inline'
import webArt from '../anime/ai/mo-web.svg?inline'
import addressArt from '../anime/ai/chep-link.svg?inline'
import fieldArt from '../anime/ai/dan-link.svg?inline'
import soonArt from '../anime/ai/doc-nhat-ky.svg?inline'

const toast = m => useUI.getState().toast(m)
const nameOf = e => (EXIDX[e.id] ? exerciseNameFor(EXIDX[e.id]) : (e.n || e.id))

const WRONG = {
  link: 'The address starts with https://',
  share: 'That is a share link. Copy the one in the address bar.',
  new: 'That opens a new chat. Open yours first, then copy.',
}

// Three pictures with a word or two each, in place of a paragraph.
const Steps = ({ of }) => <ol className="ai-steps">{of.map(([art, label]) => <li key={label}><img src={art} alt="" width="160" height="130" />{tl(label)}</li>)}</ol>

function SendToAi({ w }) {
  const st = useStore(s => s.S)
  // Checked again on the way out: a restored backup can hold anything.
  const saved = aiChatLink(st.aiChat || '')
  const chat = 'url' in saved ? saved.url : ''
  const [editing, setEditing] = useState(!chat)
  const [link, setLink] = useState(chat)
  const [wrong, setWrong] = useState(null)
  const text = useMemo(() => aiMessage(st.workouts, w, { unit: st.unit, nameOf, speedUnit: speedUnitOf(st), warmups: countsWarmups(st), state: st }), [st, w])

  const save = () => {
    const got = link.trim() ? aiChatLink(link) : { url: '' }
    if ('error' in got) { setWrong(got.error); return }
    useStore.getState().update(s => { if (got.url) s.aiChat = got.url; else delete s.aiChat })
    setWrong(null)
    setEditing(!got.url)
  }
  const copy = async () => { toast(await copyText(text) ? t('Copied') : t('Could not copy')) }
  // A real link, followed by the tap itself: that is what lets a phone hand it to the assistant's
  // app, and the copy has to be done before the page goes to the background.
  const copyAndGo = e => {
    // Both ways at once: some iPhones say yes to the selection copy and copy nothing.
    navigator.clipboard?.writeText(text).catch(() => {})
    if (copySelection(text)) { toast(tl('Copied. Paste it into the chat.')); return }
    e.preventDefault()
    copy()
  }
  const share = async () => {
    try { await navigator.share({ text }) } catch (e) { if (e?.name !== 'AbortError') copy() }
  }

  return <>
    <h3>{tl('Send to AI')}</h3>
    {chat && !editing ? <>
      <Steps of={[[copyArt, 'Copy'], [pasteArt, 'Paste and send'], [replyArt, 'AI replies']]} />
      <a className="btn primary" href={chat} target="_blank" rel="noopener noreferrer" onClick={copyAndGo}><Icon name="copy" /><span>{tl('Copy and open my chat')}</span></a>
      <Button variant="ghost" className="dim" onClick={() => setEditing(true)}>{tl('Change chat')}</Button>
    </> : <>
      <h4 className="sec">{tl('Save your chat, just once')}</h4>
      <Steps of={[[webArt, 'Open it on the web'], [addressArt, 'Copy the address'], [fieldArt, 'Paste it here']]} />
      <TextField type="url" inputMode="url" autoComplete="off" value={link} placeholder="https://gemini.google.com/app/…" aria-label={tl('Address of the chat')}
        onChange={e => { setLink(e.target.value); setWrong(null) }} />
      {wrong && <p role="alert" className="small" style={{ color: 'var(--red)', marginTop: 6 }}>{tl(WRONG[wrong])}</p>}
      <div style={{ height: 8 }} />
      <Button variant="primary" disabled={!link.trim() && !st.aiChat} onClick={save}>{t('Save')}</Button>
      <div style={{ height: 12 }} />
    </>}
    <div className="ai-other">
      {typeof navigator.share === 'function' && <Button variant="tinted" icon="share" onClick={share}>{tl('Other app')}</Button>}
      <Button variant="tinted" icon="copy" onClick={copy}>{tl('Copy')}</Button>
    </div>
    <details style={{ marginTop: 16 }}>
      <summary className="small muted">{tl('See the message')}</summary>
      <div className="small" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', marginTop: 8 }}>{text}</div>
    </details>
    <div className="ai-soon"><img src={soonArt} alt="" width="320" height="220" />
      <div><b>{tl('Coming soon: AI reads your log')}</b><span className="muted small">{tl('Gemini needs Google One with any AI plan')}</span></div></div>
  </>
}

export const sendToAiSheet = w => useUI.getState().openSheet(() => <SendToAi w={w} />)
