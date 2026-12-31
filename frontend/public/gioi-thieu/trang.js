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

// The seven mandatory poses in the order judges call them (IFBB men's bodybuilding rules).
const POSES = [
  ['Front double biceps', 'Chuột đâu? Đưa đây coi.'],
  ['Front lat spread', 'Bung xô ra. Tủ lạnh hai cánh đâu?'],
  ['Side chest', 'Ngực lên! Thở để lát nữa.'],
  ['Back double biceps', 'Quay lưng lại, khỏi chào.'],
  ['Rear lat spread', 'Lưng này đậu xe được.'],
  ['Side triceps', 'Tay sau thật hay tay áo rộng?'],
  ['Abdominals and thighs', 'Siết bụng! Trà sữa tính sau.'],
]
const stage = document.querySelector('.stage'), men = [...document.querySelectorAll('.man')]
let pose = 0, turn
function hit(n) {
  pose = n
  for (const m of men) [...m.querySelectorAll('img')].forEach((g, i) => g.classList.toggle('on', i === n))
  for (const [i, b] of [...$('pips').children].entries()) b.setAttribute('aria-pressed', i === n)
  $('call').firstElementChild.textContent = POSES[n][0]
  $('call').lastElementChild.textContent = POSES[n][1]
  stage.classList.remove('hit')
  void stage.offsetWidth
  stage.classList.add('hit')
}
// Two rounds, then they hold the first pose. A tap on a number stops them on that one.
let left = 14
const next = () => { hit((pose + 1) % 7); if (--left <= 0) clearInterval(turn) }
POSES.forEach(([name], i) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.textContent = i + 1
  b.setAttribute('aria-label', name)
  b.addEventListener('click', () => { clearInterval(turn); left = 0; hit(i) })
  $('pips').append(b)
})
$('pips').firstChild.setAttribute('aria-pressed', true)
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
function pose1() { if (!left) return; hit(pose); if (!still) turn = setInterval(next, 2300) }
if ($('boot')) addEventListener('intro-done', pose1, { once: true })
else pose1()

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
