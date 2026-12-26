import './globals.css'
import { BASE } from '../base'

export const metadata = {
  title: 'HistoriaGuesser',
  description: "Study the world's borders at a hidden moment in history, then name the year.",
  icons: {
    icon: { url: `${BASE}/brand/favicon.svg`, type: 'image/svg+xml' },
    apple: `${BASE}/brand/apple-touch-icon.png`,
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0d1317',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* Big Caslon and Avenir Next where the system has them (Apple devices); close open-licence
            stand-ins elsewhere. */}
        <link href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Display&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet" />
        {/* Umami analytics */}
        <script defer src="https://analytics.mmsdevelopment.com/script.js" data-website-id="b17a080c-69cb-4e00-a212-d044d67078fb" />
      </head>
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
