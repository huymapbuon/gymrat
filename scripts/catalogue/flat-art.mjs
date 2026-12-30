#!/usr/bin/env node
// Flat 2D exercise drawings for the gymrat build, from Flow Exercise Dataset (artwork CC0-1.0, NOTICE.md):
//
//   node scripts/catalogue/flat-art.mjs /path/to/flow-exercise-dataset
//
// Writes frontend/public/img/2d/<id>.svg (one pose) and <id>-move.svg (the three poses in a loop),
// and the list of ids in frontend/src/lib/flat-art.ts. The dataset uses the catalogue's own ids.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const src = process.argv[2]
if (!src) { console.error('usage: flat-art.mjs <flow-exercise-dataset>'); process.exit(1) }

// Drawings that do not show the exercise they are named for, or are broken. These keep the old clip.
const WRONG = new Set(fs.readFileSync(path.join(ROOT, 'scripts/catalogue/flat-art-skip.txt'), 'utf8')
  .split('\n').map(l => l.split('#')[0].trim()).filter(Boolean))
// Hanging from a bar: the poses were lined up by the feet, so the bar sank instead of the body rising.
const HANGING = /\b(pull[- ]?ups?|chin-?ups?|chin|hanging|muscle up|front lever|back lever|arm slingers|suspended reverse crunch|l-pull-up)\b/
const NOT_HANGING = /assisted|inverted|bench|band|vertical bar|cage|cable/

const SIZE = 6270           // a source frame, in path units (potrace: tenths of a pixel, y up)
const COLOR = '#F4F2ED'

// A potrace path as absolute subpaths: { x, y: start, d: the rest, relative; box: [x0, y0, x1, y1] }.
function subpaths(d) {
  const out = []
  let cur = null, x = 0, y = 0, sx = 0, sy = 0
  const grow = (px, py) => { const b = cur.box; b[0] = Math.min(b[0], px); b[1] = Math.min(b[1], py); b[2] = Math.max(b[2], px); b[3] = Math.max(b[3], py) }
  for (const [, cmd, args] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const n = (args.match(/-?\d+/g) || []).map(Number)
    if (cmd === 'M' || cmd === 'm') {
      x = cmd === 'M' ? n[0] : x + n[0]; y = cmd === 'M' ? n[1] : y + n[1]
      sx = x; sy = y
      cur = { x, y, d: '', box: [x, y, x, y] }
      out.push(cur)
      n.splice(0, 2)
      if (!n.length) continue
    }
    if (cmd === 'z') { cur.d += 'z'; x = sx; y = sy; continue }
    const step = cmd === 'c' ? 6 : cmd === 'l' || cmd === 'm' ? 2 : 0
    if (!step || n.length % step) throw new Error('unexpected path command ' + cmd)
    for (let i = 0; i < n.length; i += step) {
      for (let j = 0; j < step; j += 2) grow(x + n[i + j], y + n[i + j + 1])
      x += n[i + step - 2]; y += n[i + step - 1]
    }
    cur.d += (cmd === 'm' ? 'l' : cmd) + n.join(' ').replace(/ -/g, '-')
  }
  return out
}

function readFrame(file) {
  const s = fs.readFileSync(file, 'utf8')
  const t = /transform="translate\(([-\d.]+),([-\d.]+)\) scale\(([\d.]+)\) translate\(0\.0+,(\d+)\.0+\) scale\(0\.10*,-0\.10*\)"/.exec(s)
  const paths = [...s.matchAll(/<path d="([^"]*)"/g)]
  if (!t || paths.length !== 1) throw new Error('unexpected drawing ' + file)
  return { tx: +t[1] * 10, ty: +t[2] * 10, k: +t[3], h: +t[4] * 10, subs: subpaths(paths[0][1]) }
}

// The poses were cut out of one 2 x 2 sheet, a little off: the top of the head or the dumbbells of
// the third pose (bottom left) can be left at the foot of the first (top left), and a scrap of the
// unused fourth at the foot of the second. Put the first back where it belongs, drop the other.
function mend(frames) {
  for (const i of [0, 1]) {
    const f = frames[i]
    const rows = [...f.subs].sort((a, b) => a.box[1] - b.box[1])
    if (rows[0].box[1] > 60) continue
    let top = rows[0].box[3], n = 1
    while (n < rows.length && rows[n].box[1] <= top + 5) top = Math.max(top, rows[n++].box[3])
    if (n === rows.length || top > SIZE * 0.1) continue
    const stray = new Set(rows.slice(0, n))
    f.subs = f.subs.filter(s => !stray.has(s))
    // The poses stand on one line, and the scrap was taken for this one's feet.
    f.ty += (Math.min(...f.subs.map(s => s.box[1])) - rows[0].box[1]) * f.k
    if (i === 1) continue
    // A few pixels were lost along the cut, so the piece is moved down onto the rest of the figure.
    const cut = Math.max(...frames[2].subs.map(s => s.box[3]))
    if (cut < SIZE - 80) continue
    const up = cut - 8 - rows[0].box[1]
    for (const s of stray) frames[2].subs.push({ ...s, y: s.y + up, box: [s.box[0], s.box[1] + up, s.box[2], s.box[3] + up] })
  }
}

// Screen box of a frame (tenths of a pixel, y down).
function boxOf(f) {
  let b = [Infinity, Infinity, -Infinity, -Infinity]
  for (const s of f.subs) b = [Math.min(b[0], s.box[0]), Math.min(b[1], f.h - s.box[3]), Math.max(b[2], s.box[2]), Math.max(b[3], f.h - s.box[1])]
  return [f.tx + b[0] * f.k, f.ty + b[1] * f.k, f.tx + b[2] * f.k, f.ty + b[3] * f.k]
}
// Where the bar hangs: the widest thin piece, or the top of the widest one (hands and bar are one shape).
function barOf(f) {
  let best = null
  for (const s of f.subs) {
    const pts = []
    let x = s.x, y = s.y
    for (const [, c, a] of s.d.matchAll(/([a-z])([^a-z]*)/g)) {
      const n = (a.match(/-?\d+/g) || []).map(Number), st = c === 'c' ? 6 : 2
      for (let i = 0; i + st <= n.length; i += st) { x += n[i + st - 2]; y += n[i + st - 1]; pts.push([x, y]) }
    }
    for (const side of [0, 1]) {
      const p = pts.reduce((m, q) => (!m || (side ? q[0] > m[0] : q[0] < m[0]) ? q : m), null)
      if (p && (!best || (side ? p[0] > best.r[0] : p[0] < best.l[0]))) best = { l: best?.l || p, r: best?.r || p, ...(side ? { r: p } : { l: p }) }
    }
  }
  return f.ty + (f.h - (best.l[1] + best.r[1]) / 2) * f.k
}

const round = n => +n.toFixed(1)
const draw = (f, cls) => `<path${cls ? ` class="${cls}"` : ''} transform="translate(${round(f.tx)} ${round(f.ty + f.h * f.k)})scale(${f.k}-${f.k})" d="${f.subs.map(s => `M${s.x} ${s.y}${s.d}`).join('').replace(/ -/g, '-')}"/>`
// Holds the two ends of a rep and passes through the middle: 0, 1, 2, 1.
const STYLE = '<style>path{opacity:0;animation:1.8s step-end infinite}.a{animation-name:a}.b{animation-name:b}.c{animation-name:c}'
  + '@keyframes a{0%{opacity:1}36%{opacity:0}}@keyframes b{0%{opacity:0}36%{opacity:1}50%{opacity:0}86%{opacity:1}}@keyframes c{0%{opacity:0}50%{opacity:1}86%{opacity:0}}</style>'

const out = path.join(ROOT, 'frontend/public/img/2d')
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })
const ids = []
for (const e of JSON.parse(fs.readFileSync(path.join(src, 'data/exercises.json'), 'utf8'))) {
  if (!e.animation || WRONG.has(e.id)) continue
  if (!/^\d{4}$/.test(e.id) || !fs.existsSync(path.join(ROOT, 'catalogue/exercises', e.id + '.json'))) continue
  const frames = [0, 1, 2].map(i => readFrame(path.join(src, `assets/${e.id}/frame-0${i}.svg`)))
  mend(frames)
  if (HANGING.test(e.name) && !NOT_HANGING.test(e.name)) {
    const bar = barOf(frames[0])
    for (const f of frames.slice(1)) f.ty += bar - barOf(f)
  }
  // One square around all three poses, so nothing jumps between them.
  const b = frames.map(boxOf).reduce((a, c) => [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[2], c[2]), Math.max(a[3], c[3])])
  const side = Math.max(b[2] - b[0], b[3] - b[1]) * 1.08
  const view = [(b[0] + b[2] - side) / 2, (b[1] + b[3] - side) / 2, side, side].map(Math.round).join(' ')
  const svg = inner => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" fill="${COLOR}">${inner}</svg>\n`
  fs.writeFileSync(path.join(out, e.id + '.svg'), svg(draw(frames[1])))
  fs.writeFileSync(path.join(out, e.id + '-move.svg'), svg(STYLE + frames.map((f, i) => draw(f, 'abc'[i])).join('')))
  ids.push(e.id)
}
ids.sort()
fs.writeFileSync(path.join(ROOT, 'frontend/src/lib/flat-art.ts'), `// Generated by scripts/catalogue/flat-art.mjs: the exercises with a flat 2D drawing in public/img/2d.
export const FLAT_ART: ReadonlySet<string> = new Set((
${ids.reduce((l, id, i) => { if (i % 20 === 0) l.push([]); l.at(-1).push(id); return l }, []).map((r, i) => `  ${i ? '+ ' : ''}'${r.join(' ')} '`).join('\n')}
).trim().split(' '))
`)
console.log(ids.length + ' exercises drawn')
