'use client'

import dynamic from 'next/dynamic'

// The game runs wholly in the browser (it reads the URL, localStorage and the window's size as it
// starts), so it is not rendered on the server.
const Root = dynamic(() => import('../Root'), { ssr: false })

export default function Page() {
  return <Root />
}
