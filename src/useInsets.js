import { useLayoutEffect, useState } from 'react'

// How much of the screen a floating top bar and bottom dock cover, in pixels, for MapView's insets:
// names keep clear of them and the fitted map sits between them. Measured again whenever either
// changes size, the window does, or \`key\` changes (the dock's content).
export function useInsets(hud, dock, key) {
  const [insets, setInsets] = useState({ top: 0, bottom: 0 })
  useLayoutEffect(() => {
    const measure = () => {
      const top = hud.current ? hud.current.getBoundingClientRect().bottom : 0
      const d = dock.current?.getBoundingClientRect()
      const bottom = d ? window.innerHeight - d.top : 0
      setInsets((cur) => (Math.abs(cur.top - top) < 1 && Math.abs(cur.bottom - bottom) < 1 ? cur : { top, bottom }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    hud.current && ro.observe(hud.current)
    dock.current && ro.observe(dock.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [hud, dock, key])
  return insets
}
