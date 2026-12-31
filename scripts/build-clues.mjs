// Builds public/data/clues.json, from which the reveal explains the answer (src/clues.js): when each
// territory was on the map, and who held each city when. Read off the finished border data, so it
// always says what the maps show. Run it after rebuilding that data (npm run data:clues).
//
// { first, last, states: [[name, km2, [from, to, …], before, after], …], holders: [[name, owner], …],
//   cities: [[index in CITIES, [month, holder, …]], …] }: months are month indexes (src/dates.js),
// inclusive; first and last are the data's own ends; a city's holder (-1: nobody) lasts until the next one's month.
//
// before and after say who held most of a state's land just before it first appeared and just after it
// was last there: [state's index, 1 if that is the same land under a new name or regime], or 0; -1
// where that date says nothing, as only a scrap of the state was there (a far island renamed late)
// or it is known to be wrong (WRONG_STATES).
import fs from 'fs'
import { geoArea, geoBounds, geoContains } from 'd3-geo'
import { feature } from 'topojson-client'
import { chunks, MIN_YEAR, MAX_YEAR } from '../src/chunks.js'
import { CITIES } from '../src/cities.js'
import { monthIndex, rowStart, rowEnd } from '../src/dates.js'
import { ownerOf } from '../src/owners.js'

const FIRST = monthIndex(MIN_YEAR, 1)
const LAST = monthIndex(MAX_YEAR, 12)

const rows = [] // every row, in drawing order: { name, a, b, km2, parts: [{ rings, box }] }
const states = new Map() // name → { km2, spans }
const holders = new Map() // 'name|owner' → index
const held = CITIES.map(() => []) // [from, to, holder], in drawing order

// Where the maps put a city in the wrong hands (a missing enclave, a siege drawn as a conquest, a
// colony's neighbour): [city, from, to], in years. Those years give no clue about the city.
const WRONG = [
  ['Batavia', 1619, 1676], // Dutch from 1619
  ['Goa', 1510, 1961], // Portuguese throughout
  ['Calcutta', 1690, 1857], // English, then British; not Danish or Dutch
  ['Vienna', 1529, 1533], // besieged by the Ottomans in 1529 and 1683, never taken
  ['Vienna', 1683, 1686],
  ['Vienna', 1805, 1815], // Napoleon's from November 1805 and May 1809, for some months each
  ['Manila', 1521, 1571], // not Ryukyuan
  ['Berlin', 1632, 1647], // not Swedish
  ['Lübeck', 1806, 1870], // a free city, but for the French years; never Danish
  ['Saigon', 1859, 1859], // not New Caledonia
  ['Lagos', 1836, 1871], // British from 1861, never Dutch
  ['Athens', 1942, 1943], // occupied by Germany and Italy together, not by turns
  ['Athens', 1822, 1831], // changing hands in the war of independence, not by these dates
  ['Paris', 1870, 1873], // besieged, but not held until 1873: that was the north-east of France
  ['Cairo', 1882, 1921], // British-run from 1882, a protectorate from 1914, nothing in 1899
  ['Lima', 1821, 1827], // fought over until 1826
  ['Kabul', 1979, 1988], // the Soviet troops stayed until 1989, not 1982
  ['Dakar', 1619, 1819], // not the Cape Colony
]
// The same for states: ['start' or 'end', name], where the maps show it come or go at the wrong time.
const WRONG_STATES = [
  ['end', 'Maratha Empire'], // beaten in 1818; the map keeps princely states under its name until 1845
  ['end', 'Khedivate of Egypt'], // until 1914, not 1898
  ['start', 'British Africa'], // only a name the map gives from 1881 to the colonies already there
  ['end', 'British Africa'],
  ['end', 'Spanish Empire'], // likewise, until 1879
]
// Who came before, where most of the land says otherwise: [name, before].
const BEFORE = { 'French Fifth Republic': 'French Fourth Republic' } // most of its land was in French Africa
const isWrongState = (side, name) => WRONG_STATES.some(([a, b]) => a === side && b === name)
const MAX_RANK = 2 // the cities big enough to show without zooming in far; the smaller ones aren't checked

const flip = (poly) => (geoArea({ type: 'Polygon', coordinates: poly }) > 2 * Math.PI ? poly.map((r) => [...r].reverse()) : poly)

for (const [start, end] of chunks()) {
  const topo = JSON.parse(fs.readFileSync(`public/data/${start}.json`))
  const [lo, hi] = [monthIndex(start, 1), monthIndex(end, 12)]
  for (const g of topo.objects.borders.geometries) {
    const name = (g.properties.Name || '').trim()
    // A row in several files counts in each for that file's years only.
    const [a, b] = [Math.max(lo, FIRST, rowStart(g.properties)), Math.min(hi, LAST, rowEnd(g.properties))]
    if (!g.type || !name || a > b) continue
    const { geometry } = feature(topo, g)
    const polys = (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).map(flip)
    const shape = { type: 'MultiPolygon', coordinates: polys }

    const s = states.get(name) ?? states.set(name, { km2: 0, spans: [] }).get(name)
    s.km2 = Math.max(s.km2, Math.round(geoArea(shape) * 6371 ** 2))
    s.spans.push([a, b])

    const key = `${name}|${ownerOf({ ...g.properties, Name: name })}`
    if (!holders.has(key)) holders.set(key, holders.size)
    rows.push({ name, a, b, km2: geoArea(shape) * 6371 ** 2, parts: polys.map((rings) => {
      const xs = rings[0].map((q) => q[0]), ys = rings[0].map((q) => q[1])
      return { rings, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }
    }) })
    const parts = polys.map((p) => ({ shape: { type: 'Polygon', coordinates: p }, box: geoBounds({ type: 'Polygon', coordinates: p }) }))
    CITIES.forEach(([lat, lon], i) => {
      const inside = parts.some(({ shape: p, box: [[w, so], [e, n]] }) =>
        lat >= so && lat <= n && (w <= e ? lon >= w && lon <= e : lon >= w || lon <= e) && geoContains(p, [lon, lat]))
      if (inside) held[i].push([a, b, holders.get(key)])
    })
  }
}

const joined = (spans) => {
  const out = []
  for (const [a, b] of spans.sort((x, y) => x[0] - y[0])) {
    const last = out[out.length - 1]
    if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b)
    else out.push([a, b])
  }
  return out.flat()
}

// Who holds a city from month to month. Where rows overlap, the one drawn last is on top.
const timeline = (rows) => {
  const cuts = [...new Set([FIRST, ...rows.flatMap(([a, b]) => [a, b + 1])])].filter((t) => t <= LAST).sort((a, b) => a - b)
  const out = []
  for (const t of cuts) {
    const h = rows.findLast(([a, b]) => a <= t && t <= b)?.[2] ?? -1
    if (out[out.length - 1] !== h || !out.length) out.push(t, h)
  }
  return out
}

// --- Who had a state's land before and after it ---
const inRow = (row, x, y) => row.parts.some(({ rings, box }) => {
  if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) return false
  let inside = false
  for (const ring of rings)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j]
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
    }
  return inside
})
// The land of a state in a month as points: a grid of about 12 × 12 over each of its larger pieces.
const pointsOf = (name, t) => {
  const pts = []
  for (const row of rows) {
    if (row.name !== name || t < row.a || t > row.b) continue
    const area = ({ box }) => (box[2] - box[0]) * (box[3] - box[1])
    const pieces = [...row.parts].sort((p, q) => area(q) - area(p)).slice(0, 4)
    const step = Math.sqrt(area(pieces[0])) / 12
    for (const { box } of pieces)
      for (let y = box[1] + step / 2; y < box[3]; y += step)
        for (let x = box[0] + step / 2; x < box[2]; x += step) if (inRow(row, x, y)) pts.push([x, y, Math.cos((y * Math.PI) / 180)])
  }
  return pts
}
// The state holding most of those points in a month, and its share of them.
const holding = (pts, t) => {
  const alive = rows.filter((row) => row.a <= t && t <= row.b)
  const by = new Map()
  let all = 0
  for (const [x, y, w] of pts) {
    all += w
    const row = alive.findLast((q) => inRow(q, x, y))
    if (row) by.set(row.name, (by.get(row.name) ?? 0) + w)
  }
  const [name, w] = [...by].sort((p, q) => q[1] - p[1])[0] ?? [null, 0]
  return { name, share: all ? w / all : 0 }
}
const names = [...states.keys()]
const areaAt = (name, t) => rows.reduce((sum, row) => (row.name === name && row.a <= t && t <= row.b ? sum + row.km2 : sum), 0)
const neighbourInTime = (name, own, other) => {
  if (other < FIRST || other > LAST) return 0
  // A scrap: under 40% of what it had in the three years on this side of the date.
  const inward = own - other // 1 at its start, -1 at its end
  if ([3, 12, 24, 36].some((m) => areaAt(name, own) < 0.4 * areaAt(name, own + inward * m))) return -1
  const h = holding(pointsOf(name, own), other)
  if (!h.name || h.name === name || h.share < 0.5) return 0
  // The same land if it is mutual, and neither was there beside the other.
  const back = holding(pointsOf(h.name, other), own)
  // (but for a few months in which one took over from the other)
  const apart = !areaAt(h.name, own + inward * 6)
  return [names.indexOf(h.name), back.name === name && back.share >= 0.5 && apart ? 1 : 0]
}

const isWrong = (i, year) => WRONG.some(([city, a, b]) => a <= year && year <= b && CITIES[i][2].some(([, , n]) => n === city))
// The timeline with the wrong years blanked out.
const checked = (i, line) => {
  const spans = WRONG.filter(([city]) => CITIES[i][2].some(([, , n]) => n === city))
  if (!spans.length) return line
  const holderAt = (t) => { let k = 0; while (k + 2 < line.length && line[k + 2] <= t) k += 2; return line[k + 1] }
  const cuts = [...line.filter((_, k) => k % 2 === 0), ...spans.flatMap(([, a, b]) => [monthIndex(a, 1), monthIndex(b + 1, 1)])]
  const res = []
  for (const t of [...new Set(cuts)].sort((a, b) => a - b)) {
    const h = isWrong(i, Math.floor(t / 12)) ? -1 : holderAt(t)
    if (!res.length || res[res.length - 1] !== h) res.push(t, h)
  }
  return res
}

for (const [name, before] of Object.entries(BEFORE)) if (!states.has(name) || !states.has(before)) throw new Error(`No state called ${name} or ${before}`)
for (const [, name] of WRONG_STATES) if (!states.has(name)) throw new Error(`No state called ${name}`)
for (const [city] of WRONG) if (!CITIES.some((c) => c[2].some(([, , n]) => n === city))) throw new Error(`No city called ${city}`)

const out = {
  first: FIRST,
  last: LAST,
  states: [...states].map(([name, s]) => {
    const spans = joined(s.spans)
    const [first, last] = [spans[0], spans[spans.length - 1]]
    return [name, s.km2, spans,
      isWrongState('start', name) ? -1 : BEFORE[name] ? [names.indexOf(BEFORE[name]), 1] : neighbourInTime(name, first, first - 1),
      isWrongState('end', name) ? -1 : neighbourInTime(name, last, last + 1)]
  }),
  holders: [...holders.keys()].map((k) => k.split('|')),
  cities: held.map((rows, i) => [i, checked(i, timeline(rows))]).filter(([i, t]) => t.length > 2 && CITIES[i][2].some((c) => c[3] <= MAX_RANK)),
}
fs.writeFileSync('public/data/clues.json', JSON.stringify(out))
console.log(`${out.states.length} territories, ${out.cities.length} cities, ${Math.round(fs.statSync('public/data/clues.json').size / 1024)} kB`)
