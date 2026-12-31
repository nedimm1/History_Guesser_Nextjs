import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import polylabel from 'polylabel'
import { geoArea, geoContains, geoMercator, geoPath, geoGraticule10 } from 'd3-geo'
import { feature, mesh } from 'topojson-client'
import { parentsOf, shade } from './breakaways'
import { BASE } from './base'
import { ownerOf, assignColors, displayName, atlasInk } from './owners'
import { chunkStart, FLAGS_FROM } from './chunks'
import { monthIndex, rowStart, rowEnd } from './dates'
import { citiesIn } from './cities'

const land50Url = new URL('../node_modules/world-atlas/land-50m.json', import.meta.url).href

// The world is laid out in map units, 960 × 540; the map shows it at whatever size its box is
// (view.k is screen pixels per map unit), cropped to fill the box.
const W = 960
const H = 540
const MAX_ZOOM = 24 // deep enough to read the smallest states (the Holy Roman Empire's, say)
// Natural Earth 1:50m coastlines: real-looking shores; polities are clipped to them. Fetched (once)
// rather than bundled: as JavaScript it would be most of the app's code, parsed before anything shows.
let landShape
const loadLand = () =>
  (landShape ??= fetch(land50Url).then((r) => r.json()).then((topo) => feature(topo, topo.objects.land)))
const GRATICULE = geoGraticule10()
// Flat world view: Mercator from 56°S to 79°N fills a 16:9 frame exactly (Antarctica and the far Arctic are cropped).
const WORLD_BBOX = [-180, -56, 180, 79]
// How zoomed in a view is compared with the whole-world map, at which each rank of city appears.
const WORLD_SCALE = geoMercator().fitExtent([[0, 0], [W, H]], { type: 'MultiPoint', coordinates: [[-180, -56], [180, 79]] }).scale()
// Zoom counts from the old fixed-size map, where a map unit was about 1.2 screen pixels.
const ZOOM_BASE = 1.2
const CITY_ZOOM = { 1: 0, 2: 2, 3: 4.5 }
const CITY_PX = { 1: 11, 2: 10, 3: 9.5 } // on-screen font size
const CONTROLS = [64, 180] // screen pixels the zoom buttons take, centred on the right edge

const corners = ([w, s, e, n]) => ({
  type: 'MultiPoint',
  coordinates: [[w, s], [e, s], [e, n], [w, n]],
})

// d3-geo wants clockwise exterior rings. Flip any polygon that covers more than half the globe.
const rewind = (poly) =>
  geoArea({ type: 'Polygon', coordinates: poly }) > 2 * Math.PI ? poly.map((r) => [...r].reverse()) : poly

function fixWinding(f) {
  const g = f.geometry
  if (g.type === 'Polygon') g.coordinates = rewind(g.coordinates)
  else if (g.type === 'MultiPolygon') g.coordinates = g.coordinates.map(rewind)
  return f
}

// Clamp one axis so the map keeps filling the viewport; if it's smaller than the viewport, centre it.
function clampAxis(t, lo, hi, k, size) {
  const min = size - hi * k
  const max = -lo * k
  return min > max ? (min + max) / 2 : Math.min(max, Math.max(min, t))
}

// Keep the view on the map: you can zoom in and pan around, but never off it. box: the screen
// area the map must fill ({ w, h, kMin }: h stops above the panel at the bottom).
function clampView({ k, x, y }, [[x0, y0], [x1, y1]], box) {
  k = Math.min(box.kMin * MAX_ZOOM, Math.max(box.kMin, k))
  return { k, x: clampAxis(x, x0, x1, k, box.w), y: clampAxis(y, y0, y1, k, box.h) }
}

const NO_INSETS = { top: 0, bottom: 0 }
// The world in map units (Mercator keeps the map flat and rectangular: parallels are straight).
const WORLD_PATH = geoPath(geoMercator().fitExtent([[0, 0], [W, H]], corners(WORLD_BBOX)))
const WORLD_BOUNDS = WORLD_PATH.bounds(corners(WORLD_BBOX))
const GRATICULE_D = WORLD_PATH(GRATICULE)
// The coastline's drawing: the same for every map, so drawn once.
let landD = null
const landPathOf = (land) => (landD ??= WORLD_PATH(land))
// The sea: a box well past the world with the land cut out (drawn with fill-rule evenodd, so lakes
// stay sea). Territories are drawn unclipped and the sea is painted over them to stop them at the
// shore. Same picture as clipping them to the land, but clipping hundreds of shapes to the 59,000-
// point coastline made every repaint about five times slower in Safari (all iPhone browsers).
const SEA_BOX = `M${-W},${-H}H${2 * W}V${2 * H}H${-W}Z`
const seaPathOf = (land) => SEA_BOX + (land ? landPathOf(land) : '')

const overlaps = (box, boxes) => boxes.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])

// A territory's outline in map coordinates, as d3 draws it (so cut at the date line): a list of
// rings, each with its bounding box. Inside means inside an odd number of rings, so holes work.
function outlineOf(f, projection) {
  const rings = []
  let cur
  geoPath(projection, {
    moveTo: (x, y) => rings.push((cur = [[x, y]])),
    lineTo: (x, y) => cur.push([x, y]),
    closePath: () => {},
    arc: () => {},
  })(f)
  return rings
    .filter((r) => r.length >= 3)
    .map((r) => {
      const xs = r.map((p) => p[0]), ys = r.map((p) => p[1])
      return { r, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }
    })
}

function insideOutline(outline, [x, y]) {
  let inside = false
  for (const { r, box } of outline) {
    if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) continue
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j]
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
    }
  }
  return inside
}

// The points of a grid that lie inside an outline, a row at a time: where each row crosses the
// borders tells which of its points are inside.
function gridInside(outline, xs, ys) {
  const out = []
  for (const y of ys) {
    const cross = []
    for (const { r, box } of outline) {
      if (y < box[1] || y > box[3]) continue
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
        const [xi, yi] = r[i], [xj, yj] = r[j]
        if (yi > y !== yj > y) cross.push(((xj - xi) * (y - yi)) / (yj - yi) + xi)
      }
    }
    cross.sort((a, b) => a - b)
    let c = 0
    for (const x of xs) {
      while (c < cross.length && cross[c] < x) c++
      if (c % 2) out.push([x, y])
    }
  }
  return out
}

// How far a point is from the nearest border of an outline.
function distToOutline(outline, [x, y]) {
  let best = Infinity
  for (const { r, box } of outline) {
    const bx = Math.max(box[0] - x, 0, x - box[2]), by = Math.max(box[1] - y, 0, y - box[3])
    if (bx * bx + by * by >= best) continue
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [x0, y0] = r[j], dx = r[i][0] - x0, dy = r[i][1] - y0
      const t = dx || dy ? Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy))) : 0
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y
      best = Math.min(best, ex * ex + ey * ey)
    }
  }
  return Math.sqrt(best)
}

// Whether a segment touches a box (Liang–Barsky clipping).
function segmentHitsBox([x0, y0], [x1, y1], [bx0, by0, bx1, by1]) {
  let t0 = 0, t1 = 1
  const dx = x1 - x0, dy = y1 - y0
  for (const [p, q] of [[-dx, x0 - bx0], [dx, bx1 - x0], [-dy, y0 - by0], [dy, by1 - y0]]) {
    if (p === 0) { if (q < 0) return false; continue }
    const t = q / p
    if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t }
    else { if (t < t0) return false; if (t < t1) t1 = t }
  }
  return true
}

// Whether a box lies wholly inside an outline: no border crosses it, and its centre is inside.
function boxInside(outline, box) {
  for (const { r, box: rb } of outline) {
    if (rb[2] < box[0] || rb[0] > box[2] || rb[3] < box[1] || rb[1] > box[3]) continue
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (segmentHitsBox(r[j], r[i], box)) return false
  }
  return insideOutline(outline, [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2])
}

// Label text widths, measured in the map's label font at 100px.
const LABEL_FONT = '500 100px "Big Caslon", "Libre Caslon Display", Baskerville, Georgia, serif'
const widths = new Map()
let measureCtx
function textWidth(text) {
  if (!widths.has(text)) {
    measureCtx ??= document.createElement('canvas').getContext('2d')
    measureCtx.font = LABEL_FONT
    widths.set(text, measureCtx.measureText(text).width / 100)
  }
  return widths.get(text)
}
// The ways to set a name: on one line, or, if it has several words, on two lines of similar length.
function lineSplits(text) {
  const words = text.split(' ')
  const out = [[text]]
  if (words.length > 1) {
    let best
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ')
      const w = Math.max(textWidth(a), textWidth(b))
      if (!best || w < best.w) best = { w, lines: [a, b] }
    }
    out.push(best.lines)
  }
  return out
}
// Land as a bitmap of the map (2 pixels a map unit), so a city name can tell cheaply whether it
// sits over land or sea and be coloured to stand out on either.
const MASK_SCALE = 2
function landMask(land, projection) {
  const canvas = document.createElement('canvas')
  canvas.width = W * MASK_SCALE
  canvas.height = H * MASK_SCALE
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.scale(MASK_SCALE, MASK_SCALE)
  ctx.beginPath()
  geoPath(projection, ctx)(land)
  ctx.fill()
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  return (x, y) => {
    const px = Math.round(x * MASK_SCALE), py = Math.round(y * MASK_SCALE)
    return px >= 0 && py >= 0 && px < canvas.width && py < canvas.height && data[(py * canvas.width + px) * 4 + 3] > 127
  }
}

const LABEL_MIN_PX = 7 // smaller than this, a name waits until you zoom in

function zoomAt(v, k, [cx, cy], bounds, box) {
  k = Math.min(box.kMin * MAX_ZOOM, Math.max(box.kMin, k))
  return clampView({ k, x: cx - ((cx - v.x) * k) / v.k, y: cy - ((cy - v.y) * k) / v.k }, bounds, box)
}

// Sutherland–Hodgman: clip a ring (screen coords) to an axis-aligned rectangle.
function clipToRect(ring, [[x0, y0], [x1, y1]]) {
  const edges = [
    [(p) => p[0] >= x0, (a, b) => [x0, a[1] + ((b[1] - a[1]) * (x0 - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= x1, (a, b) => [x1, a[1] + ((b[1] - a[1]) * (x1 - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= y0, (a, b) => [a[0] + ((b[0] - a[0]) * (y0 - a[1])) / (b[1] - a[1]), y0]],
    [(p) => p[1] <= y1, (a, b) => [a[0] + ((b[0] - a[0]) * (y1 - a[1])) / (b[1] - a[1]), y1]],
  ]
  let out = ring
  for (const [inside, cross] of edges) {
    const input = out
    out = []
    for (let i = 0; i < input.length; i++) {
      const cur = input[i]
      const prev = input[(i + input.length - 1) % input.length]
      if (inside(cur)) {
        if (!inside(prev)) out.push(cross(prev, cur))
        out.push(cur)
      } else if (inside(prev)) out.push(cross(prev, cur))
    }
    if (!out.length) break
  }
  return out
}

const MIN_PIECE_AREA = 20 // map units²: smaller extra pieces (islands, exclaves) don't get their own label

// Where to put a polity's name: for its largest piece, and any other sizeable piece (Greenland as
// well as Denmark), the point deepest inside it. Not the centroid, which can land in the sea for
// crescent-shaped or scattered empires. Returns [{ point, area }] in map coordinates.
// Only the part inside `frame` ([[x0, y0], [x1, y1]], the playable area) counts, so a label is
// never placed off-screen (the Russian Empire's sits in European Russia on the Europe map).
function labelPoints(f, proj, frame) {
  const g = f.geometry
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []
  const pieces = []
  for (const poly of polys) {
    const rings = poly
      .map((ring) => clipToRect(ring.map((p) => proj(p)).filter((p) => p && Number.isFinite(p[0])), frame))
      .filter((r, i) => i === 0 || r.length >= 3)
    if (rings[0].length < 3) continue
    let a = 0
    const r = rings[0]
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1])
    pieces.push({ area: Math.abs(a) / 2, rings })
  }
  pieces.sort((a, b) => b.area - a.area)
  return pieces
    .filter((p, i) => i === 0 || p.area >= MIN_PIECE_AREA)
    .map(({ area, rings }) => {
      const xs = rings[0].map((p) => p[0]), ys = rings[0].map((p) => p[1])
      return { area, point: polylabel(rings, 0.5), bbox: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }
    })
    .filter(({ point }) => Number.isFinite(point[0]))
}

// Border data comes in chunks (see src/chunks.js); each holds every territory alive at some point
// in its span, with the months it existed (src/dates.js). A month's map is the rows whose span
// contains it; a year without a month is shown as at its end.
const chunkCache = new Map()
function loadChunk(start) {
  if (!chunkCache.has(start)) {
    chunkCache.set(
      start,
      fetch(`${BASE}/data/${start}.json`).then((r) => r.json()),
    )
  }
  return chunkCache.get(start)
}

// Which territories border each other, for picking neighbour colours that differ: two count as
// neighbours when their outlines pass through the same 1° grid cell. (Shared arcs alone miss many
// pairs, since neighbouring territories in the data are often traced separately.)
function nearbyTerritories(features) {
  const cells = new Map()
  features.forEach((f, i) => {
    const g = f.geometry
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates
    for (const poly of polys)
      for (const ring of poly)
        for (const [lon, lat] of ring) {
          const key = `${Math.floor(lon)},${Math.floor(lat)}`
          if (!cells.has(key)) cells.set(key, new Set())
          cells.get(key).add(i)
        }
  })
  const near = features.map(() => new Set())
  for (const ids of cells.values()) {
    if (ids.size < 2) continue
    for (const a of ids) for (const b of ids) if (a !== b) near[a].add(b)
  }
  return near.map((s) => [...s])
}

// Flags (built by scripts/build-flags.mjs): { flags: { id: aspect }, names: { name: [[from, to, id]] } }.
let flagIndex = null
function loadFlags() {
  flagIndex ??= fetch(`${BASE}/flags/index.json`)
    .then((r) => (r.ok ? r.json() : { flags: {}, names: {} }))
    .catch(() => ({ flags: {}, names: {} }))
  return flagIndex
}

// The flag a territory flies in a year: { href, aspect } or null.
function flagOf(index, name, year) {
  if (!index || year < FLAGS_FROM) return null
  const id = index.names[name]?.find(([a, b]) => a <= year && year <= b)?.[2]
  return id ? { href: `${BASE}/flags/${id}.png`, aspect: Math.min(2, Math.max(1, index.flags[id])) } : null
}

const mapCache = new Map()
async function loadMap(year, month) {
  const t = monthIndex(year, month ?? 12)
  if (!mapCache.has(t)) {
    mapCache.set(
      t,
      loadChunk(chunkStart(year)).then((topo) => {
        const alive = {
          type: 'GeometryCollection',
          geometries: topo.objects.borders.geometries.filter(
            (g) => g.type && rowStart(g.properties) <= t && t <= rowEnd(g.properties),
          ),
        }
        const features = feature(topo, alive).features.map(fixWinding)
        // Breakaway regions (src/breakaways.js) and the country each is drawn inside.
        const neighbours = nearbyTerritories(features)
        const parents = parentsOf(alive.geometries.map((g) => (g.properties.Name || '').trim()), neighbours)
        const index = new Map(alive.geometries.map((g, i) => [g, i]))
        const country = (g) => (parents[index.get(g)] >= 0 ? parents[index.get(g)] : index.get(g))
        return {
          features,
          parents,
          neighbours,
          // Only lines shared by two territories: the shores come from the real coastline instead.
          // Not between a breakaway region and its own country: that line is the region's dotted outline.
          borders: mesh(topo, alive, (a, b) => a !== b && country(a) !== country(b)),
        }
      }),
    )
  }
  return mapCache.get(t)
}

// For a month bonus round: the stretch of months around `month` in which the world map looks the same, as { from, to } month
// indexes, so any month in it counts as right. null when it looks the same all year: then there's
// nothing to read the month from, and the round has no month bonus. The map changes where a row
// starts or ends, unless the same territory with the same outline carries on the next month (the
// data splits rows at months for reasons that don't show).
const MIN_CHANGE_KM2 = 5000
export async function monthSpan(year, month) {
  const topo = await loadChunk(chunkStart(year))
  const t = monthIndex(year, month)
  const [lo, hi] = [monthIndex(year - 1, 1), monthIndex(year + 1, 12)]
  const rows = topo.objects.borders.geometries.filter((g) => g.type)
  // A change shows when a territory appears, goes or is renamed, or when the land a territory
  // holds grows or shrinks by more than MIN_CHANGE_KM2 (not a coastline re-cut or an islet).
  const name = (g) => `${g.properties.Name}|${g.properties.MemberOf ?? ''}`
  const km2 = (g) => {
    let a = geoArea(feature(topo, g))
    if (a > 2 * Math.PI) a = 4 * Math.PI - a
    return a * 6371 ** 2
  }
  const shows = (before, after) => {
    const total = (list) => list.reduce((m, g) => m.set(name(g), (m.get(name(g)) ?? 0) + km2(g)), new Map())
    const [a, b] = [total(before), total(after)]
    if (a.size !== b.size || [...a.keys()].some((k) => !b.has(k))) return true
    return [...a].some(([k, v]) => Math.abs(v - b.get(k)) > MIN_CHANGE_KM2)
  }
  // Months c in (lo, hi] where the map changes: the rows ending at c - 1 differ from those starting at c.
  const ending = new Map()
  const starting = new Map()
  for (const g of rows) {
    const [a, b] = [rowStart(g.properties), rowEnd(g.properties) + 1]
    if (a > lo && a <= hi) (starting.get(a) ?? starting.set(a, []).get(a)).push(g)
    if (b > lo && b <= hi) (ending.get(b) ?? ending.set(b, []).get(b)).push(g)
  }
  const changes = [...new Set([...ending.keys(), ...starting.keys()])].filter((c) => {
    const [before, after] = [ending.get(c) ?? [], starting.get(c) ?? []]
    return (before.length || after.length) && shows(before, after)
  })
  const from = Math.max(lo, ...changes.filter((c) => c <= t))
  const to = Math.min(hi, ...changes.filter((c) => c > t).map((c) => c - 1))
  return from <= monthIndex(year, 1) && to >= monthIndex(year, 12) ? null : { from, to }
}

// Each territory's drawing and where its name could go: the slowest part of showing a map, so it's
// worked out once per map (and ahead of time for the next round, see preloadYear), not on every render.
const geometryCache = new WeakMap()
function geometryOf(data) {
  if (!geometryCache.has(data)) {
    const proj = WORLD_PATH.projection()
    // The playable area, kept inside the viewport.
    const frame = [
      [Math.max(0, WORLD_BOUNDS[0][0]), Math.max(0, WORLD_BOUNDS[0][1])],
      [Math.min(W, WORLD_BOUNDS[1][0]), Math.min(H, WORLD_BOUNDS[1][1])],
    ]
    geometryCache.set(data, {
      shapes: data.features.map((f) => ({
        d: WORLD_PATH(f),
        // The check that the point is really inside f catches shapes that wrap across the date line.
        anchors: labelPoints(f, proj, frame).filter((a) => { const geo = proj.invert(a.point); return !!geo && geoContains(f, geo) }),
        outline: outlineOf(f, proj),
      })),
      borders: WORLD_PATH(data.borders),
    })
  }
  return geometryCache.get(data)
}

// When the main thread is free (so it doesn't stutter whatever is being done meanwhile).
const whenIdle = (fn) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 200))

// The next round's map: downloaded and worked out while the player is still on this one.
export function preloadYear(year, month) {
  loadMap(year, month).then((d) => whenIdle(() => geometryOf(d)), () => {})
  loadLand()
}

// A five-pointed star centred on (x, y), r to the tips: how capitals are marked.
function starPoints(x, y, r) {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const d = i % 2 ? r * 0.45 : r
    pts.push(`${x + d * Math.cos(a)},${y + d * Math.sin(a)}`)
  }
  return pts.join(' ')
}

// month: 1–12, or null/undefined for a year's map (as at its end). insets: screen pixels covered
// by panels floating over the map ({ top, bottom }): names stay out from under them, and the map
// can be panned out from under the bottom one.
// viewKey: when it changes, the whole map is shown again (by default at every new date, for the game's
// rounds; the explorer passes a fixed key, so the zoom stays as you change the date).
// rect: where to start instead of the whole map ([x0, y0, x1, y1] in map units, covering the screen;
// regionRect makes one from longitudes and latitudes). still: a picture only, for backgrounds: no
// panning, zooming, names on hover or buttons. onReady: called once the map is drawn.
// mark: a place to point out, the rest of the map dimmed: { name, point, zoom }: the territory of that
// name, point ([lon, lat], optional) a city to ring, zoom whether to move the view there.
export default function MapView({ year, month, insets = NO_INSETS, viewKey = `${year}-${month}`, rect, still, onReady, mark }) {
  const [data, setData] = useState(null)
  const features = data?.features
  const [size, setSize] = useState({ w: W, h: H })
  const [rawView, setView] = useState(null) // null: the whole map, fitted to the box
  const [hover, setHover] = useState(null)
  const [flags, setFlags] = useState(null)
  const [land, setLand] = useState(null)
  const drag = useRef(null)
  const svgRef = useRef(null)

  useEffect(() => {
    let alive = true
    setData(null)
    Promise.all([loadMap(year, month), loadLand()]).then(([d, l]) => {
      if (!alive) return
      setLand(l)
      setData(d)
    })
    return () => {
      alive = false
    }
  }, [year, month])

  useEffect(() => setView(null), [viewKey])
  useEffect(() => {
    if (features) onReady?.()
  }, [features, onReady])

  useEffect(() => {
    let alive = true
    loadFlags().then((f) => alive && setFlags(f))
    return () => {
      alive = false
    }
  }, [])


  // The box's size, in screen pixels.
  const wrapRef = useRef(null)
  useEffect(() => {
    const el = wrapRef.current
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.max(1, e.contentRect.width), h: Math.max(1, e.contentRect.height) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // The screen area the map fills: down to the bottom panel. At its least zoom the map just covers it.
  const box = useMemo(() => {
    const h = Math.max(120, size.h - insets.bottom)
    return { w: size.w, h, kMin: Math.max(size.w / W, h / H) }
  }, [size, insets.bottom])

  const path = WORLD_PATH

  const onLand = useMemo(() => (land ? landMask(land, path.projection()) : null), [land, path])
  const landPath = land ? landPathOf(land) : ''
  const seaPath = seaPathOf(land)
  const bounds = WORLD_BOUNDS
  // The view: the one panned and zoomed to, kept on the map as the box changes size; at first, the
  // whole map centred.
  const view = useMemo(() => {
    if (rawView) return clampView(rawView, bounds, box)
    if (rect) {
      const [x0, y0, x1, y1] = rect
      const k = Math.max(box.kMin, Math.max(box.w / Math.max(1, x1 - x0), box.h / Math.max(1, y1 - y0)))
      return clampView({ k, x: box.w / 2 - ((x0 + x1) / 2) * k, y: box.h / 2 - ((y0 + y1) / 2) * k }, bounds, box)
    }
    const k = box.kMin
    return clampView({ k, x: (box.w - W * k) / 2, y: (box.h - H * k) / 2 }, bounds, box)
  }, [rawView, bounds, box, rect])
  // The whole map, for the recentre button (also when the map started at rect).
  const whole = () => {
    const k = box.kMin
    return { k, x: (box.w - W * k) / 2, y: (box.h - H * k) / 2 }
  }

  const shapes = useMemo(() => {
    if (!features) return []
    const geometry = geometryOf(data).shapes
    // A breakaway region takes its country's colour, a shade darker.
    const parents = data.parents
    const colors = assignColors(features.map((f, i) => ownerOf(features[parents[i] >= 0 ? parents[i] : i].properties)), data.neighbours)
    return features.map((f, i) => {
      const name = (f.properties.Name || '').trim()
      return {
        id: i,
        name,
        label: displayName(name),
        fill: atlasInk(parents[i] >= 0 ? shade(colors[i]) : colors[i]),
        within: parents[i] >= 0 ? (features[parents[i]].properties.Name || '').trim() : null,
        flag: parents[i] >= 0 ? null : flagOf(flags, name, year),
        ...geometry[i],
      }
    })
  }, [features, data, flags, year])

  // Cities of this year, in map coordinates.
  const cities = useMemo(() => {
    const proj = path.projection()
    return citiesIn(year)
      .map((c) => ({ ...c, point: proj([c.lon, c.lat]) }))
      .filter(({ point: p }) => p && p[0] >= bounds[0][0] && p[0] <= bounds[1][0] && p[1] >= bounds[0][1] && p[1] <= bounds[1][1])
  }, [year, path, bounds])
  const zoom = (path.projection().scale() / WORLD_SCALE) * (view.k / ZOOM_BASE)

  // Every territory gets a label, biggest first, set wholly inside its own borders: as large as
  // fits (up to a size that grows with the territory), on two lines if that fits better, without
  // its flag if only that fits. Names that don't fit, or would cover a bigger one, wait until you
  // zoom in; hovering always shows the name. Depends only on the zoom, not on panning.
  const [fontsReady, setFontsReady] = useState(false)
  useEffect(() => {
    document.fonts?.load(LABEL_FONT).then(() => { widths.clear(); setFontsReady(true) })
  }, [])
  // Where the map rests after panning: names are re-placed for the visible part once it stops.
  const [rest, setRest] = useState(view)
  useEffect(() => {
    const t = setTimeout(() => setRest(view), 150)
    return () => clearTimeout(t)
  }, [view])
  const countryLabels = useMemo(() => {
    const k = view.k
    const v = rest.k === k ? rest : view
    // The visible part of the map.
    const m = 6 / k // keep names a little off the edge, and out from under the panels
    const vis = [-v.x / k + m, (insets.top - v.y) / k + m, (size.w - v.x) / k - m, (box.h - v.y) / k - m]
    const candidates = shapes
      .flatMap((s) => s.anchors.map((a, j) => ({ key: `${s.id}-${j}`, text: s.label, flag: s.flag, within: s.within, outline: s.outline, ...a })))
      .sort((a, b) => b.area - a.area)
    const placed = []
    const byText = new Map() // where each name is already shown, so repeats stay well apart
    const out = []
    const apart = 160 / k
    for (const c of candidates) {
      const [x, y] = c.point
      const seen = byText.get(c.text) || []
      if (seen.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < apart)) continue
      const splits = lineSplits(c.text)
      // Spots to try, across the part of the territory on screen, nearest the deepest point first:
      // a long name may fit better off to one side, and a big country's deepest point may be off
      // screen when zoomed in.
      const region = [Math.max(c.bbox[0], vis[0]), Math.max(c.bbox[1], vis[1]), Math.min(c.bbox[2], vis[2]), Math.min(c.bbox[3], vis[3])]
      const [ex, ey] = [region[2] - region[0], region[3] - region[1]]
      if (ex <= 0 || ey <= 0) continue
      const home = [Math.min(region[2], Math.max(region[0], x)), Math.min(region[3], Math.max(region[1], y))]
      // The smallest the name can be; skip territories too small even for that.
      const minSize = LABEL_MIN_PX / k
      const minW = Math.min(...splits.map((ls) => Math.max(...ls.map(textWidth)))) * minSize
      if (minW > ex * 1.05 || minSize * 0.95 > ey * 1.05) continue
      // A grid about a quarter of a smallest name's height apart, at most 32 × 24.
      const nx = Math.min(32, Math.ceil((4 * ex) / minSize)), ny = Math.min(24, Math.ceil((4 * ey) / minSize))
      const xs = Array.from({ length: nx }, (_, i) => region[0] + (ex * (i + 0.5)) / nx)
      const ys = Array.from({ length: ny }, (_, j) => region[1] + (ey * (j + 0.5)) / ny)
      const spots = [...(insideOutline(c.outline, home) ? [home] : []), ...gridInside(c.outline, xs, ys)]
      spots.sort((a, b) => Math.hypot(a[0] - home[0], a[1] - home[1]) - Math.hypot(b[0] - home[0], b[1] - home[1]))
      // Each spot's distance to the border, worked out when first needed: a box fits for sure if
      // its corners are nearer than that, and can't if its half-height isn't.
      const clearance = (p) => (p[2] ??= distToOutline(c.outline, p))
      // Lay the name out at an on-screen size, at the first spot where it fits; null if none.
      const layout = (px, lines, flag) => {
        const size = px / k
        const lineH = size * 1.05
        const textW = Math.max(...lines.map(textWidth)) * size + size * 0.3 // plus the halo
        const flagH = size * 0.8
        const flagW = flag ? flagH * flag.aspect : 0
        const gap = flag ? size * 0.3 : 0
        const w = textW + flagW + gap
        const h = size * 0.95 + lineH * (lines.length - 1)
        if (w > ex * 1.05 || h > ey * 1.05) return null // wider or taller than the land itself
        for (const p of spots) {
          const [sx, sy] = p
          const clear = clearance(p)
          if (clear < h / 2) continue
          const box = [sx - w / 2, sy - h / 2, sx + w / 2, sy + h / 2]
          if (box[0] < vis[0] || box[1] < vis[1] || box[2] > vis[2] || box[3] > vis[3]) continue
          if (overlaps(box, placed) || (clear < Math.hypot(w, h) / 2 && !boxInside(c.outline, box))) continue
          return {
            size, box, lines, lineH,
            at: [sx, sy],
            textX: sx + (flagW + gap) / 2,
            flagBox: flag && { x: sx - w / 2, y: sy - flagH / 2 - size * 0.05, w: flagW, h: flagH },
          }
        }
        return null
      }
      const top = Math.min(26, Math.max(8, 4 + (Math.sqrt(c.area) * k) / 11))
      let fit = null
      for (const flag of c.flag ? [c.flag, null] : [null]) {
        for (let px = top; !fit && px >= LABEL_MIN_PX; px = px > LABEL_MIN_PX && px * 0.88 < LABEL_MIN_PX ? LABEL_MIN_PX : px * 0.88) {
          for (const lines of splits) if ((fit = layout(px, lines, flag))) break
        }
        if (fit) break
      }
      if (!fit) continue
      placed.push(fit.box)
      byText.set(c.text, [...seen, fit.at])
      out.push({ ...c, ...fit, point: fit.at })
    }
    return { countries: out, boxes: placed }
    // fontsReady: measured again once the label font has loaded.
  }, [shapes, view.k, rest, fontsReady, insets.top, size.w, box.h])

  const labels = useMemo(() => {
    const placed = [...countryLabels.boxes]
    // Then the cities, most important first, wherever they don't cover a country's name: the name
    // goes right of the dot, else left, above or below, whichever fits on the visible map.
    const visible = [-view.x / view.k, (insets.top - view.y) / view.k, (size.w - view.x) / view.k, (box.h - view.y) / view.k]
    // The zoom buttons, on the right edge.
    const toMap = (sx, sy) => [(sx - view.x) / view.k, (sy - view.y) / view.k]
    const mid = (insets.top + box.h) / 2
    placed.push([...toMap(size.w - CONTROLS[0], mid - CONTROLS[1] / 2), ...toMap(size.w, mid + CONTROLS[1] / 2)])
    const shown = []
    for (const c of [...cities].sort((a, b) => a.rank - b.rank)) {
      if (zoom < CITY_ZOOM[c.rank]) continue
      const size = CITY_PX[c.rank] / view.k
      const r = (c.capital ? 3.6 : c.rank === 1 ? 2.4 : 1.9) / view.k
      const [x, y] = c.point
      const tw = c.name.length * size * (c.rank === 1 ? 0.62 : 0.58)
      const pad = r + size * 0.35
      const h = size * 0.6
      const spots = [
        { anchor: 'start', tx: x + pad, ty: y, box: [x - r, y - h, x + pad + tw, y + h] },
        { anchor: 'end', tx: x - pad, ty: y, box: [x - pad - tw, y - h, x + r, y + h] },
        { anchor: 'middle', tx: x, ty: y - pad - h, box: [x - tw / 2, y - pad - 2 * h, x + tw / 2, y + r] },
        { anchor: 'middle', tx: x, ty: y + pad + h, box: [x - tw / 2, y - r, x + tw / 2, y + pad + 2 * h] },
      ]
      const inView = ([x0, y0, x1, y1]) => x0 >= visible[0] && x1 <= visible[2] && y0 >= visible[1] && y1 <= visible[3]
      const spot = spots.find((p) => inView(p.box) && !overlaps(p.box, placed))
      if (!spot) continue
      placed.push(spot.box)
      // Over the sea if most of the name is: sample points along its middle.
      const [bx0, , bx1] = spot.box, my = spot.ty
      const xs = [0.1, 0.3, 0.5, 0.7, 0.9].map((f) => bx0 + (bx1 - bx0) * f)
      const sea = !!onLand && xs.filter((sx) => !onLand(sx, my)).length >= 3
      shown.push({ ...c, size, r, sea, ...spot })
    }
    return { countries: countryLabels.countries, cities: shown }
  }, [countryLabels, cities, view, zoom, onLand, insets.top, size.w, box.h])

  // --- pan & zoom (a mouse wheel, a drag, or two fingers to pinch) ---
  // From the map's box, which stays put (the svg itself is moved while a finger or the mouse drags it).
  function toSvg(e) {
    const r = wrapRef.current.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  function onWheel(e) {
    const [mx, my] = toSvg(e)
    setView(zoomAt(view, view.k * (e.deltaY < 0 ? 1.2 : 1 / 1.2), [mx, my], bounds, box))
  }
  useEffect(() => {
    const el = svgRef.current
    const stop = (e) => e.preventDefault()
    el.addEventListener('wheel', stop, { passive: false })
    return () => el.removeEventListener('wheel', stop)
  }, [])
  // While the map is dragged or pinched by touch, the picture already drawn is moved and scaled as it is (a
  // CSS transform the graphics chip applies), instead of drawing every territory again for each
  // movement of the finger: that redrawing is what makes a phone stutter. The map is drawn afresh
  // at its new place when the gesture ends (and now and then during a long drag, to fill in the edges).
  // A mouse drag draws every movement in full: a computer keeps up, and the edges never show blank.
  const pointers = useRef(new Map())
  const live = useRef(null) // the view the gesture has reached, not drawn yet
  const drawn = useRef(null) // the view last drawn
  const lastDraw = useRef(0)
  const showLive = useCallback(() => {
    const el = svgRef.current
    const v = live.current
    if (!el) return
    if (!v) {
      el.style.transform = ''
      return
    }
    const d = drawn.current
    const sc = v.k / d.k
    el.style.transform = `translate(${v.x - d.x * sc}px, ${v.y - d.y * sc}px) scale(${sc})`
  }, [])
  // After each drawing, the transform is set again against it (to nothing, once the gesture is over).
  useLayoutEffect(() => {
    drawn.current = view
    showLive()
  }, [view, showLive])
  function moveTo(v, pinching, mouse) {
    if (mouse) {
      live.current = null
      setView(v)
      return
    }
    live.current = v
    const now = performance.now()
    if (!pinching && now - lastDraw.current > 400) {
      lastDraw.current = now
      setView(v)
    } else showLive()
  }
  const current = () => live.current ?? view
  function onPointerDown(e) {
    pointers.current.set(e.pointerId, toSvg(e))
    e.currentTarget.setPointerCapture(e.pointerId)
    lastDraw.current = performance.now()
    drag.current = pointers.current.size === 1 ? { start: toSvg(e), view: current() } : { pinch: [...pointers.current.values()], view: current() }
  }
  function onPointerMove(e) {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.set(e.pointerId, toSvg(e))
    const d = drag.current
    if (!d) return
    if (d.pinch && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()]
      const [a0, b0] = d.pinch
      const k = d.view.k * (Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(1, Math.hypot(a0[0] - b0[0], a0[1] - b0[1])))
      const c0 = [(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2]
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      const z = zoomAt(d.view, k, c0, bounds, box)
      moveTo(clampView({ ...z, x: z.x + c[0] - c0[0], y: z.y + c[1] - c0[1] }, bounds, box), true, e.pointerType === 'mouse')
    } else if (d.start) {
      const [x, y] = toSvg(e)
      moveTo(clampView({ ...d.view, x: d.view.x + x - d.start[0], y: d.view.y + y - d.start[1] }, bounds, box), false, e.pointerType === 'mouse')
    }
  }
  function endDrag(e) {
    if (e) pointers.current.delete(e.pointerId)
    // Lifting one finger of a pinch carries on as a drag with the other.
    const left = [...pointers.current.values()]
    drag.current = left.length === 1 ? { start: left[0], view: current() } : null
    if (left.length === 0 && live.current) {
      const v = live.current
      live.current = null
      setView(v)
    }
  }
  // The marked place, and the view that shows it: its largest piece (or the city) in the middle of
  // the free part of the map. Without a mark any more, the whole map again.
  const markD = useMemo(() => (mark ? shapes.filter((s) => s.name === mark.name).map((s) => s.d).join('') : ''), [mark, shapes])
  const markAt = mark?.point ? path.projection()(mark.point) : null
  const zoomed = useRef(false)
  useEffect(() => {
    if (!mark?.zoom) {
      if (zoomed.current) setView(null)
      zoomed.current = false
      return
    }
    const piece = shapes.filter((s) => s.name === mark.name).flatMap((s) => s.anchors).sort((a, b) => b.area - a.area)[0]
    if (!markAt && !piece) return
    const [x0, y0, x1, y1] = markAt ? [...markAt, ...markAt] : piece.bbox
    const free = box.h - insets.top
    const k = Math.min(box.kMin * (markAt ? 3 : 5), Math.max(box.kMin, Math.min(box.w / (x1 - x0), free / (y1 - y0)) * 0.6))
    zoomed.current = true
    setView({ k, x: box.w / 2 - ((x0 + x1) / 2) * k, y: insets.top + free / 2 - ((y0 + y1) / 2) * k })
    // Only when the mark changes: after that the player can pan and zoom away.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mark])

  // The map itself: rebuilt only when the map or the territory under the pointer changes, not on
  // every frame of a pan or a pinch (only the transform around it changes then).
  const layers = useMemo(() => (
    <>
      <path d={landPath} className="land" />
      <g>
      {/* Bleed: the historical shapes don't hug the real coastline exactly, so each polity
          gets a wide stroke in its own colour underneath to fill the gaps up to the shore. */}
      {shapes.map((s) => (
        <path key={`b${s.id}`} d={s.d} fill={s.fill} stroke={s.fill} className="bleed" />
      ))}
      {shapes.map((s) => (
        <path
          key={s.id}
          d={s.d}
          fill={s.fill}
          className={`polity ${hover === s.id ? 'hover' : ''}`}
          onPointerEnter={() => setHover(s.id)}
          onPointerLeave={() => setHover((h) => (h === s.id ? null : h))}
        />
      ))}
      {shapes.filter((s) => s.within).map((s) => (
        <path key={`d${s.id}`} d={s.d} className="breakaway" />
      ))}
      {data && <path d={geometryOf(data).borders} className="borders" />}
      {markD && (
        <>
          <rect x={-W} y={-H} width={3 * W} height={3 * H} className="mark-dim" />
          <path d={markD} className="mark" />
        </>
      )}
      </g>
      {/* The sea over the territories (see SEA_BOX), and the graticule on the sea only. */}
      <path d={seaPath} className="ocean" fillRule="evenodd" />
      <path d={GRATICULE_D} className="graticule" clipPath="url(#sea-clip)" />
    </>
  ), [shapes, hover, landPath, seaPath, data, markD])

  const zoomBy = (f) => setView(zoomAt(view, view.k * f, [box.w / 2, (insets.top + box.h) / 2], bounds, box))

  return (
    <div className={`map-wrap${still ? ' still' : ''}`} ref={wrapRef}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${size.w} ${size.h}`}
        className="map"
        aria-hidden={still || undefined}
        {...(!still && {
          onWheel,
          onPointerDown,
          onPointerMove,
          onPointerUp: endDrag,
          onPointerCancel: endDrag,
          onPointerLeave: () => setHover(null),
        })}
      >
        <defs>
          <clipPath id="sea-clip">
            <path d={seaPath} clipRule="evenodd" />
          </clipPath>
        </defs>
        <rect width={size.w} height={size.h} className="ocean" />
        <g transform={`translate(${view.x},${view.y}) scale(${view.k})`}>
          {layers}
          <path d={landPath} className="coast" />
          {labels.cities.map((c) => (
            <g key={`c-${c.name}-${c.lon}`} className={`city rank${c.rank}${c.capital ? ' capital' : ''}${c.sea ? ' sea' : ''}`}>
              {c.capital ? <polygon points={starPoints(c.point[0], c.point[1], c.r)} /> : <circle cx={c.point[0]} cy={c.point[1]} r={c.r} />}
              <text x={c.tx} y={c.ty} textAnchor={c.anchor} style={{ fontSize: c.size, strokeWidth: c.size * 0.3 }}>
                {c.name}
              </text>
            </g>
          ))}
          {labels.countries.map((s) => (
            <g key={s.key}>
              {s.flagBox && (
                <>
                  <image href={s.flag.href} x={s.flagBox.x} y={s.flagBox.y} width={s.flagBox.w} height={s.flagBox.h} preserveAspectRatio="none" />
                  <rect x={s.flagBox.x} y={s.flagBox.y} width={s.flagBox.w} height={s.flagBox.h} className="flag-edge" />
                </>
              )}
              <text x={s.textX} y={s.point[1]} className={s.within ? 'label within' : 'label'} style={{ fontSize: s.size, strokeWidth: s.size * 0.22 }}>
                {s.lines.map((line, i) => (
                  <tspan key={i} x={s.textX} y={s.point[1] + (i - (s.lines.length - 1) / 2) * s.lineH}>
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          ))}
          {markAt && <circle cx={markAt[0]} cy={markAt[1]} r={11 / view.k} className="mark-ring" />}
        </g>
      </svg>
      {!features && !still && <div className="map-loading">Unrolling the map…</div>}
      {!still && hover !== null && shapes[hover]?.name && (
        <div className="tooltip" style={{ top: insets.top + 12 }}>
          {shapes[hover].flag && <img src={shapes[hover].flag.href} alt="" className="tooltip-flag" />}
          {shapes[hover].name}
          {shapes[hover].within && <span className="tooltip-note"> · disputed, drawn within {shapes[hover].within}</span>}
        </div>
      )}
      {!still && <div className="map-controls glass" style={{ top: (insets.top + box.h) / 2 }}>
        <button aria-label="Zoom in" onClick={() => zoomBy(1.5)}><img src={`${BASE}/brand/icons/ui-zoom-in.svg`} alt="" /></button>
        <button aria-label="Zoom out" onClick={() => zoomBy(1 / 1.5)}><img src={`${BASE}/brand/icons/ui-zoom-out.svg`} alt="" /></button>
        <button aria-label="Show the whole map" onClick={() => setView(whole())}><img src={`${BASE}/brand/icons/ui-recenter.svg`} alt="" /></button>
      </div>}
    </div>
  )
}

// The world in map units, also for regionRect below.
const thumbPath = WORLD_PATH

// A region's rect in map units, for MapView's rect: [west, south, east, north] in degrees.
export function regionRect(bbox) {
  const [[x0, y0], [x1, y1]] = thumbPath.bounds(corners(bbox))
  return [x0, y0, x1, y1]
}

// A small, still picture of a round's map for the results: the whole world, the borders only, no names.
export function MapThumb({ year, month }) {
  const [data, setData] = useState(null)
  const [land, setLand] = useState(null)
  useEffect(() => {
    let alive = true
    Promise.all([loadMap(year, month), loadLand()]).then(([d, l]) => alive && (setData(d), setLand(l)))
    return () => {
      alive = false
    }
  }, [year, month])
  const shapes = useMemo(() => {
    if (!data) return []
    const { features, parents, neighbours } = data
    const colors = assignColors(features.map((f, i) => ownerOf(features[parents[i] >= 0 ? parents[i] : i].properties)), neighbours)
    const geometry = geometryOf(data).shapes // already worked out for the round that was played
    return features.map((f, i) => ({ d: geometry[i].d, fill: atlasInk(parents[i] >= 0 ? shade(colors[i]) : colors[i]) }))
  }, [data])
  const landPath = land ? landPathOf(land) : ''
  return (
    <svg className="map-thumb" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x={-W} y={-H} width={3 * W} height={3 * H} className="ocean" />
      <path d={landPath} className="land" />
      {shapes.map((s, i) => <path key={i} d={s.d} fill={s.fill} stroke={s.fill} className="bleed" />)}
      {data && <path d={geometryOf(data).borders} className="borders" />}
      <path d={seaPathOf(land)} className="ocean" fillRule="evenodd" />
    </svg>
  )
}
