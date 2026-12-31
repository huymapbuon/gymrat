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

const toast = m => useUI.getState().toast(m)
const nameOf = e => (EXIDX[e.id] ? exerciseNameFor(EXIDX[e.id]) : (e.n || e.id))

const WRONG = {
  link: 'That is not a web address. It starts with https://',
  share: 'That is a public share link, which opens a copy. Copy the address from the address bar instead.',
  new: 'That address starts a new conversation. Open the one you want first, then copy its address.',
}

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
    if (copySelection(text)) { toast(tl('Copied. Paste it into the conversation.')); return }
    e.preventDefault()
    copy()
  }
  const share = async () => {
    try { await navigator.share({ text }) } catch (e) { if (e?.name !== 'AbortError') copy() }
  }

  return <>
    <h3>{tl('Send to AI')}</h3>
    <p className="muted small" style={{ marginBottom: 14 }}>{tl('Gemini, ChatGPT, Claude or any other. The message holds this workout, your last sessions of the same exercises and a request for feedback.')}</p>
    {chat && !editing ? <>
      <a className="btn primary" href={chat} target="_blank" rel="noopener noreferrer" onClick={copyAndGo}><Icon name="copy" /><span>{tl('Copy and open my conversation')}</span></a>
      <p className="muted small" style={{ margin: '8px 0 4px' }}>{tl('The message is copied for you. In the conversation, paste it and send.')}</p>
      <Button variant="ghost" className="dim" onClick={() => setEditing(true)}>{tl('Change conversation')}</Button>
    </> : <>
      <h4 className="sec">{tl('Always send to the same conversation')}</h4>
      <p className="muted small" style={{ marginBottom: 8 }}>{tl('Open that conversation in a browser (gemini.google.com for Gemini), copy the address from the address bar and paste it here. You only do this once.')}</p>
      <TextField type="url" inputMode="url" autoComplete="off" value={link} placeholder="https://gemini.google.com/app/…" aria-label={tl('Address of the conversation')}
        onChange={e => { setLink(e.target.value); setWrong(null) }} />
      {wrong && <p role="alert" className="small" style={{ color: 'var(--red)', marginTop: 6 }}>{tl(WRONG[wrong])}</p>}
      <div style={{ height: 8 }} />
      <Button variant="primary" disabled={!link.trim() && !st.aiChat} onClick={save}>{t('Save')}</Button>
    </>}
    <div style={{ height: 14 }} />
    {typeof navigator.share === 'function' && <>
      <Button variant="tinted" icon="share" onClick={share}>{tl('Pick an app to share to')}</Button>
      <p className="muted small" style={{ margin: '6px 0 10px' }}>{tl('The app you pick may start a new conversation.')}</p>
    </>}
    <Button icon="copy" onClick={copy}>{tl('Just copy the message')}</Button>
    <details style={{ marginTop: 14 }}>
      <summary className="small muted">{tl('See the message')}</summary>
      <div className="small" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', marginTop: 8 }}>{text}</div>
    </details>
    <h4 className="sec" style={{ marginTop: 18 }}>{tl('Coming soon: AI that reads your log itself')}</h4>
    <p className="muted small">{tl('Connect the app to your AI through MCP and just ask, no more pasting. With Gemini this needs a Google One account with an AI plan, the cheapest one or higher.')}</p>
  </>
}

export const sendToAiSheet = w => useUI.getState().openSheet(() => <SendToAi w={w} />)
