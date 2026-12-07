import { Bot } from 'lucide-react'

function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

// A simple coloured tile with the player's initials (or a bot glyph for bots),
// so the same avatar works on boards and in HTML for any player.
export default function PlayerAvatar({ player, size = 40, x, y, className = '', decorative = false }) {
  return <svg
    x={x} y={y} width={size} height={size} viewBox="0 0 40 40"
    className={`shrink-0 ${className}`} style={{ display: 'inline-block', verticalAlign: 'middle' }}
    role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : player.name}
    aria-hidden={decorative || undefined} focusable="false"
  >
    <rect x="1" y="1" width="38" height="38" rx="10" fill={player.color || '#71867a'} stroke="#fffefa" strokeWidth="2" />
    {player.isBot
      ? <Bot x="9" y="9" width="22" height="22" color="#fffefa" />
      : <text x="20" y="21" textAnchor="middle" dominantBaseline="central" fontSize="14" fontWeight="700" fill="#fffefa" fontFamily="inherit">{initials(player.name)}</text>}
  </svg>
}
