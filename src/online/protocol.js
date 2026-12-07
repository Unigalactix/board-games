import { rosterPlayers } from './gameConfigs.js'

// Room protocol, independent of the network transport.
//
// A transport provides:
//   hostSide: { listen(code) -> Promise, onGuest(cb(link)), close() }
//   guestSide: { join(code) -> Promise<link> }
//   link: { send(object), onMessage(cb), onClose(cb), close() }
//
// The host is authoritative: it owns the match, applies every action
// through the game config, and broadcasts the resulting state (redacted
// per guest when the game hides information). Guests only send actions.

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export function makeCode(random = Math.random) {
  return Array.from({ length: 4 }, () => CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)]).join('')
}

const cleanName = (name, fallback) => {
  const text = String(name || '').trim().slice(0, 24)
  return text || fallback
}

export class HostSession {
  constructor(transport, config, hooks = {}, options = {}) {
    this.transport = transport
    this.config = config
    this.hooks = hooks
    this.schedule = options.schedule || ((fn, ms) => setTimeout(fn, ms))
    this.code = null
    this.phase = 'lobby' // 'lobby' | 'playing' | 'closed'
    this.roster = [] // [{ seat, name, isBot, connected }]
    this.links = new Map() // seat -> link
    this.match = null
    this.botTimer = null
    this.botChain = 0
  }

  async start(hostName) {
    this.code = makeCode()
    await this.transport.listen(this.code)
    this.roster = [{ seat: 0, name: cleanName(hostName, 'Player 1'), isBot: false, connected: true }]
    this.transport.onGuest((link) => this.acceptGuest(link))
    this.emitRoster()
    return this.code
  }

  acceptGuest(link) {
    let seat = null
    link.onMessage((message) => {
      if (!message || typeof message !== 'object') return
      if (message.t === 'hello' && seat === null) {
        seat = this.claimSeat(link, message.name)
        return
      }
      if (seat === null) return
      if (message.t === 'action') this.receiveAction(seat, message.action)
      if (message.t === 'leave') this.guestLeft(seat, true)
    })
    link.onClose(() => { if (seat !== null) this.guestLeft(seat, false) })
  }

  // Match player arrays are indexed by roster position; seats are stable
  // slot numbers. These two helpers translate between them.
  playerIndex(seat) {
    return this.roster.findIndex((entry) => entry.seat === seat)
  }

  claimSeat(link, name) {
    if (this.phase !== 'lobby' || this.roster.length >= this.config.maxPlayers) {
      link.send({ t: 'error', message: this.phase !== 'lobby' ? 'This game has already started.' : 'This room is full.' })
      // Let the error land before the link goes away.
      this.schedule(() => link.close(), 50)
      return null
    }
    let seat = 1
    while (this.roster.some((entry) => entry.seat === seat)) seat++
    this.roster = [...this.roster, { seat, name: cleanName(name, `Player ${seat + 1}`), isBot: false, connected: true }]
      .sort((a, b) => a.seat - b.seat)
    this.links.set(seat, link)
    link.send({ t: 'welcome', seat, gameTitle: this.config.title })
    this.emitRoster()
    return seat
  }

  addBot() {
    if (this.phase !== 'lobby' || !this.config.allowBots) return
    if (this.roster.length >= this.config.maxPlayers) return
    let seat = 1
    while (this.roster.some((entry) => entry.seat === seat)) seat++
    this.roster = [...this.roster, { seat, name: `Bot ${seat}`, isBot: true, connected: true }]
      .sort((a, b) => a.seat - b.seat)
    this.emitRoster()
  }

  removeSeat(seat) {
    if (this.phase !== 'lobby' || seat === 0) return
    const link = this.links.get(seat)
    if (link) { link.send({ t: 'closed', message: 'The host removed you from the room.' }); link.close(); this.links.delete(seat) }
    this.roster = this.roster.filter((entry) => entry.seat !== seat)
    this.emitRoster()
  }

  startGame() {
    if (this.phase !== 'lobby') return false
    if (this.roster.length < this.config.minPlayers) return false
    this.match = this.config.createMatch(rosterPlayers(this.roster))
    this.phase = 'playing'
    this.emitRoster()
    this.hooks.onMatch?.(this.match)
    this.broadcastState()
    this.scheduleBots()
    return true
  }

  // The host's own move, from the host's screen.
  dispatch(action) {
    this.receiveAction(0, action)
  }

  receiveAction(seat, action) {
    if (this.phase !== 'playing' || !this.match || !action || typeof action !== 'object') return
    const entry = this.roster.find((candidate) => candidate.seat === seat)
    if (!entry || entry.isBot || !entry.connected) return
    const index = this.playerIndex(seat)
    if (!this.config.canAct(this.match, action, index)) return
    const next = this.config.applyAction(this.match, action, index)
    if (next === this.match) return
    this.botChain = 0
    this.match = next
    this.hooks.onMatch?.(this.match)
    this.broadcastState()
    this.scheduleBots()
  }

  scheduleBots() {
    if (!this.config.botAction || this.phase !== 'playing' || !this.match) return
    const index = this.config.currentSeat(this.match)
    if (index < 0) return
    const entry = this.roster[index]
    if (!entry?.isBot) return
    clearTimeout(this.botTimer)
    this.botTimer = this.schedule(() => {
      if (this.phase !== 'playing' || !this.match) return
      if (this.config.currentSeat(this.match) !== index) return
      if (++this.botChain > 500) return
      const action = this.config.botAction(this.match)
      const next = this.config.applyAction(this.match, action, index)
      if (next !== this.match) {
        this.match = next
        this.hooks.onMatch?.(this.match)
        this.broadcastState()
      }
      this.scheduleBots()
    }, 700)
  }

  guestLeft(seat, graceful) {
    const index = this.playerIndex(seat)
    const entry = this.roster[index]
    if (!entry) return
    this.links.delete(seat)
    if (this.phase === 'lobby') {
      this.roster = this.roster.filter((candidate) => candidate.seat !== seat)
      this.emitRoster()
      return
    }
    // Mid-game: a bot takes over the seat (Chess has no bots — the match
    // simply freezes with a notice on it).
    this.roster = this.roster.map((candidate) =>
      candidate.seat === seat ? { ...candidate, connected: false, isBot: this.config.allowBots ? true : candidate.isBot } : candidate)
    if (this.match) {
      const players = this.match.players.map((player, playerIdx) =>
        playerIdx === index && this.config.allowBots ? { ...player, isBot: true } : player)
      this.match = { ...this.match, players, notice: `${entry.name} left — ${this.config.allowBots ? 'a bot takes their seat.' : 'the game cannot continue.'}` }
      this.hooks.onMatch?.(this.match)
      this.broadcastState()
      this.scheduleBots()
    }
    this.emitRoster()
    void graceful
  }

  broadcastState() {
    if (!this.match) return
    for (const [seat, link] of this.links) {
      const index = this.playerIndex(seat)
      const view = this.config.redact ? this.config.redact(this.match, index) : this.match
      link.send({ t: 'state', match: view })
    }
  }

  emitRoster() {
    this.hooks.onRoster?.(this.roster, this.phase)
    for (const [, link] of this.links) link.send({ t: 'roster', roster: this.roster, phase: this.phase })
  }

  close() {
    this.phase = 'closed'
    clearTimeout(this.botTimer)
    for (const [, link] of this.links) { link.send({ t: 'closed', message: 'The host closed the room.' }); link.close() }
    this.links.clear()
    this.transport.close()
  }
}

export class GuestSession {
  constructor(transport, hooks = {}) {
    this.transport = transport
    this.hooks = hooks
    this.link = null
    this.seat = null
  }

  async join(code, name) {
    this.link = await this.transport.join(String(code || '').trim().toUpperCase())
    this.link.onMessage((message) => {
      if (!message || typeof message !== 'object') return
      if (message.t === 'welcome') { this.seat = message.seat; this.hooks.onWelcome?.(message.seat, message.gameTitle) }
      if (message.t === 'roster') this.hooks.onRoster?.(message.roster, message.phase)
      if (message.t === 'state') this.hooks.onMatch?.(message.match)
      if (message.t === 'error') this.hooks.onError?.(message.message)
      if (message.t === 'closed') this.hooks.onClosed?.(message.message)
    })
    this.link.onClose(() => this.hooks.onClosed?.('The connection to the host closed.'))
    this.link.send({ t: 'hello', name: cleanName(name, 'Player') })
  }

  dispatch(action) {
    this.link?.send({ t: 'action', action })
  }

  close() {
    try { this.link?.send({ t: 'leave' }) } catch { /* already gone */ }
    this.link?.close()
    this.link = null
  }
}
