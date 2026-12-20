import { PERIODS, MAX_POINTS, MONTH_POINTS, ROUNDS } from './game'

// Achievements: each is earned once, when a finished game makes its test true, and then kept
// (src/storage.js). A test gets:
//   game    the game just finished: { period, daily, results, total, perfect }
//   stats   the player's record with that game in it, by period key ('daily' for the daily challenge)
//   count   (field) => that field of the record summed over every period: 'played', 'months', …
//   streak  the days in a row on which a game was finished
// icon is one of public/brand/icons. The order here is the order they are shown in.

const everyPeriod = (stats, ok) => Object.keys(PERIODS).every((key) => stats[key] && ok(stats[key]))

export const ACHIEVEMENTS = [
  { id: 'first', icon: 'era-all', name: 'First Steps', text: 'Finish a game.', test: () => true },
  { id: 'exact', icon: 'ui-recenter', name: 'Dead Reckoning', text: 'Get a round exactly right.', test: ({ game }) => game.results.some((x) => x.miss === 0) },
  {
    id: 'antiquarian', icon: 'era-ancient-medieval', name: 'Antiquarian', text: 'Come within 25 years on a map from before AD 1000.',
    test: ({ game }) => !PERIODS[game.period].months && game.results.some((x) => x.actual.year < 1000 && x.miss <= 25),
  },
  { id: 'month', icon: 'ui-month-bonus', name: 'Calendar Reader', text: 'Name the right month in a month bonus round.', test: ({ count }) => count('months') >= 1 },
  { id: 'month10', icon: 'ui-month-bonus', name: 'Almanac', text: 'Name the right month ten times.', test: ({ count }) => count('months') >= 10 },
  {
    id: 'steady', icon: 'ui-laurel', name: 'Steady Hand', text: `Score ${(0.6 * MAX_POINTS).toLocaleString()} or more in every round of a game.`,
    test: ({ game }) => game.results.every((x) => x.points >= 0.6 * MAX_POINTS),
  },
  {
    id: 'score20', icon: 'ui-laurel', name: 'Twenty Thousand', text: `Score ${(0.8 * MAX_POINTS * ROUNDS).toLocaleString()} in one game.`,
    test: ({ game }) => game.total >= 0.8 * MAX_POINTS * ROUNDS,
  },
  { id: 'perfect', icon: 'ui-capital', name: 'Flawless', text: 'Play a perfect game: every round exactly right.', test: ({ game }) => game.perfect },
  { id: 'tour', icon: 'era-modern', name: 'Grand Tour', text: 'Finish a game in every period.', test: ({ stats }) => everyPeriod(stats, () => true) },
  {
    id: 'ages', icon: 'era-early-modern', name: 'Scholar of All Ages', text: `Score ${(0.6 * MAX_POINTS * ROUNDS).toLocaleString()} or more in every period.`,
    test: ({ stats }) => everyPeriod(stats, (s) => s.best >= 0.6 * MAX_POINTS * ROUNDS),
  },
  { id: 'games10', icon: 'ui-replay', name: 'Regular', text: 'Finish 10 games.', test: ({ count }) => count('played') >= 10 },
  { id: 'games50', icon: 'ui-replay', name: 'Devoted', text: 'Finish 50 games.', test: ({ count }) => count('played') >= 50 },
  { id: 'streak3', icon: 'ui-month-bonus', name: 'Three in a Row', text: 'Finish a game 3 days running.', test: ({ streak }) => streak >= 3 },
  { id: 'streak7', icon: 'ui-month-bonus', name: 'A Full Week', text: 'Finish a game 7 days running.', test: ({ streak }) => streak >= 7 },
  { id: 'streak30', icon: 'ui-month-bonus', name: 'A Month of Maps', text: 'Finish a game 30 days running.', test: ({ streak }) => streak >= 30 },
]

// A round's full month bonus, as counted by 'months' above.
export const rightMonth = (x) => x.monthPoints === MONTH_POINTS
