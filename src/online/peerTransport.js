import Peer from 'peerjs'

// PeerJS cloud broker transport. Room codes become broker ids under a
// fixed prefix; the host's browser is the server, guests connect to it
// directly (WebRTC data channels, broker only introduces them).

const PREFIX = 'boardgames-v1-'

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
  return {
    listen(code) {
      return new Promise((resolve, reject) => {
        peer = new Peer(PREFIX + code)
        peer.on('open', () => resolve())
        peer.on('error', (error) => reject(new Error(error.type === 'unavailable-id'
          ? 'That room code is taken — try creating the room again.'
          : 'Could not reach the room service. Check your connection and try again.')))
      })
    },
    onGuest(callback) {
      peer.on('connection', (connection) => {
        connection.on('open', () => callback(wrapConnection(connection)))
      })
    },
    close() { try { peer?.destroy() } catch { /* noop */ } },
  }
}

export function guestTransport() {
  let peer = null
  return {
    join(code) {
      return new Promise((resolve, reject) => {
        peer = new Peer()
        const timeout = setTimeout(() => reject(new Error('No room answered — check the code and that the host still has the room open.')), 15000)
        peer.on('open', () => {
          const connection = peer.connect(PREFIX + code, { reliable: true })
          connection.on('open', () => { clearTimeout(timeout); resolve(wrapConnection(connection)) })
          connection.on('error', () => { clearTimeout(timeout); reject(new Error('Could not connect to that room.')) })
        })
        peer.on('error', (error) => {
          clearTimeout(timeout)
          reject(new Error(error.type === 'peer-unavailable'
            ? 'No room with that code — check the code and that the host still has the room open.'
            : 'Could not reach the room service. Check your connection and try again.'))
        })
      })
    },
    close() { try { peer?.destroy() } catch { /* noop */ } },
  }
}
