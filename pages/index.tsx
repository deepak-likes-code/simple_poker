import Head from 'next/head'
import { useState } from 'react'
import { useRouter } from 'next/router'

export default function Home() {
  const [gameCode, setGameCode] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const router = useRouter()

  const handleJoinGame = async () => {
    if (!playerName.trim()) {
      alert('Please enter your name')
      return
    }

    if (!gameCode.trim() || gameCode.length !== 6) {
      alert('Please enter a valid 6-character game code')
      return
    }

    setLoading(true)

    try {
      // Check if game exists
      const response = await fetch(`http://localhost:3001/api/games/${gameCode}`)
      
      if (response.ok) {
        const data = await response.json()
        
        if (data.success) {
          // Store player name for the game page
          sessionStorage.setItem('playerName', playerName)
          
          // Navigate to the game page
          router.push(`/game/${gameCode}`)
        } else {
          alert('Failed to join game')
        }
      } else {
        alert(`No game found with code ${gameCode}`)
      }

    } catch (error) {
      console.error('Error joining game:', error)
      alert('Failed to connect to game')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateGame = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/games/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          smallBlind: 5,
          bigBlind: 10,
          minimumBuyIn: 500,
          maximumBuyIn: 2000,
          maxPlayers: 6
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Store host as the player name
        sessionStorage.setItem('playerName', 'Host')
        
        // Navigate to the game page
        router.push(`/game/${data.room.code}`)
      } else {
        alert('Failed to create game')
      }

    } catch (error) {
      console.error('Error creating game:', error)
      alert('Failed to create game')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleJoinGame()
    }
  }
  
  return (
    <>
      <Head>
        <title>Texas Hold'em Poker</title>
        <meta name="description" content="Play Texas Hold'em Poker online with friends" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-green-800 to-green-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              🃏 Texas Hold'em
            </h1>
            <p className="text-gray-600">Play poker with friends online</p>
          </div>

          <div className="space-y-6">
            {/* Create Game Section */}
            <div className="border rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Create New Game</h2>
              <p className="text-sm text-gray-600 mb-4">
                Set up a poker table with custom blinds and buy-ins
              </p>
              <button 
                onClick={handleCreateGame}
                className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
              >
                Create Game
              </button>
            </div>

            {/* Join Game Section */}
            <div className="border rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Join Game</h2>
              <p className="text-sm text-gray-600 mb-4">
                Enter a game code to join an existing table
              </p>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  placeholder="Enter 6-character game code"
                  value={gameCode}
                  onChange={(e) => setGameCode(e.target.value.toUpperCase())}
                  onKeyPress={handleKeyPress}
                  maxLength={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase tracking-wider"
                />
                <button 
                  onClick={handleJoinGame}
                  disabled={loading}
                  className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Joining...' : 'Join Game'}
                </button>
              </div>
            </div>

            {/* Game Statistics */}
            <div className="text-center text-sm text-gray-500">
              <p>Free online poker • No downloads required</p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}