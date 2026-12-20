import { pickRounds, ROUNDS, MONTH_NAMES, HARD_ERAS } from './game'

// The daily challenge: one game a day, the same five maps for everyone, and harder than a game of
// All of History: its years are the obscure ones (game.js's HARD_ERAS), none from 1900 on.
// There is no server behind it: the rounds are drawn with the date as the seed, so every browser
// works out the same ones. A day is the player's own calendar day, named 'YYYY-MM-DD'.

export const DAILY_PERIOD = 'all'

const two = (n) => String(n).padStart(2, '0')
const parse = (day) => day.split('-').map(Number)

// Today, or the day of the given Date.
export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
}

export function dayBefore(day) {
  const [y, m, d] = parse(day)
  return dayKey(new Date(y, m - 1, d - 1))
}

// "20 December 2026"; short: "20 Dec".
export function formatDay(day, short = false) {
  const [y, m, d] = parse(day)
  return short ? `${d} ${MONTH_NAMES[m - 1].slice(0, 3)}` : `${d} ${MONTH_NAMES[m - 1]} ${y}`
}

// A random-number source that gives the same numbers for the same text (FNV-1a to seed mulberry32).
function seeded(text) {
  let a = 2166136261
  for (let i = 0; i < text.length; i++) a = Math.imul(a ^ text.charCodeAt(i), 16777619)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// The day's rounds. They change if the way rounds are drawn (pickRounds) or its years change.
export function dailyRounds(day) {
  return pickRounds(DAILY_PERIOD, ROUNDS, seeded(`history-guesser hard ${day}`), HARD_ERAS)
}
