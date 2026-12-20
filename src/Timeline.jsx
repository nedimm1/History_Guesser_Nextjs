import { useRef } from 'react'

// The timelines, for a period's scale (timelineFor in src/game.js): its values are years, or month
// indexes in the world wars.

const pct = (t) => `${t * 100}%`

// Setting a guess: drag the handle (or click the track), or use the arrow keys.
export function GuessTimeline({ scale, guess, onChange }) {
  const ref = useRef(null)
  const { min, max, fromPos, format, step, bigStep } = scale

  function setFromEvent(e) {
    const r = ref.current.getBoundingClientRect()
    onChange(fromPos((e.clientX - r.left) / r.width))
  }
  function onKey(e) {
    const by = e.shiftKey ? bigStep : step
    if (e.key === 'ArrowLeft') onChange(Math.max(min, guess - by))
    else if (e.key === 'ArrowRight') onChange(Math.min(max, guess + by))
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <div className="tl guess">
      <div
        ref={ref}
        className="tl-track"
        tabIndex={0}
        role="slider"
        aria-label="Your guess"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={guess}
        aria-valuetext={format(guess)}
        onKeyDown={onKey}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setFromEvent(e)
        }}
        onPointerMove={(e) => e.buttons & 1 && setFromEvent(e)}
      >
        <div className="tl-line" />
        {scale.ticks.map((t) => (
          <div key={t.v} className="tl-tick" style={{ left: pct(scale.toPos(t.v)) }}>
            <span>{t.label}</span>
          </div>
        ))}
        <div className="tl-fill" style={{ width: pct(scale.toPos(guess)) }} />
        <div className="tl-handle" style={{ left: pct(scale.toPos(guess)) }} />
      </div>
    </div>
  )
}

// A tidy step for n ticks across a span.
function niceStep(span, unit) {
  const steps = unit === 'month' ? [1, 2, 3, 6, 12, 24] : [1, 2, 5, 10, 25, 50, 100, 250, 500]
  return steps.find((s) => span / s <= 7) ?? steps[steps.length - 1]
}

// After a guess: the stretch of the timeline around the guess and the answer, each labelled with its date,
// and the gap between them.
export function RevealTimeline({ scale, guess, actual, perfect }) {
  const unit = scale.unit
  const diff = Math.abs(guess - actual)
  const minSpan = unit === 'month' ? 12 : 20
  const step = niceStep(Math.max(minSpan, diff * 2.2), unit)
  let lo = Math.floor((Math.min(guess, actual) - Math.max(step, diff * 0.6)) / step) * step
  let hi = Math.ceil((Math.max(guess, actual) + Math.max(step, diff * 0.6)) / step) * step
  lo = Math.max(scale.min, lo)
  hi = Math.min(scale.max, Math.max(hi, lo + step * 2))
  const at = (v) => (v - lo) / (hi - lo)
  const ticks = []
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v)
  if (ticks[0] !== lo) ticks.unshift(lo)
  // The ends get a tick of their own, unless one of the regular ticks is too close to read.
  if (ticks.length > 1 && ticks[1] - ticks[0] < step * 0.4) ticks.splice(1, 1)
  if (ticks[ticks.length - 1] !== hi) {
    if (hi - ticks[ticks.length - 1] < step * 0.4) ticks.pop()
    ticks.push(hi)
  }
  const gapText = diff === 0 ? `0 ${unit}s` : `${diff.toLocaleString()} ${unit === 'month' ? 'mo' : 'yrs'}`

  return (
    <div className="tl reveal">
      <div className="tl-track locked">
        <div className="tl-line" />
        {ticks.map((v) => (
          <div key={v} className="tl-tick" style={{ left: pct(at(v)) }} />
        ))}
        {diff > 0 && (
          <div className="tl-gap" style={{ left: pct(at(Math.min(guess, actual))), width: pct((at(Math.max(guess, actual)) - at(Math.min(guess, actual)))) }}>
            <span>{gapText}</span>
          </div>
        )}
        {diff > 0 && (
          <div className="dot guess" style={{ left: pct(at(guess)) }}>
            <span className="dot-label">{scale.tickLabel(guess)}</span>
          </div>
        )}
        <div className={`dot answer${perfect ? ' perfect' : ''}`} style={{ left: pct(at(actual)) }}>
          {diff === 0 && <span className="tl-gap-label">{gapText}</span>}
          <span className="dot-label">{scale.tickLabel(actual)}</span>
        </div>
      </div>
    </div>
  )
}

// The results: one round's guess and answer on the period's whole timeline, across the round's box.
export function RoundTimeline({ scale, guess, actual, perfect }) {
  const [a, b] = [scale.toPos(guess), scale.toPos(actual)]
  return (
    <div className="round-tl" aria-hidden="true">
      <div className="tl-line" />
      {scale.ticks.map((t, i, all) => {
        // The ends' labels sit inside the line; on phones every other label in between is left out.
        const cls = i === 0 ? ' first' : i === all.length - 1 ? ' last' : i % 2 ? ' alt' : ''
        return (
          <div key={t.v} className={`tl-tick${cls}`} style={{ left: pct(scale.toPos(t.v)) }}>
            <span>{t.label}</span>
          </div>
        )
      })}
      {!perfect && <div className="round-tl-gap" style={{ left: pct(Math.min(a, b)), width: pct(Math.abs(a - b)) }} />}
      {!perfect && <div className="dot guess" style={{ left: pct(a) }} />}
      <div className={`dot answer${perfect ? ' perfect' : ''}`} style={{ left: pct(b) }} />
    </div>
  )
}
