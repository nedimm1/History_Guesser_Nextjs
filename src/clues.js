// Why the answer is the answer: what on the round's map gives its date away, for the reveal. Each
// clue is something the map shows at the answer and wouldn't at the player's guess: a territory that
// only existed then, one that is missing, a city that was in other hands. They are read off the
// border data itself (public/data/clues.json, built by scripts/build-clues.mjs), so every round has
// them and they always agree with the map.
import { BASE } from './base'
import { OHM_FROM } from './chunks'
import { NOTES } from './clueNotes'
import { CITIES } from './cities'
import { MONTHS_FROM, MONTH_NAMES, monthIndex, monthOf, yearOf } from './dates'
import { displayName, ownerOf } from './owners'

let loading = null
export function loadClues() {
  loading ??= fetch(`${BASE}/data/clues.json`)
    .then((r) => {
      if (!r.ok) throw new Error(`clues.json: ${r.status}`)
      return r.json()
    })
    .catch((e) => {
      loading = null // tried again at the next round
      throw e
    })
  return loading
}

const MIN_KM2 = 15000 // smaller territories can't be made out on the world map

// The states most players have heard of: a clue about one of them beats a closer date from one they
// haven't. Hand-picked; matched against the names in the border data.
const FAMOUS = new RegExp([
  // Antiquity and the middle ages
  'Roman Empire', '^Gallic Empire', '^Palmyrene', '^Byzantine', '^Parthian', '^Sasanian', '^Han Dynasty', '^Huns$', '^Hunnic', 'Visigothic', 'Ostrogothic', '^Vandal',
  '^Kingdom of the Franks', '^Kingdom of Axum', '^Gupta', '^(Tang|Song|Northern Song|Southern Song|Yuan|Ming|Qing) ', '^Mayan', '^Khazaria',
  '^(Rashidun|Umayyad|Abbasid|Fatimid) Caliphate$', '^(Emirate|Caliphate) of Córdoba', 'Bulgarian Empire', '^Great Moravia', '^Khmer Empire', '^Kievan Rus', '^Magyars',
  '^North Sea Empire', '^Great Seljuk', '^Angevin', '^Ayyubid', '^Mamluk Sultanate', '^Mongol Empire', '^Golden Horde', '^Ilkhanate', '^Mali Empire', '^Teutonic Order',
  '^Novgorod', '^Serbian Empire', '^Timurid', '^Kalmar Union', '^Aztec', '^Inca', '^Songhai', '^Crusader', '^Kingdom of Jerusalem', '^Republic of Venice', '^Papal States',
  '^(Kingdom|Crown) of (England|Scotland|France|Castile|Aragon|Portugal|Hungary|Poland|Sweden|Denmark|Norway|Spain|Bohemia|Prussia|Sardinia|Italy|Greece|Romania|Bulgaria|Egypt|Siam|Iraq|Serbia)$',
  // Early modern
  'Ottoman', 'Habsburg Monarchy', '^Safavid', '^Mughal', '^Maratha', '^Tokugawa', '^Joseon', '^Poland-Lithuania$', '^Polish-Lithuanian', '^Iberian Union', '^Dutch Republic', '^New France', '^New Netherland',
  '^Dutch Brazil', '^Swedish Empire', '^(Spanish|Portuguese|British|English) (Colonial )?Empire', '^Commonwealth of England', '^Tsardom', '^Russian Empire', 'Great Britain', '^Crimean Khanate',
  // 19th century
  '^United States of America', '^Confederate', '^French (First|Second|Third|Fourth|Fifth) (Republic|Empire)', '^(First|Second) French Empire', '^French Louisiana', '^Austrian Empire', '^Austria-Hungary',
  '^German Empire', '^Empire of (Brazil|Japan|China)', 'Mexico$|Mexican Empire', '^Gran Colombia', '^Republic of Texas', '^Qajar', '^Zulu', '^British Raj', '^(Congo Free State|Belgian Congo)', '^Taiping',
  '^French Indochina', '^Dutch East Indies', '^United Kingdom', '^Merina', '^Khedivate',
  // 20th century on
  'Soviet', '^Weimar', 'Nazi', '^Vichy', 'Yugoslavia', '^Czechoslovakia', '^Slovakia|^Czech Republic', '^Manchukuo', '^White movement', '^Republic of (Turkey|China|Korea|India|Poland|Finland|Vietnam|Cuba|Belarus|Indonesia)$',
  "^(People's|Democratic People's) Republic of (China|Korea|Bangladesh)", '^(Democratic|Socialist) Republic of Vietnam', '^Federal Republic of Germany', '^German Democratic', '^(Second Spanish Republic|Spanish Nationalists|Francoist Spain)',
  '^State of Israel', '^Kingdom of Saudi Arabia', '^Pahlavi', '^Islamic Republic of Iran', '^United Arab Republic', '^Zaire', '^Biafra', '^Khmer Rouge', '^Rhodesia', '^South Africa$', '^Namibia', '^Ethiopia',
  '^Italian Africa', '^French Africa', '^German Africa', '^British Africa', '^Russian Federation', '^Ukraine$', '^Kazakhstan', '^Croatia', '^Bosnia', '^Montenegro', '^Kosovo', '^South Sudan', '^Islamic State$', '^Türkiye', '^Taliban',
].join('|'))
const famous = (name) => FAMOUS.test(name)

// Words that say what kind of state it is, not which.
const GENERIC = /^(kingdom|kingdoms|empire|republic|dynasty|duchy|grand|great|house|state|states|united|people|peoples|democratic|federal|federation|first|second|third|fourth|fifth|principality|sultanate|emirate|caliphate|khanate|confederation|colonial|colonies|minor|islamic|socialist|union|north|northern|south|southern|east|eastern|west|western|central|later|early|holy|county|electorate|despotate|protectorate|tsardom|commonwealth|province|provinces|territory|government|national|transitional|civilization|culture|arab|african|british|french)$/
const stems = (name) => name.toLowerCase().split(/[^\p{L}]+/u).filter((w) => w.length > 3 && !GENERIC.test(w)).map((w) => w.slice(0, 5))
// Countries whose new name shares nothing with the old one.
const RENAMED = [/Burma|Myanmar/, /^Zaire$|^Democratic Republic of the Congo$/, /Siam$|Thailand$/, /Upper Volta|Burkina Faso/, /^Ceylon$|^Sri Lanka$/, /Turkey$|^Türkiye$/, /^United Arab Republic$|Egypt$|^Muhammad Ali dynasty$/, /Kampuchea|Cambodia|^Khmer R/, /Ivory Coast|Côte d'Ivoire/, /^Kingdom of Great Britain$|^United Kingdom/, /^British (Empire|Raj)$/, /^Taliban$|^Islamic Emirate of Afghanistan$/]
// Whether a name is only the other's new one: a poor clue, as nothing else changed.
const renaming = (a, b) => stems(a).some((s) => stems(b).includes(s)) || RENAMED.some((re) => re.test(a) && re.test(b))
// Whether two names are the same country, also under a new regime (Weimar Republic, Nazi Germany).
const sameCountry = (a, b) => ownerOf({ Name: a }) === ownerOf({ Name: b }) || renaming(a, b)

// The dates before this year are rough in the data (often the years its maps were drawn for).
const ROUGH_UNTIL = 1500

// When something starts or ends. The data knows months only from MONTHS_FROM on, and a change it
// can't date falls at the turn of a year, so there it is just the year.
function when(t, end) {
  const [year, month] = [yearOf(t), monthOf(t)]
  if (year < ROUGH_UNTIL) return `about ${year}`
  return year < MONTHS_FROM || month === (end ? 12 : 1) ? `${year}` : `${MONTH_NAMES[month - 1]} ${year}`
}

// Where the data changes source, things differ that didn't change that month: no dates from there.
const SWITCH = monthIndex(OHM_FROM, 1)

// The note about a change (src/clueNotes.js), or null. who as there ('+State', '-State', 'City'); from:
// the first month of the new state of things. Near enough: ten years before 1500, when the map's own
// dates are rough, six before 1800, then eight months (a year for a note dated only by its year).
const notesBy = new Map()
for (const [date, whos, note] of NOTES) {
  const [y, m] = String(date).split('-').map(Number)
  for (const who of whos) (notesBy.get(who) ?? notesBy.set(who, []).get(who)).push({ y, t: monthIndex(y, m || 1), note })
}
function noteFor(who, from) {
  const [best] = (notesBy.get(who) ?? []).map((n) => ({ ...n, off: Math.abs(n.t - from) })).sort((a, b) => a.off - b.off)
  return best && best.off <= (best.y < 1500 ? 120 : best.y < 1800 ? 72 : 8) ? best.note : null
}

// A number from 0 to 1 that is always the same for the same text, to vary the clues from round to round.
const chance = (text) => ([...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0) / 2 ** 32

// Up to three clues, the most telling first: { clues: [{ key, title, text, note, mark }], alike }. note:
// what was behind it, if it has one. mark:
// what to point out on the map (MapView's mark), null for what isn't on it. alike: the guess's map is
// too like the answer's to rule it out, so the clues are what dates the answer's map by itself.
// guess and actual are { year, month } (month null if it isn't known); a guess without a month stands
// for its whole year. byMonth: the period is played by the month, so months count, not years. shown: the
// keys and notes of clues shown lately (a Set), which give way to others that are nearly as good.
export function cluesFor(data, actual, guess, byMonth = false, shown = new Set()) {
  const t = monthIndex(actual.year, actual.month ?? 12)
  const g0 = monthIndex(guess.year, guess.month ?? 1)
  const g1 = monthIndex(guess.year, guess.month ?? 12)
  const later = g0 > t
  const earlier = g1 < t
  const guessed = guess.month ? `${MONTH_NAMES[guess.month - 1]} ${guess.year}` : `${guess.year}`
  const changes = changesAround(data, t, actual.year, byMonth ? 1 : 12, { g0, g1, later, earlier, guessed, shown })

  // What rules the guess out, and what bounds the answer on the other side.
  const against = changes.filter((c) => c.against)
  const near = byMonth ? 24 : 60 * 12
  const ends = changes.filter((c) => c.end && !c.against && c.away <= near)
  const starts = changes.filter((c) => !c.end && !c.against && c.away <= near)
  const picked = []
  // The best of a list that is about something else than those picked: no state twice, so no event
  // twice either, and no more than two states or two cities.
  const take = (list) => {
    const c = list.find((x) =>
      !picked.some((p) => p.names.some((name) => x.names.includes(name)))
      && picked.filter((p) => p.kind === x.kind).length < 2
      && (picked.length || x.mark)) // the first can always be shown on the map
    if (c) picked.push(c)
  }
  const alike = !against.length
  if (alike) [ends, starts, [...ends, ...starts].sort(byScore)].forEach(take)
  else [against, later ? starts : ends, against].forEach(take)
  while (picked.length < 3) {
    const n = picked.length
    take(alike ? changes : against)
    if (picked.length === n) take(changes)
    if (picked.length === n) break
  }
  // Nothing to show on the map at all: better a clue without a place than none.
  if (!picked.length && changes.length) picked.push(changes[0])
  return { clues: picked.map(({ key, title, text, note, mark }) => ({ key, title, text, note, mark })), alike }
}

// The clues for a round's result, the same ones each time it is asked for, and as far as can be not
// those of the last 15 rounds.
const given = new WeakMap()
const lately = []
export function cluesOf(data, result, byMonth) {
  if (!given.has(result)) {
    const res = cluesFor(data, result.actual, result.guess, byMonth, new Set(lately.flat()))
    given.set(result, res)
    lately.push(res.clues.flatMap((c) => (c.note ? [c.key, c.note] : [c.key])))
    if (lately.length > 15) lately.shift()
  }
  return given.get(result)
}

const byScore = (a, b) => b.score - a.score

// Every change that dates the map of month t, best first: { end: whether it comes after t (so the
// answer is no later) or before it, away: how many months from t, against: whether it rules the guess
// out, … }. unit: how many months off count as one step.
function changesAround(data, t, year, unit, { g0, g1, later, earlier, guessed, shown }) {
  const out = []
  // size: how plainly it shows and how well known it is; less the further from the answer it is, more
  // with a story to tell. A little chance, so that rounds near the same date don't all get the same.
  const add = (c, size) => {
    const note = noteFor(c.kind === 'city' ? c.title : `${c.starts ? '+' : '-'}${c.key}`, c.end ? t + c.away + 1 : t - c.away)
    out.push({ ...c, note, score: size - 1.8 * Math.log10(1 + c.away / unit) + (note ? 0.6 : 0) + chance(`${t} ${c.key}`) - (shown.has(c.key) || shown.has(note) ? 2.5 : 0) })
  }
  const atSwitch = (from) => from === SWITCH // from: the first month of the new state of things
  const rulesOut = (end, edge) => (end ? later && g0 > edge : earlier && g1 < edge)
  const isAlive = (spans) => spans.some((a, i) => i % 2 === 0 && a <= t && t <= spans[i + 1])

  for (const [name, km2, spans, before, after] of data.states) {
    if (km2 < MIN_KM2) continue
    const [first, last] = [spans[0], spans[spans.length - 1]]
    const size = Math.log10(km2) + (famous(name) ? 1.5 : -1)
    const title = displayName(name)
    const other = (link) => (link ? data.states[link[0]] : null)
    const label = (state) => displayName(state[0])
    const base = (end, link) => ({ kind: 'state', key: name, names: [name, ...(link ? [other(link)[0]] : [])], title, end })
    const renamed = (link) => (!link || !sameCountry(name, other(link)[0]) ? 0 : renaming(name, other(link)[0]) ? 2.5 : 1)
    if (isAlive(spans)) {
      // There now: when it goes, and when it came. Not if it is there again at another time.
      if (t >= spans[spans.length - 2] && last < data.last && !atSwitch(last + 1) && after !== -1) {
        const against = rulesOut(true, last)
        const text = after
          ? `Until ${when(last, true)}, then ${after[1] ? '' : 'mostly '}${label(other(after))}.`
          : against ? `On the map until ${when(last, true)}, gone by ${guessed}.` : `On the map only until ${when(last, true)}.`
        add({ ...base(true, after), away: last - t, against, text, mark: { name } }, size - renamed(after))
      }
      if (t <= spans[1] && first > data.first && !atSwitch(first) && before !== -1) {
        const against = rulesOut(false, first)
        const text = before
          ? `From ${when(first)}; before that, ${before[1] ? '' : 'mostly '}${label(other(before))}.`
          : against ? `On the map from ${when(first)}, not yet there in ${guessed}.` : `On the map since ${when(first)}.`
        add({ ...base(false, before), starts: true, away: t - first, against, text, mark: { name } }, size - renamed(before))
      }
      continue
    }
    // Missing: still to come, or already gone. Harder to spot, so it counts for less, and not at all
    // if it is only the new or the old name of a state that is there.
    if (first > t && !atSwitch(first) && before !== -1 && !before?.[1]) {
      const holder = other(before)
      if (holder && sameCountry(name, holder[0])) continue
      const there = holder && isAlive(holder[2])
      const text = there ? `Not separate yet: mostly ${label(holder)} until ${when(first)}.` : `Not on this map yet: it appears ${when(first).startsWith('about') ? '' : 'in '}${when(first)}.`
      add({ ...base(true, before), starts: true, away: first - 1 - t, against: rulesOut(true, first - 1), text, mark: there ? { name: holder[0] } : null }, size - (there ? 0.7 : 1.5))
    } else if (last < t && !atSwitch(last + 1) && after !== -1 && !after?.[1]) {
      const holder = other(after)
      if (holder && sameCountry(name, holder[0])) continue
      const there = holder && isAlive(holder[2])
      const text = there ? `Already gone: mostly ${label(holder)} after ${when(last, true)}.` : `Already gone: on the map until ${when(last, true)}.`
      add({ ...base(false, after), away: t - last - 1, against: rulesOut(false, last + 1), text, mark: there ? { name: holder[0] } : null }, size - (there ? 0.7 : 1.5))
    }
  }

  for (const [index, line] of data.cities) {
    // Only cities the map names at the time, without zooming in far (the smaller ones aren't checked).
    const city = CITIES[index][2].find(([a, b]) => a <= year && year <= b)
    if (!city || city[3] > 2) continue
    const at = (m) => {
      let i = 0
      while (i + 2 < line.length && line[i + 2] <= m) i += 2
      return i
    }
    // A hold of a month or two is mostly two rows overlapping at a change.
    const solid = (k) => k >= 0 && k < line.length && line[k + 1] >= 0 && (line[k + 2] ?? data.last + 1) - line[k] >= 3
    const i = at(t)
    if (!solid(i)) continue
    const [holder, owner] = data.holders[line[i + 1]]
    // Whether it was in other hands at k, not just under another name of the same country.
    const differs = (k) => solid(k) && data.holders[line[k + 1]][1] !== owner && !sameCountry(holder, data.holders[line[k + 1]][0])
    for (const end of [true, false]) {
      const next = i + (end ? 2 : -2)
      const from = end ? line[next] : line[i] // the first month after the change
      if (from === undefined || next < 0 || atSwitch(from)) continue
      const g = at(end ? g0 : g1)
      const against = rulesOut(end, end ? from - 1 : from) && differs(g)
      if (!against && !differs(next)) continue
      const other = data.holders[line[(against ? g : next) + 1]][0]
      const text = end
        ? `${displayName(holder)} until ${when(from - 1, true)}, ${against ? `${displayName(other)} by ${guessed}` : `then ${displayName(other)}`}.`
        : `${displayName(holder)} from ${when(from)}, ${against ? `${displayName(other)} in ${guessed}` : `${displayName(other)} before that`}.`
      add({
        kind: 'city', key: `city ${index}`, names: [holder, other], title: city[2], end, against, text,
        away: end ? from - 1 - t : t - from, mark: { name: holder, point: [CITIES[index][1], CITIES[index][0]] },
      }, { 1: 7.4, 2: 6.7 }[city[3]] - (famous(holder) ? 0 : 0.5) - (famous(other) ? 0 : 0.5))
    }
  }
  return out.sort(byScore)
}
