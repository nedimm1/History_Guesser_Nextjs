import App from './App'
import MapViewer from './MapViewer'

// ?explore opens the map explorer (any year's map, no game) instead of the game; ?viewer is its old name.
export default function Root() {
  const params = new URLSearchParams(location.search)
  return params.has('explore') || params.has('viewer') ? <MapViewer /> : <App />
}
