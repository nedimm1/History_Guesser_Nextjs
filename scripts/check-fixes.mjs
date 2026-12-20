// Tries out history fixes without rebuilding: applies RENAMES and scripts/history-fixes/ (plus an
// optional draft file of extra fixes, `export default [...]`) to the Cliopatria source in memory, then
// answers questions about the result.
//
//   node scripts/check-fixes.mjs [--draft file.mjs] at YEAR LAT LON [YEAR LAT LON …]
//       which territories cover that point in that year
//   node scripts/check-fixes.mjs [--draft file.mjs] list YEAR TEXT [TEXT …]
//       territories alive in YEAR whose name contains TEXT: area (thousand km²), largest piece
//   node scripts/check-fixes.mjs [--draft file.mjs] png YEAR WEST SOUTH EAST NORTH out.png
//       a close-up of that box (each territory in its own colour, labelled), rendered with Chrome
// YEAR can be a month, 1937-07: the map at the end of that month.
//
// --late file.mjs instead adds fixes applied last, after the months and LATE_FIXES (the place for
// fixes with months: fronts of a war). With --cache, the source with every fix applied is kept in
// data-src/check-cache.json and reused, so a late draft is tried in seconds; --fresh rebuilds that.
//
// Takes a few minutes without the cache; warnings print for fixes that match nothing.
import fs from 'fs'
import path from 'path'
import { geoArea, geoCentroid, geoContains } from 'd3-geo'
import { FIXES, LATE_FIXES, applyFixes } from './history-fixes.mjs'
import { dateChanges } from './month-dates.mjs'
import MONTH_EVENTS from './history-fixes/months.mjs'
import { RENAMES } from './build-cliopatria-renames.mjs'
import { parseMonth, rowStart, rowEnd } from '../src/dates.js'

const args = process.argv.slice(2)
let draft = []
let late = []
let useCache = false
let fresh = false
for (;;) {
  if (args[0] === '--draft') draft = (await import(path.resolve(args[1]))).default
  else if (args[0] === '--late') late = (await import(path.resolve(args[1]))).default
  else if (args[0] === '--cache' || args[0] === '--fresh') {
    useCache = true
    fresh ||= args[0] === '--fresh'
    args.shift()
    continue
  } else break
  args.splice(0, 2)
}
const CACHE = 'data-src/check-cache.json'
async function fixed() {
  if (useCache && !fresh && !draft.length && fs.existsSync(CACHE)) return JSON.parse(fs.readFileSync(CACHE))

  const src = JSON.parse(fs.readFileSync('data-src/' + fs.readdirSync('data-src').find((f) => /^cliopatria.*\.geojson$/.test(f))))
  const feats = src.features.filter((f) => f.properties.Type === 'POLITY' && f.properties.Name[0] !== '(')
  for (const f of feats) {
    const fix = RENAMES.find(([n, y]) => f.properties.Name === n && f.properties.FromYear >= y)
    if (fix) f.properties.Name = fix[2]
  }
// As in the build: the fixes, then the months, then the fixes that need them. (Without the OHM
// dates file only the hand-written events are dated.) Questions are still asked by year.
  const ohmFile = 'data-src/ohm-dates.json'
  const ohm = fs.existsSync(ohmFile) ? JSON.parse(fs.readFileSync(ohmFile)) : {}
  const dated = await dateChanges(await applyFixes(feats, [...FIXES, ...draft]), MONTH_EVENTS, ohm, () => {})
  const result = await applyFixes(dated, LATE_FIXES)
  if (useCache && !draft.length) fs.writeFileSync(CACHE, JSON.stringify(result))
  return result
}
const out = late.length ? await applyFixes(await fixed(), late) : await fixed()
// Rows alive at a date: a year means its end (as the game shows a year), '1937-07' that month.
const alive = (y) => {
  const t = /-/.test(String(y)) ? parseMonth(y) : parseMonth(+y, true)
  return out.filter((f) => rowStart(f.properties) <= t && t <= rowEnd(f.properties))
}
const K = 40589641 / 1000
const upright = (c) => { const q = { type: 'Polygon', coordinates: c }; return geoArea(q) > 2 * Math.PI ? { type: 'Polygon', coordinates: c.map((r) => [...r].reverse()) } : q }
const pieces = (f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map(upright)
const [cmd, ...rest] = args
if (cmd === 'at') {
  for (let i = 0; i < rest.length; i += 3) {
    const [y, lat, lon] = [rest[i], +rest[i + 1], +rest[i + 2]]
    const hits = alive(y).filter((f) => pieces(f).some((q) => geoContains(q, [lon, lat]))).map((f) => f.properties.Name)
    console.log(`${y} ${lat},${lon}: ${hits.join(' | ') || '(nobody)'}`)
  }
} else if (cmd === 'list') {
  const [y, ...texts] = rest
  for (const f of alive(y)) {
    const p = f.properties
    if (!texts.some((t) => p.Name.includes(t))) continue
    const ps = pieces(f).map((q) => ({ a: geoArea(q) * K, c: geoCentroid(q) })).sort((a, b) => b.a - a.a)
    console.log(`${p.Name} ${p.FromYear}-${p.ToYear}: ${Math.round(ps.reduce((t, x) => t + x.a, 0))}k, largest ${Math.round(ps[0].a)}k@${ps[0].c[1].toFixed(1)},${ps[0].c[0].toFixed(1)} (${ps.length} pieces)${p.MemberOf ? ' ' + p.MemberOf : ''}`)
  }
}
else if (cmd === 'png') {
  const [y, w, so, e, n, file] = [rest[0], ...rest.slice(1, 5).map(Number), rest[5]]
  const { geoMercator, geoPath } = await import('d3-geo')
  const W = 900
  const H = 700
  const frame = { type: 'Polygon', coordinates: [[[w, so], [e, so], [e, n], [w, n], [w, so]]] }
  const proj = geoMercator().fitExtent([[10, 10], [W - 10, H - 10]], upright(frame.coordinates)).clipExtent([[0, 0], [W, H]])
  const draw = geoPath(proj)
  const hue = (str) => [...str].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)
  let svg = ''
  const labels = []
  for (const f of alive(y)) {
    for (const q of pieces(f)) {
      const d = draw(q)
      if (!d) continue
      svg += `<path d="${d}" fill="hsl(${hue(f.properties.Name)},55%,70%)" stroke="#333" stroke-width="0.6"/>`
      if (geoArea(q) * K < 1.5) continue
      const [x, yy] = proj(geoCentroid(q))
      if (x > 0 && x < W && yy > 0 && yy < H) labels.push(`<text x="${x}" y="${yy}" font-size="11" font-family="sans-serif" text-anchor="middle">${f.properties.Name}</text>`)
    }
  }
  const html = `${path.resolve(file)}.html`
  fs.writeFileSync(html, `<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" style="background:#9cc">${svg}${labels.join('')}<text x="20" y="30" font-size="22" font-family="sans-serif">${y}</text></svg></body></html>`)
  const { execFileSync } = await import('child_process')
  execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless', '--disable-gpu', `--user-data-dir=${path.resolve(file)}.chrome`, `--window-size=${W},${H}`, `--screenshot=${path.resolve(file)}`, `file://${html}`], { stdio: 'ignore' })
  fs.rmSync(`${path.resolve(file)}.chrome`, { recursive: true, force: true })
  fs.rmSync(html)
  console.log(`wrote ${file}`)
}
