import { useCallback, useEffect, useRef, useState } from 'react'
import { HostSession, GuestSession } from './protocol.js'
import { hostTransport, guestTransport } from './peerTransport.js'
import { GAME_CONFIGS } from './gameConfigs.js'

// React wrapper around the room protocol. Returns everything the game
// screens need: room phase, roster, the authoritative match (full state
// on the host, the guest's redacted view as a guest), and dispatch().
export function useRoom(gameId) {
  const config = GAME_CONFIGS[gameId]
  const [phase, setPhase] = useState('idle')
  const [role, setRole] = useState(null)
  const [code, setCode] = useState(null)
  const [mySeat, setMySeat] = useState(null)
  const [myIndex, setMyIndex] = useState(null)
  const [roster, setRoster] = useState([])
  const [match, setMatch] = useState(null)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const sessionRef = useRef(null)
  const seatRef = useRef(null)
  const phaseRef = useRef('idle')
  phaseRef.current = phase

  const applyRoster = useCallback((nextRoster, nextPhase) => {
    setRoster(nextRoster)
    if (seatRef.current !== null) {
      const index = nextRoster.findIndex((entry) => entry.seat === seatRef.current)
      if (index >= 0) setMyIndex(index)
    }
    if (nextPhase === 'playing') setPhase('playing')
  }, [])

  const leave = useCallback(() => {
    sessionRef.current?.close()
    sessionRef.current = null
    seatRef.current = null
    setPhase('idle')
    setRole(null)
    setCode(null)
    setMySeat(null)
    setMyIndex(null)
    setRoster([])
    setMatch(null)
    setError(null)
    setNotice(null)
  }, [])

  useEffect(() => () => sessionRef.current?.close(), [])

  const createRoom = useCallback(async (name) => {
    setError(null)
    setPhase('connecting')
    const session = new HostSession(hostTransport(), config, {
      onRoster: applyRoster,
      onMatch: setMatch,
    })
    try {
      const roomCode = await session.start(name)
      sessionRef.current = session
      seatRef.current = 0
      setRole('host')
      setCode(roomCode)
      setMySeat(0)
      setMyIndex(0)
      setPhase('lobby')
    } catch (err) {
      setError(err.message)
      setPhase('error')
    }
  }, [config, applyRoster])

  const joinRoom = useCallback(async (roomCode, name) => {
    setError(null)
    setPhase('connecting')
    const session = new GuestSession(guestTransport(), {
      onWelcome: (seat) => {
        seatRef.current = seat
        setMySeat(seat)
        setPhase('lobby')
      },
      onRoster: applyRoster,
      onMatch: setMatch,
      onError: (message) => { setError(message); setPhase('error') },
      onClosed: (message) => {
        if (phaseRef.current === 'error') return
        setNotice(message)
        setPhase('closed')
      },
    })
    try {
      await session.join(roomCode, name)
      sessionRef.current = session
      setRole('guest')
      setCode(String(roomCode).trim().toUpperCase())
    } catch (err) {
      setError(err.message)
      setPhase('error')
    }
  }, [config, applyRoster])

  const dispatch = useCallback((action) => sessionRef.current?.dispatch(action), [])
  const startGame = useCallback(() => sessionRef.current?.startGame(), [])
  const addBot = useCallback(() => sessionRef.current?.addBot(), [])
  const removeSeat = useCallback((seat) => sessionRef.current?.removeSeat(seat), [])

  return {
    config, phase, role, code, mySeat, myIndex, roster, match, error, notice,
    createRoom, joinRoom, startGame, addBot, removeSeat, dispatch, leave,
  }
}
