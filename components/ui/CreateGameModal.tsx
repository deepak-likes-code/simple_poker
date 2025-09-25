import { useState } from 'react'
import { useRouter } from 'next/router'
import { GameConfig } from '../../types/frontend.types'

interface CreateGameModalProps {
  onClose: () => void
  onCreateGame: (config: GameConfig) => void
}

export default function CreateGameModal({ onClose, onCreateGame }: CreateGameModalProps) {
  const [config, setConfig] = useState<GameConfig>({
    buyIn: 1000,
    maxPlayers: 6,
    smallBlind: 5,
    bigBlind: 10
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Validation
    if (config.smallBlind >= config.bigBlind) {
      setError('Big blind must be greater than small blind')
      setLoading(false)
      return
    }

    if (config.buyIn < config.bigBlind * 10) {
      setError('Buy-in should be at least 10x the big blind')
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/games/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          smallBlind: config.smallBlind,
          bigBlind: config.bigBlind,
          minimumBuyIn: Math.floor(config.buyIn * 0.5), // Min 50% of default
          maximumBuyIn: config.buyIn * 2, // Max 200% of default
          maxPlayers: config.maxPlayers
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Store host as the player name
        sessionStorage.setItem('playerName', 'Host')
        
        // Navigate to the game page
        router.push(`/game/${data.room.code}`)
        
        onCreateGame(config)
      } else {
        setError(data.error || 'Failed to create game')
      }

    } catch (error) {
      console.error('Error creating game:', error)
      setError('Failed to create game')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Create New Game</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Small Blind ($)
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={config.smallBlind}
              onChange={(e) => setConfig({ ...config, smallBlind: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Big Blind ($)
            </label>
            <input
              type="number"
              min="2"
              max="200"
              value={config.bigBlind}
              onChange={(e) => setConfig({ ...config, bigBlind: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Buy-in ($)
            </label>
            <input
              type="number"
              min="100"
              max="10000"
              step="50"
              value={config.buyIn}
              onChange={(e) => setConfig({ ...config, buyIn: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Players can buy-in between ${Math.floor(config.buyIn * 0.5)} - ${config.buyIn * 2}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Maximum Players
            </label>
            <select
              value={config.maxPlayers}
              onChange={(e) => setConfig({ ...config, maxPlayers: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value={2}>2 Players</option>
              <option value={3}>3 Players</option>
              <option value={4}>4 Players</option>
              <option value={5}>5 Players</option>
              <option value={6}>6 Players</option>
              <option value={7}>7 Players</option>
              <option value={8}>8 Players</option>
              <option value={9}>9 Players</option>
              <option value={10}>10 Players</option>
            </select>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">Game Summary</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>Blinds: ${config.smallBlind}/${config.bigBlind}</li>
              <li>Buy-in Range: ${Math.floor(config.buyIn * 0.5)} - ${config.buyIn * 2}</li>
              <li>Max Players: {config.maxPlayers}</li>
              <li>Game Type: No Limit Texas Hold'em</li>
            </ul>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Game'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}