import { io, Socket } from 'socket.io-client'
import { SocketEvents } from '../types/frontend.types'

class SocketManager {
  private static instance: SocketManager | null = null
  private socket: Socket<SocketEvents> | null = null
  private url: string = ''
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000

  private constructor() {}

  public static getInstance(): SocketManager {
    if (!SocketManager.instance) {
      SocketManager.instance = new SocketManager()
    }
    return SocketManager.instance
  }

  public connect(url: string = 'http://localhost:3001'): Socket<SocketEvents> {
    // If already connected to the same URL, return existing socket
    if (this.socket && this.url === url && this.socket.connected) {
      console.log('[SocketManager] Already connected to', url)
      return this.socket
    }

    // If connected to a different URL, disconnect first
    if (this.socket && this.url !== url) {
      console.log('[SocketManager] Disconnecting from', this.url, 'to connect to', url)
      this.disconnect()
    }

    // Create new connection if needed
    if (!this.socket || !this.socket.connected) {
      console.log('[SocketManager] Creating new socket connection to', url)
      this.url = url
      
      this.socket = io(url, {
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: this.reconnectDelay,
        reconnectionDelayMax: 5000,
        timeout: 20000,
        transports: ['websocket', 'polling']
      })

      this.setupEventListeners()
    }

    return this.socket
  }

  private setupEventListeners(): void {
    if (!this.socket) return

    this.socket.on('connect', () => {
      console.log('✅ Connected to server:', this.url)
      this.reconnectAttempts = 0
    })

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Disconnected from server:', reason)
      if (reason === 'io server disconnect') {
        // Server initiated disconnect, attempt to reconnect
        this.attemptReconnect()
      }
    })

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error.message)
      this.reconnectAttempts++
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached')
        this.socket?.disconnect()
      }
    })

    this.socket.io.on('reconnect', (attempt) => {
      console.log('🔄 Reconnected after', attempt, 'attempts')
      this.reconnectAttempts = 0
    })

    this.socket.io.on('reconnect_attempt', (attempt) => {
      console.log('🔄 Reconnection attempt', attempt)
    })

    this.socket.io.on('reconnect_failed', () => {
      console.error('❌ Reconnection failed')
    })
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      setTimeout(() => {
        console.log('Attempting to reconnect...')
        this.socket?.connect()
      }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts))
    }
  }

  public getSocket(): Socket<SocketEvents> | null {
    return this.socket
  }

  public isConnected(): boolean {
    return this.socket?.connected || false
  }

  public disconnect(): void {
    if (this.socket) {
      console.log('Disconnecting socket')
      this.socket.removeAllListeners()
      this.socket.disconnect()
      this.socket = null
    }
  }

  public emit(event: string, data?: any): void {
    if (this.socket && this.socket.connected) {
      this.socket.emit(event, data)
    } else {
      console.error('Cannot emit event - socket not connected')
    }
  }

  public on(event: string, callback: (...args: any[]) => void): void {
    if (this.socket) {
      this.socket.on(event, callback)
    }
  }

  public off(event: string, callback?: (...args: any[]) => void): void {
    if (this.socket) {
      if (callback) {
        this.socket.off(event, callback)
      } else {
        this.socket.off(event)
      }
    }
  }
}

export default SocketManager.getInstance()