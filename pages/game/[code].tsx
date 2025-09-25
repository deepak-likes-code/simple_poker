import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import { useSocket } from '../../hooks/useSocket'
import { useToast } from '../../hooks/useToast'
import Toast from '../../components/ui/Toast'
import PokerTable from '../../components/game/PokerTable'

interface GameInfo {
  room: {
    id: string
    code: string
    config: any
    playerCount: number
    status: string
  }
  gameState: any
}

export default function GamePage() {
  const router = useRouter()
  const { code } = router.query
  const [gameInfo, setGameInfo] = useState<GameInfo | null>(null)
  const [playerName, setPlayerName] = useState('')
  const [loading, setLoading] = useState(true)
  const [joined, setJoined] = useState(false)
  const [currentPlayerId, setCurrentPlayerId] = useState<string>('')
  const [wasDisconnected, setWasDisconnected] = useState(false)

  const { socket, connected } = useSocket('http://localhost:3001')
  const { toasts, addToast, removeToast } = useToast()

  useEffect(() => {
    // Get player name from session storage or generate a default one
    const storedName = sessionStorage.getItem('playerName')
    if (storedName) {
      setPlayerName(storedName)
    } else {
      // Generate a default player name if none exists
      const defaultName = `Player${Math.floor(Math.random() * 1000)}`
      sessionStorage.setItem('playerName', defaultName)
      setPlayerName(defaultName)
    }
  }, [])

  useEffect(() => {
    if (!code || typeof code !== 'string') return

    // Fetch game information from backend
    const fetchGameInfo = async () => {
      try {
        const response = await fetch(`http://localhost:3001/api/games/${code}`)
        
        if (!response.ok) {
          if (response.status === 404) {
            addToast({
              type: 'error',
              title: 'Game Not Found',
              message: `Game with code ${code} does not exist`
            })
            router.push('/')
          }
          return
        }

        const data = await response.json()
        if (data.success) {
          setGameInfo(data)
        }
      } catch (error) {
        console.error('Error fetching game info:', error)
        addToast({
          type: 'error',
          title: 'Connection Error',
          message: 'Failed to load game information'
        })
      } finally {
        setLoading(false)
      }
    }

    fetchGameInfo()
  }, [code, router, addToast])

  useEffect(() => {
    if (!socket || !code || typeof code !== 'string' || !connected) return

    // Only join if we have a player name and haven't joined yet
    if (playerName && !joined) {
      console.log('Joining game room:', code, 'as', playerName)
      socket.emit('joinGameByCode', {
        code: code,
        playerName: playerName
      })
    }

    // Set up gameState listener here (this is the only one we keep in this effect)
    const handleGameState = (gameState: any) => {
      console.log('Received game state:', gameState)
      setGameInfo(prev => prev ? { ...prev, gameState } : null)
    }

    socket.on('gameState', handleGameState)

    return () => {
      // Clean up event listeners when component unmounts or dependencies change
      if (socket) {
        socket.off('gameState', handleGameState)
      }
    }
  }, [socket, code, playerName, joined, connected]) // Add all required dependencies

  // Separate effect for handling events that need addToast
  useEffect(() => {
    if (!socket) return

    const handleGameJoined = (data: any) => {
      if (data.success) {
        setJoined(true)
        addToast({
          type: 'success',
          title: 'Joined Game',
          message: `Welcome to game ${code}`
        })
      } else {
        addToast({
          type: 'error',
          title: 'Join Failed',
          message: data.error || 'Failed to join game'
        })
      }
    }

    const handleSeatJoined = (data: any) => {
      setCurrentPlayerId(data.playerId)
      addToast({
        type: 'success',
        title: 'Seat Joined',
        message: `You joined seat ${data.seat} with ${data.chips} chips`
      })
    }

    const handlePlayerJoined = (data: any) => {
      addToast({
        type: 'info',
        title: 'Player Joined',
        message: `${data.playerName} joined seat ${data.seat}`
      })
    }

    const handlePlayerLeft = (data: any) => {
      addToast({
        type: 'info',
        title: 'Player Left',
        message: `${data.playerName} left the game`
      })
    }

    const handleHandStarted = () => {
      addToast({
        type: 'info',
        title: 'Hand Started',
        message: 'New hand has begun!'
      })
    }

    const handleHandComplete = (winners: any) => {
      const winnerNames = winners.map((w: any) => w.playerId).join(', ')
      addToast({
        type: 'success',
        title: 'Hand Complete',
        message: `Winners: ${winnerNames}`
      })
    }

    const handleActionResult = (result: any) => {
      if (result.success) {
        addToast({
          type: 'success',
          title: 'Action Processed',
          message: 'Your action was successful'
        })
      } else {
        addToast({
          type: 'error',
          title: 'Action Failed',
          message: result.error || 'Action failed'
        })
      }
    }

    const handleError = (data: any) => {
      addToast({
        type: 'error',
        title: 'Error',
        message: data.message
      })
    }

    socket.on('gameJoined', handleGameJoined)
    socket.on('seatJoined', handleSeatJoined)
    socket.on('playerJoined', handlePlayerJoined)
    socket.on('playerLeft', handlePlayerLeft)
    socket.on('handStarted', handleHandStarted)
    socket.on('handComplete', handleHandComplete)
    socket.on('actionResult', handleActionResult)
    socket.on('error', handleError)

    return () => {
      socket.off('gameJoined', handleGameJoined)
      socket.off('seatJoined', handleSeatJoined)
      socket.off('playerJoined', handlePlayerJoined)
      socket.off('playerLeft', handlePlayerLeft)
      socket.off('handStarted', handleHandStarted)
      socket.off('handComplete', handleHandComplete)
      socket.off('actionResult', handleActionResult)
      socket.off('error', handleError)
    }
  }, [socket, addToast, code])

  // Handle reconnection
  useEffect(() => {
    if (connected && wasDisconnected && code && playerName) {
      console.log('Reconnecting after disconnect...')
      setWasDisconnected(false)
      setJoined(false)
      
      // Rejoin the game room
      socket?.emit('joinGameByCode', {
        code: code,
        playerName: playerName
      })
      
      addToast({
        type: 'info',
        title: 'Reconnected',
        message: 'Connection restored. Rejoining game...'
      })
    } else if (!connected && joined) {
      setWasDisconnected(true)
      addToast({
        type: 'warning',
        title: 'Connection Lost',
        message: 'Lost connection to server. Attempting to reconnect...'
      })
    }
  }, [connected, wasDisconnected, code, playerName, joined, socket, addToast])

  const handlePlayerAction = (action: string, amount?: number) => {
    if (!socket) return
    
    console.log('Sending action:', action, amount)
    socket.emit('playerAction', { action, amount })
  }

  const handleJoinSeat = (seat: number, buyIn: number) => {
    if (!socket || !playerName) return
    
    console.log('Joining seat:', seat, 'with buy-in:', buyIn)
    socket.emit('joinSeat', {
      name: playerName,
      seat,
      buyIn
    })
  }

  const handleStartHand = () => {
    if (!socket) return
    
    console.log('Starting hand')
    socket.emit('startHand')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-800 to-green-900 flex items-center justify-center">
        <div className="text-white text-2xl">Loading game...</div>
      </div>
    )
  }

  if (!gameInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-800 to-green-900 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Game Not Found</h1>
          <p className="text-gray-600 mb-6">The game you're looking for doesn't exist.</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold"
          >
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>Texas Hold'em - Game {code}</title>
        <meta name="description" content={`Texas Hold'em poker game ${code}`} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-green-800 to-green-900 p-4">
        {/* Game Header */}
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center text-white">
            <div>
              <h1 className="text-2xl font-bold">Game {code}</h1>
              <p className="opacity-75">
                {gameInfo.room.playerCount}/{gameInfo.room.config.maxPlayers} players
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm opacity-75">Connection</div>
              <div className={`font-semibold ${connected ? 'text-green-300' : 'text-red-300'}`}>
                {connected ? '🟢 Connected' : '🔴 Disconnected'}
              </div>
            </div>
            <button
              onClick={() => router.push('/')}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg"
            >
              🏠 Home
            </button>
          </div>
        </div>

        {!joined ? (
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
              <p className="text-gray-600 mb-6 text-lg">Connecting to game...</p>
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-800 mx-auto"></div>
            </div>
          </div>
        ) : (
          <PokerTable
            players={gameInfo.gameState?.players || []}
            communityCards={gameInfo.gameState?.communityCards || []}
            currentPlayer={gameInfo.gameState?.currentPlayer}
            totalPot={gameInfo.gameState?.totalPot || 0}
            gamePhase={gameInfo.gameState?.currentPhase || 'WAITING'}
            onPlayerAction={handlePlayerAction}
            onJoinSeat={handleJoinSeat}
            onStartHand={handleStartHand}
            currentPlayerId={currentPlayerId}
            gameConfig={gameInfo.room.config}
          />
        )}

        {/* Toast Notifications */}
        <div className="fixed top-4 right-4 z-50 space-y-2">
          {toasts.map(toast => (
            <Toast
              key={toast.id}
              toast={toast}
              onClose={() => removeToast(toast.id)}
            />
          ))}
        </div>
      </div>
    </>
  )
}