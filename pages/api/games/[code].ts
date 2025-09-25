import type { NextApiRequest, NextApiResponse } from 'next'

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { code } = req.query

  if (typeof code !== 'string') {
    return res.status(400).json({ error: 'Invalid game code' })
  }

  if (req.method === 'GET') {
    try {
      // For demo purposes, return mock game data
      // In production, this would query the actual game server
      const mockRoom = {
        id: `room_${code}`,
        code: code,
        config: {
          smallBlind: 5,
          bigBlind: 10,
          minimumBuyIn: 500,
          maximumBuyIn: 2000,
          maxPlayers: 6,
          autoMoveButton: true,
          allowStraddle: false,
        },
        createdAt: new Date(),
        playerCount: 0,
        status: 'waiting'
      }

      const mockGameState = {
        gameId: `game_${code}`,
        players: [],
        currentPhase: 'WAITING',
        handNumber: 0
      }
      
      res.json({
        success: true,
        room: mockRoom,
        gameState: mockGameState
      })

    } catch (error) {
      console.error('Error fetching room:', error)
      res.status(500).json({ error: 'Internal server error' })
    }

  } else {
    res.status(405).json({ error: 'Method not allowed' })
  }
}