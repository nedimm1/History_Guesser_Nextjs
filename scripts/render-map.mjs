// node scripts/render-map.mjs DATA.json YYYY-MM WEST SOUTH EAST NORTH out.png
// For checking border data by eye (dev only).
// Renders the borders in a topojson chunk (public/data/<start>.json or an OHM_OUT test build) at the
// end of that month, each territory in its own colour and labelled, to a PNG (via headless Chrome).
import fs from 'fs'
import path from 'path'
import { execFileSync } from 'child_process'

const { feature } = await import('topojson-client')
const { geoMercator, geoPath, geoCentroid, geoArea } = await import('d3-geo')
const { monthIndex, rowStart, rowEnd } = await import('../src/dates.js')
const [file, ym, w, s, e, n, out] = process.argv.slice(2)
const [y, m] = ym.split('-').map(Number)
const t = monthIndex(y, m || 12)
const topo = JSON.parse(fs.readFileSync(file))
const live = feature(topo, topo.objects.borders).features.filter((f) => f.geometry && rowStart(f.properties) <= t && t <= rowEnd(f.properties))
const W = 900, H = 700
const frame = { type: 'Polygon', coordinates: [[[+w, +s], [+e, +s], [+e, +n], [+w, +n], [+w, +s]]] }
const proj = geoMercator().fitExtent([[10, 10], [W - 10, H - 10]], geoArea(frame) > 2 * Math.PI ? { type: 'Polygon', coordinates: [frame.coordinates[0].slice().reverse()] } : frame).clipExtent([[0, 0], [W, H]])
const draw = geoPath(proj)
const hue = (str) => [...str].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)
let svg = ''
const labels = []
for (const f of live) {
  const d = draw(f)
  if (!d) continue
  svg += `<path d="${d}" fill="hsl(${hue(f.properties.Name)},55%,70%)" stroke="#333" stroke-width="0.6"/>`
  for (const c of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) {
    const g = { type: 'Polygon', coordinates: c }
    if (geoArea(g) > 2 * Math.PI || geoArea(g) * 6371 ** 2 < 1500) continue
    const [x, yy] = proj(geoCentroid(g))
    if (x > 0 && x < W && yy > 0 && yy < H) labels.push(`<text x="${x}" y="${yy}" font-size="11" font-family="sans-serif" text-anchor="middle">${f.properties.Name}</text>`)
  }
}
const html = path.resolve(out) + '.html'
fs.writeFileSync(html, `<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" style="background:#9cc">${svg}${labels.join('')}<text x="20" y="30" font-size="22" font-family="sans-serif">${ym}</text></svg></body></html>`)
execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless', '--disable-gpu', `--user-data-dir=${path.resolve(out)}.chrome`, `--window-size=${W},${H}`, `--screenshot=${path.resolve(out)}`, `file://${html}`], { stdio: 'ignore' })
fs.rmSync(path.resolve(out) + '.chrome', { recursive: true, force: true }); fs.rmSync(html)
console.log('wrote ' + out)
