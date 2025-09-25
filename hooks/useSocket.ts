import { useEffect, useState, useRef } from 'react'
import { Socket } from 'socket.io-client'
import { SocketEvents } from '../types/frontend.types'
import socketManager from '../lib/socketManager'

export function useSocket(url?: string) {
  const [socket, setSocket] = useState<Socket<SocketEvents> | null>(null)
  const [connected, setConnected] = useState(false)
  const handlersRef = useRef<{ connect?: () => void; disconnect?: () => void }>({})

  useEffect(() => {
    // Connect using the singleton socket manager
    const socketInstance = socketManager.connect(url || 'http://localhost:3001')
    
    // Remove old handlers if they exist
    if (handlersRef.current.connect) {
      socketInstance.off('connect', handlersRef.current.connect)
    }
    if (handlersRef.current.disconnect) {
      socketInstance.off('disconnect', handlersRef.current.disconnect)
    }
    
    // Create new handlers
    const handleConnect = () => {
      console.log('useSocket: Connected to server')
      setConnected(true)
    }

    const handleDisconnect = () => {
      console.log('useSocket: Disconnected from server')
      setConnected(false)
    }
    
    // Store handlers
    handlersRef.current = { connect: handleConnect, disconnect: handleDisconnect }
    
    // Add new handlers
    socketInstance.on('connect', handleConnect)
    socketInstance.on('disconnect', handleDisconnect)
    
    // Check if already connected
    if (socketInstance.connected) {
      setConnected(true)
    }
    
    setSocket(socketInstance)

    // Cleanup function
    return () => {
      if (handlersRef.current.connect) {
        socketInstance.off('connect', handlersRef.current.connect)
      }
      if (handlersRef.current.disconnect) {
        socketInstance.off('disconnect', handlersRef.current.disconnect)
      }
    }
  }, [url])

  return { socket, connected }
}