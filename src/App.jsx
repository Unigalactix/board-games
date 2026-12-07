import { useCallback, useEffect, useState } from 'react'
import MemoryMatch from './games/MemoryMatch'
import Quiz from './games/Quiz'
import ScratchCard from './games/ScratchCard'
import Puzzle from './games/Puzzle'
import LoveMeter from './games/LoveMeter'
import Pinpoint from './games/Pinpoint'
import Tango from './games/Tango'
import MiniSudoku from './games/MiniSudoku'
import Zip from './games/Zip'
import Wend from './games/Wend'
import Patches from './games/Patches'
import ArrowTrail from './games/ArrowTrail'
import SweetMatch from './games/SweetMatch'
import PocketBlocks from './games/PocketBlocks'
import DuckHunt from './games/DuckHunt'
import Ludo from './games/Ludo'
import CoupleCatan from './games/CoupleCatan'
import SnakesAndLadders from './games/SnakesAndLadders'
import CoupleChess from './games/CoupleChess'
import HowToPlay from './components/HowToPlay'
import { useRoom } from './online/useRoom.js'
import { GAME_CONFIGS } from './online/gameConfigs.js'
import { OnlineSetup, OnlineLobby, OnlineClosed } from './online/OnlinePanel.jsx'
import { parseInviteCode } from './online/invite.js'

const GAME_COMPONENTS = {
  memory: MemoryMatch,
  quiz: Quiz,
  scratch: ScratchCard,
  puzzle: Puzzle,
  lovemeter: LoveMeter,
  pinpoint: Pinpoint,
  tango: Tango,
  sudoku: MiniSudoku,
  zip: Zip,
  wend: Wend,
  patches: Patches,
  arrowtrail: ArrowTrail,
  sweetmatch: SweetMatch,
  pocketblocks: PocketBlocks,
  duckhunt: DuckHunt,
  'couple-ludo': Ludo,
  'couple-catan': CoupleCatan,
  'couple-snakes': SnakesAndLadders,
  'couple-chess': CoupleChess,
}

const COUPLE_GAMES = [
  { id: 'couple-chess', title: 'Chess', emoji: '♟️', blurb: 'The classic game of kings, just the two of us.' },
  { id: 'couple-catan', title: 'Catan', emoji: '🏝️', blurb: 'Settle the island, trade kindly (or not), race to 10 points. For 3–4 players, bots fill the extra seats.' },
  { id: 'couple-ludo', title: 'Ludo', emoji: '🎲', blurb: 'The great race home, couple edition. Now for 2–4 players.' },
  { id: 'couple-snakes', title: 'Snakes & Ladders', emoji: '🐍', blurb: 'Climb every ladder, dodge every snake. Now for 2–4 players.' },
]

// The little games are hidden from the hub for now (2026-12-06) —
// the code and routes stay in place so they can be switched back on later.
const SHOW_LITTLE_GAMES = false

const LITTLE_GAMES = [
  { id: 'memory', title: 'Memory of Us', emoji: '🃏', blurb: 'Flip the cards and find every matching pair.' },
  { id: 'quiz', title: 'How Well You Know Us', emoji: '💌', blurb: 'A little quiz about us. No pressure.' },
  { id: 'scratch', title: 'A Secret For You', emoji: '🎟️', blurb: 'Scratch the card, reveal the secret.' },
  { id: 'puzzle', title: 'Piece Us Together', emoji: '🧩', blurb: 'Our little paper world, in pieces.' },
  { id: 'lovemeter', title: 'The Love Meter', emoji: '💗', blurb: 'Scientifically uncalibrated. Emotionally accurate.' },
  { id: 'pinpoint', title: 'Pinpoint Us', emoji: '📍', blurb: 'How close can you land to the spot?' },
  { id: 'tango', title: 'Hearts & Stars', emoji: '💫', blurb: 'A grid of hearts and stars to untangle.' },
  { id: 'sudoku', title: 'Mini Sudoku', emoji: '🔢', blurb: 'A small sudoku for a quiet minute.' },
  { id: 'zip', title: 'Zip', emoji: '🤐', blurb: 'Trace the path, hit every point in order.' },
  { id: 'wend', title: 'Wend', emoji: '🌀', blurb: 'Wind your way through the trail.' },
  { id: 'patches', title: 'Patches', emoji: '🧵', blurb: 'Stitch the pattern back together.' },
  { id: 'arrowtrail', title: 'Arrow Trail', emoji: '🏹', blurb: 'Follow the arrows home.' },
  { id: 'sweetmatch', title: 'Sweet Match', emoji: '🍬', blurb: 'Match the sweets, chase the high score.' },
  { id: 'pocketblocks', title: 'Pocket Blocks', emoji: '🧱', blurb: 'Stack the falling blocks just right.' },
  { id: 'duckhunt', title: 'Mini Duck Hunt', emoji: '🦆', blurb: 'The ducks are quick. Be quicker.' },
]

const ALL_GAMES = [...COUPLE_GAMES, ...LITTLE_GAMES]
const COMPLETED_KEY = 'board-games-completed-v1'

function readCompleted() {
  try {
    return JSON.parse(localStorage.getItem(COMPLETED_KEY) || '{}')
  } catch {
    return {}
  }
}

function routeFromHash() {
  const id = window.location.hash.replace(/^#\/?/, '').split('?')[0]
  return GAME_COMPONENTS[id] ? id : null
}

function inviteFromHash() {
  return parseInviteCode(window.location.hash)
}

export default function App() {
  const [activeId, setActiveId] = useState(routeFromHash)
  const [inviteCode, setInviteCode] = useState(inviteFromHash)
  const [completed, setCompleted] = useState(readCompleted)
  const [justFinished, setJustFinished] = useState(null)

  useEffect(() => {
    const onHash = () => {
      setActiveId(routeFromHash())
      setInviteCode(inviteFromHash())
      setJustFinished(null)
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Keep emoji rendering consistent across devices (Twemoji), as on the original site.
  useEffect(() => {
    const root = document.getElementById('root')
    if (root && window.twemoji) {
      window.twemoji.parse(root, { folder: 'svg', ext: '.svg' })
    }
  }, [activeId, justFinished])

  const openGame = useCallback((id) => {
    window.location.hash = `/${id}`
  }, [])

  const goHome = useCallback(() => {
    window.location.hash = '/'
  }, [])

  const handleComplete = useCallback(
    (id) => () => {
      setCompleted((prev) => {
        const next = { ...prev, [id]: true }
        try {
          localStorage.setItem(COMPLETED_KEY, JSON.stringify(next))
        } catch {
          /* private mode — completion just won't persist */
        }
        return next
      })
      setJustFinished(id)
    },
    [],
  )

  const ActiveGame = activeId ? GAME_COMPONENTS[activeId] : null
  const activeMeta = activeId ? ALL_GAMES.find((g) => g.id === activeId) : null
  const visibleGames = SHOW_LITTLE_GAMES ? ALL_GAMES : COUPLE_GAMES
  const doneCount = visibleGames.filter((g) => completed[g.id]).length

  const renderCard = (game) => (
    <button
      key={game.id}
      type="button"
      onClick={() => openGame(game.id)}
      className="surface group relative rounded-2xl p-5 text-left transition hover:-translate-y-0.5"
    >
      <div className="text-4xl" aria-hidden="true">{game.emoji}</div>
      <h3 className="font-display mt-3 text-xl">
        {game.title}
        {completed[game.id] && (
          <span className="ml-2 align-middle text-sm" title="Completed">✅</span>
        )}
      </h3>
      <p className="mt-1 text-sm opacity-80">{game.blurb}</p>
      <span className="mt-3 inline-block text-sm font-semibold">Play →</span>
    </button>
  )

  return (
    <div className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-16 sm:px-6">
      <header className="pt-10 pb-6 text-center">
        <div className="text-5xl" aria-hidden="true">🎮</div>
        <h1 className="font-display mt-3 text-4xl sm:text-5xl">Board Games</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm sm:text-base opacity-80">
          A little arcade of board games. The classics we play together, now with
          room for two more at the table.
        </p>
        {!ActiveGame && (
          <p className="mt-3 text-sm font-semibold">
            {doneCount} of {visibleGames.length} finished
          </p>
        )}
      </header>

      {ActiveGame ? (
        <main>
          <button type="button" onClick={goHome} className="btn-ghost mb-4">
            ← All games
          </button>
          {justFinished === activeId ? (
            <div className="surface rounded-2xl p-8 text-center">
              <div className="text-5xl" aria-hidden="true">🏆</div>
              <h2 className="font-display mt-3 text-2xl">{activeMeta?.title} — finished!</h2>
              <p className="mt-2 text-sm opacity-80">Nicely played. That one is ticked off the shelf.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button type="button" className="btn-ghost" onClick={() => setJustFinished(null)}>
                  Play again
                </button>
                <button type="button" className="btn-ghost" onClick={goHome}>
                  Back to all games
                </button>
              </div>
            </div>
          ) : (
            <div className="game-shell surface rounded-2xl p-5 sm:p-8">
              <GameScreen gameId={activeId} inviteCode={inviteCode} onComplete={handleComplete(activeId)} />
            </div>
          )}
        </main>
      ) : (
        <main>
          <section>
            <h2 className="font-display text-2xl">For two players 💑</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {COUPLE_GAMES.map(renderCard)}
            </div>
          </section>
          <section className="mt-10">
            <h2 className="font-display text-2xl">The Playground 🕹️</h2>
            <p className="mt-1 text-sm opacity-80">Moved here from the portfolio — the quiz and the arcade now live with the games.</p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <a href={`${import.meta.env.BASE_URL}playground/tech-quiz.html`} className="surface group relative rounded-2xl p-5 text-left transition hover:-translate-y-0.5 block no-underline">
                <div className="text-4xl" aria-hidden="true">💻</div>
                <h3 className="font-display mt-3 text-xl">Tech Quiz</h3>
                <p className="mt-1 text-sm opacity-80">Quick-fire quizzes on Python, Java, C, HTML, Linux, PowerShell, GitHub and Verilog — plus a speed typing test.</p>
                <span className="mt-3 inline-block text-sm font-semibold">Play →</span>
              </a>
              <a href={`${import.meta.env.BASE_URL}playground/arcade.html`} className="surface group relative rounded-2xl p-5 text-left transition hover:-translate-y-0.5 block no-underline">
                <div className="text-4xl" aria-hidden="true">🕹️</div>
                <h3 className="font-display mt-3 text-xl">Arcade</h3>
                <p className="mt-1 text-sm opacity-80">Six tiny classics: Dino Jump, Snake, Tetris, Pong, Breakout and Space Shooter.</p>
                <span className="mt-3 inline-block text-sm font-semibold">Play →</span>
              </a>
            </div>
          </section>
          {SHOW_LITTLE_GAMES && (
            <section className="mt-10">
              <h2 className="font-display text-2xl">Little games for us 💕</h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {LITTLE_GAMES.map(renderCard)}
              </div>
            </section>
          )}
        </main>
      )}

      <footer className="mt-14 text-center text-xs opacity-60">
        Made with 💗 for game night.
      </footer>
    </div>
  )
}

function GameScreen({ gameId, inviteCode = null, onComplete }) {
  const [mode, setMode] = useState(() => (inviteCode ? 'online' : 'local'))
  const room = useRoom(gameId)
  const Game = GAME_COMPONENTS[gameId]
  const canOnline = gameId in GAME_CONFIGS

  const switchMode = (next) => {
    if (next === 'local') room.leave()
    setMode(next)
  }

  const online = mode === 'online' && room.phase === 'playing' && room.match
    ? { match: room.match, myIndex: room.myIndex, dispatch: room.dispatch, names: room.roster.map((entry) => entry.name) }
    : null

  return (
    <div>
      {canOnline && (
        <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Play mode">
          <button type="button" className={mode === 'local' ? 'btn' : 'btn-ghost'} onClick={() => switchMode('local')}>On this device</button>
          <button type="button" className={mode === 'online' ? 'btn' : 'btn-ghost'} onClick={() => switchMode('online')}>Online room</button>
          {mode === 'online' && room.phase === 'playing' && (
            <span className="text-sm text-muted">Room <strong className="tracking-[.2em] text-ink">{room.code}</strong> · you are seat {(room.myIndex ?? 0) + 1}</span>
          )}
        </div>
      )}
      {mode === 'local' || !canOnline ? (
        <Game onComplete={onComplete} />
      ) : room.phase === 'lobby' ? (
        <OnlineLobby room={room} gameId={gameId} />
      ) : room.phase === 'closed' ? (
        <OnlineClosed room={room} />
      ) : room.phase === 'playing' ? (
        room.match ? (
          <div>
            {room.match.notice && <p role="status" className="mb-4 rounded-lg border px-3 py-2 text-sm text-muted">{room.match.notice}</p>}
            <Game onComplete={onComplete} online={online} />
            <button type="button" className="btn-ghost mt-5" onClick={room.leave}>Leave room</button>
          </div>
        ) : (
          <p role="status" className="text-sm text-muted">Starting the game…</p>
        )
      ) : (
        <OnlineSetup room={room} inviteCode={inviteCode} />
      )}
      <HowToPlay gameId={gameId} />
    </div>
  )
}
