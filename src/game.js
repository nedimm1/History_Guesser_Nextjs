import { MIN_YEAR, MAX_YEAR } from './chunks'
import { MONTHS_FROM, MONTH_NAMES, monthIndex, yearOf, monthOf } from './dates'

export { MIN_YEAR, MAX_YEAR, MONTHS_FROM, MONTH_NAMES }
export const ROUNDS = 5
export const MAX_POINTS = 5000

// What a game covers. Every round shows the whole world. from/to are years, except in the world
// wars, which are played by the month (months: true, from/to as 'YYYY-MM'): there almost every
// month has its own map.
export const PERIODS = {
  all: { label: 'All of History', from: MIN_YEAR, to: MAX_YEAR },
  medieval: { label: 'Ancient & Medieval', from: MIN_YEAR, to: 1499 },
  early: { label: 'Early Modern', from: 1500, to: 1799 },
  c19: { label: '19th Century', from: 1800, to: 1899 },
  c20: { label: '20th Century', from: 1900, to: 1999 },
  ww1: { label: 'World War I', from: '1914-07', to: '1918-11', months: true },
  ww2: { label: 'World War II', from: '1939-09', to: '1945-09', months: true },
  cold: { label: 'Cold War', from: 1947, to: 1991 },
  modern: { label: 'Modern Times', from: 1992, to: MAX_YEAR },
}

// A period's span as month indexes (src/dates.js), whatever unit it is given in.
const monthRange = (p) =>
  p.months
    ? [p.from, p.to].map((ym) => monthIndex(...ym.split('-').map(Number)))
    : [monthIndex(p.from, 1), monthIndex(p.to, 12)]

// "1800 – 1899", "September 1939 – September 1945".
export function periodDates(p) {
  if (!p.months) return `${p.from === MIN_YEAR ? 'AD 1' : p.from} – ${p.to}`
  const [a, b] = monthRange(p).map((t) => formatDate({ year: yearOf(t), month: monthOf(t) }))
  return `${a} – ${b}`
}

// All of History: any year can come up, but recent history is favoured: about 72% of rounds are
// from 1800 on (19th–21st centuries), 14% from 1500–1799, and 14% from before 1500. The weights
// are set above those shares because MIN_GAP rejects more draws in the crowded recent era.
const ERAS = [
  { from: 1800, to: MAX_YEAR, weight: 0.78 },
  { from: 1500, to: 1799, weight: 0.11 },
  { from: MIN_YEAR, to: 1499, weight: 0.11 },
]
// The daily challenge (src/daily.js) is the hard game: the years few people can place. Nothing from
// 1900 on, where the maps are familiar; mostly the middle ages and the early modern centuries.
export const HARD_ERAS = [
  { from: MIN_YEAR, to: 999, weight: 0.25 },
  { from: 1000, to: 1499, weight: 0.32 },
  { from: 1500, to: 1799, weight: 0.3 },
  { from: 1800, to: 1899, weight: 0.13 },
]
const MIN_GAP = 20 // rounds of an All of History game are at least this many years apart

// random is Math.random, or a seeded stand-in for it (the daily challenge: src/daily.js).
const randomInt = (lo, hi, random) => lo + Math.floor(random() * (hi - lo + 1))

function randomYear(eras, random) {
  let r = random() * eras.reduce((s, e) => s + e.weight, 0)
  for (const e of eras) {
    if ((r -= e.weight) < 0) return randomInt(e.from, e.to, random)
  }
  const last = eras[eras.length - 1]
  return randomInt(last.from, last.to, random)
}

// Draws n rounds for a game, in the order they'll be played: { year, month }, with month 1–12
// from MONTHS_FROM on and null before (the data only knows years there). Rounds are spread out:
// in a period, at least a tenth of its length apart. The same random gives the same rounds.
// eras: across all of history, how likely each stretch of years is.
export function pickRounds(periodKey, n = ROUNDS, random = Math.random, eras = ERAS) {
  const p = PERIODS[periodKey]
  const [lo, hi] = monthRange(p)
  const draw = periodKey === 'all'
    ? () => { const year = randomYear(eras, random); return monthIndex(year, year >= MONTHS_FROM ? randomInt(1, 12, random) : 12) }
    : () => randomInt(lo, hi, random)
  // The gap, in months: 20 years across all of history; a tenth of a period (at most 20 years).
  const gap = periodKey === 'all' ? MIN_GAP * 12 : Math.min(MIN_GAP * 12, Math.floor((hi - lo + 1) / (n * 2)))
  const picked = []
  for (let tries = 0; picked.length < n && tries < 2000; tries++) {
    const t = draw()
    if (picked.every((q) => Math.abs(q - t) >= gap)) picked.push(t)
  }
  return picked.map((t) => ({ year: yearOf(t), month: yearOf(t) >= MONTHS_FROM ? monthOf(t) : null }))
}

export function formatYear(y) {
  y = Math.round(y)
  if (y < 0) return `${-y} BC`
  return `AD ${y}`
}

// { year: 1995, month: 11 } → "November 1995"; without a month, "AD 1995".
export function formatDate({ year, month }) {
  return month ? `${MONTH_NAMES[month - 1]} ${year}` : formatYear(year)
}

// How far off a guess is, in the period's unit (months in the world wars): the distance that is
// scored. A month inside the span showing the round's map counts as spot on.
function distance(guess, actual, p) {
  if (!p.months) return Math.abs(guess.year - actual.year)
  const g = { year: guess.year, month: guess.month }
  return actual.span ? monthsOutside(g, actual.span) : Math.abs(monthIndex(g.year, g.month) - monthIndex(actual.year, actual.month))
}

// '3 years off' (or '3 months off'), or 'spot on'.
export function offBy(guess, actual, p) {
  const d = distance(guess, actual, p)
  const unit = p.months ? 'month' : 'year'
  return d === 0 ? 'spot on' : `${d} ${unit}${d > 1 ? 's' : ''} off`
}

// How far off still scores well (a guess that far off gets 37% of the points). Across all of
// history, the further back in time, the more forgiving. Within a period it is stricter, as you
// already know roughly when it is: an eighth of the period (in months, in the world wars).
function tolerance(actual, p) {
  if (p.months) {
    const [lo, hi] = monthRange(p)
    return (hi - lo + 1) / 8
  }
  const overall = Math.max(25, (2026 - actual.year) * 0.15)
  return p === PERIODS.all ? overall : Math.min(overall, (p.to - p.from + 1) / 6)
}

// Month bonus rounds: from MONTHS_FROM on, a round whose year saw the borders change has a
// month bonus on top of the year's points, for those who can read the month
// off the map. actual.span ({ from, to } month indexes, from MapView's monthSpan) is the stretch of
// months showing the same map: any month in it is spot on, and the bonus shrinks with the months
// outside it. Skipping the month costs nothing.
export const MONTH_POINTS = 500
const monthPoints = (monthsOff) => (monthsOff === 0 ? MONTH_POINTS : monthsOff === 1 ? 300 : monthsOff <= 3 ? 150 : 0)

// How many months a guess lies outside the span showing the round's map.
export function monthsOutside(guess, span) {
  const g = monthIndex(guess.year, guess.month)
  return g < span.from ? span.from - g : g > span.to ? g - span.to : 0
}

// "March – July 1947", "December 1946 – February 1947", "March 1947".
export function formatSpan({ from, to }) {
  const [a, b] = [{ year: yearOf(from), month: monthOf(from) }, { year: yearOf(to), month: monthOf(to) }]
  if (from === to) return formatDate(a)
  return a.year === b.year ? `${MONTH_NAMES[a.month - 1]} – ${formatDate(b)}` : `${formatDate(a)} – ${formatDate(b)}`
}

// guess is { year, month } (month null if not guessed), actual { year, month, span }, p the period.
// Returns { points, yearPoints, monthPoints }. In the world wars the month is part of the guess,
// so there is no bonus on top.
export function scoreGuess(guess, actual, p) {
  const diff = distance(guess, actual, p)
  const tol = tolerance(actual, p)
  const exact = p.months ? 0 : Math.min(2, Math.floor(tol / 8)) // years off that still score in full
  const yearPoints = Math.round(diff <= exact ? MAX_POINTS : MAX_POINTS * Math.exp(-diff / tol))
  const bonus = !p.months && actual.span && guess.month ? monthPoints(monthsOutside(guess, actual.span)) : 0
  return { points: yearPoints + bonus, yearPoints, monthPoints: bonus }
}

// The eras a player's accuracy is tracked by (src/storage.js): each is the period of that key, so
// the weakest can be practised. A year belongs to one era only (the 1990s: to Modern Times).
export const ERA_KEYS = ['medieval', 'early', 'c19', 'c20', 'modern']
export const eraOf = (year) => (year >= PERIODS.modern.from ? 'modern' : ERA_KEYS.find((key) => year <= PERIODS[key].to))

// Non-linear timeline: modern centuries get more slider space than ancient ones.
const ANCHORS = [
  [0, MIN_YEAR],
  [0.25, 500],
  [0.45, 1000],
  [0.65, 1500],
  [0.8, 1800],
  [0.9, 1900],
  [1, MAX_YEAR],
]

export function posToYear(t) {
  t = Math.min(1, Math.max(0, t))
  for (let i = 1; i < ANCHORS.length; i++) {
    const [t1, y1] = ANCHORS[i]
    const [t0, y0] = ANCHORS[i - 1]
    if (t <= t1) return Math.round(y0 + ((t - t0) / (t1 - t0)) * (y1 - y0))
  }
  return MAX_YEAR
}

export function yearToPos(y) {
  y = Math.min(MAX_YEAR, Math.max(MIN_YEAR, y))
  for (let i = 1; i < ANCHORS.length; i++) {
    const [t1, y1] = ANCHORS[i]
    const [t0, y0] = ANCHORS[i - 1]
    if (y <= y1) return t0 + ((y - y0) / (y1 - y0)) * (t1 - t0)
  }
  return 1
}

const TICKS = [1, 250, 500, 750, 1000, 1250, 1500, 1650, 1800, 1900, 2000]

// The timeline for a period: what its values are (years, or month indexes in the world wars),
// where each sits on the track (0–1), the ticks, the arrow-key steps, where a guess starts, the
// eras drawn under it, how a tick in a zoomed-in stretch is labelled (tickLabel) and its unit.
export function timelineFor(periodKey) {
  const p = PERIODS[periodKey]
  if (periodKey === 'all') {
    return {
      min: MIN_YEAR, max: MAX_YEAR, toPos: yearToPos, fromPos: posToYear, format: formatYear,
      ticks: TICKS.map((v) => ({ v, label: v })), step: 1, bigStep: 25, start: 1000, unit: 'year',
      tickLabel: (v) => `${v}`,
      eras: [
        { from: MIN_YEAR, to: 1499, label: 'Ancient & Medieval' },
        { from: 1500, to: 1799, label: 'Early Modern' },
        { from: 1800, to: 1899, label: '19th c.' },
        { from: 1900, to: 1999, label: '20th c.' },
        { from: 2000, to: MAX_YEAR, label: 'Modern' },
      ],
    }
  }
  const [lo, hi] = p.months ? monthRange(p) : [p.from, p.to]
  const toPos = (v) => (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)
  const fromPos = (t) => Math.round(lo + Math.min(1, Math.max(0, t)) * (hi - lo))
  if (p.months) {
    // A tick each January, labelled with the year.
    const ticks = []
    for (let y = yearOf(lo) + 1; monthIndex(y, 1) <= hi; y++) ticks.push({ v: monthIndex(y, 1), label: y })
    const format = (t) => formatDate({ year: yearOf(t), month: monthOf(t) })
    const short = (t) => `${MONTH_NAMES[monthOf(t) - 1].slice(0, 3)} ${yearOf(t)}`
    return {
      min: lo, max: hi, toPos, fromPos, format, ticks, step: 1, bigStep: 12, unit: 'month',
      start: Math.round((lo + hi) / 2), tickLabel: short,
      ends: [short(lo), short(hi)],
      eras: [{ from: lo, to: hi, label: `${p.label} · ${short(lo)} – ${short(hi)}` }],
    }
  }
  const len = hi - lo
  const every = len > 1000 ? 250 : len > 200 ? 50 : len > 80 ? 10 : 5
  const ticks = []
  for (let v = Math.ceil(lo / every) * every; v <= hi; v += every) ticks.push({ v, label: v })
  if (lo % every) ticks.unshift({ v: lo, label: lo })
  return {
    min: lo, max: hi, toPos, fromPos, format: formatYear, ticks, step: 1, bigStep: len > 200 ? 25 : 5,
    start: Math.round((lo + hi) / 2), unit: 'year', tickLabel: (v) => `${v}`,
    eras: [{ from: lo, to: hi, label: p.label }],
  }
}

// Ranks, best first: [share of the points a game can score without month bonuses, name].
const RANKS = [
  [0.9, 'Keeper of the Ages'],
  [0.75, 'Royal Historian'],
  [0.55, 'Learned Scholar'],
  [0.35, 'Curious Traveller'],
  [0, 'Lost in Time'],
]
// Above them all, for a perfect game: every round worth its full points (the exact year, and in a
// month bonus round the exact month too).
const PERFECT_RANK = 'Timeless Sage'

// Every rank, best first, with what it takes: { name, need } (need: the points, or 'perfect').
export function ranks() {
  const max = MAX_POINTS * ROUNDS
  return [{ name: PERFECT_RANK, need: 'perfect' }, ...RANKS.map(([share, name]) => ({ name, need: Math.round(share * max) }))]
}

// { name, note }: the rank a game's total earns, and what it took (or what the next one takes).
export function rank(total, perfect = false) {
  if (perfect) return { name: PERFECT_RANK, note: 'A perfect game: every round exactly right.' }
  const max = MAX_POINTS * ROUNDS
  // Rounded, as 0.55 × 25,000 is 13,750.000…2 in floating point.
  const need = (share) => Math.round(share * max)
  const pts = (share) => need(share).toLocaleString()
  const i = RANKS.findIndex(([share]) => total >= need(share))
  const [share, name] = RANKS[i]
  if (i === 0) return { name, note: `A perfect game makes you ${PERFECT_RANK}.` }
  const [nextShare, next] = RANKS[i - 1]
  return { name, note: `${next} takes ${pts(nextShare)} points.` }
}

// A short form of a period's dates: "AD 1–1499", "1800–1899", "Jul 1914–Nov 1918".
export function periodShort(p) {
  if (!p.months) return `${p.from === MIN_YEAR ? 'AD 1' : p.from}–${p.to}`
  const [a, b] = monthRange(p).map((t) => `${MONTH_NAMES[monthOf(t) - 1].slice(0, 3)} ${yearOf(t)}`)
  return `${a}–${b}`
}

// How far a guess was off, as a number in the period's unit (years; months in the world wars).
export function missOf(guess, actual, p) {
  return distance(guess, actual, p)
}
