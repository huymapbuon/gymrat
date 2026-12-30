// The guide's tabs, the copy button, the install button Chrome offers, and the note for people who
// opened the link inside Zalo or Messenger. Without this script both guides are simply shown.
const $ = id => document.getElementById(id)
const ua = navigator.userAgent
const android = /Android/i.test(ua)
const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)

const tabs = [$('tab-ios'), $('tab-android')]
function pick(tab, focus) {
  for (const t of tabs) {
    const on = t === tab
    t.setAttribute('aria-selected', on)
    t.tabIndex = on ? 0 : -1
    $(t.getAttribute('aria-controls')).hidden = !on
  }
  if (focus) tab.focus()
}
document.documentElement.classList.add('js')
for (const t of tabs) {
  t.addEventListener('click', () => pick(t))
  t.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') pick(tabs[t === tabs[0] ? 1 : 0], true)
  })
}
pick(android ? tabs[1] : tabs[0])

const inApp = [[/Zalo/i, 'Zalo'], [/Messenger|MessengerForiOS|Orca-Android/i, 'Messenger'], [/FBAN|FBAV/, 'Facebook'], [/Instagram/, 'Instagram'], [/TikTok|musical_ly|BytedanceWebview/i, 'TikTok']].find(([re]) => re.test(ua))
if (inApp) {
  $('inapp-name').textContent = inApp[1]
  if (ios || android) $('inapp-browser').textContent = ios ? 'Safari' : 'Chrome'
  $('inapp').hidden = false
}

let timer
function toast(text) {
  $('toast').textContent = text
  $('toast').classList.add('on')
  clearTimeout(timer)
  timer = setTimeout(() => $('toast').classList.remove('on'), 4000)
}
const link = location.origin + location.pathname
for (const b of document.querySelectorAll('[data-copy]')) b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(link); toast('Đã sao chép link') } catch { toast('Không sao chép được. Link là ' + link) }
})

let offer
addEventListener('beforeinstallprompt', e => {
  e.preventDefault()
  offer = e
  $('direct').hidden = false
})
$('direct-btn').addEventListener('click', () => {
  if (!offer) return
  offer.prompt()
  offer = null
  $('direct').hidden = true
})
addEventListener('appinstalled', () => toast('Đã cài. Mở GYMRAT từ icon mới nhé.'))
