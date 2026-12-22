import { BASE } from './base'
// The logo and icons (public/brand).
export const asset = (p) => `${BASE}/brand/${p}`

// Each period's icon (public/brand/icons).
const PERIOD_ICONS = {
  all: 'era-all', medieval: 'era-ancient-medieval', early: 'era-early-modern', c19: 'era-19th-century',
  c20: 'era-20th-century', ww1: 'era-ww1', ww2: 'era-ww2', cold: 'era-cold-war', modern: 'era-modern',
}
export const PeriodIcon = ({ k, className = 'period-icon' }) => <img className={className} src={asset(`icons/${PERIOD_ICONS[k]}.svg`)} alt="" />
export const Icon = ({ name, className = 'icon' }) => <img className={className} src={asset(`icons/${name}.svg`)} alt="" />

export function Logo({ onClick, small }) {
  const El = onClick ? 'button' : 'div'
  return (
    <El className={`logo${small ? ' small' : ''}`} onClick={onClick} {...(onClick && { type: 'button', 'aria-label': 'HistoriaGuesser: back to the menu' })}>
      <img src={asset('logo-mark.svg')} alt="" />
      <span>HistoriaGuesser</span>
    </El>
  )
}
