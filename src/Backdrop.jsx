// The home and results pages' background: maps from the game's own data, one era and region after
// another, each drifting slowly and fading into the next once it's drawn. The hero picture shows
// until the first is ready.
import { useEffect, useState } from 'react'
import MapView, { regionRect } from './MapView'
import { asset } from './brand'

// [year, month or null, [west, south, east, north], caption]: moments in history, in order.
const SCENES = [
  [117, null, [-12, 22, 50, 56], 'The Roman Empire at its height · AD 117'],
  [800, null, [-15, 25, 45, 60], 'Charlemagne crowned emperor · AD 800'],
  [1280, null, [25, 8, 145, 62], 'Asia under the Mongols · 1280'],
  [1453, null, [8, 30, 48, 50], 'The fall of Constantinople · 1453'],
  [1648, null, [-8, 40, 32, 58], 'The Peace of Westphalia · 1648'],
  [1683, null, [2, 36, 42, 56], 'The Siege of Vienna · 1683'],
  [1783, null, [-100, 22, -55, 52], 'The United States is born · 1783'],
  [1812, 6, [-12, 34, 50, 62], "Napoleon's Europe · June 1812"],
  [1815, 12, [-12, 34, 45, 62], 'After the Congress of Vienna · 1815'],
  [1863, 7, [-108, 23, -66, 46], 'The American Civil War · July 1863'],
  [1871, 12, [-8, 40, 30, 58], 'The German Empire · 1871'],
  [1914, 8, [-12, 34, 45, 62], 'World War I begins · August 1914'],
  [1914, 7, [-20, -36, 55, 38], 'Colonial Africa · 1914'],
  [1920, 12, [-12, 34, 45, 62], 'Europe after World War I · 1920'],
  [1942, 6, [90, -15, 180, 50], 'The Pacific War · June 1942'],
  [1942, 11, [-15, 25, 60, 66], 'World War II · November 1942'],
  [1960, 12, [-20, -36, 55, 38], 'The Year of Africa · 1960'],
  [1961, 12, [-12, 34, 45, 62], 'A divided Europe · 1961'],
  [1991, 12, [20, 35, 95, 70], 'The Soviet Union breaks up · December 1991'],
  [2024, 12, [-15, 25, 140, 72], 'Europe and Asia today · 2024'],
].map(([year, month, bbox, caption]) => {
  // The page's text covers the left of the screen, so each region is shown on the right: its rect
  // is widened westwards by half its width.
  const [x0, y0, x1, y1] = regionRect(bbox)
  return { year, month, rect: [x0 - (x1 - x0) * 0.5, y0, x1, y1], caption }
})

const HOLD = 9000 // how long a scene shows, once drawn
const FADE = 2500 // the crossfade (keep in step with .backdrop-layer in index.css)

export default function Backdrop({ dim, caption }) {
  const [cur, setCur] = useState(() => Math.floor(Math.random() * SCENES.length))
  const [next, setNext] = useState(null)
  const [ready, setReady] = useState({})

  // A scene drawn and shown long enough: start drawing the next.
  useEffect(() => {
    if (next !== null || !ready[cur]) return
    // Phones keep the first scene: drawing each next one downloads a century of borders and stalls
    // the page for a moment, which a tap on Play would wait behind.
    if (window.matchMedia('(pointer: coarse)').matches) return
    const t = setTimeout(() => setNext((cur + 1) % SCENES.length), HOLD)
    return () => clearTimeout(t)
  }, [cur, next, ready])
  // The next one drawn: it fades in over the current one, then takes its place.
  useEffect(() => {
    if (next === null || !ready[next]) return
    const t = setTimeout(() => {
      setCur(next)
      setNext(null)
      setReady({ [next]: true })
    }, FADE)
    return () => clearTimeout(t)
  }, [next, ready])

  const layers = next === null ? [cur] : [cur, next]
  return (
    <div className={`home-bg backdrop${dim ? ' dim' : ''}`} style={{ backgroundImage: `url(${asset('hero.jpg')})` }} aria-hidden="true">
      {layers.map((i) => (
        <div key={i} className={`backdrop-layer${ready[i] ? ' on' : ''}`}>
          <MapView
            year={SCENES[i].year}
            month={SCENES[i].month}
            rect={SCENES[i].rect}
            still
            onReady={() => setReady((r) => (r[i] ? r : { ...r, [i]: true }))}
          />
        </div>
      ))}
      {caption && ready[cur] && <p key={cur} className="backdrop-caption">{SCENES[cur].caption}</p>}
    </div>
  )
}
