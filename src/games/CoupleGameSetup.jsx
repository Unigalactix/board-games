import { Bot, Play, UserRound } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { tap } from '../lib/motion'
import PlayerAvatar from '../components/PlayerAvatar'

const PLAYER_COLORS = ['#8f4058', '#71867a', '#c28c45', '#637fa3']
const MAX_PLAYERS = 4

export default function CoupleGameSetup({ description, onStart, minPlayers = 2, defaultBots = 0, error }) {
  const minCount = Math.max(2, minPlayers)
  const [count, setCount] = useState(() => Math.min(MAX_PLAYERS, Math.max(minCount, 2 + defaultBots)))
  const [seatTypes, setSeatTypes] = useState(() =>
    Array.from({ length: MAX_PLAYERS - 2 }, (_, index) => (index < defaultBots ? 'bot' : 'bot')),
  )
  const [names, setNames] = useState(['Player 1', 'Player 2'])

  const extraSeats = count - 2

  const start = () => {
    const players = [
      { id: 'player-1', name: names[0].trim() || 'Player 1', color: PLAYER_COLORS[0], isBot: false },
      { id: 'player-2', name: names[1].trim() || 'Player 2', color: PLAYER_COLORS[1], isBot: false },
      ...seatTypes.slice(0, extraSeats).map((type, index) => ({
        id: `guest-${index + 1}`,
        name: `${type === 'bot' ? 'Bot' : 'Guest'} ${index + 1}`,
        color: PLAYER_COLORS[index + 2],
        isBot: type === 'bot',
      })),
    ]
    onStart(players)
  }

  return (
    <div className="mx-auto max-w-xl text-center">
      {description && <p className="mx-auto max-w-lg text-sm leading-relaxed text-muted">{description}</p>}
      {error && <p role="alert" className="mt-4 text-sm text-wine">{error}</p>}

      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        {names.map((name, index) => (
          <div key={index} className="surface flex items-center gap-3 rounded-lg p-4 text-left">
            <PlayerAvatar player={{ id: `player-${index + 1}`, name: name.trim() || `Player ${index + 1}`, color: PLAYER_COLORS[index] }} decorative />
            <span className="flex-1">
              <input
                value={name}
                onChange={(event) => setNames((current) => current.map((n, i) => (i === index ? event.target.value : n)))}
                aria-label={`Player ${index + 1} name`}
                placeholder={`Player ${index + 1}`}
                className="w-full rounded border border-transparent bg-transparent text-sm font-bold text-ink hover:border-[#e4dde0] focus:border-[#8f4058]"
              />
              <span className="block text-xs text-muted">playing together</span>
            </span>
          </div>
        ))}
      </div>

      <fieldset className="mt-6 border-t border-[#e4dde0] pt-5 text-left">
        <legend className="editorial-label px-2">How many players?</legend>
        <div className="flex gap-2" role="group" aria-label="Number of players">
          {Array.from({ length: MAX_PLAYERS - minCount + 1 }, (_, i) => minCount + i).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setCount(n)}
              aria-pressed={count === n}
              className={`min-h-11 flex-1 rounded border px-3 text-sm font-bold ${count === n ? 'bg-[#8f4058] text-white' : 'bg-white text-ink'}`}
            >
              {n} players
            </button>
          ))}
        </div>

        {extraSeats > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {seatTypes.slice(0, extraSeats).map((type, index) => (
              <label key={index} className="surface flex cursor-pointer items-center justify-between rounded-lg p-4">
                <span className="flex items-center gap-3">
                  {type === 'bot'
                    ? <Bot size={19} style={{ color: PLAYER_COLORS[index + 2] }} aria-hidden="true" />
                    : <UserRound size={19} style={{ color: PLAYER_COLORS[index + 2] }} aria-hidden="true" />}
                  <span className="text-sm font-bold text-ink">Seat {index + 3}</span>
                </span>
                <select className="min-h-11 rounded border bg-white px-2 text-sm" aria-label={`Seat ${index + 3}`} value={type} onChange={event => setSeatTypes(current => current.map((seat, position) => position === index ? event.target.value : seat))}>
                  <option value="bot">Bot</option><option value="human">Human</option>
                </select>
              </label>
            ))}
          </div>
        )}
        <p className="mt-3 text-xs text-muted">Extra seats can be bots or friends playing on this device.</p>
      </fieldset>

      <motion.button whileTap={tap} onClick={start} className="btn mt-7">
        <Play size={17} fill="currentColor" aria-hidden="true" />
        Start match
      </motion.button>
    </div>
  )
}
