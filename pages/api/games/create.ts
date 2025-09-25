import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { smallBlind, bigBlind, minimumBuyIn, maximumBuyIn, maxPlayers, hostName } = req.body

    // Validate required fields
    if (!smallBlind || !bigBlind || !minimumBuyIn || !maximumBuyIn) {
      return res.status(400).json({ error: 'Missing required game configuration' })
    }

    if (!hostName || !hostName.trim()) {
      return res.status(400).json({ error: 'Host name is required' })
    }

    // Validate ranges
    if (Number(smallBlind) >= Number(bigBlind)) {
      return res.status(400).json({ error: 'Big blind must be greater than small blind' })
    }

    if (Number(minimumBuyIn) >= Number(maximumBuyIn)) {
      return res.status(400).json({ error: 'Maximum buy-in must be greater than minimum buy-in' })
    }

    const maxPlayersNum = Number(maxPlayers) || 6
    if (maxPlayersNum < 2 || maxPlayersNum > 10) {
      return res.status(400).json({ error: 'Max players must be between 2 and 10' })
    }

    // For now, return a mock response since we're running servers separately
    // In production, this would integrate with the game server
    const mockRoom = {
      id: `room_${Date.now()}`,
      code: Math.random().toString(36).substring(2, 8).toUpperCase(),
      config: {
        smallBlind: Number(smallBlind),
        bigBlind: Number(bigBlind),
        minimumBuyIn: Number(minimumBuyIn),
        maximumBuyIn: Number(maximumBuyIn),
        maxPlayers: maxPlayersNum,
        autoMoveButton: true,
        allowStraddle: false,
      },
      hostName: hostName.trim(),
      createdAt: new Date(),
      playerCount: 0,
      status: 'waiting'
    }

    res.status(201).json({
      success: true,
      room: mockRoom
    })

  } catch (error) {
    console.error('Error creating game:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}