// First open (lib/welcome.ts): straight into the app, no sign-up, and what sync is in three
// pictures for whoever trains with two devices. Then the body numbers, which can wait too. Sync itself stays in Settings → Your data.
import { webauthnOK } from '../lib/api.js'
import { tl } from '../lib/local-build.js'
import { codeSignIn, otherDevice, turnOnSync } from './CloudSync.jsx'
import { BodyForm } from './BodyNumbers.jsx'
import { Button } from './ui.jsx'
import scanArt from '../anime/chao/quet.svg?inline'
import cloudArt from '../anime/chao/len-may.svg?inline'
import otherArt from '../anime/chao/may-kia.svg?inline'

export default function Welcome({ step, onStart, onDone }) {
  if (step === 'body') return <div className="hello">
    <h1>{tl('Your numbers')}</h1>
    <BodyForm onDone={onDone} later={tl('Later')} />
  </div>
  return <div className="hello">
    <div className="hello-art"><img src={import.meta.env.BASE_URL + 'icon-512.png'} alt="GYMRAT" /></div>
    <h1>{tl('No sign-up. Just train.')}</h1>
    <Button variant="primary" onClick={onStart}>{tl('Start training')}</Button>
    {webauthnOK() ? <section className="card">
      <h2>{tl('Phone and computer, one log')}</h2>
      <ol className="ai-steps">
        <li><img src={scanArt} alt="" />{tl('Face ID or fingerprint')}</li>
        <li><img src={cloudArt} alt="" />{tl('Workouts go up')}</li>
        <li><img src={otherArt} alt="" />{tl('The other device has them')}</li>
      </ol>
      <Button variant="tinted" icon="fingerprint" onClick={turnOnSync}>{tl('Turn on sync')}</Button>
      <Button variant="ghost" onClick={otherDevice}>{tl('Already on, on my other device')}</Button>
      <p className="dim small">{tl('You can also do this later in Settings. Once on, your log is kept on the GYMRAT server too.')}</p>
    </section> : <Button variant="ghost" onClick={codeSignIn}>{tl('Already on, on my other device')}</Button>}
  </div>
}
