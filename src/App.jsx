import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import MapView, { MapThumb, preloadYear, monthSpan } from './MapView'
import { GuessTimeline, RevealTimeline, RoundTimeline } from './Timeline'
import { asset, PeriodIcon, Icon, Logo } from './brand'
import { useInsets } from './useInsets'
import Backdrop from './Backdrop'
import FeedbackForm, { HAS_FEEDBACK } from './Feedback'
import {
  PERIODS, ROUNDS, MAX_POINTS, MONTHS_FROM, MONTH_NAMES, MONTH_POINTS,
  pickRounds, scoreGuess, formatYear, formatDate, missOf, rank, ranks, periodShort, timelineFor, ERA_KEYS,
} from './game'
import { ACHIEVEMENTS } from './achievements'
import { yearOf, monthOf, monthIndex } from './dates'
import { cluesOf, loadClues } from './clues'
import { DAILY_PERIOD, dayKey, dailyRounds, formatDay } from './daily'
import {
  helpSeen, markHelpSeen, dockFolded, saveDockFolded,
  saveGame, loadGame, openGame, finishGame, loadStats, loadHistory, loadDaily, loadEras, loadAchievements,
  isFavorite, setFavorite,
} from './storage'

export default function App() {
  // A game that was being played when the page was last closed opens where it was left.
  const [open] = useState(openGame)
  const [phase, setPhase] = useState(open?.phase ?? 'menu') // menu | guessing | reveal | summary
  const [periodKey, setPeriodKey] = useState(open?.period ?? 'all')
  const [daily, setDaily] = useState(open?.daily ?? null) // the day ('YYYY-MM-DD') of a daily challenge, else null
  const [rounds, setRounds] = useState(open?.rounds ?? []) // [{ year, month, span }]: span set for month bonus rounds
  const [round, setRound] = useState(open?.round ?? 0)
  const [guess, setGuess] = useState(() => timelineFor(open?.period ?? 'all').start) // in the timeline's unit: a year, or a month index in the world wars
  const [guessMonth, setGuessMonth] = useState(null)
  const [results, setResults] = useState(open?.results ?? [])
  const game = useRef(open?.rounds ?? null) // the rounds of the game being played, to drop late answers from an earlier one
  const [modal, setModal] = useState(null) // 'help' | 'borders' | 'stats' | 'feedback' | null
  const [record, setRecord] = useState(null) // how the game just finished compares with the player's record (finishGame)
  const [past, setPast] = useState(null) // an earlier game whose results are being looked at

  const actual = rounds[round]
  const period = PERIODS[periodKey]
  const scale = timelineFor(periodKey)
  const total = results.reduce((s, r) => s + r.points, 0)
  const playing = phase === 'guessing' || phase === 'reveal'

  useEffect(() => {
    const n = rounds[round + 1]
    if (n) preloadYear(n.year, n.month)
  }, [rounds, round])

  // The game is saved as it is played (src/storage.js), until it is finished.
  useEffect(() => {
    if (playing) saveGame({ period: periodKey, daily, rounds, round, results, phase })
  }, [playing, periodKey, daily, rounds, round, results, phase])

  // Which rounds have a month bonus: those whose map changes during the year (see monthSpan). Each
  // needs its round's data, so they are worked out one at a time, in order: the first round's map
  // doesn't wait for the others' downloads (on a phone they'd share the connection).
  const findSpans = useCallback(async (rs, from = 0) => {
    for (const [i, r] of rs.entries()) {
      if (i < from || r.span || !r.month) continue
      const span = await monthSpan(r.year, r.month).catch(() => null)
      if (game.current !== rs) return
      if (span) setRounds((cur) => cur.map((x, j) => (j === i ? { ...x, span } : x)))
    }
  }, [])

  // The game the page opened on: its map, and the month bonuses not worked out before it was closed.
  useEffect(() => {
    if (!open) return
    const r = open.rounds[open.round]
    preloadYear(r.year, r.month)
    findSpans(open.rounds, open.phase === 'reveal' ? open.round + 1 : open.round)
  }, [open, findSpans])

  // Opens a game (src/storage.js has its shape): a new one at its first round, a saved one where it was left.
  function enter(g) {
    const r = g.rounds[g.round]
    preloadYear(r.year, r.month)
    game.current = g.rounds
    setPeriodKey(g.period)
    setDaily(g.daily)
    setRounds(g.rounds)
    // Rounds already guessed keep the month bonus they were played with.
    findSpans(g.rounds, g.phase === 'reveal' ? g.round + 1 : g.round)
    if (!helpSeen()) setModal('help')
    setRound(g.round)
    setResults(g.results)
    setGuess(timelineFor(g.period).start)
    setGuessMonth(null)
    setPast(null)
    setPhase(g.phase)
    window.scrollTo(0, 0)
  }

  function start(key) {
    const rs = pickRounds(key)
    // Dev only: ?year=1815 (or ?year=1991-12) makes the first round that date, for checking a map.
    const forced = process.env.NODE_ENV === 'development' && new URLSearchParams(location.search).get('year')?.match(/^(\d{1,4})(?:-(\d{1,2}))?$/)
    if (forced) {
      const year = +forced[1]
      rs[0] = { year, month: year >= MONTHS_FROM ? +forced[2] || 1 : null }
    }
    enter({ period: key, daily: null, rounds: rs, round: 0, results: [], phase: 'guessing' })
  }

  // Today's daily challenge: from where it was left, if it was begun.
  function startDaily() {
    const day = dayKey()
    enter(loadGame(true) ?? { period: DAILY_PERIOD, daily: day, rounds: dailyRounds(day), round: 0, results: [], phase: 'guessing' })
  }

  // To the menu. An unfinished game stays saved, to continue from there.
  function toMenu() {
    if (playing) saveGame({ period: periodKey, daily, rounds, round, results, phase }, true)
    setPast(null)
    setPhase('menu')
  }

  function closeModal() {
    if (modal === 'help') markHelpSeen()
    setModal(null)
  }

  function submit() {
    const g = period.months
      ? { year: yearOf(guess), month: monthOf(guess) }
      : { year: guess, month: actual.span ? guessMonth : null }
    const { points, monthPoints } = scoreGuess(g, actual, period)
    const miss = missOf(g, actual, period)
    setResults((r) => [...r, { actual, guess: g, points, monthPoints, miss }])
    setPhase('reveal')
  }

  function next() {
    if (round + 1 >= ROUNDS) {
      setRecord(finishGame({ period: periodKey, daily, results }, isPerfect(results, period)))
      setPhase('summary')
      window.scrollTo(0, 0)
      return
    }
    setRound(round + 1)
    setGuess(scale.start)
    setGuessMonth(null)
    setPhase('guessing')
  }

  // Enter plays (on the menu: the unfinished game, else All of History), guesses, or moves on; the arrow keys move the guess.
  useEffect(() => {
    function onKey(e) {
      if (e.target.closest?.('button, a, input, select, textarea, summary')) return
      if (modal) {
        if (e.key === 'Enter' || e.key === 'Escape') closeModal()
        return
      }
      if (past) return
      if (e.key === 'Enter') {
        if (phase === 'menu') {
          const saved = loadGame()
          if (saved) enter(saved)
          else start('all')
        }
        else if (phase === 'guessing') submit()
        else if (phase === 'reveal') next()
        else return
        e.preventDefault()
      } else if (phase === 'guessing' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        const by = e.shiftKey ? scale.bigStep : scale.step
        setGuess((g) => Math.min(scale.max, Math.max(scale.min, g + (e.key === 'ArrowLeft' ? -by : by))))
        e.preventDefault()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // An earlier game: its results page.
  function openPast(g) {
    setModal(null)
    setPast(g)
    window.scrollTo(0, 0)
  }

  const modals = (
    <>
      {modal === 'help' && <Help onClose={closeModal} />}
      {modal === 'borders' && <AboutBorders onClose={closeModal} />}
      {modal === 'feedback' && <Modal onClose={closeModal} label="Send feedback" className="about feedback"><FeedbackForm onClose={closeModal} /></Modal>}
      {modal === 'stats' && (
        <Stats
          onClose={closeModal}
          onOpen={openPast}
          onPractise={(key) => {
            setModal(null)
            start(key)
          }}
        />
      )}
    </>
  )

  if (past) {
    return (
      <Results
        periodKey={past.period}
        daily={past.daily}
        results={past.results}
        total={past.total}
        playedAt={past.at}
        onAgain={() => start(past.period)}
        onMenu={toMenu}
      />
    )
  }

  if (phase === 'menu') {
    return (
      <>
        <Home
          onStart={start}
          onDaily={startDaily}
          onResume={enter}
          onOpen={openPast}
          onStats={() => setModal('stats')}
          onHelp={() => setModal('help')}
          onBorders={() => setModal('borders')}
          onFeedback={() => setModal('feedback')}
        />
        {modals}
      </>
    )
  }

  if (phase === 'summary') {
    return (
      <>
        <Results
          periodKey={periodKey}
          daily={daily}
          results={results}
          total={total}
          record={record}
          onAgain={() => start(periodKey)}
          onMenu={toMenu}
        />
        {modals}
      </>
    )
  }

  return (
    <Game
      period={period}
      periodKey={periodKey}
      daily={daily}
      scale={scale}
      actual={actual}
      round={round}
      results={results}
      total={total}
      phase={phase}
      guess={guess}
      setGuess={setGuess}
      guessMonth={guessMonth}
      setGuessMonth={setGuessMonth}
      onSubmit={submit}
      onNext={next}
      onMenu={toMenu}
      onHelp={() => setModal('help')}
      modals={modals}
    />
  )
}

// --- Home ---

function Home({ onStart, onDaily, onResume, onOpen, onStats, onHelp, onBorders, onFeedback }) {
  const { all, ...rest } = PERIODS
  const [stats] = useState(loadStats) // the player's best in each period, shown on its card
  const [saved] = useState(() => loadGame()) // the unfinished game: the main button continues it
  const best = (key) => `Best ${stats[key].best.toLocaleString()}`
  // How far a period's best is towards a full score, drawn along the foot of its card.
  const bar = (key) => stats[key] && <span className="period-bar"><b style={{ width: `${Math.min(100, (stats[key].best / (MAX_POINTS * ROUNDS)) * 100)}%` }} /></span>
  return (
    <div className="home">
      <Backdrop caption />
      <header className="home-top">
        <Logo />
        <Streak />
        <nav>
          <button type="button" className="nav-btn" onClick={onHelp}>How to play</button>
          <button type="button" className="nav-btn" onClick={onStats}>Your stats</button>
          <a className="nav-btn accent" href="?explore">Explore the map</a>
        </nav>
      </header>

      <section className="hero">
        <p className="eyebrow">A geography game across two thousand years</p>
        <h1>Read the borders.<br />Name the year.</h1>
        <p className="lede">Study the world's borders at a hidden moment in history, then set the year.</p>
        <p className="meta">
          <span>{ROUNDS} rounds</span><span>{MAX_POINTS.toLocaleString()} pts each</span>
          <span>AD 1–2024</span><span>Month bonus from {MONTHS_FROM}</span>
        </p>
        <div className="hero-cta">
          {/* The main button: All of History, or the unfinished game from where it was left. */}
          <button className="btn primary big" onClick={() => (saved ? onResume(saved) : onStart('all'))}>
            <span className="cta-dot"><svg className="btn-icon" viewBox="0 0 12 14" aria-hidden="true"><path d="M1 1.2v11.6a.6.6 0 0 0 .9.5l9.6-5.8a.6.6 0 0 0 0-1L1.9.7a.6.6 0 0 0-.9.5z" /></svg></span>
            {saved ? `Continue ${PERIODS[saved.period].label}` : `Play ${all.label}`}
          </button>
          <DailyButton onDaily={onDaily} onOpen={onOpen} />
        </div>
      </section>

      <section className="periods">
        <h2>Choose a period</h2>
        <div className="period-grid">
          <button className="period-card featured" onClick={() => onStart('all')}>
            <PeriodIcon k="all" />
            {/* As on the other cards: the corner holds the player's best once there is one. */}
            {stats.all ? <span className="period-best">{best('all')}</span> : <span className="tag">Classic</span>}
            <span className="period-body">
              <span className="period-name display">{all.label}</span>
              <span className="period-dates">{periodShort(all)}</span>
            </span>
            {bar('all')}
          </button>
          {Object.entries(rest).map(([key, p]) => (
            <button key={key} className="period-card" onClick={() => onStart(key)}>
              <PeriodIcon k={key} />
              {/* The corner holds the player's best once there is one, as the card has no room for both. */}
              {stats[key] ? <span className="period-best">{best(key)}</span> : p.months && <span className="tag">Guess the month</span>}
              <span className="period-body">
                <span className="period-name">{p.label}</span>
                <span className="period-dates">{periodShort(p)}</span>
              </span>
              {bar(key)}
            </button>
          ))}
        </div>
      </section>

      <footer className="home-foot">
        <div className="foot-links">
          {HAS_FEEDBACK && <button type="button" className="btn outline feedback-btn" onClick={onFeedback}>Send feedback</button>}
          <button type="button" className="text-btn accent" onClick={onBorders}>How the borders are drawn <span aria-hidden="true">→</span></button>
        </div>
        <Credits short />
      </footer>
    </div>
  )
}


// The daily challenge, under the home page's main button: to play, continue or (once done) look back at.
function DailyButton({ onDaily, onOpen }) {
  const [daily] = useState(() => ({ ...loadDaily(), begun: loadGame(true) })) // today's challenge: done, begun or neither
  const { today: done } = daily
  return (
    <button type="button" className={`daily${done ? ' done' : ''}`} onClick={done ? () => onOpen(done) : onDaily}>
      <span className="cta-dot"><Icon name="ui-month-bonus" /></span>
      <b>Daily challenge</b>
      {done && <span className="daily-what">Played today</span>}
      <span className="daily-go" aria-hidden="true">→</span>
    </button>
  )
}

// The streak (a game finished every day), in the home page's header: the days in a row, and the last week's.
function Streak() {
  const [{ streak, played: done }] = useState(loadDaily)
  // The last seven days, today last. The streak is the run of days up to the last one played
  // (today, or yesterday if today's is still to play); what was played before it isn't kept.
  const week = Array.from({ length: 7 }, (_, i) => {
    const ago = 6 - i
    const d = new Date()
    d.setDate(d.getDate() - ago)
    const first = done ? 0 : 1 // days ago of the streak's last day
    return { ago, letter: 'SMTWTFS'[d.getDay()], today: ago === 0, played: ago >= first && ago < first + streak }
  })
  return (
    <p className={`streak${streak ? '' : ' none'}`} title="Finish a game every day to keep your streak">
      <span className="flame-dot">
        <svg className="flame" viewBox="0 0 16 20" aria-hidden="true">
          <defs><linearGradient id="flame-fill" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#e0583c" /><stop offset="0.6" stopColor="#f2c866" /><stop offset="1" stopColor="#fbe7ad" /></linearGradient></defs>
          <path className="flame-out" d="M8 .5C8.600 3.600 11 5 12.600 7.400 14 9.400 14.500 11 14.500 12.800a6.500 6.500 0 0 1-13 0c0-2.200 1-3.900 2.400-5.200.3 1.400 1 2.300 2 2.800C5.500 6.600 6.300 3 8 .5z" />
          <path className="flame-in" d="M8 10.800c1.100 1.400 2.500 2.300 2.500 4.200a2.500 2.500 0 0 1-5 0c0-1.600 1.400-2.500 2.500-4.200z" />
        </svg>
      </span>
      <b>{streak}</b>
      <span className="streak-side">
        <span className="cap">{streak === 1 ? 'day' : 'days'} streak</span>
        <span className="week" aria-hidden="true">
          {week.map((d) => <i key={d.ago} className={`${d.played ? 'played' : ''}${d.today ? ' now' : ''}`}>{d.letter}</i>)}
        </span>
      </span>
    </p>
  )
}

// --- The game ---

function Game({
  period, periodKey, daily, scale, actual, round, results, total, phase, guess, setGuess, guessMonth, setGuessMonth,
  onSubmit, onNext, onMenu, onHelp, modals,
}) {
  const hud = useRef(null)
  const dock = useRef(null)
  const insets = useInsets(hud, dock, phase)

  // The dock folds down to one slim bar, to see more of the map; remembered between rounds and visits.
  const [folded, setFolded] = useState(dockFolded)
  const fold = useCallback((to) => {
    setFolded((f) => {
      const v = typeof to === 'boolean' ? to : !f
      saveDockFolded(v)
      return v
    })
  }, [])
  // H hides or shows it.
  useEffect(() => {
    function onKey(e) {
      if (e.key.toLowerCase() !== 'h' || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target.closest?.('input, select, textarea') || document.querySelector('.modal')) return
      fold()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fold])

  // What the reveal explains the answer from, downloaded while the player is still guessing.
  useEffect(() => { loadClues().catch(() => {}) }, [])

  const last = results[results.length - 1]
  const revealed = phase === 'reveal'
  // The clue pinned to the map, and the one the mouse is over: until the next round.
  const [pinned, setPinned] = useState(null)
  const [pointed, setPointed] = useState(null)
  useEffect(() => { setPinned(null); setPointed(null) }, [round, phase])
  const mark = useMemo(() => {
    if (!revealed) return null
    // While one is pinned the view stays put, whatever the mouse passes over.
    if (pinned) return { ...pinned.mark, zoom: true }
    return pointed ? pointed.mark : null
  }, [revealed, pinned, pointed])

  return (
    <div className="game">
      <MapView year={actual.year} month={actual.month} insets={insets} mark={mark} />

      <header className="hud glass" ref={hud}>
        <Logo onClick={onMenu} small />
        <span className="chip"><PeriodIcon k={periodKey} className="chip-icon" />{daily ? 'Daily challenge' : period.label}</span>
        <div className="hud-round">
          <span className="cap">Round</span>
          <span className="num">{round + 1}<i>/</i>{ROUNDS}</span>
        </div>
        <div className="hud-score">
          <span className="cap">Score</span>
          <span className="num">{total.toLocaleString()}</span>
        </div>
        <button type="button" className="icon-btn" aria-label="How to play" onClick={onHelp}><Icon name="ui-info" /></button>
      </header>

      <section className={`dock glass${revealed ? ' revealed' : ''}${folded ? ' folded' : ''}`} ref={dock}>
        <button
          type="button"
          className="dock-toggle"
          aria-expanded={!folded}
          aria-label={folded ? 'Show the timeline' : 'Hide the timeline'}
          title={`${folded ? 'Show' : 'Hide'} the timeline (H)`}
          onClick={() => fold()}
        >
          <svg viewBox="0 0 24 12" aria-hidden="true"><path d={folded ? 'M4 9l8-6 8 6' : 'M4 3l8 6 8-6'} /></svg>
        </button>
        {!revealed ? (
          <GuessDock
            period={period}
            scale={scale}
            actual={actual}
            guess={guess}
            setGuess={setGuess}
            guessMonth={guessMonth}
            setGuessMonth={setGuessMonth}
            onSubmit={onSubmit}
            folded={folded}
            onUnfold={() => fold(false)}
          />
        ) : (
          <RevealDock period={period} scale={scale} result={last} round={round} onNext={onNext} folded={folded} why={{ pinned: pinned?.key, onPin: setPinned, onPoint: setPointed }} />
        )}
      </section>
      {modals}
    </div>
  )
}

function GuessDock({ period, scale, actual, guess, setGuess, guessMonth, setGuessMonth, onSubmit, folded, onUnfold }) {
  const bonus = !period.months && actual.span
  const readout = period.months ? scale.format(guess) : bonus && guessMonth ? formatDate({ year: guess, month: guessMonth }) : formatYear(guess)
  const nudge = (by) => setGuess((g) => Math.min(scale.max, Math.max(scale.min, g + by)))
  return (
    <>
      <div className="dock-row">
        <div className="readout-block">
          <div className="readout-line">
            <button type="button" className="round-btn" aria-label="Earlier" onClick={() => nudge(-scale.step)}>−</button>
            <output className="readout" aria-live="polite">{readout}</output>
            <button type="button" className="round-btn" aria-label="Later" onClick={() => nudge(scale.step)}>+</button>
          </div>
        </div>
        {folded ? (
          // Folded, a month bonus round still says so: the tag opens the dock to pick the month.
          bonus && !guessMonth ? (
            <button type="button" className="tag fold-bonus" onClick={onUnfold}>+{MONTH_POINTS} month bonus</button>
          ) : <span className="fold-spacer" />
        ) : <span className="fold-spacer" />}
        <button className="btn primary guess-btn" onClick={onSubmit}>
          Guess
        </button>
      </div>
      {!folded && (
        <>
          <GuessTimeline scale={scale} guess={guess} onChange={setGuess} />
          {bonus && <MonthPicker month={guessMonth} onChange={setGuessMonth} />}
          <button className="btn primary guess-btn mobile-only" onClick={onSubmit}>Guess</button>
        </>
      )}
    </>
  )
}

// Why it was that date: what on the map gives it away (src/clues.js). Nothing until that has loaded.
// Pointing at a clue marks its place on the map; clicking it goes there, clicking again goes back.
function Why({ result, period, pinned, onPin, onPoint }) {
  const { actual } = result
  const [data, setData] = useState(null)
  useEffect(() => {
    let live = true
    loadClues().then((d) => live && setData(d), () => {})
    return () => { live = false }
  }, [])
  const { clues, alike } = useMemo(() => (data ? cluesOf(data, result, !!period.months) : { clues: [] }), [data, result, period])
  if (!clues.length) return null
  return (
    <section className="why">
      <h3 className="cap">Why {shown(actual, period)}?{alike && result.miss > 0 && <span> <i>·</i> Your guess's map is almost the same</span>}</h3>
      <ul>
        {clues.map((c) => (
          <li key={c.key}>
            {c.mark ? (
              <button
                type="button"
                aria-pressed={pinned === c.key}
                title={pinned === c.key ? 'Back to the whole map' : 'Show it on the map'}
                onClick={() => onPin(pinned === c.key ? null : c)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && onPoint(c)}
                onPointerLeave={() => onPoint(null)}
              >
                <b>{c.title}</b> {c.text}{c.note && <span className="why-note"> {c.note}</span>}
              </button>
            ) : <><b>{c.title}</b> {c.text}{c.note && <span className="why-note"> {c.note}</span>}</>}
          </li>
        ))}
      </ul>
    </section>
  )
}

function RevealDock({ period, scale, result, round, onNext, folded, why }) {
  const { actual, guess, points, miss } = result
  const perfect = miss === 0
  const unit = period.months ? 'month' : 'year'
  const max = MAX_POINTS + (!period.months && actual.span ? MONTH_POINTS : 0)
  const toUnit = (d) => (period.months ? monthIndex(d.year, d.month) : d.year)
  return (
    <>
      <div className="dock-row reveal-row">
        <div className="answer-block">
          <h2 className="answer-title"><em>{shown(actual, period)}</em></h2>
          <p className="answer-sub">
            {perfect ? `Perfect ${unit}!` : `${miss.toLocaleString()} ${unit}${miss > 1 ? 's' : ''} off`}
            <MonthNote result={result} period={period} />
          </p>
        </div>
        <div className="points-block">
          <p className="points"><span className="plus">+</span>{points.toLocaleString()}</p>
          <div className="bar"><b style={{ width: `${Math.min(100, (points / max) * 100)}%` }} /></div>
        </div>
        <button className="btn primary next-btn" onClick={onNext} autoFocus>
          {round + 1 >= ROUNDS ? 'See results' : 'Next round'} <span aria-hidden="true">→</span>
        </button>
      </div>
      {!folded && (
        <>
          <RevealTimeline
            scale={scale}
            guess={toUnit(guess)}
            actual={toUnit(actual)}
            perfect={perfect}
          />
          <Why result={result} period={period} {...why} />
          {/* Phones: the button goes under the timeline, at the thumb, as in GuessDock. */}
          <button className="btn primary next-btn mobile-only" onClick={onNext}>
            {round + 1 >= ROUNDS ? 'See results' : 'Next round'} <span aria-hidden="true">→</span>
          </button>
        </>
      )}
    </>
  )
}

// A round's date: with its month when it has one that shows (month bonus rounds, the world wars),
// else just the year (the map was the same all year).
// The most a round could score: with the month bonus in a month bonus round.
const maxOf = (x, p) => MAX_POINTS + (!p.months && x.actual.span ? MONTH_POINTS : 0)

// A perfect game: every round worth its full points.
const isPerfect = (results, p) => results.every((x) => x.points >= maxOf(x, p))

const shown = (round, p) => (p.months || round.span ? formatDate(round) : formatYear(round.year))

// How the month guess went in a month bonus round: right, close, wrong or not tried.
function MonthNote({ result, period }) {
  const { actual, guess, monthPoints } = result
  if (period.months || !actual.span) return null
  const [text, cls] = !guess.month
    ? ['no month guessed', 'dim']
    : monthPoints === MONTH_POINTS
      ? [`right month +${monthPoints}`, 'gold']
      : monthPoints > 0
        ? [`close month (${MONTH_NAMES[guess.month - 1]}) +${monthPoints}`, 'gold']
        : guess.year === actual.year
          ? [`wrong month (${MONTH_NAMES[guess.month - 1]})`, 'dim']
          : ['no month bonus: the year was off', 'dim']
  return <> <i>·</i> <span className={`month-note ${cls}`}>{text}</span></>
}

// Month bonus rounds: twelve month buttons, optional. Clicking the chosen month again clears it.
function MonthPicker({ month, onChange }) {
  return (
    <div className="months">
      <span className="months-label" title={`The borders changed during this year: name the month for up to +${MONTH_POINTS}. Optional.`}>
        Month <b>+{MONTH_POINTS}</b>
      </span>
      <div className="month-btns" role="radiogroup" aria-label={`Month, for a bonus of up to ${MONTH_POINTS}`}>
        {MONTH_NAMES.map((name, i) => (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={month === i + 1}
            className={month === i + 1 ? 'on' : ''}
            onClick={() => onChange(month === i + 1 ? null : i + 1)}
          >
            {name.slice(0, 3)}
          </button>
        ))}
      </div>
    </div>
  )
}

// --- Results ---

// A finished game: the one just played (record: how it compares, from finishGame) or an earlier one
// (playedAt: when it ended). daily: its day, if it was a daily challenge.
function Results({ periodKey, daily, results, total, record, playedAt, onAgain, onMenu }) {
  const at = playedAt ?? record?.at // the game's place in the history, if it has one
  const [fav, setFav] = useState(() => (at ? isFavorite(at) : false))
  const period = PERIODS[periodKey]
  const name = daily ? 'Daily challenge' : period.label
  const unit = period.months ? 'month' : 'year'
  const short = period.months ? 'mo' : 'yrs'
  const avg = Math.round(results.reduce((s, x) => s + x.miss, 0) / results.length)
  const perfect = results.filter((x) => x.miss === 0).length
  const anyBonus = !period.months && results.some((x) => x.actual.span)
  const scale = timelineFor(periodKey)
  const toUnit = (d) => (period.months ? monthIndex(d.year, d.month) : d.year)
  const r = rank(total, isPerfect(results, period))
  const [showRanks, setShowRanks] = useState(false)
  const [openRound, setOpenRound] = useState(null) // a round whose map is open

  return (
    <div className="results-page">
      <Backdrop dim />
      <header className="home-top">
        <Logo onClick={onMenu} />
        <span className="chip"><PeriodIcon k={periodKey} className="chip-icon" />{name}</span>
      </header>

      <div className="results-grid">
        <section className="final">
          <p className="eyebrow">
            {playedAt ? `Played ${formatWhen(playedAt)}` : 'Game complete'} <i>·</i> {name}
            {daily && <> <i>·</i> {formatDay(daily)}</>}
          </p>
          <h1 className="final-title">Final score</h1>
          <p className="final-score">{total.toLocaleString()}</p>
          <p className="final-of">of {(MAX_POINTS * ROUNDS).toLocaleString()}{anyBonus && ' + month bonuses'}</p>
          {record && (
            <p className="final-best cap">
              {record.isBest && <span className="badge gold">New best</span>}
              {daily
                ? <>{record.streak}-day streak <i>·</i> Longest {record.longest} <i>·</i> Next maps tomorrow</>
                : <>
                    {record.isBest
                      ? `Up from ${record.previous.toLocaleString()}`
                      : record.previous === null
                        ? 'Your first game in this period'
                        : <>Your best {record.best.toLocaleString()} <i>·</i> {record.played} games played</>}
                    {record.streakUp && <> <i>·</i> {record.streak}-day streak</>}
                  </>}
            </p>
          )}
          {record?.earned.map((a) => (
            <p key={a.id} className="earned-line"><span className="badge gold">Achievement</span> <b>{a.name}</b> {a.text}</p>
          ))}
          <button type="button" className="rank-card" onClick={() => setShowRanks(true)} aria-label={`Rank: ${r.name}. See all the ranks`}>
            <Icon name="ui-laurel" className="laurel" />
            <span className="rank-text">
              <span className="cap">Rank</span>
              <span className="rank-name">{r.name}</span>
              <span className="rank-note">{r.note}</span>
            </span>
            <span className="rank-more" aria-hidden="true">All ranks →</span>
          </button>
          <div className="btn-row">
            <button className="btn primary big" onClick={onAgain}>
              {daily ? `Play ${period.label}` : playedAt ? 'Play this period' : 'Play again'}
            </button>
            <button className="btn outline big" onClick={onMenu}>{daily || playedAt ? 'Back to menu' : 'Change period'}</button>
          </div>
          {at && (
            <button type="button" className={`fav-btn${fav ? ' on' : ''}`} aria-pressed={fav} onClick={() => { setFavorite(at, !fav); setFav(!fav) }}>
              <Star /> {fav ? 'In your favorites' : 'Add to favorites'}
            </button>
          )}
        </section>

        <section className="rounds-card glass">
          <div className="rounds-head">
            <h2>Your five rounds</h2>
            <p className="cap">Avg {avg.toLocaleString()} {short} off <i>·</i> {perfect} perfect</p>
          </div>
          <p className="legend">
            <span><i className="dot guess" /> Your guess</span>
            <span className="answer"><i className="dot answer" /> The answer</span>
            <span className="gold"><i className="dot answer perfect" /> Perfect</span>
          </p>
          <ol className="rounds-list">
            {results.map((x, i) => {
              const max = maxOf(x, period)
              return (
                <li key={i}>
                  <button type="button" className="round-thumb" onClick={() => setOpenRound(i)} aria-label={`See the map of ${shown(x.actual, period)}`}>
                    <MapThumb year={x.actual.year} month={x.actual.month} />
                    <span className="round-thumb-hint" aria-hidden="true">View map</span>
                  </button>
                  <div className="round-info">
                    <p className="round-date">
                      {shown(x.actual, period)}
                      {x.miss === 0 && <span className="badge gold">Perfect {unit}</span>}
                    </p>
                    <p className="round-sub">
                      Guessed {formatDate(x.guess)} <i>·</i> {x.miss === 0 ? 'perfect' : `${x.miss.toLocaleString()} ${short} off`}
                      <MonthNote result={x} period={period} />
                    </p>
                  </div>
                  <div className="round-pts">
                    <p className="pts">{x.points.toLocaleString()}</p>
                    <div className="bar"><b style={{ width: `${(x.points / max) * 100}%` }} /></div>
                  </div>
                  <RoundTimeline scale={scale} guess={toUnit(x.guess)} actual={toUnit(x.actual)} perfect={x.miss === 0} />
                </li>
              )
            })}
          </ol>
        </section>
      </div>

      {openRound !== null && <RoundMap round={results[openRound]} n={openRound + 1} period={period} onClose={() => setOpenRound(null)} />}
      {showRanks && <Ranks current={r.name} onClose={() => setShowRanks(false)} />}
    </div>
  )
}

// --- Dialogs ---

function Modal({ onClose, label, children, className = '' }) {
  // Escape closes it.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal glass ${className}`} role="dialog" aria-label={label} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="icon-btn close" aria-label="Close" onClick={onClose}>×</button>
        {children}
      </div>
    </div>
  )
}

// A round's map: the whole world, with names, flags, pan and zoom.
function RoundMap({ round, n, period, onClose }) {
  const { actual, guess, miss } = round
  const unit = period.months ? 'month' : 'year'
  const date = shown(actual, period)
  return (
    <Modal onClose={onClose} label={`The map of round ${n}`} className="round-map-modal">
      <div className="round-map-head">
        <p className="eyebrow">Round {n}</p>
        <h2 className="modal-title">{date}</h2>
        <p className="round-sub">
          You guessed {formatDate(guess)} <i>·</i> {miss === 0 ? `perfect ${unit}` : `${miss.toLocaleString()} ${unit}${miss > 1 ? 's' : ''} off`}
          <MonthNote result={round} period={period} />
          <i>·</i> <a className="text-link" href={`?explore&year=${actual.year}${actual.month ? `&month=${actual.month}` : ''}`}>Explore this map →</a>
        </p>
      </div>
      <div className="round-map-view">
        <MapView year={actual.year} month={actual.month} />
      </div>
    </Modal>
  )
}

// Every rank and what it takes, the player's own marked.
function Ranks({ current, onClose }) {
  const max = (MAX_POINTS * ROUNDS).toLocaleString()
  return (
    <Modal onClose={onClose} label="The ranks" className="about ranks">
      <p className="eyebrow">The ranks</p>
      <h2 className="modal-title">From Lost in Time to {ranks()[0].name}</h2>
      <ol className="rank-list">
        {ranks().map(({ name, need }) => (
          <li key={name} className={name === current ? 'you' : ''}>
            <span className="rank-list-name">{name}</span>
            <span className="rank-list-need">
              {need === 'perfect' ? 'A perfect game' : need === 0 ? `Under ${ranks().at(-2).need.toLocaleString()}` : `${need.toLocaleString()}+`}
            </span>
            {name === current && <span className="badge gold">You</span>}
          </li>
        ))}
      </ol>
      <p className="ranks-foot">
        Points out of {max} (month bonuses count too). A perfect game is every round exactly right: the year,
        and the month in month bonus rounds.
      </p>
    </Modal>
  )
}

// When a game ended: "20 Dec, 14:05" (with the year, if it isn't this one).
function formatWhen(at) {
  const d = new Date(at)
  const year = d.getFullYear() === new Date().getFullYear() ? '' : ` ${d.getFullYear()}`
  return `${formatDay(dayKey(d), true)}${year}, ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}

// The player's record (src/storage.js), a tab at a time: the totals and each period's line; how
// each era goes, with the weakest to practise; the achievements; the last games, each of which
// opens its results again.
const STATS_TABS = [['overview', 'Overview'], ['eras', 'Eras'], ['achievements', 'Achievements'], ['history', 'History']]

function Stats({ onClose, onOpen, onPractise }) {
  const [tab, setTab] = useState('overview')
  const [stats] = useState(loadStats)
  const [history, setHistory] = useState(loadHistory)
  const [favsOnly, setFavsOnly] = useState(false)
  const favs = history.filter((g) => g.fav)
  const shown = favsOnly ? favs : history
  const [daily] = useState(loadDaily)
  const [earned] = useState(loadAchievements)
  // Each era's year points a round, and the weakest of those with enough rounds to tell (if there are two to compare).
  const [eras] = useState(() => {
    const all = loadEras()
    const list = ERA_KEYS.map((key) => ({ key, ...all[key] })).filter((e) => e.rounds > 0)
      .map((e) => ({ ...e, points: Math.round(e.points / e.rounds), miss: Math.round(e.miss / e.rounds) }))
    const known = list.filter((e) => e.rounds >= 3)
    const weakest = known.length > 1 ? known.reduce((a, b) => (b.points < a.points ? b : a)).key : null
    return list.map((e) => ({ ...e, weakest: e.key === weakest }))
  })
  const rows = [['daily', 'Daily challenge'], ...Object.entries(PERIODS).map(([key, p]) => [key, p.label])]
    .filter(([key]) => stats[key])
    .map(([key, label]) => ({ ...stats[key], key, label, icon: key === 'daily' ? DAILY_PERIOD : key, byMonth: !!PERIODS[key]?.months }))
  const sum = (list, field) => list.reduce((s, x) => s + (x[field] || 0), 0)
  // Averages are over the rounds whose points and distance were recorded.
  const perGame = (list) => (sum(list, 'rounds') ? Math.round(sum(list, 'sum') / (sum(list, 'rounds') / ROUNDS)) : null)
  const off = (list) => (sum(list, 'rounds') ? Math.round(sum(list, 'miss') / sum(list, 'rounds')) : null)
  const show = (n, unit = '') => (n === null ? '–' : `${n.toLocaleString()}${unit}`)
  const inYears = rows.filter((x) => !x.byMonth) // the world wars are scored in months
  const share = (points, of) => ({ width: `${Math.min(100, (points / of) * 100)}%` })
  const weakest = eras.find((e) => e.weakest)
  const got = ACHIEVEMENTS.filter((a) => earned[a.id]).length
  const counts = { achievements: `${got}/${ACHIEVEMENTS.length}`, history: history.length || null }
  const play = () => onPractise('all')

  // ← → move between the tabs, as in any tab list.
  function onTabKey(e) {
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!by) return
    const keys = STATS_TABS.map(([key]) => key)
    const to = keys[(keys.indexOf(tab) + by + keys.length) % keys.length]
    setTab(to)
    e.currentTarget.querySelector(`[data-tab="${to}"]`)?.focus()
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <Modal onClose={onClose} label="Your stats" className="stats">
      <header className="stats-top">
        <p className="eyebrow">Your stats</p>
        <h2 className="modal-title">Your record</h2>
        <div className="tabs" role="tablist" aria-label="Your stats" onKeyDown={onTabKey}>
          {STATS_TABS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              data-tab={key}
              aria-selected={tab === key}
              tabIndex={tab === key ? 0 : -1}
              className={tab === key ? 'on' : ''}
              onClick={() => setTab(key)}
            >
              {label}{counts[key] && <small>{counts[key]}</small>}
            </button>
          ))}
        </div>
      </header>

      <div className="tab-panel" role="tabpanel" aria-label={STATS_TABS.find(([key]) => key === tab)[1]} key={tab}>
        {tab === 'overview' && (rows.length === 0 ? (
          <Empty icon="ui-laurel" title="Nothing here yet" text="Finish a game and your record starts: best scores, averages, ranks and your streak." action="Play a game" onAction={play} />
        ) : (
          <>
            <dl className="stat-tiles">
              <div><Icon name="ui-replay" /><dt className="cap">Games played</dt><dd className="stat">{sum(rows, 'played').toLocaleString()}</dd></div>
              <div><Icon name="ui-laurel" /><dt className="cap">Average score</dt><dd className="stat">{show(perGame(rows))}</dd></div>
              <div><Icon name="ui-recenter" /><dt className="cap">Average miss</dt><dd className="stat">{show(off(inYears))}<small> yrs</small></dd></div>
              <div>
                <Icon name="ui-month-bonus" />
                <dt className="cap">Streak</dt>
                <dd className="stat">{daily.streak}<small> {daily.streak === 1 ? 'day' : 'days'} <i>·</i> best {daily.longest}</small></dd>
              </div>
            </dl>

            <h3 className="stats-head">By period</h3>
            <ul className="period-rows">
              {rows.map((x) => (
                <li key={x.key}>
                  <PeriodIcon k={x.icon} className="row-icon" />
                  <span className="row-text">
                    <b>{x.label}</b>
                    <small>{rank(x.best, x.perfect > 0).name}</small>
                  </span>
                  <span className="bar grow"><b style={share(x.best, MAX_POINTS * ROUNDS)} /></span>
                  <span className="row-num"><b className="gold">{x.best.toLocaleString()}</b><small>Best</small></span>
                  <span className="row-num"><b>{show(perGame([x]))}</b><small>Average</small></span>
                  <span className="row-num wide-only"><b>{show(off([x]))}</b><small>{x.byMonth ? 'Months off' : 'Years off'}</small></span>
                  <span className="row-num"><b>{x.played}</b><small>{x.played === 1 ? 'Game' : 'Games'}</small></span>
                </li>
              ))}
            </ul>
          </>
        ))}

        {tab === 'eras' && (eras.length === 0 ? (
          <Empty icon="era-all" title="No eras to compare yet" text="Play a game by the year (any period but the world wars) and this shows how well you read each era, and which to practise." action="Play a game" onAction={play} />
        ) : (
          <>
            {weakest && (
              <div className="weak-card">
                <PeriodIcon k={weakest.key} className="weak-icon" />
                <p>
                  <span className="cap">Your weak spot</span>
                  <b className="display">{PERIODS[weakest.key].label}</b>
                  <small>{weakest.points.toLocaleString()} points a round, {weakest.miss.toLocaleString()} years off on average</small>
                </p>
                <button type="button" className="btn primary" onClick={() => onPractise(weakest.key)}>Practise it <span aria-hidden="true">→</span></button>
              </div>
            )}
            <ul className="period-rows eras">
              {eras.map((e) => (
                <li key={e.key} className={e.weakest ? 'weakest' : ''}>
                  <PeriodIcon k={e.key} className="row-icon" />
                  <span className="row-text">
                    <b>{PERIODS[e.key].label}</b>
                    <small>{e.rounds} {e.rounds === 1 ? 'round' : 'rounds'}<span className="wide-only"> <i>·</i> {periodShort(PERIODS[e.key])}</span></small>
                  </span>
                  <span className="bar grow"><b style={share(e.points, MAX_POINTS)} /></span>
                  <span className="row-num"><b>{e.points.toLocaleString()}</b><small>A round</small></span>
                  <span className="row-num wide-only"><b>{e.miss.toLocaleString()}</b><small>Years off</small></span>
                  <button type="button" className="row-play" onClick={() => onPractise(e.key)} aria-label={`Play ${PERIODS[e.key].label}`}>Play <span aria-hidden="true">→</span></button>
                </li>
              ))}
            </ul>
            <p className="ranks-foot">
              Average points a round (without month bonuses) for the maps of each era, in any game played by the year.
              {!weakest && ' Your weakest era shows once two of them have three rounds each.'}
            </p>
          </>
        ))}

        {tab === 'achievements' && (
          <>
            <div className="ach-progress">
              <p><b className="display">{got}</b> of {ACHIEVEMENTS.length} earned</p>
              <span className="bar grow"><b style={share(got, ACHIEVEMENTS.length)} /></span>
            </div>
            <ul className="ach-grid">
              {ACHIEVEMENTS.map((a) => (
                <li key={a.id} className={earned[a.id] ? 'earned' : ''}>
                  <span className="ach-medal"><Icon name={a.icon} /></span>
                  <span className="ach-name">{a.name}</span>
                  <span className="ach-text">{a.text}</span>
                  <span className="ach-when cap">{earned[a.id] ? `Earned ${formatWhen(earned[a.id]).split(',')[0]}` : 'Not yet'}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        {tab === 'history' && (history.length === 0 ? (
          <Empty icon="ui-replay" title="No games yet" text="Your last 20 games are kept here, each with its five maps to look at again." action="Play a game" onAction={play} />
        ) : (
          <>
            <div className="history-filter" role="group" aria-label="Which games to show">
              <button type="button" className={favsOnly ? '' : 'on'} aria-pressed={!favsOnly} onClick={() => setFavsOnly(false)}>All games <small>{history.length}</small></button>
              <button type="button" className={favsOnly ? 'on' : ''} aria-pressed={favsOnly} onClick={() => setFavsOnly(true)}><Star /> Favorites <small>{favs.length}</small></button>
            </div>
            {shown.length === 0 && <p className="history-none">No favorites yet. Press the star next to a game to keep it here.</p>}
            <ol className="period-rows history">
              {shown.map((g) => (
                <li key={g.at}>
                  <button
                    type="button"
                    className={`star-btn${g.fav ? ' on' : ''}`}
                    aria-pressed={!!g.fav}
                    aria-label={g.fav ? 'Remove from favorites' : 'Add to favorites'}
                    title={g.fav ? 'Remove from favorites' : 'Add to favorites'}
                    onClick={() => setHistory(setFavorite(g.at, !g.fav))}
                  >
                    <Star />
                  </button>
                  <button type="button" className="row-open" onClick={() => onOpen(g)}>
                    <PeriodIcon k={g.period} className="row-icon" />
                    <span className="row-text">
                      <b>{g.daily ? 'Daily challenge' : PERIODS[g.period].label}</b>
                      <small>{formatWhen(g.at)}</small>
                    </span>
                    <span className="bar"><b style={share(g.total, MAX_POINTS * ROUNDS)} /></span>
                    <span className="row-num"><b>{g.total.toLocaleString()}</b><small>{rank(g.total, isPerfect(g.results, PERIODS[g.period])).name}</small></span>
                    <span className="row-go" aria-hidden="true">→</span>
                  </button>
                </li>
              ))}
            </ol>
            <p className="ranks-foot">Your last 20 games are kept, and every favorite for good. Open one to see its five maps again.</p>
          </>
        ))}

      </div>
    </Modal>
  )
}

function Star() {
  return <svg className="star" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.800l2.500 5.200 5.700.8-4.100 4 1 5.700L10 14.800l-5.100 2.700 1-5.700-4.100-4 5.700-.8z" /></svg>
}

// A tab with nothing to show yet: what will be there, and the way to it.
function Empty({ icon, title, text, action, onAction }) {
  return (
    <div className="empty">
      <span className="ach-medal"><Icon name={icon} /></span>
      <h3 className="display">{title}</h3>
      <p>{text}</p>
      <button type="button" className="btn primary" onClick={onAction}>{action} <span aria-hidden="true">→</span></button>
    </div>
  )
}

// The rules, shown over the first round of a player's first game, and from the menu.
function Help({ onClose }) {
  return (
    <Modal onClose={onClose} label="How to play" className="help">
      <p className="eyebrow">How to play</p>
      <h2 className="modal-title">Five rounds. One question: when?</h2>
      <div className="help-steps">
        <div className="help-step">
          <div className="help-art map-art" style={{ backgroundImage: `url(${asset('howto-map.jpg')})` }}>
            <span className="pill">Empires · Flags · Capitals</span>
          </div>
          <h3><span className="step-no">1</span>Read the map</h3>
          <p>Empires, flags and capitals are your clues. Who rules where tells you when. Hover over or tap a territory for its name; scroll or pinch to zoom.</p>
        </div>
        <div className="help-step">
          <div className="help-art year-art">
            <span className="art-year">AD 1427</span>
            <span className="art-track"><i /></span>
            <span className="art-keys"><kbd>←</kbd><kbd>→</kbd><kbd>⇧ Shift</kbd><small>Scroll = zoom</small></span>
          </div>
          <h3><span className="step-no">2</span>Set the year</h3>
          <p>Drag the handle, or use ← → (hold Shift for big steps). The closer you are, the more points, up to {MAX_POINTS.toLocaleString()} a round.</p>
        </div>
        <div className="help-step">
          <div className="help-art month-art">
            <span className="art-bonus"><b>+{MONTH_POINTS}</b> Month bonus</span>
            <span className="art-months">
              {MONTH_NAMES.map((m, i) => <i key={m} className={i === 7 ? 'on' : ''}>{m.slice(0, 3)}</i>)}
            </span>
            <small>From {MONTHS_FROM} · when borders changed</small>
          </div>
          <h3><span className="step-no">3</span>The month bonus</h3>
          <p>From {MONTHS_FROM}, if the borders changed that year, also name the month for up to +{MONTH_POINTS}. It's optional.</p>
        </div>
      </div>
      <div className="help-foot">
        <div>
          <p className="eyebrow">Scoring</p>
          <p>
            Up to {MAX_POINTS.toLocaleString()} points a round: the closer your year, the more you score. Far back in time,
            a few decades off still scores well. Month bonus up to +{MONTH_POINTS}. In the World War modes you guess the month itself.
          </p>
        </div>
        <button className="btn primary big" onClick={onClose} autoFocus>Got it <kbd>Enter ↵</kbd></button>
      </div>
    </Modal>
  )
}

// What the borders mean, for the disputed cases (Crimea, Kosovo, Taiwan, Western Sahara, Palestine, …).
function AboutBorders({ onClose }) {
  return (
    <Modal onClose={onClose} label="How the borders are drawn" className="about">
      <p className="eyebrow">About the map</p>
      <h2 className="modal-title">How the borders are drawn</h2>
      <p>
        The map shows who actually controlled the land at the time, not who claimed it or who should
        have it. Land held by an occupying army is drawn in the occupier's colour; the sides of a civil
        war are drawn as territories of their own. Regions that ran themselves without open war (such
        as Northern Cyprus or Transnistria) are shown inside the country they are part of, with a dotted
        outline. Places with a status of their own on most world maps, such as Western Sahara or the
        Palestinian territories, are shown apart. None of this is a statement about whose land it is.
      </p>
      <p>
        Capitals are marked with a star while they are the seat of an independent state. Colonial seats,
        and capitals while their country is occupied, are shown as ordinary cities.
      </p>
      <Credits />
      <div className="btn-row end">
        <button className="btn primary" onClick={onClose} autoFocus>Close</button>
      </div>
    </Modal>
  )
}

// Required by the data licences (Cliopatria is CC BY 4.0: credit, licence link, note of changes).
// OpenHistoricalMap is CC0 and needs no credit, but gets one anyway.
// The full credits are in "How the borders are drawn"; the home page's footer has them in one line.
function Credits({ short }) {
  if (short) {
    return (
      <p className="credits">
        Borders: <a href="https://github.com/Seshat-Global-History-Databank/cliopatria">Cliopatria</a>{' '}
        (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, modified),{' '}
        <a href="https://www.openhistoricalmap.org">OpenHistoricalMap</a> <i>·</i> Flags:{' '}
        <a href="https://commons.wikimedia.org">Wikimedia Commons</a> <i>·</i> Coastlines:{' '}
        <a href="https://www.naturalearthdata.com">Natural Earth</a>
      </p>
    )
  }
  return (
    <p className="credits">
      Borders: <a href="https://github.com/Seshat-Global-History-Databank/cliopatria">Cliopatria</a> and the Seshat Global
      History Databank (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, simplified and recoloured),{' '}
      <a href="https://www.openhistoricalmap.org">OpenHistoricalMap</a> <i>·</i> Flags:{' '}
      <a href="https://commons.wikimedia.org">Wikimedia Commons</a>, chosen with <a href="https://www.wikidata.org">Wikidata</a>{' '}
      <i>·</i> Coastlines: <a href="https://www.naturalearthdata.com">Natural Earth</a>
    </p>
  )
}
