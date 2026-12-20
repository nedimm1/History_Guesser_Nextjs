import { useCallback, useEffect, useRef, useState } from 'react'
import MapView, { MapThumb, preloadYear, monthSpan } from './MapView'
import { GuessTimeline, RevealTimeline, RoundTimeline } from './Timeline'
import { asset, PeriodIcon, Icon, Logo } from './brand'
import { useInsets } from './useInsets'
import Backdrop from './Backdrop'
import {
  PERIODS, ROUNDS, MAX_POINTS, MONTHS_FROM, MONTH_NAMES, MONTH_POINTS,
  pickRounds, scoreGuess, formatYear, formatDate, missOf, rank, ranks, periodShort, timelineFor,
} from './game'
import { yearOf, monthOf, monthIndex } from './dates'

export default function App() {
  const [phase, setPhase] = useState('menu') // menu | guessing | reveal | summary
  const [periodKey, setPeriodKey] = useState('all')
  const [rounds, setRounds] = useState([]) // [{ year, month, span }]: span set for month bonus rounds
  const [round, setRound] = useState(0)
  const [guess, setGuess] = useState(1000) // in the timeline's unit: a year, or a month index in the world wars
  const [guessMonth, setGuessMonth] = useState(null)
  const [results, setResults] = useState([])
  const game = useRef(null) // the rounds of the game being played, to drop late answers from an earlier one
  const [modal, setModal] = useState(null) // 'help' | 'borders' | null

  const actual = rounds[round]
  const period = PERIODS[periodKey]
  const scale = timelineFor(periodKey)
  const total = results.reduce((s, r) => s + r.points, 0)

  useEffect(() => {
    const n = rounds[round + 1]
    if (n) preloadYear(n.year, n.month)
  }, [rounds, round])

  function start(key) {
    const rs = pickRounds(key)
    // Dev only: ?year=1815 (or ?year=1991-12) makes the first round that date, for checking a map.
    const forced = process.env.NODE_ENV === 'development' && new URLSearchParams(location.search).get('year')?.match(/^(\d{1,4})(?:-(\d{1,2}))?$/)
    if (forced) {
      const year = +forced[1]
      rs[0] = { year, month: year >= MONTHS_FROM ? +forced[2] || 1 : null }
    }
    preloadYear(rs[0].year, rs[0].month)
    game.current = rs
    setPeriodKey(key)
    setRounds(rs)
    // Which rounds have a month bonus: those whose map changes during the year (see monthSpan). Each
    // needs its round's data, so they are worked out one at a time, in order: the first round's map
    // doesn't wait for the others' downloads (on a phone they'd share the connection).
    ;(async () => {
      for (const [i, r] of rs.entries()) {
        const span = r.month ? await monthSpan(r.year, r.month).catch(() => null) : null
        if (game.current !== rs) return
        if (span) setRounds((cur) => cur.map((x, j) => (j === i ? { ...x, span } : x)))
      }
    })()
    if (!localStorage.getItem('hg-help-seen')) setModal('help')
    setRound(0)
    setResults([])
    setGuess(timelineFor(key).start)
    setGuessMonth(null)
    setPhase('guessing')
    window.scrollTo(0, 0)
  }

  function closeModal() {
    if (modal === 'help') localStorage.setItem('hg-help-seen', '1')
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
      setPhase('summary')
      window.scrollTo(0, 0)
      return
    }
    setRound(round + 1)
    setGuess(scale.start)
    setGuessMonth(null)
    setPhase('guessing')
  }

  // Enter plays (on the menu), guesses, or moves on; the arrow keys move the guess.
  useEffect(() => {
    function onKey(e) {
      if (e.target.closest?.('button, a, input, select, summary')) return
      if (modal) {
        if (e.key === 'Enter' || e.key === 'Escape') closeModal()
        return
      }
      if (e.key === 'Enter') {
        if (phase === 'menu') start('all')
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

  const modals = (
    <>
      {modal === 'help' && <Help onClose={closeModal} />}
      {modal === 'borders' && <AboutBorders onClose={closeModal} />}
    </>
  )

  if (phase === 'menu') {
    return (
      <>
        <Home onStart={start} onHelp={() => setModal('help')} onBorders={() => setModal('borders')} />
        {modals}
      </>
    )
  }

  if (phase === 'summary') {
    return (
      <>
        <Results
          periodKey={periodKey}
          results={results}
          total={total}
          onAgain={() => start(periodKey)}
          onMenu={() => setPhase('menu')}
        />
        {modals}
      </>
    )
  }

  return (
    <Game
      period={period}
      periodKey={periodKey}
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
      onMenu={() => setPhase('menu')}
      onHelp={() => setModal('help')}
      modals={modals}
    />
  )
}

// --- Home ---

function Home({ onStart, onHelp, onBorders }) {
  const { all, ...rest } = PERIODS
  return (
    <div className="home">
      <Backdrop caption />
      <header className="home-top">
        <Logo />
        <nav>
          <button type="button" className="text-btn" onClick={onHelp}>How to play</button>
          <a className="text-btn" href="#credits">Credits</a>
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
          <button className="btn primary big" onClick={() => onStart('all')}>Play All of History</button>
          <a className="btn outline big" href="?explore">Explore the map</a>
        </div>
      </section>

      <section className="periods">
        <h2>Choose a period</h2>
        <div className="period-grid">
          <button className="period-card featured" onClick={() => onStart('all')}>
            <PeriodIcon k="all" />
            <span className="tag">Classic</span>
            <span className="period-body">
              <span className="period-name display">{all.label}</span>
              <span className="period-sub">Any year from AD 1 to 2024.</span>
              <span className="period-dates">AD 1–2024 <i>·</i> {ROUNDS} rounds</span>
            </span>
          </button>
          {Object.entries(rest).map(([key, p]) => (
            <button key={key} className="period-card" onClick={() => onStart(key)}>
              <PeriodIcon k={key} />
              {p.months && <span className="tag">Guess the month</span>}
              <span className="period-body">
                <span className="period-name">{p.label}</span>
                <span className="period-dates">{periodShort(p)}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <footer className="home-foot" id="credits">
        <button type="button" className="text-btn accent" onClick={onBorders}>How the borders are drawn <span aria-hidden="true">→</span></button>
        <Credits short />
      </footer>
    </div>
  )
}


// --- The game ---

function Game({
  period, periodKey, scale, actual, round, results, total, phase, guess, setGuess, guessMonth, setGuessMonth,
  onSubmit, onNext, onMenu, onHelp, modals,
}) {
  const hud = useRef(null)
  const dock = useRef(null)
  const insets = useInsets(hud, dock, phase)

  // The dock folds down to one slim bar, to see more of the map; remembered between rounds and visits.
  const [folded, setFolded] = useState(() => localStorage.getItem('hg-dock-folded') === '1')
  const fold = useCallback((to) => {
    setFolded((f) => {
      const v = typeof to === 'boolean' ? to : !f
      localStorage.setItem('hg-dock-folded', v ? '1' : '0')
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

  const last = results[results.length - 1]
  const revealed = phase === 'reveal'

  return (
    <div className="game">
      <MapView year={actual.year} month={actual.month} insets={insets} />

      <header className="hud glass" ref={hud}>
        <Logo onClick={onMenu} small />
        <span className="chip"><PeriodIcon k={periodKey} className="chip-icon" />{period.label}</span>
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
          <RevealDock period={period} scale={scale} result={last} round={round} onNext={onNext} folded={folded} />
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

function RevealDock({ period, scale, result, round, onNext, folded }) {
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
      {!folded && <RevealTimeline
        scale={scale}
        guess={toUnit(guess)}
        actual={toUnit(actual)}
        perfect={perfect}
      />}
    </>
  )
}

// A round's date: with its month when it has one that shows (month bonus rounds, the world wars),
// else just the year (the map was the same all year).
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

function Results({ periodKey, results, total, onAgain, onMenu }) {
  const period = PERIODS[periodKey]
  const unit = period.months ? 'month' : 'year'
  const short = period.months ? 'mo' : 'yrs'
  const avg = Math.round(results.reduce((s, x) => s + x.miss, 0) / results.length)
  const perfect = results.filter((x) => x.miss === 0).length
  const anyBonus = !period.months && results.some((x) => x.actual.span)
  // The most a round could score: with the month bonus in a month bonus round.
  const scale = timelineFor(periodKey)
  const toUnit = (d) => (period.months ? monthIndex(d.year, d.month) : d.year)
  const maxOf = (x) => MAX_POINTS + (anyBonus && x.actual.span ? MONTH_POINTS : 0)
  const r = rank(total, results.every((x) => x.points >= maxOf(x)))
  const [showRanks, setShowRanks] = useState(false)
  const [openRound, setOpenRound] = useState(null) // a round whose map is open

  return (
    <div className="results-page">
      <Backdrop dim />
      <header className="home-top">
        <Logo onClick={onMenu} />
        <span className="chip"><PeriodIcon k={periodKey} className="chip-icon" />{period.label}</span>
      </header>

      <div className="results-grid">
        <section className="final">
          <p className="eyebrow">Game complete <i>·</i> {period.label}</p>
          <h1 className="final-title">Final score</h1>
          <p className="final-score">{total.toLocaleString()}</p>
          <p className="final-of">of {(MAX_POINTS * ROUNDS).toLocaleString()}{anyBonus && ' + month bonuses'}</p>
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
            <button className="btn primary big" onClick={onAgain}>Play again</button>
            <button className="btn outline big" onClick={onMenu}>Change period</button>
          </div>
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
              const max = maxOf(x)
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
