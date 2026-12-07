import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HostSession, GuestSession } from './protocol.js'
import { GAME_CONFIGS } from './gameConfigs.js'

// In-memory transport pair implementing the protocol's transport contract.
class LoopLink {
  constructor() { this.peer = null; this.msgCbs = []; this.closeCbs = []; this.closed = false }
  send(message) {
    const copy = JSON.parse(JSON.stringify(message))
    queueMicrotask(() => { if (!this.closed) this.peer?.deliver(copy) })
  }
  deliver(message) { this.msgCbs.forEach((cb) => cb(message)) }
  onMessage(cb) { this.msgCbs.push(cb) }
  onClose(cb) { this.closeCbs.push(cb) }
  close() {
    if (this.closed) return
    this.closed = true
    this.closeCbs.forEach((cb) => cb())
    const peer = this.peer
    if (peer && !peer.closed) { peer.closed = true; peer.closeCbs.forEach((cb) => cb()) }
  }
}

function loopback() {
  const hostSide = {
    guestCb: null,
    listen: async () => {},
    onGuest(cb) { this.guestCb = cb },
    close() {},
  }
  const guestSide = () => ({
    join: async () => {
      const guest = new LoopLink()
      const host = new LoopLink()
      guest.peer = host
      host.peer = guest
      hostSide.guestCb(host)
      return guest
    },
    close() {},
  })
  return { hostSide, guestSide }
}

const tick = (ms = 10) => new Promise((resolve) => setTimeout(resolve, ms))
const immediate = (fn) => setTimeout(fn, 0)

async function setupRoom(gameId, guestNames = []) {
  const { hostSide, guestSide } = loopback()
  const hostStates = []
  const host = new HostSession(hostSide, GAME_CONFIGS[gameId], {
    onMatch: (match) => hostStates.push(match),
  }, { schedule: immediate })
  const code = await host.start('Host')
  const guests = []
  for (const name of guestNames) {
    const view = { seat: null, roster: null, match: null, states: [] }
    const guest = new GuestSession(guestSide(), {
      onWelcome: (seat) => { view.seat = seat },
      onRoster: (roster) => { view.roster = roster },
      onMatch: (match) => { view.match = match; view.states.push(match) },
    })
    await guest.join(code, name)
    guests.push({ guest, view })
  }
  await tick()
  return { host, guests, hostStates }
}

test('lobby: guests claim seats and everyone sees the roster', async () => {
  const { host, guests } = await setupRoom('couple-snakes', ['Ana', 'Ben'])
  assert.equal(guests[0].view.seat, 1)
  assert.equal(guests[1].view.seat, 2)
  assert.equal(host.roster.length, 3)
  assert.deepEqual(guests[1].view.roster.map((entry) => entry.name), ['Host', 'Ana', 'Ben'])
})

test('snakes: only the player to move can act, and state reaches guests', async () => {
  const { host, guests } = await setupRoom('couple-snakes', ['Ana'])
  assert.equal(host.startGame(), true)
  await tick()
  assert.ok(guests[0].view.match, 'guest received the opening state')
  const current = host.match.current
  const bystander = current === 0 ? guests[0] : null
  const before = JSON.stringify(host.match)
  if (bystander) {
    bystander.guest.dispatch({ type: 'roll' })
    await tick()
    assert.equal(JSON.stringify(host.match), before, 'out-of-turn action rejected')
  }
  // Whoever is to move rolls through the proper channel.
  if (current === 0) host.dispatch({ type: 'roll' })
  else guests[0].guest.dispatch({ type: 'roll' })
  await tick()
  assert.notEqual(JSON.stringify(host.match), before, 'legal roll changed the state')
  assert.equal(JSON.stringify(guests[0].view.match), JSON.stringify(host.match), 'guest state matches host')
})

test('mid-game leave: a bot takes over the seat', async () => {
  const { host, guests } = await setupRoom('couple-ludo', ['Ana'])
  host.startGame()
  await tick()
  guests[0].guest.close()
  await tick()
  assert.equal(host.match.players[1].isBot, true)
  assert.match(host.match.notice, /Ana left/)
  assert.equal(host.roster[1].connected, false)
})

test('catan: guests receive redacted hands, deck and development cards', async () => {
  const { host, guests } = await setupRoom('couple-catan', ['Ana', 'Ben'])
  host.startGame()
  await tick()
  const view = guests[0].view.match
  assert.ok(view)
  // Give the host a hand worth hiding, then force a fresh broadcast.
  host.match.hands[0] = { wood: 3, brick: 2, sheep: 0, wheat: 0, ore: 1 }
  host.match.development[0] = [{ type: 'victory', bought: 0 }]
  host.broadcastState()
  await tick()
  const seen = guests[0].view.match
  const total = (hand) => Object.values(hand).reduce((a, b) => a + b, 0)
  assert.equal(total(seen.hands[0]), 6, 'host hand total preserved')
  assert.notDeepEqual(seen.hands[0], host.match.hands[0], 'host hand contents hidden')
  assert.equal(seen.development[0][0].type, 'knight', 'development card faces hidden')
  assert.ok(seen.deck.every((card) => card === 'knight'), 'deck faces hidden')
  assert.equal(total(seen.hands[1]), total(host.match.hands[1]), 'own hand intact')
  void view
})

test('chess: black cannot move first; legal moves sync both ways', async () => {
  const { host, guests } = await setupRoom('couple-chess', ['Ana'])
  host.startGame()
  await tick()
  guests[0].guest.dispatch({ type: 'move', move: { from: 'e7', to: 'e5' } })
  await tick()
  assert.deepEqual(host.match.moves, [], 'black move rejected on move one')
  host.dispatch({ type: 'move', move: { from: 'e2', to: 'e4' } })
  await tick()
  assert.deepEqual(guests[0].view.match.moves, ['e4'])
  guests[0].guest.dispatch({ type: 'move', move: { from: 'e7', to: 'e5' } })
  await tick()
  assert.deepEqual(host.match.moves, ['e4', 'e5'])
  guests[0].guest.dispatch({ type: 'resign' })
  await tick()
  assert.equal(host.match.result, 'White wins by resignation')
})

test('room rules: full rooms and late joins are refused', async () => {
  const { hostSide, guestSide } = loopback()
  const host = new HostSession(hostSide, GAME_CONFIGS['couple-chess'], {}, { schedule: immediate })
  const code = await host.start('Host')
  const first = new GuestSession(guestSide(), {})
  await first.join(code, 'Ana')
  await tick()
  let error = null
  const second = new GuestSession(guestSide(), { onError: (message) => { error = message } })
  await second.join(code, 'Ben')
  await tick()
  assert.match(error, /full/)
  host.startGame()
  let lateError = null
  const third = new GuestSession(guestSide(), { onError: (message) => { lateError = message } })
  await third.join(code, 'Cid')
  await tick()
  assert.match(lateError, /already started/)
})
