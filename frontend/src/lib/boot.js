import { registerPlugin } from '@capacitor/core'

// The boot screen in index.html: markup and CSS only, so the web image's CSP needs no new hash.
// It goes once the app can draw, or on a script error before that, so it never lifts forever.
// Never mid-move: the two lifters first hit their poses, flame up and glint (1.4 s). After that
// only the flame and the glint go on, and it can go at any moment. It leaves through the glint,
// which opens onto the app (boot-door in index.html).
const BUILT_MS = 1400, LEAVE_MS = 520

export function bootWait(t, reduced) {
  return reduced || !Number.isFinite(t) ? 0 : Math.max(0, BUILT_MS - t)
}

export function hideBoot(e) {
  const b = document.getElementById('boot')
  if (!b || b.dataset.leaving) return
  b.dataset.leaving = '1'
  let wait = 0
  if (!(e instanceof Event)) {
    try {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      // The flame burns from the first paint until the end, so its clock is the screen's age.
      wait = bootWait(Number(b.querySelector('.boot-fl')?.getAnimations?.()[0]?.currentTime), reduced)
    } catch { wait = 0 }
  }
  setTimeout(() => {
    b.className = 'out'
    setTimeout(() => b.remove(), LEAVE_MS)
  }, wait)
}

// The phone's own launch screen stays up until the page has painted the boot screen, so the
// WebView starting up never shows as seconds of plain black (capacitor.config.json SplashScreen
// also drops it by itself after 8 s, should this never run).
export function handOverFromLaunchScreen() {
  try {
    if (!window.Capacitor?.isNativePlatform?.()) return
    registerPlugin('SplashScreen').hide({ fadeOutDuration: 180 }).catch(() => {})
  } catch { /* no plugin in this build: the launch screen goes on its own */ }
}
