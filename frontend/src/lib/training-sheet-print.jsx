// The report on one A4 page, read like an InBody result: headline numbers, lines for what changes
// over time, bars against a range for what is measured against one, two or three remarks. The log
// of every workout follows only when asked for. Numbers: lib/report.js and lib/training-sheet.ts.
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import RankMedal from '../components/RankMedal.jsx'
import { EXIDX } from './exercises.ts'
import { kitFor } from './exercise-kit.ts'
import { fmtNum, fmtVol, fmtDate, fmtDur, exerciseNameText, todayISO } from './format.ts'
import { t, tn } from './i18n-core.ts'
import { tl } from './local-build.js'
import { lengthUnitOf, measurementSeries } from './measurements.js'
import { esc, printShell, paperDate } from './print-doc.js'
import { reportData } from './report.js'
import { gymRanks, rankName } from './gym-rank.ts'
import { groupSets, rankOfExercise, remarksOf, thinned, MIN_POINTS, SET_RANGE } from './training-sheet.ts'

const nameOf = id => (EXIDX[id] ? exerciseNameText(EXIDX[id]) : id).replace(/ \([^()]*\)$/, '')
const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '±') + fmtNum(Math.abs(Math.round(n * 10) / 10))

function medalHTML(props) {
  const box = document.createElement('div'), root = createRoot(box)
  flushSync(() => root.render(<RankMedal {...props} />))
  const html = box.innerHTML
  root.unmount()
  return html
}

/** The last readings, each with its value and its day, the way InBody prints a history. */
export function historySVG(points, { w = 320, h = 75 } = {}) {
  const lo = Math.min(...points.map(p => p.y)), hi = Math.max(...points.map(p => p.y))
  const x = i => 22 + (i * (w - 44)) / Math.max(1, points.length - 1)
  const y = v => (hi - lo < 1e-9 ? 34 : 51 - ((v - lo) / (hi - lo)) * 32)
  const last = points.length - 1
  return `<svg class="hist" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">`
    + points.map((_, i) => `<line x1="${x(i)}" x2="${x(i)}" y1="8" y2="61" stroke="#eceef2"/>`).join('')
    + `<polyline points="${points.map((p, i) => `${x(i).toFixed(1)},${y(p.y).toFixed(1)}`).join(' ')}" fill="none" stroke="#3b404b" stroke-width="1.8" stroke-linejoin="round"/>`
    + points.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.y).toFixed(1)}" r="${i === last ? 4 : 2.8}" fill="${i === last ? '#4d7c0f' : '#3b404b'}"/>`
      + `<text x="${x(i).toFixed(1)}" y="${(y(p.y) - 8).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="${i === last ? 700 : 500}" fill="#15171c">${esc(fmtNum(Math.round(p.y * 10) / 10))}</text>`
      + `<text x="${x(i).toFixed(1)}" y="72" text-anchor="middle" font-size="8.500" fill="#6b7180">${esc(fmtDate(p.d))}</text>`).join('')
    + '</svg>'
}

/** One quantity over time: a line from three readings up, the number alone below that. */
function trend(title, points, unit, { lead = '', sub = '', best = false } = {}) {
  const first = points[0], last = points.at(-1)
  const change = points.length > 1 ? Math.round((last.y - first.y) * 10) / 10 : null
  const head = `<div class="tr-h">${lead}<div class="tr-n"><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`
    + (last ? `<div class="tr-v"><b>${esc(fmtNum(Math.round(last.y * 10) / 10))}</b> ${esc(unit)}${change != null ? `<span>${esc(signed(change))}</span>` : ''}</div>` : '') + '</div>'
  const body = points.length >= MIN_POINTS ? historySVG(thinned(points, best))
    : `<p class="tr-none">${esc(points.length ? tl('Needs {0} readings for a line.', MIN_POINTS) : tl('No readings in this period.'))}</p>`
  return `<div class="tr">${head}${body}</div>`
}

const SCALE = SET_RANGE[0] + SET_RANGE[1]
function barsHTML(groups) {
  const pct = v => Math.min(100, (v / SCALE) * 100)
  const zone = { low: tl('Low'), mid: tl('On target'), high: tl('High') }
  const [a, b] = SET_RANGE
  return `<div class="zb"><div class="zb-r zb-top"><div></div><div class="zb-z"><i>${esc(zone.low)}</i><i>${esc(zone.mid)}</i><i>${esc(zone.high)}</i></div><div></div></div>`
    + `<div class="zb-r zb-ax"><div></div><div class="zb-t"><span style="left:0">0</span><span style="left:${pct(a)}%">${a}</span><span style="left:${pct(b)}%">${b}</span></div><div>${esc(tl('sets/week'))}</div></div>`
    + groups.map(g => `<div class="zb-r"><div class="zb-n">${esc(tl(g.name))}</div><div class="zb-b"><u style="left:${pct(a)}%;width:${pct(b) - pct(a)}%"></u><s class="${g.zone}" style="width:${Math.max(0.6, pct(g.perWeek))}%"></s></div>`
      + `<div class="zb-v"><b>${esc(fmtNum(g.perWeek))}</b><span class="${g.zone}">${esc(zone[g.zone])}</span></div></div>`).join('') + '</div>'
}

function remarkText(r, unit) {
  if (r.kind === 'low') return tl('Trained least: {0} (under {1} sets a week).', r.names.map(n => tl(n)).join(', '), SET_RANGE[0])
  if (r.kind === 'even') return tl('Every muscle group got at least {0} sets a week.', SET_RANGE[0])
  const by = fmtNum(Math.abs(r.change)) + ' ' + unit
  if (r.kind === 'weight') return r.change > 0 ? tl('Body weight went up {0}.', by) : tl('Body weight went down {0}.', by)
  return r.change > 0 ? tl('{0} gained the most: 1RM up {1}.', nameOf(r.id), by) : tl('{0} changed the most: 1RM down {1}.', nameOf(r.id), by)
}

const CSS = `
  .mast { padding-bottom: 6pt; margin-bottom: 8pt; } .mast-top { margin-bottom: 6pt; } h1 { font-size: 16pt; }
  .end { margin-top: 8pt; padding-top: 5pt; }
  .bar-h { background: #15171c; color: #fff; font-size: 8.5pt; font-weight: 700; padding: 3pt 7pt; margin: 7pt 0 4pt; border-radius: 2pt; }
  .top { display: flex; align-items: stretch; gap: 8pt; }
  .top-m { flex: none; width: 178px; display: flex; align-items: center; gap: 4px; border: 1px solid var(--rule); border-radius: 5pt; padding: 0 6px; }
  .top-m b { display: block; font-size: 11.5pt; line-height: 1.15; } .top-m span, .top-c span { font-size: 7.5pt; color: var(--muted); }
  .top-c { flex: 1; border: 1px solid var(--rule); border-radius: 5pt; padding: 8px 9px; min-width: 0; }
  .top-c b { display: block; font-size: 15pt; line-height: 1.25; white-space: nowrap; } .top-c b small { font-size: 8pt; font-weight: 500; color: var(--muted); }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; }
  .tr { min-width: 0; border-bottom: 1px solid var(--rule-soft); padding-bottom: 2px; }
  .tr-h { display: flex; align-items: center; gap: 6px; min-height: 40px; }
  .tr-n { flex: 1; min-width: 0; } .tr-n b { display: block; font-size: 9pt; line-height: 1.25; } .tr-n span { font-size: 7.5pt; color: var(--muted); }
  .tr-v { white-space: nowrap; font-size: 8pt; color: var(--muted); text-align: end; } .tr-v b { font-size: 13pt; color: var(--ink); } .tr-v span { display: block; font-size: 8pt; font-weight: 600; color: var(--ink-2); }
  .tr-none { color: var(--faint); font-size: 8pt; margin: 4px 0 10px; }
  .hist { display: block; max-width: 100%; }
  .hist text { font-family: inherit; }
  .zb-r { display: grid; grid-template-columns: 128px 1fr 104px; align-items: center; column-gap: 8px; height: 19px; }
  .zb-n { font-size: 8.5pt; font-weight: 600; }
  .zb-z { display: grid; grid-template-columns: 1fr 1fr 1fr; } .zb-z i { font-style: normal; font-size: 7.5pt; font-weight: 700; color: var(--muted); text-align: center; }
  .zb-top { height: 15px; } .zb-ax { height: 13px; font-size: 7pt; color: var(--faint); } .zb-t { position: relative; height: 12px; } .zb-t span { position: absolute; }
  .zb-b { position: relative; height: 19px; background: #f4f5f8; border-bottom: 1px solid #fff; }
  .zb-b u { position: absolute; top: 0; bottom: 0; background: #e4f2cc; } .zb-b s { position: absolute; left: 0; top: 5px; height: 9px; border-radius: 0 2px 2px 0; }
  .zb-b s.low { background: #d97706; } .zb-b s.mid { background: #4d7c0f; } .zb-b s.high { background: #1d4ed8; }
  .zb-v { font-size: 8pt; display: flex; justify-content: space-between; } .zb-v b { font-size: 9pt; }
  .zb-v .low { color: #b45309; } .zb-v .mid { color: #4d7c0f; } .zb-v .high { color: #1d4ed8; }
  .rem { margin: 0; padding: 0; list-style: none; font-size: 9pt; } .rem li { padding: 1.5pt 0; }
  .medal { display: block; flex: none; } .medal .fig-body { stroke: var(--fl); } .medal .fig-body circle { fill: var(--fl); }
  .medal .fig-iron { stroke: var(--fm); } .medal .fig-bench { stroke: var(--fm); opacity: .55; } .medal .fig-lit { fill: var(--fl); } .medal-shine { display: none; }
`

/** `log`: the pages listing every workout, made by report-print.js; '' leaves them out. */
export function trainingSheetHTML(S, { range = '4w', from, to, owner = '', today, log = '' } = {}) {
  const R = reportData(S, { range, from, to, today })
  const r = R.range, unit = S.unit || 'kg'
  const ranks = gymRanks(S)
  const groups = groupSets(R.workouts, r.days)
  const waist = measurementSeries(S, 'waist').filter(p => p.d >= r.from && p.d <= r.to)
  const weight = R.bodyweight.map(b => ({ t: b.t, d: b.d, y: b.w }))
  const before = R.prev.workouts
    ? tl('{0} on the period before', signed(R.totals.workouts - R.prev.workouts)) : ''
  const cell = (label, value, small, sub) => `<div class="top-c"><span>${esc(label)}</span><b>${esc(value)}${small ? ` <small>${esc(small)}</small>` : ''}</b><span>${esc(sub)}</span></div>`
  const time = R.totals.ms && R.workouts.length ? fmtDur(R.totals.ms / R.workouts.length) : ''
  const top = `<div class="top keep">`
    + (ranks ? `<div class="top-m">${medalHTML({ tier: ranks.overall.tier, division: ranks.overall.division, size: 84 })}<div><span>${esc(tl('Gym rank'))}</span><b>${esc(rankName(ranks.overall))}</b><span>${esc(tl('{0} points', ranks.overall.lp))}</span></div></div>` : '')
    + cell(t('Workouts'), fmtNum(R.totals.workouts), '', before)
    + cell(tl('Workouts a week'), fmtNum(R.perWeek), '', time ? tl('{0} each', time) : '')
    + cell(tl('Total lifted'), fmtVol(R.totals.volume, unit), '', tn('{0} new best', '{0} new bests', R.totals.prs)) + '</div>'
  const block = (title, html) => `<div class="keep"><div class="bar-h">${esc(title)}</div>${html}</div>`
  const lifts = R.lifts.filter(l => l.points.length).map(l => {
    const k = rankOfExercise(ranks, l.id)
    return trend(nameOf(l.id), l.points, unit, { best: true, sub: k ? `${rankName(k.rank)} · ${tl('{0} points', k.rank.lp)}` : '', lead: k ? medalHTML({ tier: k.rank.tier, division: k.rank.division, kit: kitFor(EXIDX[k.id]), size: 58, plain: true }) : '' })
  })
  const remarks = R.workouts.length ? remarksOf({ groups, lifts: R.lifts, weightChange: R.totals.bwChange }) : []
  const body = top
    + block(tl('Body over time'), `<div class="grid2">${trend(t('Body weight'), weight, unit)}${trend(t('Waist'), waist, lengthUnitOf(S))}</div>`)
    + (lifts.length ? block(tl('Strength over time (estimated 1RM)'), `<div class="grid2">${lifts.join('')}</div>`) : '')
    + (R.workouts.length ? block(tl('Training per muscle group'), barsHTML(groups)) : `<p class="none">${esc(t('No workouts in this period.'))}</p>`)
    + (remarks.length ? block(tl('Remarks'), `<ul class="rem">${remarks.map(x => `<li>• ${esc(remarkText(x, unit))}</li>`).join('')}</ul>`) : '')
  return printShell({
    title: `${paperDate(r.from)} – ${paperDate(r.to)}`, kicker: t('Performance report'), owner,
    date: today || todayISO(), body: body + log, css: CSS + (log ? '' : '.end { display: none; }'),
  })
}
