import Head from 'next/head'
import { useState } from 'react'
import { useRouter } from 'next/router'

export default function Home() {
  const [gameCode, setGameCode] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [loading, setLoading] = useState(false)
  
  // Game creation form state
  const [hostName, setHostName] = useState('')
  const [minimumBuyIn, setMinimumBuyIn] = useState('500')
  const [maximumBuyIn, setMaximumBuyIn] = useState('2000')
  const [maxPlayers, setMaxPlayers] = useState('6')
  const [smallBlind, setSmallBlind] = useState('5')
  const [bigBlind, setBigBlind] = useState('10')
  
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
    if (!hostName.trim()) {
      alert('Please enter your name')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('http://localhost:3001/api/games/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          smallBlind: Number(smallBlind),
          bigBlind: Number(bigBlind),
          minimumBuyIn: Number(minimumBuyIn),
          maximumBuyIn: Number(maximumBuyIn),
          maxPlayers: Number(maxPlayers),
          hostName: hostName
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Store host name as the player name
        sessionStorage.setItem('playerName', hostName)
        
        // Navigate to the game page
        router.push(`/game/${data.room.code}`)
      } else {
        alert(data.error || 'Failed to create game')
      }

    } catch (error) {
      console.error('Error creating game:', error)
      alert('Failed to create game')
    } finally {
      setLoading(false)
      setShowCreateModal(false)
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
                onClick={() => setShowCreateModal(true)}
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

        {/* Create Game Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-6">Create New Game</h2>
              
              <div className="space-y-4">
                {/* Host Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={hostName}
                    onChange={(e) => setHostName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                {/* Number of Players */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Maximum Players
                  </label>
                  <select
                    value={maxPlayers}
                    onChange={(e) => setMaxPlayers(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    {[2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                      <option key={num} value={num}>{num} players</option>
                    ))}
                  </select>
                </div>

                {/* Blinds */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Small Blind
                    </label>
                    <input
                      type="number"
                      value={smallBlind}
                      onChange={(e) => setSmallBlind(e.target.value)}
                      min="1"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Big Blind
                    </label>
                    <input
                      type="number"
                      value={bigBlind}
                      onChange={(e) => setBigBlind(e.target.value)}
                      min="2"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>

                {/* Buy-ins */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Minimum Buy-in
                    </label>
                    <input
                      type="number"
                      value={minimumBuyIn}
                      onChange={(e) => setMinimumBuyIn(e.target.value)}
                      min="100"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Maximum Buy-in
                    </label>
                    <input
                      type="number"
                      value={maximumBuyIn}
                      onChange={(e) => setMaximumBuyIn(e.target.value)}
                      min="100"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="pt-2">
                  <p className="text-sm text-gray-600 mb-2">Quick presets:</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSmallBlind('5')
                        setBigBlind('10')
                        setMinimumBuyIn('500')
                        setMaximumBuyIn('2000')
                      }}
                      className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50"
                    >
                      Low Stakes
                    </button>
                    <button
                      onClick={() => {
                        setSmallBlind('25')
                        setBigBlind('50')
                        setMinimumBuyIn('2500')
                        setMaximumBuyIn('10000')
                      }}
                      className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50"
                    >
                      Mid Stakes
                    </button>
                    <button
                      onClick={() => {
                        setSmallBlind('100')
                        setBigBlind('200')
                        setMinimumBuyIn('10000')
                        setMaximumBuyIn('50000')
                      }}
                      className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50"
                    >
                      High Stakes
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateGame}
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Creating...' : 'Create Game'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}