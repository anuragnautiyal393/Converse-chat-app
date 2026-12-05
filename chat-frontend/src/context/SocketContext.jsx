import { createContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { connectSocket, getSocket } from '../api/socketClient'

export const SocketContext = createContext(null)

/**
 * Keeps a single Socket.IO connection alive for the lifetime of an
 * authenticated session and exposes its connection state.
 *
 * Intentionally does NOT subscribe to any message/typing events yet —
 * that wiring comes in a later pass. This just guarantees the socket
 * exists and is reachable from anywhere via useSocket().
 */
export function SocketProvider({ children }) {
  const { token, isAuthenticated } = useAuth()
  const [isConnected, setIsConnected] = useState(false)
  const [onlineUserIds, setOnlineUserIds] = useState([])

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setIsConnected(false)
      return
    }

    const socket = connectSocket(token)

    const handleConnect = () => setIsConnected(true)
    const handleDisconnect = () => setIsConnected(false)
    // Placeholder listener: backends commonly emit a list of online user
    // ids under this event name. Safe no-op if the backend never sends it.
    const handlePresence = (ids) => setOnlineUserIds(Array.isArray(ids) ? ids : [])

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('online-users', handlePresence)

    setIsConnected(socket.connected)

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('online-users', handlePresence)
    }
  }, [isAuthenticated, token])

  const value = useMemo(
    () => ({
      socket: getSocket(),
      isConnected,
      onlineUserIds,
    }),
    [isConnected, onlineUserIds]
  )

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}
