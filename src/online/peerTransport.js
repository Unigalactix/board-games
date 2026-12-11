import Peer from 'peerjs'

// PeerJS cloud broker transport. Room codes become broker ids under a
// fixed prefix; the host's browser is the server, guests connect to it
// directly (WebRTC data channels, broker only introduces them).
//
// Resilience (learned from a real failed join, 2026-12-10): when the
// host switches apps to send the invite link, the phone backgrounds the
// browser tab and the broker socket drops — the room silently stops
// existing and guests get "peer-unavailable". So the host auto-reconnects
// to the broker whenever its socket drops or the tab becomes visible
// again, and guests keep retrying for ~45 seconds instead of failing on
// the first attempt, giving the host time to come back to the room tab.

const PREFIX = 'boardgames-v1-'
const GUEST_JOIN_DEADLINE_MS = 45000
const GUEST_RETRY_DELAY_MS = 3000
const GUEST_STALL_MS = 12000

// STUN finds each device's public address; the free Open Relay TURN
// servers relay the connection when two devices cannot reach each other
// directly (strict NATs, some mobile and office networks). Without a
// TURN fallback, those joins simply never connect.
const PEER_OPTIONS = {
  config: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'turn:openrelay.metered.ca:80', username: 'openrelayproject', credential: 'openrelayproject' },
      { urls: 'turn:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' },
      { urls: 'turn:openrelay.metered.ca:443?transport=tcp', username: 'openrelayproject', credential: 'openrelayproject' },
    ],
  },
}

function wrapConnection(connection) {
  return {
    send(message) {
      try { connection.send(message) } catch { /* closing */ }
    },
    onMessage(callback) { connection.on('data', callback) },
    onClose(callback) {
      connection.on('close', callback)
      connection.on('error', callback)
    },
    close() { try { connection.close() } catch { /* already closed */ } },
  }
}

export function hostTransport() {
  let peer = null
  let closed = false
  let reconnectTimer = null

  const scheduleReconnect = () => {
    if (closed || reconnectTimer) return
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null
      if (closed || !peer || peer.destroyed) return
      try { peer.reconnect() } catch { scheduleReconnect() }
    }, 1500)
  }
  const onVisible = () => {
    if (document.visibilityState === 'visible') scheduleReconnect()
  }

  return {
    listen(code) {
      return new Promise((resolve, reject) => {
        let opened = false
        peer = new Peer(PREFIX + code, PEER_OPTIONS)
        peer.on('open', () => { opened = true; resolve() })
        peer.on('disconnected', scheduleReconnect)
        peer.on('error', (error) => {
          if (!opened) {
            reject(new Error(error.type === 'unavailable-id'
              ? 'That room code is taken — try creating the room again.'
              : 'Could not reach the room service. Check your connection and try again.'))
          } else {
            // e.g. the broker still held our id during a reconnect —
            // keep trying so the room comes back on its own.
            scheduleReconnect()
          }
        })
        document.addEventListener('visibilitychange', onVisible)
      })
    },
    onGuest(callback) {
      peer.on('connection', (connection) => {
        connection.on('open', () => callback(wrapConnection(connection)))
      })
    },
    close() {
      closed = true
      if (reconnectTimer) clearTimeout(reconnectTimer)
      document.removeEventListener('visibilitychange', onVisible)
      try { peer?.destroy() } catch { /* noop */ }
    },
  }
}

export function guestTransport() {
  let peer = null
  let closed = false
  return {
    join(code) {
      return new Promise((resolve, reject) => {
        peer = new Peer(PEER_OPTIONS)
        let settled = false
        let attempt = null // { connection, stall }
        let retryTimer = null
        const deadline = Date.now() + GUEST_JOIN_DEADLINE_MS

        const finish = (fn, value) => {
          if (settled) return
          settled = true
          if (retryTimer) clearTimeout(retryTimer)
          if (attempt) clearTimeout(attempt.stall)
          fn(value)
        }
        const cleanupAttempt = () => {
          if (!attempt) return
          clearTimeout(attempt.stall)
          try { attempt.connection.close() } catch { /* already closed */ }
          attempt = null
        }
        const scheduleRetry = () => {
          if (settled || closed || retryTimer) return
          cleanupAttempt()
          if (Date.now() + GUEST_RETRY_DELAY_MS > deadline) {
            finish(reject, new Error('No room with that code — check the code and that the host still has the room open on their device.'))
            return
          }
          retryTimer = setTimeout(() => { retryTimer = null; tryConnect() }, GUEST_RETRY_DELAY_MS)
        }
        const tryConnect = () => {
          if (settled || closed || attempt) return
          let connection
          try {
            connection = peer.connect(PREFIX + code, { reliable: true })
          } catch {
            scheduleRetry()
            return
          }
          const stall = setTimeout(scheduleRetry, GUEST_STALL_MS)
          attempt = { connection, stall }
          connection.on('open', () => finish(resolve, wrapConnection(connection)))
          connection.on('error', scheduleRetry)
        }

        peer.on('open', tryConnect)
        peer.on('disconnected', () => {
          if (!closed) { try { peer.reconnect() } catch { /* retry loop covers it */ } }
        })
        peer.on('error', (error) => {
          if (settled) return
          if (['peer-unavailable', 'network', 'server-error', 'socket-error', 'socket-closed'].includes(error.type)) {
            // Host not registered right now (often: their tab is in the
            // background after sharing the link) — keep trying.
            scheduleRetry()
          } else {
            finish(reject, new Error('Could not reach the room service. Check your connection and try again.'))
          }
        })
      })
    },
    close() {
      closed = true
      try { peer?.destroy() } catch { /* noop */ }
    },
  }
}
