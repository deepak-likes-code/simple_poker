import { Card } from '../src/card'

export interface GameConfig {
  buyIn: number
  maxPlayers: number
  smallBlind: number
  bigBlind: number
  gameCode?: string
}

export interface GameRoom {
  id: string
  code: string
  config: GameConfig
  createdAt: Date
  playerCount: number
  status: 'waiting' | 'active' | 'finished'
}

export interface SocketEvents {
  // Client to Server
  'createGame': (config: GameConfig) => void
  'joinGameByCode': (data: { code: string; playerName: string }) => void
  'joinGame': (data: { name: string; buyIn: number; seat: number }) => void
  'joinSeat': (data: { name: string; buyIn: number; seat: number }) => void
  'playerAction': (data: { action: string; amount?: number }) => void
  'leaveGame': () => void
  'startHand': () => void

  // Server to Client
  'gameCreated': (room: GameRoom) => void
  'gameJoined': (data: { success: boolean; playerId?: string; error?: string }) => void
  'seatJoined': (data: { playerId: string; playerName: string; seat: number; chips: number }) => void
  'playerJoined': (data: { playerId: string; playerName: string; seat: number; chips: number }) => void
  'playerLeft': (data: { playerId: string; playerName: string }) => void
  'gameState': (gameState: any) => void
  'handStarted': () => void
  'handComplete': (winners: any[]) => void
  'actionResult': (result: { success: boolean; error?: string }) => void
  'error': (data: { message: string }) => void
}

export interface Toast {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  title: string
  message?: string
  duration?: number
}