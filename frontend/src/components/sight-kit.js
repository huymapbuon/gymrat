// The brushes the sights of Viet Nam are drawn with (sight-art.js). Every one returns SVG as text, so a
// drawing stays a line or two; coordinates run from -80 to 80 in the round window of a medal.
export const K = '#1b1230'
const f1 = n => Math.round(n * 10) / 10
export const p = (d, f, w = 2.2) => `<path d="${d}" fill="${f}"${w ? ` stroke="${K}" stroke-width="${w}"` : ''}/>`
export const l = (d, c = K, w = 1.8, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${o}/>`
export const r = (x, y, w, h, f, s = 2.2) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${f}"${s ? ` stroke="${K}" stroke-width="${s}"` : ''}/>`
export const c = (x, y, q, f, s = 2.2) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(q)}" fill="${f}"${s ? ` stroke="${K}" stroke-width="${s}"` : ''}/>`
export const e = (x, y, a, b, f, s = 2.2) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(a)}" ry="${f1(b)}" fill="${f}"${s ? ` stroke="${K}" stroke-width="${s}"` : ''}/>`
/** The side away from the sun. */
export const sh = (d, o = .22) => `<path d="${d}" fill="${K}" opacity="${o}"/>`
export const g = (t, s) => `<g transform="${t}">${s}</g>`
export const at = (x, y, k, s) => g(`translate(${x} ${y}) scale(${k})`, s)
/** A thing and its mirror image. */
export const two = s => s + g('scale(-1 1)', s)
export const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
export const row = (xs, fn) => xs.map(fn).join('')

export const DAY = ['#3a97e6', '#8fd0f7', '#e6f6ff'], DAWN = ['#f98a6a', '#ffc08a', '#fff0cf'], DUSK = ['#3b2a78', '#c0568f', '#ffb277'], NIGHT = ['#0d1238', '#23306f', '#4b5aa8'], HAZE = ['#9fc3d9', '#cfe1e8', '#f1f4ec']
export const cloud = (x, y, k = 1, f = '#fff') => at(x, y, k, `<path d="M-24 8A9 9 0 0 1 -18 -8A14 14 0 0 1 8 -12A11 11 0 0 1 22 8Z" fill="${f}" opacity=".92"/>`)
/** `@` is the drawing's own id: two pictures on one page must not share a gradient. */
export const sky = ([a, b, d], clouds = [[-46, -44, .8], [50, -32, .6]]) => `<linearGradient id="@" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset=".85" stop-color="${d}"/></linearGradient><rect x="-80" y="-80" width="160" height="160" fill="url(#@)"/>` + row(clouds, v => cloud(...v))
export const sun = (x, y, q = 11, f = '#fff3b0') => c(x, y, q * 1.6, f, 0).replace('/>', ' opacity=".35"/>') + c(x, y, q, f, 0)
export const ground = (y, f, w = 2.2) => p(`M-84 ${y}Q0 ${y - 7} 84 ${y}V84H-84Z`, f, w)
export const far = (y, f = '#7fa8c9', w = 0) => p(`M-84 ${y}Q-66 ${y - 22} -50 ${y - 8}Q-34 ${y - 30} -14 ${y - 10}Q6 ${y - 24} 22 ${y - 9}Q44 ${y - 34} 62 ${y - 12}Q74 ${y - 20} 84 ${y - 8}V84H-84Z`, f, w)
export const water = (y, f = '#2f9ccc', hi = '#bfeaff') => `<rect x="-84" y="${y}" width="168" height="90" fill="${f}"/>` + l(`M-84 ${y}H84`, K, 1.6) + rep(5, i => l(`M${-64 + i * 27} ${y + 7 + (i * 7) % 15}h${12 + (i % 3) * 5}`, hi, 1.8))
export const tree = (x, y, k = 1, f = '#3f9b4b') => at(x, y, k, p('M-2 2V-10H2V2Z', '#6b4428', 1.6) + p('M-14 -10A9 9 0 0 1 -12 -24A11 11 0 0 1 8 -29A10 10 0 0 1 14 -12A8 8 0 0 1 2 -8A9 9 0 0 1 -14 -10Z', f, 2) + l('M-8 -20Q-4 -26 2 -25', '#bff08a', 2.2))
export const trees = (y, xs, k = 1, f) => row(xs, (x, i) => tree(x, y + (i % 2) * 3, k * (1 + (i % 3) * .14), f))
export const pine = (x, y, k = 1, f = '#1f7a4a') => at(x, y, k, p('M-1.5 2V-8H1.5V2Z', '#6b4428', 1.4) + p('M-10 -5L-5 -14H-8L-3 -23H-5L0 -34L5 -23H3L8 -14H5L10 -5Z', f, 1.8))
export const palm = (x, y, k = 1) => at(x, y, k, l('M0 0Q3 -16 -1 -34', K, 5) + l('M0 0Q3 -16 -1 -34', '#a9784a', 2.8) + row([-64, -24, 18, 62, 118, -118], a => g(`translate(-1 -34) rotate(${a})`, p('M0 0Q9 -8 21 0Q11 0 0 4Z', '#37a052', 1.5))))
export const bush = (xs, y, f = '#4fae55', q = 6) => row(xs, x => c(x, y, q, f, 1.8))
/** The red flag with its star, on a pole from (x, y) up. */
export const flag = (x, y, h, k = 1) => l(`M${x} ${y}V${y - h}`, K, 2.6) + at(x, y - h, k, p('M0 0Q7 -4 13 -1T25 -2V13Q19 16 13 14T0 15Z', '#e3242b', 1.6) + '<path d="M12.500 1.500L14 5.500H18L15 8L16 12L12.500 9.700L9 12L10 8L7 5.500H11Z" fill="#ffe14a"/>')
export const arch = (x, y, w, h, f = '#2a1c33', s = 1.8) => p(`M${f1(x - w)} ${f1(y)}V${f1(y - h + w)}A${w} ${w} 0 0 1 ${f1(x + w)} ${f1(y - h + w)}V${f1(y)}Z`, f, s)
/** Rows of windows. */
export const wins = (x, y, nx, ny, dx, dy, w, h, f) => `<path d="${rep(nx, i => rep(ny, j => `M${f1(x + i * dx)} ${f1(y + j * dy)}h${w}v${h}h${-w}z`))}" fill="${f}"/>`
/** A temple roof with turned-up corners: its eaves `w` to each side of (x, y), `h` high, the ridge `q` of its width. */
export const roof = (x, y, w, h, f, { q = .55, lift = Math.min(6, h * .45), n = 7, gold = '' } = {}) => {
  const t = Array.from({ length: n }, (_, i) => (i + 1) / (n + 1) * 2 - 1)
  return p(`M${f1(x - w)} ${f1(y - lift)}Q${f1(x - w * .88)} ${f1(y + .5)} ${f1(x - w * .72)} ${f1(y)}H${f1(x + w * .72)}Q${f1(x + w * .88)} ${f1(y + .5)} ${f1(x + w)} ${f1(y - lift)}Q${f1(x + w * (q + .12))} ${f1(y - h * .5)} ${f1(x + w * q)} ${f1(y - h)}H${f1(x - w * q)}Q${f1(x - w * (q + .12))} ${f1(y - h * .5)} ${f1(x - w)} ${f1(y - lift)}Z`, f)
    + l(t.map(v => `M${f1(x + v * w * q)} ${f1(y - h)}L${f1(x + v * w * .8)} ${f1(y - 1)}`).join(''), K, .9, ' opacity=".45"')
    + l(`M${f1(x - w * q)} ${f1(y - h)}H${f1(x + w * q)}`, gold || K, gold ? 3 : 3.2)
}
/** What stands under a roof: a back wall with columns in front. */
export const hall = (x, y, w, h, n, back, col) => r(x - w, y - h, 2 * w, h, back) + rep(n, i => r(x - w + i * (2 * w - 3.4) / (n - 1), y - h, 3.4, h, col, 1.3))
export const steps = (x, y, w, n, f = '#d9d2c4') => rep(n, i => r(x - w + i * 2, y - (i + 1) * 3, 2 * (w - i * 2), 3, f, 1.2))
/** A pagoda tower of `n` storeys, each narrower by `k`. */
export const pagoda = (x, y, w, n, th, wall, tile, k = .9, door = '#3a2030') => rep(n, i => {
  const q = w * k ** i, b = y - i * th
  return r(x - q * .68, b - th, q * 1.36, th, wall, 1.8) + arch(x, b - 1, q * .2, th * .55, door, 1) + roof(x, b - th + 2, q, th * .42, tile, { n: 4, q: .62 })
}) + l(`M${x} ${f1(y - n * th)}v${f1(-th * .9)}`, K, 3.4) + l(`M${x} ${f1(y - n * th)}v${f1(-th * .8)}`, '#ffd24a', 1.6)
/** A Cham tower in brick: a body with a false door, then ever smaller storeys with a stone at each corner. */
export const cham = (x, y, w, h, f = '#c0703f', n = 4) => {
  const b = h * .5, t = (h - b) / (n + .6)
  return r(x - w, y - b, 2 * w, b, f) + l([-.55, .55].map(v => `M${f1(x + v * w)} ${f1(y - b)}V${y}`).join('') + `M${f1(x - w)} ${f1(y - b * .82)}H${f1(x + w)}M${f1(x - w)} ${f1(y - b * .1)}H${f1(x + w)}`, '#7d3f22', 1.6)
    + rep(n, i => { const q = w * (1 - (i + .15) / (n + .9)), z = y - b - i * t; return r(x - q * 1.12, z - 2.4, q * 2.24, 2.6, '#dc9560', 1.3) + r(x - q * .94, z - t, q * 1.88, t - 2, f, 1.6) + row([-1, 1], s => p(`M${f1(x + s * q * 1.06 - 1.6)} ${f1(z - 2)}l1.6 ${f1(-t * .7)}l1.6 ${f1(t * .7)}Z`, '#dc9560', 1)) + arch(x, z - 2, q * .24, t * .6, '#6e3219', 1) })
    + p(`M${f1(x - w * .24)} ${f1(y - b - n * t)}Q${x} ${f1(y - h - 3)} ${f1(x + w * .24)} ${f1(y - b - n * t)}Z`, '#dc9560', 1.6)
    + p(`M${f1(x - w * .42)} ${y}V${f1(y - b * .5)}Q${x} ${f1(y - b * 1.05)} ${f1(x + w * .42)} ${f1(y - b * .5)}V${y}Z`, '#dc9560', 1.6) + arch(x, y, w * .22, b * .52, '#3a1a12', 1.2)
    + sh(`M${f1(x + w * .55)} ${y}V${f1(y - b)}L${f1(x + w * .2)} ${f1(y - h)}L${f1(x + w)} ${f1(y - b)}V${y}Z`, .2)
}
/** A seated Buddha on a lotus. */
export const buddha = (x, y, k, f = '#f4f1e8', d = '#c9c3b2') => at(x, y, k, p('M-20 0Q-24 -5 -18 -7H18Q24 -5 20 0Z', f, 1.8) + l('M-14 0Q-14 -5 -10 -7M-5 0V-7M5 0V-7M14 0Q14 -5 10 -7', K, 1) + p('M-19 -7Q-21 -14 -11 -16Q-13 -32 -5 -35H5Q13 -32 11 -16Q21 -14 19 -7Z', f, 2) + p('M4 -34Q12 -31 10 -16Q19 -14 18 -8H6Q9 -20 4 -34Z', d, 0) + l('M-11 -16Q0 -9 11 -16M-6 -34Q0 -22 8 -18M-8 -12Q0 -8 8 -12', K, 1.1) + p('M-6 -42Q-6 -50 0 -50T6 -42Q5 -35 0 -35T-6 -42Z', f, 1.8) + p('M-5.500 -46Q0 -51 5.500 -46Q4 -53 0 -53.500T-5.500 -46Z', d, 1.3) + l('M-3 -42H-1M1 -42H3M-1.500 -38.500H1.500', K, .9))
/** A standing Lady Buddha in a long robe, from the feet up. */
export const lady = (x, y, k, f = '#f4f1e8', d = '#c9c3b2') => at(x, y, k, p('M-9 0Q-7 -22 -9 -38Q-8 -47 0 -48Q8 -47 9 -38Q7 -22 9 0Z', f, 2) + p('M3 -47Q9 -45 8.500 -36Q6.500 -20 8.500 0H3Q6 -24 3 -47Z', d, 0) + l('M-4 -2Q-3 -18 -5 -30M1 -2Q2 -16 0 -28M-8 -34Q-1 -26 6 -36', K, 1) + p('M4 -36L9 -43L7 -46L1 -38Z', f, 1.3) + p('M-5.500 -47Q-7 -60 0 -62Q7 -60 5.500 -47Z', d, 1.7) + e(0, -53, 3.4, 4.6, f, 1.2) + p('M-3 -59L0 -65L3 -59Z', '#ffd24a', 1))
/** A cable-stayed deck's ropes from a mast top to points along the deck. */
export const stays = (x, y, deck, xs, w = 1) => l(xs.map(t => `M${x} ${y}L${t} ${deck}`).join(''), '#f4f6ff', w)
