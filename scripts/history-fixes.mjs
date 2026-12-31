// Historical corrections to Cliopatria, applied by scripts/build-cliopatria.mjs after RENAMES.
//
// Each fix is [name, from, to, action]: it touches the rows of territory `name` for the years
// from–to (inclusive), splitting a row that only partly overlaps. from and to can also be months,
// '2014-03' (from March 2014; as `to`, until the end of that month). Actions:
//   { rename: 'New name' }   those years get another name (with `wikidata`, another Wikidata ID too)
//   { drop: true }           those years are removed (a state that ended earlier, a duplicate)
//   { member: '(Empire)' }   those years belong to another empire ('' for none)
//   { extend: year }         the row ending in year `to` is stretched to end at `year` (or a month,
//                            '1991-12': a state that lasted longer than the data says; `from` is ignored)
//   { restore: year, as: 'Name', member: '(Empire)' }
//                            `name`'s shape in `year` is drawn for from–to as `as` (default
//                            `name`), and cut out of everything else drawn there in those years:
//                            a country the source swallows into a neighbour (Czechoslovakia
//                            inside the Soviet Union's shape 1969–1990)
//   { draw: [[lon, lat], …], as, member, wikidata }
//                            a hand-drawn outline (kept to land), for borders the source lacks;
//                            cut out of everything else drawn there in those years
// `restore` and `draw` also take:
//   within: [name, year]     keep only the part inside that territory's shape in that year (the
//                            Louisiana Purchase is the part of the 1890 United States inside an outline)
//   under: true              fill only land nobody else holds instead of cutting into it
//   eraseFrom: [names]       only cut the shape out of those territories and add nothing (Crimea out
//                            of Ukraine once Russia holds it)
//   sea: true                (draw) don't keep the outline to land: with eraseFrom, to cut away
//                            everything inside it, coastal slivers included
// Add `parts: [west, south, east, north]` (degrees) to rename, drop or re-member only the pieces
// of the shape whose centre lies in that box, and leave the rest alone: Algeria left inside
// France's shape after 1962, a colony drawn as part of its neighbour.
// Fixes run in order, so a later fix sees the names an earlier one gave.

// The fixes themselves are in scripts/history-fixes/, one file per era, applied oldest first.
// civil-wars.mjs, world-war-2.mjs, divided-germany.mjs, wars-1900s.mjs and blank-land-1900s.mjs are applied later, once the changes
// have their months (see LATE_FIXES).

import fs from 'fs'
import { geoArea, geoBounds, geoCentroid, geoContains } from 'd3-geo'
import mapshaper from 'mapshaper'
import { parseMonth, rowStart, rowEnd, withSpan } from '../src/dates.js'
import era1 from './history-fixes/1-999.mjs'
import era2 from './history-fixes/1000-1499.mjs'
import era3 from './history-fixes/1500-1799.mjs'
import era4 from './history-fixes/1800-1899.mjs'
import era5 from './history-fixes/1900-1999.mjs'
import restores from './history-fixes/restores.mjs'
import bordersEurope from './history-fixes/borders-europe.mjs'
import bordersAmericas from './history-fixes/borders-americas.mjs'
import bordersAsiaAfrica from './history-fixes/borders-asia-africa.mjs'
import civilWars from './history-fixes/civil-wars.mjs'
import worldWar2 from './history-fixes/world-war-2.mjs'
import dividedGermany from './history-fixes/divided-germany.mjs'
import blankLand from './history-fixes/blank-land-1900s.mjs'
import wars from './history-fixes/wars-1900s.mjs'
// Wars drawn month by month, each self-contained (it resets its war first), so they come last.
import frontsSpain from './history-fixes/fronts-spain.mjs'
import frontsRussia from './history-fixes/fronts-russia.mjs'
import frontsUsCivilWar from './history-fixes/fronts-us-civil-war.mjs'
import frontsMediterranean from './history-fixes/fronts-mediterranean.mjs'
import frontsChina from './history-fixes/fronts-china.mjs'
import frontsPacific from './history-fixes/fronts-pacific.mjs'
import independence from './history-fixes/independence.mjs'

export const FIXES = [...era1, ...era2, ...era3, ...era4, ...era5, ...restores, ...bordersEurope, ...bordersAmericas, ...bordersAsiaAfrica]
// Applied in a second pass, after the border changes are dated to the month, so their dates are exact.
export const LATE_FIXES = [...civilWars, ...worldWar2, ...dividedGermany, ...wars, ...blankLand,
  ...frontsSpain, ...frontsRussia, ...frontsUsCivilWar, ...frontsMediterranean, ...frontsChina, ...frontsPacific, ...independence]

const P = (f) => f.properties

// A polygon wound the wrong way covers the globe minus itself; its centre would be the antipode.
const upright = (rings) => (geoArea({ type: 'Polygon', coordinates: rings }) > 2 * Math.PI ? rings.map((r) => [...r].reverse()) : rings)

// [pieces whose centre is in the box, the other pieces], as features (either may be null).
function byBox(f, [w, s, e, n]) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  const inBox = (rings) => {
    const [x, y] = geoCentroid({ type: 'Polygon', coordinates: upright(rings) })
    return x >= w && x <= e && y >= s && y <= n
  }
  const make = (ps) => (ps.length ? { ...f, properties: { ...P(f) }, geometry: { type: 'MultiPolygon', coordinates: ps } } : null)
  return [make(polys.filter(inBox)), make(polys.filter((r) => !inBox(r)))]
}

// Splits a row at months from–to (month indexes): the part inside, and the parts before and after.
function split(f, from, to) {
  const [a, b] = [rowStart(P(f)), rowEnd(P(f))]
  const part = (x, y) => ({ ...f, properties: withSpan(P(f), x, y) })
  const inside = part(Math.max(a, from), Math.min(b, to))
  const outside = []
  if (a < from) outside.push(part(a, from - 1))
  if (b > to) outside.push(part(to + 1, b))
  return { inside, outside }
}

// Whether two geoBounds boxes overlap. A box whose west edge is east of its east edge crosses the
// 180° meridian (Russia with Chukotka, the United States with the Aleutians): it's two lon ranges.
const lonRanges = ([[w], [e]]) => (w <= e ? [[w, e]] : [[w, 180], [-180, e]])
const overlaps = (a, b) =>
  a[0][1] <= b[1][1] && b[0][1] <= a[1][1] && lonRanges(a).some(([w1, e1]) => lonRanges(b).some(([w2, e2]) => w1 <= e2 && w2 <= e1))
const KM2 = 1 / 6371 ** 2 // one km², in steradians (geoArea's unit)
const FC = (features) => ({ type: 'FeatureCollection', features })
const multi = (fs) => ({ type: 'MultiPolygon', coordinates: fs.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)) })
const shapeFeature = (geometry) => ({ type: 'Feature', properties: {}, geometry })

// Runs one mapshaper command on in-memory layers: '-i a.json -erase b.json' → the features left.
export async function mapshape(cmd, layers) {
  const out = await mapshaper.applyCommands(`${cmd} -o out.json format=geojson`, layers)
  const json = JSON.parse(out['out.json'])
  // Layers without attributes come back as a bare GeometryCollection.
  const features = (json.features ?? json.geometries.map(shapeFeature)).filter((f) => f.geometry)
  // mapshaper writes RFC 7946 winding (outer rings anticlockwise), the reverse of the source data
  // and of d3; fed back into mapshaper it reads as holes. Turn every ring back.
  for (const f of features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
    f.geometry = { type: 'MultiPolygon', coordinates: nestHoles(polys).map(upright) }
  }
  return features
}

// When several rows with the same outline are cut in one go (a state's rows for successive years),
// mapshaper can hand an enclave's hole back as a polygon of its own, lying inside the shape it was
// cut from: the enclave would then be drawn twice. Such a polygon is put back as a hole.
const ringArea = (r) => r.reduce((t, [x, y], i) => t + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * y, 0) / 2
function inRing([x, y], r) {
  let inside = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i]
    const [xj, yj] = r[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
function nestHoles(polys) {
  if (polys.length < 2) return polys
  const out = polys.map((rings) => [...rings]).sort((a, b) => Math.abs(ringArea(b[0])) - Math.abs(ringArea(a[0])))
  for (let i = out.length - 1; i > 0; i--) {
    const [ring, ...holes] = out[i]
    if (holes.length) continue
    // Every corner inside a bigger polygon's outline (and not in one of its holes: that is an island in a lake).
    const host = out.slice(0, i).find((big) => ring.every((pt) => inRing(pt, big[0])) && !big.slice(1).some((h) => inRing(ring[0], h)))
    if (!host) continue
    host.push(Math.sign(ringArea(ring)) === Math.sign(ringArea(host[0])) ? [...ring].reverse() : ring)
    out.splice(i, 1)
  }
  return out
}

let land = null
async function landShape() {
  if (!land) {
    const { feature } = await import('topojson-client')
    const topo = JSON.parse(fs.readFileSync(new URL('../node_modules/world-atlas/land-50m.json', import.meta.url)))
    land = feature(topo, topo.objects.land)
  }
  return land
}

// The rows alive in `year` named `name`, as one shape (null if none).
function rowShape(features, name, year) {
  const rows = features.filter((f) => P(f).Name === name && P(f).FromYear <= year && year <= P(f).ToYear)
  return rows.length ? { geometry: multi(rows), template: rows[0], rows } : null
}

// The new shape a `restore` or `draw` fix describes, or null.
async function newShape(features, [name, , , act]) {
  let geometry
  let template = null
  if (act.restore !== undefined) {
    const row = rowShape(features, name, act.restore)
    if (!row) return null
    ;({ geometry, template } = row)
  } else {
    // A hand-drawn outline ([lon, lat] corners), kept to land.
    const ring = [...act.draw, act.draw[0]]
    const outline = shapeFeature({ type: 'Polygon', coordinates: [geoArea({ type: 'Polygon', coordinates: [ring] }) > 2 * Math.PI ? ring : [...ring].reverse()] })
    // (With `sea: true` the outline is used as drawn: for cutting, where the shapes' own coasts matter.)
    const clipped = act.sea ? [outline] : await mapshape('-i a.json -clip b.json', { 'a.json': FC([outline]), 'b.json': await landShape() })
    if (!clipped.length) return null
    geometry = multi(clipped)
  }
  if (act.within) {
    // Only the part inside another territory's shape in some year: [name, year].
    const outer = rowShape(features, act.within[0], act.within[1])
    if (!outer) return null
    let inside = await mapshape('-i a.json -clip b.json', { 'a.json': FC([shapeFeature(geometry)]), 'b.json': FC([shapeFeature(outer.geometry)]) })
    // mapshaper sometimes finds nothing inside two neighbouring rows taken together (Iran and its
    // Shatt al-Arab bank, 1979) though each alone gives a piece: then clip to them one at a time.
    if (!inside.length && outer.rows.length > 1) {
      for (const row of outer.rows) inside.push(...(await mapshape('-i a.json -clip b.json', { 'a.json': FC([shapeFeature(geometry)]), 'b.json': FC([row]) })))
    }
    if (!inside.length) return null
    geometry = multi(inside)
    template ??= outer.template
  }
  return { geometry, template }
}

// `restore` / `draw`: draws a shape for from–to as a territory of its own. Normally it is cut out of
// everything else drawn there in those years; with `under: true` it only fills land nobody holds.
async function addShape(features, fix) {
  const [name, , , act] = fix
  const [from, to] = [parseMonth(fix[1]), parseMonth(fix[2], true)]
  const made = await newShape(features, fix)
  if (!made) {
    console.warn(`Fix matched nothing: ${name} ${fix[1]}–${fix[2]} ${JSON.stringify(act).slice(0, 120)}`)
    return features
  }
  const box = geoBounds(made.geometry)
  const props = { ...(made.template ? P(made.template) : { Wikidata: null, MemberOf: null }), Name: act.as ?? name }
  if (act.member !== undefined) props.MemberOf = act.member || null
  if (act.wikidata !== undefined) props.Wikidata = act.wikidata
  const near = (f) => !(rowEnd(P(f)) < from || rowStart(P(f)) > to) && overlaps(geoBounds(f), box)
  if (!act.under) {
    const keep = []
    const left = []
    for (const f of features) {
      if (!near(f) || (act.eraseFrom && !act.eraseFrom.includes(P(f).Name))) { keep.push(f); continue }
      // Only the pieces near the new shape go through the cut: far-off pieces (islands across the
      // 180° line) confuse mapshaper's flat-map clipping and can come back bloated. One row at a
      // time: rows of different years overlap, and cut together in one layer mapshaper builds one
      // topology for all of them and can lose land (mainland Armenia 1996–99, East Anglia).
      const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
      const isNear = (c) => overlaps(geoBounds({ type: 'Polygon', coordinates: upright(c) }), box)
      const nearby = { type: 'MultiPolygon', coordinates: polys.filter(isNear) }
      if (!nearby.coordinates.length) { keep.push(f); continue }
      const rest = await mapshape('-i a.json -erase b.json', { 'a.json': FC([{ ...f, geometry: nearby }]), 'b.json': FC([shapeFeature(made.geometry)]) })
      // A row the shape doesn't actually reach stays whole, rather than split into months for nothing.
      if (Math.abs(geoArea(nearby) - rest.reduce((t, g) => t + geoArea(g), 0)) < KM2) { keep.push(f); continue }
      const { inside, outside } = split(f, from, to)
      keep.push(...outside)
      const pieces = [...polys.filter((c) => !isNear(c)), ...(rest.length ? multi(rest).coordinates : [])]
      if (pieces.length) left.push({ ...inside, properties: { ...P(inside) }, geometry: { type: 'MultiPolygon', coordinates: pieces } })
    }
    if (act.eraseFrom) return [...keep, ...left]
    return [...keep, ...left, { type: 'Feature', geometry: made.geometry, properties: withSpan(props, from, to) }]
  }
  // Under: one piece per stretch of months in which the neighbours stay the same.
  const others = features.filter(near)
  const cuts = new Set([from, to + 1])
  for (const f of others) for (const t of [rowStart(P(f)), rowEnd(P(f)) + 1]) if (t > from && t <= to) cuts.add(t)
  const edges = [...cuts].sort((a, b) => a - b)
  const added = []
  for (let i = 0; i < edges.length - 1; i++) {
    const [a, b] = [edges[i], edges[i + 1] - 1]
    const there = others.filter((f) => rowStart(P(f)) <= a && b <= rowEnd(P(f)))
    // One piece of land at a time: erasing a whole layer at once, mapshaper sometimes takes away
    // everything (the 1946 Kingdom of Greece with two small islets touching its coast erased all of
    // the 1949 shape, holes included, and left Thessaly blank).
    let left = [shapeFeature(made.geometry)]
    for (const f of there) {
      for (const c of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) {
        if (!left.length || !overlaps(geoBounds({ type: 'Polygon', coordinates: upright(c) }), box)) continue
        left = await mapshape('-i a.json -erase b.json', { 'a.json': FC(left), 'b.json': FC([shapeFeature({ type: 'Polygon', coordinates: c })]) })
      }
    }
    if (left.length) added.push({ type: 'Feature', geometry: multi(left), properties: withSpan(props, a, b) })
  }
  return [...features, ...added]
}

export async function applyFixes(features, fixes) {
  // Same winding everywhere (the source's, d3's), however the features were read: mapshaper's own
  // output, which build-cliopatria.mjs feeds in, has it the other way round.
  let out = features.map((f) => {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
    return { ...f, geometry: { type: 'MultiPolygon', coordinates: polys.map(upright) } }
  })
  for (const fix of fixes) {
    const [name, , , act] = fix
    if (act.restore !== undefined || act.draw) { out = await addShape(out, fix); continue }
    const [from, to] = [parseMonth(fix[1]), parseMonth(fix[2], true)]
    let hits = 0
    const next = []
    for (const f of out) {
      if (P(f).Name !== name) { next.push(f); continue }
      if (act.extend !== undefined) {
        if (P(f).ToYear === fix[2]) { next.push({ ...f, properties: withSpan(P(f), rowStart(P(f)), parseMonth(act.extend, true)) }); hits++ }
        else next.push(f)
        continue
      }
      if (rowEnd(P(f)) < from || rowStart(P(f)) > to) { next.push(f); continue }
      const { inside: span, outside } = split(f, from, to)
      next.push(...outside)
      let inside = span
      if (act.parts) {
        const [picked, rest] = byBox(span, act.parts)
        if (rest) next.push(rest)
        if (!picked) continue
        inside = picked
      }
      hits++
      if (act.drop) continue
      if (act.rename !== undefined) P(inside).Name = act.rename
      if (act.member !== undefined) P(inside).MemberOf = act.member || null
      if (act.wikidata !== undefined) P(inside).Wikidata = act.wikidata
      next.push(inside)
    }
    if (!hits) console.warn(`Fix matched nothing: ${name} ${fix[1]}–${fix[2]} ${JSON.stringify(act)}`)
    out = next
  }
  return out
}

// Fixes that add a piece to a state (a `restore` within another shape, a fill `under` the rest) leave
// it as a row of its own beside the state's main row: the map would draw a border between them and
// label both. So rows with the same name and empire that exist at the same time are merged into one
// shape for each stretch of months in which the same rows overlap. Run once, after all fixes.
export async function mergeSameRows(features, log = console.log) {
  const groups = new Map()
  features.forEach((f, i) => {
    const k = `${P(f).Name}|${P(f).MemberOf ?? ''}`
    if (!groups.has(k)) groups.set(k, [])
    groups.get(k).push(i)
  })
  const drop = new Set()
  const added = []
  let merged = 0
  for (const rows of groups.values()) {
    if (rows.length < 2) continue
    // Rows of the group that overlap another in time, in clusters (overlap chains).
    const sorted = [...rows].sort((a, b) => rowStart(P(features[a])) - rowStart(P(features[b])))
    const clusters = []
    let cur = null
    let curEnd = -Infinity
    for (const i of sorted) {
      const p = P(features[i])
      if (cur && rowStart(p) <= curEnd) { cur.push(i); curEnd = Math.max(curEnd, rowEnd(p)) }
      else { cur = [i]; clusters.push(cur); curEnd = rowEnd(p) }
    }
    for (const cl of clusters) {
      if (cl.length < 2) continue
      const cuts = [...new Set(cl.flatMap((i) => [rowStart(P(features[i])), rowEnd(P(features[i])) + 1]))].sort((a, b) => a - b)
      const area = (i) => geoArea(features[i])
      for (let k = 0; k < cuts.length - 1; k++) {
        const [a, b] = [cuts[k], cuts[k + 1] - 1]
        const alive = cl.filter((i) => rowStart(P(features[i])) <= a && b <= rowEnd(P(features[i])))
        if (!alive.length) continue
        const main = alive.reduce((m, i) => (area(i) > area(m) ? i : m))
        let geometry = features[main].geometry
        if (alive.length > 1) {
          const out = await mapshape('-i a.json -dissolve2', { 'a.json': FC(alive.map((i) => shapeFeature(features[i].geometry))) })
          geometry = multi(out)
          merged++
        }
        added.push({ ...features[main], geometry, properties: withSpan(P(features[main]), a, b) })
      }
      for (const i of cl) drop.add(i)
    }
  }
  log(`Merged same-name rows into one shape in ${merged} stretches`)
  return dropStrayHoles([...features.filter((_, i) => !drop.has(i)), ...added], log)
}

// Holes lying outside their own polygon. Cutting a shape out of a row that already had a hole there
// (Luxembourg out of Nazi Germany, 1944) can leave the hole ring behind once the outer ring no longer
// goes round it; d3 then counts the hole's land as the row's (winding), drawing it over the neighbour.
function dropStrayHoles(features, log) {
  let dropped = 0
  const clean = (rings) => {
    if (rings.length < 2 || geoArea({ type: 'Polygon', coordinates: [rings[0]] }) > 2 * Math.PI) return rings
    const outer = { type: 'Polygon', coordinates: [rings[0]] }
    const kept = rings.filter((ring, i) => {
      if (i === 0) return true
      const step = Math.max(1, Math.floor(ring.length / 6))
      const inside = ring.some((pt, k) => k % step === 0 && geoContains(outer, pt))
      if (!inside) dropped++
      return inside
    })
    return kept
  }
  const out = features.map((f) => {
    const g = f.geometry
    if (g?.type === 'Polygon') return { ...f, geometry: { ...g, coordinates: clean(g.coordinates) } }
    if (g?.type === 'MultiPolygon') return { ...f, geometry: { ...g, coordinates: g.coordinates.map(clean) } }
    return f
  })
  log(`Dropped ${dropped} hole rings lying outside their polygon`)
  return out
}
