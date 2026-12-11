import { useState } from 'react'
import { Bot, Copy, Crown, Play, Share2, Trash2, Users } from 'lucide-react'
import PlayerAvatar from '../components/PlayerAvatar'
import { PLAYER_COLORS } from './gameConfigs.js'
import { inviteLink } from './invite.js'

const NAME_KEY = 'board-games-player-name'

function savedName() {
  try { return localStorage.getItem(NAME_KEY) || '' } catch { return '' }
}

function rememberName(name) {
  try { localStorage.setItem(NAME_KEY, name) } catch { /* private mode */ }
}

export function OnlineSetup({ room, inviteCode = null }) {
  const [name, setName] = useState(savedName)
  const [code, setCode] = useState(inviteCode || '')
  const busy = room.phase === 'connecting'
  return (
    <div>
      {inviteCode && (
        <p role="status" className="mb-4 rounded-lg border px-3 py-2 text-sm text-muted">
          🎉 You've been invited to room <strong className="tracking-[.2em] text-ink">{inviteCode}</strong> — the code is filled in below. Just enter your name and tap <strong>Join room</strong>.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="surface rounded-xl p-5">
          <h3 className="font-display text-xl text-ink">Create a room</h3>
          <p className="mt-1 text-sm text-muted">Start a room and share its code with your friends.</p>
          <label className="mt-4 block text-sm font-semibold text-ink">Your name
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Player 1" maxLength={24}
              className="mt-1 w-full rounded-lg border bg-transparent px-3 py-2 font-normal" />
          </label>
          <button className="btn mt-4" disabled={busy} onClick={() => { rememberName(name); room.createRoom(name) }}>
            <Users size={17} />Create room
          </button>
        </section>
        <section className="surface rounded-xl p-5">
          <h3 className="font-display text-xl text-ink">Join a room</h3>
          <p className="mt-1 text-sm text-muted">Enter the 4-letter code the host shared with you.</p>
          <label className="mt-4 block text-sm font-semibold text-ink">Your name
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Player 2" maxLength={24}
              className="mt-1 w-full rounded-lg border bg-transparent px-3 py-2 font-normal" />
          </label>
          <label className="mt-3 block text-sm font-semibold text-ink">Room code
            <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="ABCD" maxLength={4}
              className="mt-1 w-full rounded-lg border bg-transparent px-3 py-2 font-normal uppercase tracking-[.3em]" />
          </label>
          <button className="btn mt-4" disabled={busy || code.trim().length !== 4} onClick={() => { rememberName(name); room.joinRoom(code, name) }}>
            <Play size={17} />Join room
          </button>
        </section>
      </div>
      {room.phase === 'connecting' && <p role="status" className="mt-4 text-sm text-muted">Looking for the room… this can take a few seconds. Make sure the host still has the room open on their device.</p>}
      {room.error && <p role="alert" className="mt-4 text-sm text-wine">{room.error}</p>}
      <details className="surface mt-5 rounded-xl p-4" open>
        <summary className="cursor-pointer font-display text-lg text-ink">How online play works</summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted">
          <li>One player creates a room and gets a 4-letter code.</li>
          <li>The host taps "Share invite link" in the lobby and sends it through WhatsApp, Messages or any other app — the link opens this game with the room code already filled in, so friends just enter their name and join. Typing the code by hand works too.</li>
          <li>The host can add bots to fill empty seats, then presses Start game.</li>
          <li>Turns are enforced by the host's device: only the player whose turn it is can move, and everyone sees the same board.</li>
          <li>The host needs to keep the room open on their device — if the host leaves, the game ends. If a guest drops out mid-game, a bot takes their seat where the game allows it.</li>
        </ol>
      </details>
    </div>
  )
}

export function OnlineLobby({ room, gameId }) {
  const { config, roster } = room
  const isHost = room.role === 'host'
  const canStart = roster.length >= config.minPlayers
  const [copied, setCopied] = useState(false)
  const [shared, setShared] = useState(false)

  const shareInvite = async () => {
    const url = inviteLink(gameId, room.code, window.location.href)
    const text = `Join my ${config.title} game! Tap the link, enter your name and you're in. (Room code ${room.code}, in case it asks.)`
    if (navigator.share) {
      try {
        await navigator.share({ title: `${config.title} — join my room`, text, url })
        return
      } catch (err) {
        if (err && err.name === 'AbortError') return // user closed the share sheet
        /* any other failure falls through to copying the link */
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`)
      setShared(true)
    } catch {
      setShared(false)
    }
  }

  return (
    <div className="surface rounded-xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="editorial-label">Room code — share it with your friends</p>
          <p className="font-display text-4xl tracking-[.25em] text-ink">{room.code}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={shareInvite}>
            <Share2 size={16} />Share invite link
          </button>
          <button className="btn-ghost" onClick={() => { navigator.clipboard?.writeText(room.code); setCopied(true) }}>
            <Copy size={16} />{copied ? 'Copied' : 'Copy code'}
          </button>
        </div>
      </div>
      <p className="mt-2 text-sm text-muted">
        The invite link opens this game with the code already filled in — your friends just enter their name and tap Join.
        {shared && ' Link copied — paste it into any chat.'}
      </p>
      <p className="mt-1 text-sm text-muted">
        📌 Keep this page open while friends join. If you switch to another app to send the link, come back here — the room reconnects by itself.
      </p>
      <ul className="mt-5 space-y-2" aria-label="Players in the room">
        {roster.map((entry, index) => (
          <li key={entry.seat} className="flex items-center gap-3 rounded-lg border px-3 py-2">
            <PlayerAvatar player={{ id: `seat-${entry.seat}`, name: entry.name, color: PLAYER_COLORS[entry.seat % 4], isBot: entry.isBot }} size={34} decorative />
            <span className="flex-1 text-sm font-semibold text-ink">
              {entry.name}
              {entry.seat === room.mySeat && ' (you)'}
              {entry.isBot && ' · Bot'}
              {!entry.connected && ' · disconnected'}
            </span>
            {entry.seat === 0 && <span className="flex items-center gap-1 text-xs text-muted"><Crown size={14} />Host</span>}
            {isHost && entry.seat !== 0 && (
              <button className="icon-button" title={`Remove ${entry.name}`} aria-label={`Remove ${entry.name}`} onClick={() => room.removeSeat(entry.seat)}>
                <Trash2 size={16} />
              </button>
            )}
            <span className="sr-only">seat {index + 1}</span>
          </li>
        ))}
      </ul>
      {isHost ? (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button className="btn" disabled={!canStart} onClick={room.startGame}><Play size={17} />Start game</button>
          {config.allowBots && roster.length < config.maxPlayers && (
            <button className="btn-ghost" onClick={room.addBot}><Bot size={17} />Add a bot</button>
          )}
          {!canStart && (
            <p className="text-sm text-muted">{config.title} needs at least {config.minPlayers} players — wait for friends{config.allowBots ? ' or add bots' : ''}.</p>
          )}
          {canStart && roster.length < config.maxPlayers && (
            <p className="text-sm text-muted">Seats are still open — starting now locks the room.</p>
          )}
        </div>
      ) : (
        <p role="status" className="mt-5 text-sm text-muted">Waiting for the host to start the game…</p>
      )}
      <button className="btn-ghost mt-5" onClick={room.leave}>Leave room</button>
    </div>
  )
}

export function OnlineClosed({ room }) {
  return (
    <div className="surface rounded-xl p-5 text-center">
      <h3 className="font-display text-2xl text-ink">Room closed</h3>
      <p className="mt-2 text-sm text-muted">{room.notice || 'The room has closed.'}</p>
      <button className="btn mt-4" onClick={room.leave}>Back to the game</button>
    </div>
  )
}
