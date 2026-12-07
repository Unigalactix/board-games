import { newRace, raceAction, raceBot } from '../games/raceRules.js'
import { newMatch as newCatanMatch, act, actor, botAction as catanBotAction, RESOURCES } from '../games/catanRules.js'
import { restoreChess, chessResult } from '../games/chessRules.js'

export const PLAYER_COLORS = ['#8f4058', '#71867a', '#c28c45', '#637fa3']

export function rosterPlayers(roster) {
  return roster.map((entry) => ({
    id: `seat-${entry.seat}`,
    name: entry.name,
    color: PLAYER_COLORS[entry.seat % PLAYER_COLORS.length],
    isBot: !!entry.isBot,
  }))
}

// Catan hides hands and development cards. Before a state leaves the host,
// every other player's hand is replaced by a same-total stub and their
// development cards by face-down placeholders; the deck becomes faceless.
// Once there is a winner the game is over and the full state is public.
function redactCatan(match, seat) {
  if (!match || match.winner !== null) return match
  return {
    ...match,
    hands: match.hands.map((hand, index) => {
      if (index === seat) return hand
      const total = RESOURCES.reduce((sum, resource) => sum + hand[resource], 0)
      return Object.fromEntries(RESOURCES.map((resource, i) => [resource, i === 0 ? total : 0]))
    }),
    development: match.development.map((cards, index) =>
      index === seat ? cards : cards.map(() => ({ type: 'knight', bought: 0 }))),
    deck: match.deck.map(() => 'knight'),
  }
}

function applyChess(match, action, seat) {
  if (match.result) return match
  const game = restoreChess(match.moves)
  const turnSeat = game.turn() === 'w' ? 0 : 1
  if (action.type === 'move') {
    try { game.move(action.move) } catch { return match }
    return { ...match, moves: game.history(), result: chessResult(game), offerBy: null }
  }
  if (action.type === 'resign') {
    return { ...match, result: `${seat === 0 ? 'Black' : 'White'} wins by resignation`, offerBy: null }
  }
  if (action.type === 'offer-draw') return match.offerBy === null ? { ...match, offerBy: seat } : match
  if (action.type === 'accept-draw') {
    return match.offerBy !== null && match.offerBy !== seat ? { ...match, result: 'Draw by agreement', offerBy: null } : match
  }
  if (action.type === 'decline-draw') return match.offerBy === seat ? match : { ...match, offerBy: null }
  if (action.type === 'claim-draw') {
    return chessResult(game) === 'Draw claimed' ? { ...match, result: 'Draw claimed', offerBy: null } : match
  }
  return match
}

// Each config knows how to create a match from the room roster, whose seat
// may act, how an action changes the match, and (where bots exist) how a
// bot acts. The room protocol in protocol.js is built on these four hooks.
export const GAME_CONFIGS = {
  'couple-chess': {
    title: 'Chess',
    minPlayers: 2,
    maxPlayers: 2,
    allowBots: false,
    createMatch: () => ({ moves: [], result: null, offerBy: null }),
    currentSeat: (match) => (match.result ? -1 : restoreChess(match.moves).turn() === 'w' ? 0 : 1),
    canAct: (match, action, seat) => {
      if (match.result) return false
      if (['resign', 'offer-draw', 'accept-draw', 'decline-draw'].includes(action.type)) return seat === 0 || seat === 1
      return seat === (restoreChess(match.moves).turn() === 'w' ? 0 : 1)
    },
    applyAction: applyChess,
    botAction: null,
    redact: null,
  },
  'couple-catan': {
    title: 'Catan',
    minPlayers: 3,
    maxPlayers: 4,
    allowBots: true,
    createMatch: (players) => newCatanMatch(players),
    currentSeat: (match) => (match.winner !== null ? -1 : actor(match)),
    canAct: (match, action, seat) => match.winner === null && seat === actor(match),
    applyAction: (match, action) => act(match, { ...action, actor: actor(match) }),
    botAction: (match) => catanBotAction(match),
    redact: redactCatan,
  },
  'couple-ludo': {
    title: 'Ludo',
    minPlayers: 2,
    maxPlayers: 4,
    allowBots: true,
    createMatch: (players) => newRace(players, 'ludo'),
    currentSeat: (match) => (match.winner !== null ? -1 : match.current),
    canAct: (match, action, seat) => match.winner === null && seat === match.current,
    applyAction: (match, action) => raceAction(match, action),
    botAction: (match) => raceBot(match),
    redact: null,
  },
  'couple-snakes': {
    title: 'Snakes & Ladders',
    minPlayers: 2,
    maxPlayers: 4,
    allowBots: true,
    createMatch: (players) => newRace(players, 'snakes'),
    currentSeat: (match) => (match.winner !== null ? -1 : match.current),
    canAct: (match, action, seat) => match.winner === null && seat === match.current,
    applyAction: (match, action) => raceAction(match, action),
    botAction: (match) => raceBot(match),
    redact: null,
  },
}
