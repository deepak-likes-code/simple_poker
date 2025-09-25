import { GameManager } from './GameManager';
import { IGameConfig } from '../types/game.types';

interface GameRoom {
  id: string;
  code: string;
  gameManager: GameManager;
  config: IGameConfig;
  createdAt: Date;
  lastActivity: Date;
  playerCount: number;
  status: 'waiting' | 'active' | 'finished';
}

export class GameRoomManager {
  private rooms: Map<string, GameRoom> = new Map();
  private roomsByCode: Map<string, string> = new Map(); // code -> roomId

  constructor() {
    // Clean up inactive rooms every 5 minutes
    setInterval(() => {
      this.cleanupInactiveRooms();
    }, 5 * 60 * 1000);
  }

  generateGameCode(): string {
    const chars = 'ABCDEFGHIJKLMNPQRSTUVWXYZ123456789';
    let code: string;
    
    do {
      code = '';
      for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
    } while (this.roomsByCode.has(code));
    
    return code;
  }

  createRoom(config: IGameConfig): GameRoom {
    const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const code = this.generateGameCode();
    
    const gameManager = new GameManager(config);
    
    const room: GameRoom = {
      id: roomId,
      code,
      gameManager,
      config,
      createdAt: new Date(),
      lastActivity: new Date(),
      playerCount: 0,
      status: 'waiting'
    };

    this.rooms.set(roomId, room);
    this.roomsByCode.set(code, roomId);
    
    console.log(`🎮 Created new poker room: ${code} (${roomId})`);
    return room;
  }

  getRoomByCode(code: string): GameRoom | null {
    const roomId = this.roomsByCode.get(code);
    if (!roomId) return null;
    return this.rooms.get(roomId) || null;
  }

  getRoomById(roomId: string): GameRoom | null {
    return this.rooms.get(roomId) || null;
  }

  getAllRooms(): GameRoom[] {
    return Array.from(this.rooms.values());
  }

  getActiveRooms(): GameRoom[] {
    return Array.from(this.rooms.values()).filter(room => 
      room.status === 'waiting' || room.status === 'active'
    );
  }

  updateRoomActivity(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (room) {
      room.lastActivity = new Date();
    }
  }

  updateRoomPlayerCount(roomId: string, count: number): void {
    const room = this.rooms.get(roomId);
    if (room) {
      room.playerCount = count;
      room.lastActivity = new Date();
      
      // Update room status based on player count and game state
      if (count === 0) {
        room.status = 'waiting';
      } else if (count >= 2 && room.gameManager.getGameState().currentPhase !== 'WAITING') {
        room.status = 'active';
      }
    }
  }

  removeRoom(roomId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    this.rooms.delete(roomId);
    this.roomsByCode.delete(room.code);
    
    console.log(`🗑️ Removed poker room: ${room.code} (${roomId})`);
    return true;
  }

  private cleanupInactiveRooms(): void {
    const now = new Date();
    const inactivityThreshold = 2 * 60 * 60 * 1000; // 2 hours

    for (const [roomId, room] of this.rooms) {
      const inactive = now.getTime() - room.lastActivity.getTime() > inactivityThreshold;
      
      if (inactive && room.playerCount === 0) {
        console.log(`🧹 Cleaning up inactive room: ${room.code} (${roomId})`);
        this.removeRoom(roomId);
      }
    }
  }

  getRoomStats(): {
    totalRooms: number;
    activeRooms: number;
    totalPlayers: number;
  } {
    const rooms = Array.from(this.rooms.values());
    return {
      totalRooms: rooms.length,
      activeRooms: rooms.filter(r => r.status === 'active').length,
      totalPlayers: rooms.reduce((sum, r) => sum + r.playerCount, 0)
    };
  }
}

// Singleton instance
export const gameRoomManager = new GameRoomManager();