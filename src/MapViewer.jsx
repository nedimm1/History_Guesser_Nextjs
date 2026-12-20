// Explore the map: any year's borders, no game. Type the year (or step it with the buttons or ← →),
// and from 1800 pick the month; the zoom stays as the date changes (the recentre button shows the whole map). Opened with ?explore from the home page (?viewer, its old name,
// works too); the date is kept in the URL (?explore&year=1815&month=6), so a map can be bookmarked
// or shared, and remembered, so Explore the map opens where it was left.
import { useEffect, useRef, useState } from 'react'
import MapView from './MapView'
import { MIN_YEAR, MAX_YEAR, MONTHS_FROM, MONTH_NAMES } from './game'
import { Logo, PeriodIcon } from './brand'
import { useInsets } from './useInsets'
import { loadPrefs, savePrefs } from './storage'

const clamp = (y) => Math.min(MAX_YEAR, Math.max(MIN_YEAR, Math.round(y)))
const home = () => (location.href = location.pathname)

export default function MapViewer() {
  const params = new URLSearchParams(location.search)
  // Opens on the date in the URL, else on the one last shown (src/storage.js).
  const [seen] = useState(() => (params.get('year') ? null : loadPrefs().explore))
  const [year, setYear] = useState(() => clamp(Number(params.get('year')) || seen?.year || 1815))
  const [month, setMonth] = useState(() => Math.min(12, Math.max(1, Number(params.get('month')) || seen?.month || 12)))
  const [text, setText] = useState(String(year))
  const hud = useRef(null)
  const dock = useRef(null)
  const months = year >= MONTHS_FROM
  const insets = useInsets(hud, dock, months)

  const go = (y) => {
    const c = clamp(y)
    setYear(c)
    setText(String(c))
  }

  useEffect(() => {
    history.replaceState(null, '', `?explore&year=${year}${months ? `&month=${month}` : ''}`)
    savePrefs({ explore: { year, month } })
  }, [year, month, months])

  // ← → step a year, Shift for more (not while typing the year).
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, select, button, a, [role="slider"]')) return
      const by = e.shiftKey ? 10 : 1
      if (e.key === 'ArrowLeft') go(year - by)
      else if (e.key === 'ArrowRight') go(year + by)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const typed = Number(text)
  const valid = text.trim() !== '' && Number.isInteger(typed) && typed >= MIN_YEAR && typed <= MAX_YEAR
  // A typed year shows when it's entered (Enter, Show map, or leaving the box), not at every keystroke.
  const commit = () => (valid ? go(typed) : setText(String(year)))

  return (
    <div className="game explore">
      <MapView year={year} month={months ? month : null} insets={insets} viewKey="explore" />

      <header className="hud glass" ref={hud}>
        <Logo onClick={home} small />
        <span className="chip"><PeriodIcon k="all" className="chip-icon" />Explore the map</span>
        <button type="button" className="btn primary hud-play" onClick={home}>Play</button>
      </header>

      <section className="dock glass explore-dock" ref={dock}>
        <form
          className="explore-form"
          onSubmit={(e) => {
            e.preventDefault()
            commit()
          }}
        >
          <div className="steps">
            {[-100, -10, -1].map((d) => (
              <button key={d} type="button" className="step-btn" onClick={() => go(year + d)}>{`−${-d}`}</button>
            ))}
          </div>
          <label className={`field year-field${valid ? '' : ' invalid'}`}>
            <span className="cap">Year</span>
            <span className="field-box">
              <span className="field-ad">AD</span>
              <input
                type="number"
                inputMode="numeric"
                min={MIN_YEAR}
                max={MAX_YEAR}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onBlur={commit}
                onFocus={(e) => e.target.select()}
                aria-label={`Year, ${MIN_YEAR} to ${MAX_YEAR}`}
              />
            </span>
          </label>
          <label className="field month-field">
            <span className="cap">Month</span>
            <select
              className="field-box"
              value={months ? month : ''}
              disabled={!months}
              onChange={(e) => setMonth(Number(e.target.value))}
              aria-label="Month"
            >
              {!months && <option value="">From {MONTHS_FROM}</option>}
              {MONTH_NAMES.map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
          </label>
          <div className="steps">
            {[1, 10, 100].map((d) => (
              <button key={d} type="button" className="step-btn" onClick={() => go(year + d)}>{`+${d}`}</button>
            ))}
          </div>
          <button type="submit" className="btn primary show-btn">Show map</button>
        </form>
        <p className="explore-hint">
          AD {MIN_YEAR}–{MAX_YEAR} <i>·</i> months from {MONTHS_FROM} <i>·</i> ← → a year, Shift ten <i>·</i> hover a country for its name
        </p>
      </section>
    </div>
  )
}
