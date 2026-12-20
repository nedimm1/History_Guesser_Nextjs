// The game is a static site (no server code): `next build` writes it to out/.
// NEXT_PUBLIC_BASE_PATH is the path it is served under ('/<repo-name>' on GitHub Pages; unset at a domain's root).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath,
  reactStrictMode: true,
  agentRules: false, // no generated AGENTS.md
}

export default nextConfig
