import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

let socket = null

/**
 * Creates (or returns the existing) Socket.IO connection, authenticated
 * with the current JWT. This only establishes the architecture — actual
 * message/typing event wiring is intentionally left for a later pass.
 */

export function connectSocket(token) {
  if (socket) {
    socket.auth = { token }

    if (!socket.connected) {
      socket.connect()
    }

    return socket
  }

  socket = io(SOCKET_URL, {
    auth: { token },
    autoConnect: true,
    transports: ['websocket', 'polling'],
  })

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id)
  })

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error.message)
  })

  return socket
}


export function getSocket() {
  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
