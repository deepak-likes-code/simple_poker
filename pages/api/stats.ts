import type { NextApiRequest, NextApiResponse } from 'next'
import { gameRoomManager } from '../../src/core/GameRoomManager'

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const stats = gameRoomManager.getRoomStats()
    const activeRooms = gameRoomManager.getActiveRooms().map(room => ({
      code: room.code,
      playerCount: room.playerCount,
      status: room.status,
      createdAt: room.createdAt
    }))

    res.json({
      success: true,
      stats,
      activeRooms
    })

  } catch (error) {
    console.error('Error fetching stats:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}