import { useEffect, useState } from 'react'
import { RotateCcw, RefreshCw, Flag, Handshake } from 'lucide-react'
import { useSound } from '../hooks/useSound'
import { useLocalMatch } from '../hooks/useLocalMatch'
import Modal from '../components/Modal'
import PlayerAvatar from '../components/PlayerAvatar'
import { chessResult, isChessMatch, restoreChess } from './chessRules'

const PIECES = {
  wp: '♙',
  wn: '♘',
  wb: '♗',
  wr: '♖',
  wq: '♕',
  wk: '♔',
  bp: '♟',
  bn: '♞',
  bb: '♝',
  br: '♜',
  bq: '♛',
  bk: '♚',
}
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']

const NAMES_KEY = 'board-games-chess-names-v1'

function readNames() {
  try {
    const saved = JSON.parse(localStorage.getItem(NAMES_KEY) || 'null')
    if (saved && typeof saved.w === 'string' && typeof saved.b === 'string') return saved
  } catch { /* fall through to defaults */ }
  return { w: 'Player 1', b: 'Player 2' }
}

function statusFor(game, names) {
  if (chessResult(game)) return chessResult(game)
  return `${names[game.turn()]} to move${game.inCheck() ? ' — check!' : ''}`
}

function namedResult(result, names) {
  if (!result) return result
  return result.replace(/^(White|Black)/, (side) => `${names[side === 'White' ? 'w' : 'b']} (${side})`)
}

export default function CoupleChess({ online = null }) {
  const play = useSound()
  const [localMatch, setMatch, storageError] = useLocalMatch('chess', { moves: [], result: null }, 1, isChessMatch)
  const match = online ? (online.match ?? { moves: [], result: null }) : localMatch
  const [localNames, setNames] = useState(readNames)
  const names = online
    ? { w: online.names?.[0] || 'Player 1', b: online.names?.[1] || 'Player 2' }
    : localNames
  const mySide = online ? (online.myIndex === 0 ? 'w' : 'b') : null
  useEffect(() => {
    try { localStorage.setItem(NAMES_KEY, JSON.stringify(localNames)) } catch { /* private mode */ }
  }, [localNames])
  const [selected, setSelected] = useState(null)
  const [promotion, setPromotion] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [flipped, setFlipped] = useState(false)
  const game = restoreChess(match.moves)
  // Captured pieces + material, derived from what's missing on the board.
  const START_COUNT = { p: 8, n: 2, b: 2, r: 2, q: 1 }
  const PIECE_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9 }
  const present = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } }
  game.board().flat().forEach((square) => { if (square && square.type !== 'k') present[square.color][square.type] += 1 })
  const capturedBy = {
    w: Object.keys(START_COUNT).flatMap((type) => Array.from({ length: START_COUNT[type] - present.b[type] }, () => type)),
    b: Object.keys(START_COUNT).flatMap((type) => Array.from({ length: START_COUNT[type] - present.w[type] }, () => type)),
  }
  const material = {
    w: capturedBy.w.reduce((sum, type) => sum + PIECE_VALUE[type], 0),
    b: capturedBy.b.reduce((sum, type) => sum + PIECE_VALUE[type], 0),
  }
  const previous = game.history({ verbose: true }).at(-1)
  const lastMove = previous ? [previous.from, previous.to] : null
  const legalTargets = selected ? game.moves({ square: selected, verbose: true }).map((move) => move.to) : []
  const finished = !!match.result || !!chessResult(game)

  const commitMove = (move) => {
    let checkmate = false
    if (!setMatch((current) => {
      const nextGame = restoreChess(current.moves)
      nextGame.move(move)
      checkmate = nextGame.isCheckmate()
      return { moves: nextGame.history(), result: chessResult(nextGame) }
    }, match)) return
    setPromotion(null)
    setSelected(null)
    play(checkmate ? 'win' : 'click')
  }

  const selectSquare = (square) => {
    if (finished || promotion || dialog) return
    if (online) {
      if (game.turn() !== mySide) return
      const piece = game.get(square)
      if (!selected) {
        if (piece?.color === mySide) { setSelected(square); play('click') }
        return
      }
      if (piece?.color === mySide) { setSelected(square); play('click'); return }
      const choices = game.moves({ square: selected, verbose: true }).filter((move) => move.to === square)
      if (!choices.length) { play('error'); setSelected(null); return }
      online.dispatch({ type: 'move', move: { from: selected, to: square, promotion: 'q' } })
      setSelected(null)
      play('click')
      return
    }
    const piece = game.get(square)

    if (!selected) {
      if (piece?.color === game.turn()) {
        setSelected(square)
        play('click')
      }
      return
    }

    if (piece?.color === game.turn()) {
      setSelected(square)
      play('click')
      return
    }

    const choices = game.moves({ square: selected, verbose: true }).filter((move) => move.to === square)
    if (!choices.length) {
      play('error')
      setSelected(null)
    } else if (choices.some((move) => move.promotion)) setPromotion({ from: selected, to: square })
    else commitMove({ from: selected, to: square })
  }

  const restart = () => {
    setMatch({ moves: [], result: null })
    setSelected(null)
    setDialog(null)
    setPromotion(null)
    play('click')
  }

  return (
    <div className="text-center">
      {storageError && <p role="alert" className="mb-4 text-sm text-wine">{storageError}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 text-left">
        <div>
          <p className="editorial-label">{online ? 'Online match' : 'Local match'}</p>
          <p className="mt-1 font-display text-2xl text-ink" role="status">{namedResult(match.result, names) || statusFor(game, names)}</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="icon-button" title="Flip board" aria-label="Flip board" onClick={() => setFlipped(!flipped)}>
            <RefreshCw size={18} aria-hidden="true" />
          </button>
          {!online && <button onClick={() => setDialog('restart')} className="icon-button" aria-label="Restart chess match" title="Restart match">
            <RotateCcw size={18} aria-hidden="true" />
          </button>}
        </div>
      </div>

      <div className="mx-auto mt-6 grid max-w-3xl gap-3 sm:grid-cols-2" aria-label="Players">
        {[
          { id: 'player-1', name: names.w, color: '#8f4058', side: 'w', sideLabel: 'White' },
          { id: 'player-2', name: names.b, color: '#71867a', side: 'b', sideLabel: 'Black' },
        ].map((seat) => {
          const active = !finished && game.turn() === seat.side
          const lead = material[seat.side] - material[seat.side === 'w' ? 'b' : 'w']
          return (
            <div key={seat.id} className="surface flex items-center gap-3 rounded-xl p-3 text-left" style={active ? { boxShadow: `inset 0 0 0 2px ${seat.color}` } : undefined} aria-current={active || undefined}>
              <PlayerAvatar player={seat} size={38} decorative />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-ink">
                  {online ? seat.name : <input
                    value={seat.name}
                    onChange={(event) => setNames((current) => ({ ...current, [seat.side]: event.target.value }))}
                    aria-label={`${seat.sideLabel} player's name`}
                    className="w-28 rounded border border-transparent bg-transparent px-1 font-bold text-ink hover:border-[#e4dde0] focus:border-[#8f4058]"
                  />} · {seat.sideLabel}
                  {active && <span className="ml-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: seat.color }}>To move</span>}
                  {lead > 0 && <span className="ml-2 text-[11px] font-bold uppercase tracking-wider text-muted">+{lead}</span>}
                </p>
                <p className="min-h-5 truncate text-base leading-tight" aria-label={capturedBy[seat.side].length ? `${seat.name} has captured: ${capturedBy[seat.side].join(', ')}` : `${seat.name} has captured nothing yet`}>
                  {capturedBy[seat.side].length
                    ? capturedBy[seat.side].map((type, index) => (
                      <span key={index} style={{ color: seat.side === 'w' ? '#272126' : '#fffefa', WebkitTextStroke: '0.6px #272126' }}>{PIECES[`${seat.side === 'w' ? 'b' : 'w'}${type}`]}</span>
                    ))
                    : <span className="text-xs text-muted">No captures yet</span>}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mx-auto mt-5 aspect-square w-full max-w-3xl overflow-hidden rounded-lg border-4 border-[#6f4b43] bg-[#6f4b43] shadow-soft">
        <div className="grid h-full grid-cols-8 grid-rows-8">
          {Array.from({ length: 64 }, (_, index) => {
            const rank = flipped ? 1 + Math.floor(index / 8) : 8 - Math.floor(index / 8)
            const fileIndex = flipped ? 7 - index % 8 : index % 8
            const square = `${FILES[fileIndex]}${rank}`
            const piece = game.get(square)
            const dark = (rank + fileIndex) % 2 === 1
            const isSelected = selected === square
            const isTarget = legalTargets.includes(square)
            const wasMoved = lastMove?.includes(square)
            return (
              <button
                key={square}
                onClick={() => selectSquare(square)}
                className={`relative grid min-w-0 place-items-center text-3xl sm:text-5xl leading-none transition ${
                  dark ? 'bg-[#9a6d63]' : 'bg-[#f1e6db]'
                } ${wasMoved ? 'after:absolute after:inset-0 after:bg-[#d7b467]/35' : ''} ${isSelected ? 'ring-inset ring-4 ring-[#272126]' : ''}`}
                aria-label={`${square}${piece ? `, ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}` : ', empty'}`}
                aria-pressed={isSelected}
              >
                {isTarget && <span className="absolute h-1/4 w-1/4 rounded-full bg-[#272126] ring-2 ring-[#fffefa]" aria-hidden="true" />}
                {piece && <span className="relative z-10 drop-shadow-sm" style={{ color: piece.color === 'w' ? '#fffefa' : '#272126', WebkitTextStroke: '1px #272126' }}>{PIECES[`${piece.color}${piece.type}`]}</span>}
                {index % 8 === 0 && <span className="absolute left-0.5 top-0.5 text-[8px] font-bold sm:text-[10px]" style={{ color: dark ? '#fffefa' : '#493b37' }}>{rank}</span>}
                {index >= 56 && <span className="absolute bottom-0 right-0.5 text-[8px] font-bold sm:text-[10px]" style={{ color: dark ? '#fffefa' : '#493b37' }}>{FILES[fileIndex]}</span>}
              </button>
            )
          })}
        </div>
      </div>

      <p className="mt-4 text-xs text-muted">{online && !finished && game.turn() !== mySide ? `Waiting for ${names[game.turn()]} to move…` : 'Select a piece, then choose one of its marked legal squares.'}</p>
      {online && !finished && match.offerBy !== null && match.offerBy !== undefined && (
        match.offerBy === online.myIndex
          ? <p role="status" className="mt-3 text-sm text-muted">You offered a draw — waiting for your opponent…</p>
          : <div className="mt-3 flex flex-wrap items-center justify-center gap-2"><span className="text-sm font-semibold text-ink">{match.offerBy === 0 ? names.w : names.b} offers a draw.</span><button className="btn" onClick={() => online.dispatch({ type: 'accept-draw' })}>Accept draw</button><button className="btn-ghost" onClick={() => online.dispatch({ type: 'decline-draw' })}>Decline</button></div>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button className="btn-ghost" disabled={finished} onClick={() => setDialog('resign')}><Flag size={17} />Resign</button>
        <button className="btn-ghost" disabled={finished || match.moves.length < 2} onClick={() => online ? online.dispatch({ type: 'offer-draw' }) : setDialog('draw')}><Handshake size={17} />Offer draw</button>
        {!finished && (game.isThreefoldRepetition() || game.isDrawByFiftyMoves()) && <button className="btn" onClick={() => online ? online.dispatch({ type: 'claim-draw' }) : setMatch({ ...match, result: 'Draw claimed' }, match)}>Claim draw</button>}
      </div>
      <details className="mt-5 text-left"><summary>Move history</summary><ol className="mt-2 grid grid-cols-2 gap-1 text-sm">{match.moves.map((move, index) => <li key={index}>{Math.floor(index / 2) + 1}{index % 2 ? '...' : '.'} {move}</li>)}</ol></details>
      <Modal open={!!promotion} onClose={() => setPromotion(null)}><h2 className="font-display text-2xl">Promote pawn</h2><div className="mt-5 flex gap-3">{[['q', 'Queen'], ['r', 'Rook'], ['b', 'Bishop'], ['n', 'Knight']].map(([piece, name]) => <button key={piece} className="btn-ghost text-3xl" aria-label={`Promote to ${name}`} title={name} onClick={() => commitMove({ ...promotion, promotion: piece })}>{PIECES[`${game.turn()}${piece}`]}</button>)}</div></Modal>
      <Modal open={!!dialog} onClose={() => setDialog(null)}><h2 className="font-display text-2xl">{dialog === 'restart' ? 'Start a new match?' : dialog === 'resign' ? 'Resign this match?' : 'Does your opponent accept the draw?'}</h2><div className="mt-5 flex gap-3"><button className="btn-ghost" onClick={() => setDialog(null)}>Cancel</button><button className="btn" onClick={() => {
        if (dialog === 'restart') restart()
        else if (online && dialog === 'resign') { online.dispatch({ type: 'resign' }); setDialog(null) }
        else { setMatch({ ...match, result: dialog === 'draw' ? 'Draw by agreement' : `${game.turn() === 'w' ? 'Black' : 'White'} wins by resignation` }, match); setDialog(null) }
      }}>Confirm</button></div></Modal>
    </div>
  )
}