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
// How each pose holds its joints, in degrees, for the arm on the right of the drawing (the other one
// mirrors it): u upper arm, f forearm, l the two legs, t how wide the lats are. s and e are the shoulder
// and the elbow. low is where the arms pass while the body turns. The side poses count from themselves.
const RIG = [
  { view: 'front', s: [88, 165], e: [188, 168], u: 2, f: -107, l: [-6, 1], t: 1, low: { u: 70, f: 55 } },
  { view: 'front', s: [90, 160], e: [166, 262], u: 53, f: 152, l: [0, 0], t: 1.12, low: { u: 66, f: 118 } },
  { view: 'left', s: [34, 165], e: [70, 280], u: 0, f: 0, l: [0, 0], t: 1, low: { u: -6, f: -62, x: 1 } },
  { view: 'back', s: [88, 165], e: [188, 168], u: 2, f: -107, l: [-5, -1], t: 1, low: { u: 70, f: 55 } },
  { view: 'back', s: [90, 160], e: [166, 262], u: 53, f: 152, l: [0, 0], t: 1.12, low: { u: 66, f: 118 } },
  { view: 'left', s: [32, 165], e: [72, 268], u: 0, f: 0, l: [0, 0], t: 1, low: { u: 22, f: 45 } },
  { view: 'front', s: [84, 158], e: [118, 32], u: -75, f: -193, l: [-10, 0], t: 1, low: { u: 70, f: 50 } },
]
const HIP = [35, 372], FLOOR = 650
const mix = (a, b, q) => a + (b - a) * q
const between = (a, b, q) => ({ u: mix(a.u, b.u, q), f: mix(a.f, b.f, q), l: [0, 1].map(i => mix(a.l[i], b.l[i], q)), t: mix(a.t, b.t, q), x: mix(a.x || 0, b.x || 0, q) })
const low = r => ({ ...r, ...r.low })
// Speeds up, then runs a little past the pose and settles in it.
const away = q => q * q
const settle = q => 1 + 2 * (q - 1) ** 3 + (q - 1) ** 2

const stage = document.querySelector('.stage'), men = [...document.querySelectorAll('.man')]
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
let figures, pose = 0, turn, frame

/** Draws pose n with its joints as in `to`; wide and tall squeeze the whole figure, near shortens the forearm. */
function draw(n, to, wide = 1, tall = 1, near = 1) {
  const r = RIG[n]
  for (const g of figures) g.forEach((fig, i) => {
    fig.style.display = i === n ? '' : 'none'
    if (i !== n) return
    fig.setAttribute('transform', `translate(0 ${FLOOR}) scale(${wide} ${tall}) translate(0 ${-FLOOR})`)
    for (const el of fig.joints) {
      const j = el.dataset.j[0], k = el.dataset.j.endsWith('-1') ? -1 : 1
      const spin = (a, [x, y], more = '') => `translate(${k * x} ${y}) rotate(${k * a}) ${more} translate(${-k * x} ${-y})`
      el.setAttribute('transform',
        j === 'u' ? spin(to.u - r.u, r.s)
          : j === 'f' ? spin(to.f - to.u - r.f + r.u, r.e, `rotate(${k * r.f}) scale(${near} 1) rotate(${-k * r.f})`)
            : j === 'l' ? spin(to.l[k > 0 ? 0 : 1] - r.l[k > 0 ? 0 : 1], HIP)
              : j === 't' ? `scale(${to.t / r.t} 1)`
                : `translate(${46 * to.x} ${12 * to.x})`)
    }
  })
}
/** From pose a to pose b: the arms alone when both face the same way, else with a turn in between. */
function move(a, b) {
  cancelAnimationFrame(frame)
  if (still) return draw(b, RIG[b])
  const from = RIG[a], to = RIG[b], turning = from.view !== to.view, half = 0.42, start = performance.now()
  const step = now => {
    const q = Math.min(1, Math.max(0, (now - start) / (turning ? 900 : 820)))
    const first = q < half, p = first ? away(q / half) : settle((q - half) / (1 - half)), dip = 1 - 0.03 * Math.sin(Math.PI * q)
    if (a === b) draw(b, between(low(to), to, settle(q)))
    else if (!turning) draw(first ? a : b, between(from, to, first ? p / 2 : 0.5 + p / 2), 1, dip, 1 - 0.55 * Math.sin(Math.PI * q) ** 2)
    else if (first) draw(a, between(from, low(from), p), 1 - 0.36 * p, dip)
    else draw(b, between(low(to), to, p), mix(to.view === 'left' ? 0.84 : 0.64, 1, p), dip)
    if (q < 1) frame = requestAnimationFrame(step)
  }
  step(start)
}
function hit(n) {
  move(pose, n)
  pose = n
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
function begin() {
  if (!left) return
  hit(pose)
  if (!still) turn = setInterval(next, 1700)
}
// The picture in the page is the first pose; the drawing with joints takes its place and then moves.
fetch('bay-dang.svg').then(r => r.ok ? r.text() : Promise.reject(r.status)).then(text => {
  const all = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement
  figures = men.map((man, i) => {
    const svg = all.cloneNode(false)
    svg.append(...all.querySelectorAll(`[data-p^=${'ab'[i]}]`))
    man.querySelector('img').replaceWith(document.importNode(svg, true))
    return [...man.querySelectorAll('[data-p]')].map(g => Object.assign(g, { joints: g.querySelectorAll('[data-j]') }))
  })
  draw(0, still ? RIG[0] : low(RIG[0]))
  POSES.forEach(([name], i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = i + 1
    b.setAttribute('aria-label', name)
    b.addEventListener('click', () => { clearInterval(turn); left = 0; hit(i) })
    $('pips').append(b)
  })
  if ($('boot')) addEventListener('intro-done', begin, { once: true })
  else begin()
}).catch(() => {})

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
