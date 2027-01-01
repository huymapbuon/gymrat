// Sync in this fork's static build (Settings → Your data), against cloudflare/dong-bo. Optional:
// the app works the same without it. The passkey makes and opens the account; the sync code opens
// it where that passkey cannot be used (another make of phone, another address of the app).
import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { api, bio, createPasskey, passkeyAssertion, passkeyError, setRemoteAuth, webauthnOK } from '../lib/api.js'
import { SYNC_URL, tl } from '../lib/local-build.js'
import { cloudToken } from '../lib/cloud-token.ts'
import { copyText } from '../lib/clipboard.js'
import { fmtAgo, fmtDate } from '../lib/format.ts'
import { t } from '../lib/i18n.js'
import { askAddDeviceData, confirmSheet } from '../sheets.jsx'
import { confirmBackupImport } from './backup-restore.js'
import { connectionView, syncNowWithToast, useOnline, KeptChangesRows } from './ServerSync.jsx'
import { Section, Row, Button, TextField } from './ui.jsx'

const toast = m => useUI.getState().toast(m)
const post = (path, body = {}) => api(path, { method: 'POST', body: JSON.stringify(body) })
// Requests before there is a session (or with one the server ended) still go to the sync server.
const ready = () => setRemoteAuth(SYNC_URL, cloudToken())
const calledOff = e => e?.name === 'NotAllowedError' || e?.name === 'AbortError'

function why(e, fallback) {
  if (e?.data?.code === 'code-invalid') return tl('That code is not right. Check it on your other device.')
  if (e?.data?.code === 'full') return tl('No new accounts can be made right now. Try again tomorrow.')
  if (e instanceof TypeError || e?.code === 'timeout') return tl('Could not reach the server. Try again when you are online.')
  return passkeyError(e, fallback)
}

async function register(name) {
  ready()
  const { cid, options } = await post('/api/register/options', { name })
  return post('/api/register/verify', { cid, credential: await createPasskey(options) })
}
async function join(session) {
  await useStore.getState().joinCloud(session, askAddDeviceData)
  toast(tl('Sync is on'))
}

function CodeSignIn({ close }) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const go = async () => {
    setBusy(true)
    try {
      ready()
      const session = await post('/api/login/code', { code })
      close()
      await join(session)
    } catch (e) { toast(why(e, t('Sign-in failed'))) } finally { setBusy(false) }
  }
  return <>
    <h3>{tl('Enter a sync code')}</h3>
    <div className="muted small" style={{ marginBottom: 14 }}>{tl('On your first device: Settings, your name at the top, Sync code.')}</div>
    <TextField value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" maxLength={40}
      aria-label={tl('Sync code')} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
    <div style={{ height: 12 }} /><Button variant="primary" disabled={busy || !code.trim()} onClick={go}>{tl('Sign in')}</Button>
  </>
}
export const codeSignIn = () => useUI.getState().openSheet(close => <CodeSignIn close={close} />)

/** Also what "Sign in" does once the server has ended this device's session. */
export async function cloudSignIn() {
  if (!webauthnOK()) return codeSignIn()
  try {
    ready()
    await join(await post('/api/login/verify', await passkeyAssertion()))
  } catch (e) { if (!calledOff(e)) toast(why(e, t('Sign-in failed'))) }
}

function TurnOn({ close }) {
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const go = async () => {
    setBusy(true)
    try {
      const session = await register(name.trim())
      close()
      await join(session)
    } catch (e) { if (!calledOff(e)) toast(why(e, tl('Could not turn sync on.'))) } finally { setBusy(false) }
  }
  return <>
    <h3>{tl('Turn on sync')}</h3>
    <div className="muted small" style={{ marginBottom: 14 }}>{tl('Pick a name, then confirm with {0}. What is on this device goes into the account.', bio())}</div>
    <TextField value={name} onChange={e => setName(e.target.value)} placeholder={t('Your name')} aria-label={t('Your name')} maxLength={40} />
    <div style={{ height: 12 }} /><Button variant="primary" disabled={busy || !name.trim()} onClick={go}>{tl('Turn on sync')}</Button>
  </>
}

export const turnOnSync = () => useUI.getState().openSheet(close => <TurnOn close={close} />)

/** Sync is already on elsewhere: the passkey, or the code where that passkey cannot reach. */
export const otherDevice = () => useUI.getState().openSheet(close => <>
  <h3>{tl('Already on, on my other device')}</h3>
  <div className="sect-b">
    <Row icon="fingerprint" iconTint="var(--blue)" title={tl('Sign in with {0}', bio())} accessory="chevron" onClick={() => { close(); cloudSignIn() }} />
    <Row icon="key" iconTint="var(--orange)" title={tl('Enter a sync code')} subtitle={tl('When {0} does not work on this device.', bio())} accessory="chevron" onClick={() => { close(); codeSignIn() }} />
  </div>
</>)

function CodeSheet() {
  const [st, setSt] = useState(null)
  useEffect(() => { api('/api/account/code').then(setSt).catch(e => toast(why(e, t('Something went wrong. Try again.')))) }, [])
  const renew = () => confirmSheet({
    title: tl('Make a new code'), message: tl('The old code stops working and your other devices have to sign in again.'), confirmText: tl('Make a new code'),
    onConfirm: async () => {
      try { const { code } = await post('/api/account/code'); setSt(s => ({ ...s, code })) } catch (e) { toast(why(e, t('Something went wrong. Try again.'))) }
    },
  })
  const addPasskey = async () => {
    try {
      const { cid, options } = await post('/api/account/passkeys/options')
      await post('/api/account/passkeys/verify', { cid, credential: await createPasskey(options) })
      setSt(s => ({ ...s, passkey: true }))
      toast(tl('Done'))
    } catch (e) { if (!calledOff(e)) toast(why(e, t('Something went wrong. Try again.'))) }
  }
  return <>
    <h3>{tl('Sync code')}</h3>
    <div className="muted small" style={{ marginBottom: 14 }}>{tl('Anyone with this code can open your account. Keep it like a password.')}</div>
    <div translate="no" style={{ fontWeight: 700, fontSize: 19, letterSpacing: '.04em', textAlign: 'center', minHeight: 28, marginBottom: 14 }}>{st?.code || '…'}</div>
    <Button variant="primary" disabled={!st} onClick={async () => { if (await copyText(st.code)) toast(tl('Code copied')) }}>{tl('Copy code')}</Button>
    {st && !st.passkey && webauthnOK() && <><div style={{ height: 8 }} /><Button onClick={addPasskey}>{tl('Use {0} on this device next time', bio())}</Button></>}
    <div style={{ height: 8 }} /><Button variant="ghost" disabled={!st} onClick={renew}>{tl('Make a new code')}</Button>
  </>
}

function Backups({ close }) {
  const [list, setList] = useState(null)
  useEffect(() => { api('/api/snapshots').then(r => setList(r.snapshots)).catch(e => { close(); toast(why(e, t('Something went wrong. Try again.'))) }) }, [])
  const restore = async id => {
    try {
      const { state } = await api('/api/snapshot?id=' + id)
      close()
      await confirmBackupImport({ state, files: [] })
    } catch (e) { toast(why(e, t('Something went wrong. Try again.'))) }
  }
  return <>
    <h3>{tl('Backups')}</h3>
    {list && !list.length && <div className="muted small">{tl('No backup yet. The first one is made on the next Tuesday or Friday evening.')}</div>}
    <div className="sect-b">{(list || []).map(s => <Row key={s.id} icon="history" iconTint="var(--teal)" title={fmtDate(new Date(s.at).toLocaleDateString('en-CA'), true)}
      subtitle={tl('{0} workouts', s.workouts)} accessory="chevron" onClick={() => restore(s.id)} />)}</div>
  </>
}

export default function CloudSync() {
  const user = useStore(s => s.user)
  const sync = useStore(s => s.sync)
  const online = useOnline()
  const open = Sheet => useUI.getState().openSheet(close => <Sheet close={close} />)
  if (!user) return <Section title={tl('Sync between devices')} footer={tl('Off by default. Turned on, your phone and computer share one training log, and a copy is kept every Tuesday and Friday.')}>
    {webauthnOK() && <>
      <Row icon="cloud" iconTint="var(--acc)" title={tl('Turn on sync')} subtitle={tl('First device: make an account with {0}.', bio())} accessory="chevron" onClick={turnOnSync} />
      <Row icon="fingerprint" iconTint="var(--blue)" title={tl('I already have an account')} subtitle={tl('Second device: sign in with {0}.', bio())} accessory="chevron" onClick={cloudSignIn} />
    </>}
    <Row icon="key" iconTint="var(--orange)" title={tl('Enter a sync code')} subtitle={tl('When {0} does not work on this device.', bio())} accessory="chevron" onClick={codeSignIn} />
    <KeptChangesRows />
  </Section>
  const view = connectionView(sync, { online })
  const leave = (forget, done) => async () => {
    try { await useStore.getState().leaveCloud({ forget }); toast(done) } catch (e) { toast(why(e, t('Something went wrong. Try again.'))) }
  }
  return <Section title={tl('Sync between devices')} footer={tl('Photos and videos you add stay on the device they were added on.')}>
    <Row icon={view.icon} iconTint={view.tone === 'ok' ? 'var(--green)' : view.tone === 'bad' ? 'var(--red)' : 'var(--orange)'} title={view.line}
      subtitle={t('Signed in as {0}', user.name) + (sync.lastSynced ? ' · ' + t('Last synced: {0}', fmtAgo(sync.lastSynced)) : '')} />
    {sync.status === 'auth' && <>
      <Row icon="fingerprint" iconTint="var(--blue)" title={tl('Sign in')} accessory="chevron" onClick={cloudSignIn} />
      <Row icon="key" iconTint="var(--orange)" title={tl('Enter a sync code')} accessory="chevron" onClick={codeSignIn} />
    </>}
    <Row icon="reset" iconTint="var(--acc)" title={t('Sync now')} onClick={syncNowWithToast} />
    <Row icon="key" iconTint="var(--orange)" title={tl('Sync code')} subtitle={tl('Opens your account on a device without your passkey')} accessory="chevron" onClick={() => open(CodeSheet)} />
    <Row icon="history" iconTint="var(--teal)" title={tl('Backups')} subtitle={tl('Every Tuesday and Friday, the last 8 are kept')} accessory="chevron" onClick={() => open(Backups)} />
    <KeptChangesRows />
    <Row icon="signOut" iconTint="var(--red)" title={tl('Turn off sync on this device')} danger onClick={() => confirmSheet({
      title: tl('Turn off sync?'), message: tl('This device keeps its data and stops syncing. Your account stays on the server.'), confirmText: tl('Turn off'),
      onConfirm: leave(false, tl('Sync is off. Your data is still here.')),
    })} />
    <Row icon="trash" iconTint="var(--red)" title={tl('Delete sync account')} danger onClick={() => confirmSheet({
      title: tl('Delete sync account'), message: tl('Removes the account, its synced copy and its backups from the server. This device keeps its data.'), confirmText: tl('Delete sync account'), danger: true,
      onConfirm: leave(true, tl('Account deleted. Your data is still on this device.')),
    })} />
  </Section>
}
