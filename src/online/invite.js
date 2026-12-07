// Invite links: a link that opens a game screen with the room code already
// filled in, so a player who taps it only has to type their name and join.
// Format: <site>#/<game-id>?room=<4-letter code> — the code rides inside the
// hash so GitHub Pages serves the app exactly like any other game link.

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export function inviteLink(gameId, code, base) {
  const clean = String(base).split('#')[0].split('?')[0]
  return `${clean}#/${gameId}?room=${code}`
}

export function parseInviteCode(hash) {
  const match = /[?&]room=([A-Za-z0-9]{4})/.exec(String(hash || ''))
  if (!match) return null
  const code = match[1].toUpperCase()
  return [...code].every((ch) => CODE_ALPHABET.includes(ch)) ? code : null
}
