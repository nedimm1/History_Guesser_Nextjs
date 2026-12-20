import { PERIODS, ROUNDS, ERA_KEYS, eraOf } from './game'
import { ACHIEVEMENTS, rightMonth } from './achievements'
import { DAILY_PERIOD, dayKey, dayBefore } from './daily'

// What the game remembers between visits. It is all kept in the browser's localStorage: on this
// device, in this browser, until the player clears the site's data. Nothing else in the game
// touches localStorage, so moving this to a server later means changing only this file.
//
// Every read and write is guarded: localStorage throws when the browser blocks it (some private
// modes, storage turned off) or when it is full, and the game should then just play without memory.
// What is read back is checked too, as the stored text can be edited, or left by an older version.

const KEYS = {
  help: 'hg-help-seen',
  dock: 'hg-dock-folded',
  stats: 'hg-stats',
  history: 'hg-history',
  daily: 'hg-daily',
  eras: 'hg-eras',
  achievements: 'hg-achievements',
  prefs: 'hg-prefs',
  game: 'hg-game', // the unfinished game
  dailyGame: 'hg-daily-game', // the unfinished daily challenge, kept apart: starting a game doesn't lose it
}

const num = (v) => (Number.isFinite(v) ? v : 0)

function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // not saved: see above
  }
}

function remove(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // see above
  }
}

function readJSON(key) {
  try {
    return JSON.parse(read(key))
  } catch {
    return null
  }
}

const writeJSON = (key, value) => write(key, JSON.stringify(value))

// Whether the player has seen the rules (they open over a first game's first round).
export const helpSeen = () => read(KEYS.help) === '1'
export const markHelpSeen = () => write(KEYS.help, '1')

// Whether the dock was left folded.
export const dockFolded = () => read(KEYS.dock) === '1'
export const saveDockFolded = (folded) => write(KEYS.dock, folded ? '1' : '0')

// How the player left things: { explore }, the { year, month } last shown in Explore the map, or null.
export function loadPrefs() {
  const p = readJSON(KEYS.prefs)
  return { explore: Number.isFinite(p?.explore?.year) ? p.explore : null }
}

export const savePrefs = (changes) => writeJSON(KEYS.prefs, { ...loadPrefs(), ...changes })

// --- Games ---
//
// A game, finished or not, is { period, daily, rounds, round, results, phase }: the period's key,
// the day if it is a daily challenge (else null), and App's state of the same names.

const isRound = (r) => Number.isFinite(r?.year)
const isResult = (x) => isRound(x?.actual) && isRound(x?.guess) && Number.isFinite(x.points) && Number.isFinite(x.miss)
const isResults = (results, n) => Array.isArray(results) && results.length === n && results.every(isResult)

// --- The unfinished game ---

// Saved as it is played, so that it survives a reload or a closed tab. away: the player left it for
// the menu, so the next visit opens the menu (with the game to continue) rather than the game.
export function saveGame({ period, daily, rounds, round, results, phase }, away = false) {
  writeJSON(daily ? KEYS.dailyGame : KEYS.game, { period, daily, rounds, round, results, phase, away })
}

// The unfinished game (or, with daily, today's unfinished daily challenge), or null.
export function loadGame(daily = false) {
  const g = readJSON(daily ? KEYS.dailyGame : KEYS.game)
  const ok = g
    && PERIODS[g.period]
    && (daily ? g.daily === dayKey() && g.period === DAILY_PERIOD : g.daily === null)
    && Array.isArray(g.rounds) && g.rounds.length === ROUNDS && g.rounds.every(isRound)
    && Number.isInteger(g.round) && g.round >= 0 && g.round < ROUNDS
    && (g.phase === 'guessing' || g.phase === 'reveal')
    && isResults(g.results, g.round + (g.phase === 'reveal' ? 1 : 0))
  return ok ? g : null
}

// The game to open the page on: the one that was being played when it was last closed.
export function openGame() {
  return [loadGame(true), loadGame(false)].find((g) => g && !g.away) ?? null
}

// --- Finished games ---

const HISTORY = 20 // games kept, besides the favourites: those are kept whatever their age

// The newest HISTORY games of a list (newest first) and every favourite.
function kept(history) {
  let n = 0
  return history.filter((g) => g.fav || n++ < HISTORY)
}

// The player's record, by period key ('daily' for the daily challenge):
// { played, best, perfect, sum, miss, rounds, months }. played: games finished; best: the highest
// total; perfect: perfect games; sum and miss: the points and the distance off (in the period's
// unit) of all the rounds played, and rounds how many those are; months: full month bonuses.
// A period never finished has no entry.
export function loadStats() {
  const stats = readJSON(KEYS.stats)
  if (!stats || typeof stats !== 'object') return {}
  return Object.fromEntries(Object.entries(stats).filter(([, s]) => Number.isFinite(s?.best)))
}

// The last games played, newest first: each a game with its total and at (when it ended, in ms).
export function loadHistory() {
  const history = readJSON(KEYS.history)
  if (!Array.isArray(history)) return []
  return history.filter((g) => PERIODS[g?.period] && Number.isFinite(g.total) && isResults(g.results, ROUNDS))
}

// Whether the game that ended at the given time is a favourite.
export const isFavorite = (at) => loadHistory().some((g) => g.at === at && g.fav)

// Marks the game that ended at the given time as a favourite, or no longer one. Returns the history.
export function setFavorite(at, fav) {
  const history = kept(loadHistory().map((g) => (g.at === at ? { ...g, fav } : g)))
  writeJSON(KEYS.history, history)
  return history
}

// The streak and the daily challenge: { streak, longest, played, today }. streak: the days in a row
// on which a game (any game) was finished, up to today or yesterday (a day missed ends it); played:
// whether one was finished today; today: today's finished daily challenge, or null.
// Kept as { streak, longest, day, last }: day the last day played, last the last daily challenge.
export function loadDaily() {
  const d = readJSON(KEYS.daily)
  if (!d || !Number.isFinite(d.streak)) return { streak: 0, longest: 0, played: false, today: null }
  const last = d.last && Number.isFinite(d.last.total) && isResults(d.last.results, ROUNDS) ? d.last : null
  const day = typeof d.day === 'string' ? d.day : last?.date // before day was kept, only the daily challenge counted
  const today = dayKey()
  const alive = day === today || day === dayBefore(today)
  return {
    streak: alive ? d.streak : 0,
    longest: num(d.longest) || d.streak,
    played: day === today,
    today: last?.date === today ? { ...last, period: DAILY_PERIOD, daily: last.date } : null,
  }
}

// How well the player reads each era (game.js's ERA_KEYS), by era key: { rounds, points, miss }, the
// rounds played in it and their year points and years off, summed. Every game played by the year
// counts, whatever its period; the world wars, played by the month, don't.
export function loadEras() {
  const eras = readJSON(KEYS.eras)
  return Object.fromEntries(ERA_KEYS.map((key) => {
    const e = eras?.[key]
    return [key, { rounds: num(e?.rounds), points: num(e?.points), miss: num(e?.miss) }]
  }))
}

// The achievements earned (src/achievements.js), by id: when (in ms).
export function loadAchievements() {
  const earned = readJSON(KEYS.achievements)
  return earned && typeof earned === 'object' && !Array.isArray(earned) ? earned : {}
}

// Records a finished game: in the record, the history and the streak; it is
// no longer the unfinished game. Returns how it compares: { best, previous, isBest, played }, with
// previous the best before this game (null on a first) and isBest whether this game beat it;
// { streak, longest, streakUp } (streakUp: this game was the day's first); and earned, the achievements this game earned.
export function finishGame({ period, daily, results }, perfect) {
  const total = results.reduce((s, x) => s + x.points, 0)
  const key = daily ? 'daily' : period
  const stats = loadStats()
  const was = stats[key]
  const previous = was ? was.best : null
  const now = {
    played: num(was?.played) + 1,
    best: Math.max(previous ?? 0, total),
    perfect: num(was?.perfect) + (perfect ? 1 : 0),
    sum: num(was?.sum) + total,
    miss: num(was?.miss) + results.reduce((s, x) => s + x.miss, 0),
    rounds: num(was?.rounds) + results.length,
    months: num(was?.months) + results.filter(rightMonth).length,
  }
  stats[key] = now
  writeJSON(KEYS.stats, stats)

  if (!PERIODS[period].months) {
    const eras = loadEras()
    for (const x of results) {
      const e = eras[eraOf(x.actual.year)]
      e.rounds++
      e.points += x.points - num(x.monthPoints)
      e.miss += x.miss
    }
    writeJSON(KEYS.eras, eras)
  }

  const at = Date.now()
  writeJSON(KEYS.history, kept([{ at, period, daily, total, results }, ...loadHistory()]))

  const record = { at, best: now.best, previous, isBest: previous !== null && total > previous, played: now.played }
  // The streak: any finished game counts for its day, once.
  {
    const d = readJSON(KEYS.daily)
    const before = Number.isFinite(d?.streak) ? d : null
    const day = dayKey()
    const lastDay = typeof before?.day === 'string' ? before.day : before?.last?.date
    const streak = lastDay === dayBefore(day) ? before.streak + 1 : lastDay === day ? before.streak : 1
    const longest = Math.max(streak, num(before?.longest))
    const last = daily ? { date: daily, at, total, results } : before?.last
    writeJSON(KEYS.daily, { streak, longest, day, ...(last ? { last } : {}) })
    Object.assign(record, { streak, longest, streakUp: lastDay !== day })
  }

  const had = loadAchievements()
  const facts = {
    game: { period, daily, results, total, perfect },
    stats,
    count: (field) => Object.values(stats).reduce((s, x) => s + num(x[field]), 0),
    streak: loadDaily().streak,
  }
  record.earned = ACHIEVEMENTS.filter((a) => !had[a.id] && a.test(facts))
  if (record.earned.length) writeJSON(KEYS.achievements, { ...had, ...Object.fromEntries(record.earned.map((a) => [a.id, at])) })

  remove(daily ? KEYS.dailyGame : KEYS.game)
  return record
}

// Forgets everything: for testing, to see the game as a new player does.
export function eraseAll() {
  for (const key of Object.values(KEYS)) remove(key)
}
