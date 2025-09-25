import { useState } from 'react'
import { getCardDisplay, formatChips } from '../../lib/utils'

interface Player {
  id: string
  name: string
  seatNumber: number
  chips: number
  status: string
  cards: any[]
  currentBet: number
  hasActed: boolean
  isDealer: boolean
  isSmallBlind: boolean
  isBigBlind: boolean
  lastAction?: string
}

interface PokerTableProps {
  players: Player[]
  communityCards: any[]
  currentPlayer?: string
  totalPot: number
  gamePhase: string
  onPlayerAction: (action: string, amount?: number) => void
  onJoinSeat: (seat: number, buyIn: number) => void
  onStartHand: () => void
  currentPlayerId?: string
  gameConfig: any
}

export default function PokerTable({
  players,
  communityCards,
  currentPlayer,
  totalPot,
  gamePhase,
  onPlayerAction,
  onJoinSeat,
  onStartHand,
  currentPlayerId,
  gameConfig
}: PokerTableProps) {
  const [selectedAction, setSelectedAction] = useState<string>('')
  const [betAmount, setBetAmount] = useState<number>(0)
  const [showJoinModal, setShowJoinModal] = useState<number | null>(null)
  const [buyIn, setBuyIn] = useState<number>(1000)

  const currentPlayerData = players.find(p => p.id === currentPlayerId)
  const isMyTurn = currentPlayer === currentPlayerId
  const canStartHand = gamePhase === 'WAITING' && players.length >= 2

  const handleAction = () => {
    if (!selectedAction) return
    
    if (selectedAction === 'raise' && betAmount > 0) {
      onPlayerAction('raise', betAmount)
    } else {
      onPlayerAction(selectedAction)
    }
    
    setSelectedAction('')
    setBetAmount(0)
  }

  const handleJoinSeat = (seatNumber: number) => {
    if (buyIn < gameConfig.minimumBuyIn || buyIn > gameConfig.maximumBuyIn) {
      alert(`Buy-in must be between $${gameConfig.minimumBuyIn} and $${gameConfig.maximumBuyIn}`)
      return
    }
    
    const playerName = sessionStorage.getItem('playerName') || 'Player'
    onJoinSeat(seatNumber, buyIn)
    setShowJoinModal(null)
  }

  const renderSeat = (seatNumber: number) => {
    const player = players.find(p => p.seatNumber === seatNumber)
    const isEmpty = !player
    
    // Hide empty seats during active hands
    const isHandActive = gamePhase !== 'WAITING' && gamePhase !== 'HAND_COMPLETE'
    const shouldHideSeat = isEmpty && isHandActive
    
    if (shouldHideSeat) {
      return null
    }
    
    return (
      <div 
        key={seatNumber}
        className={`relative p-4 rounded-lg border-2 transition-all ${
          isEmpty 
            ? 'border-dashed border-gray-400 bg-gray-100 hover:bg-gray-200 cursor-pointer' 
            : `border-solid ${
                currentPlayer === player.id 
                  ? 'border-yellow-400 bg-yellow-50' 
                  : 'border-gray-300 bg-white'
              }`
        }`}
        onClick={() => isEmpty && setShowJoinModal(seatNumber)}
      >
        {isEmpty ? (
          <div className="text-center py-8">
            <div className="text-gray-500 font-semibold">Seat {seatNumber}</div>
            <div className="text-sm text-gray-400">Click to join</div>
          </div>
        ) : (
          <div className="text-center">
            {/* Player badges */}
            <div className="flex justify-center gap-1 mb-2">
              {player.isDealer && (
                <span className="px-2 py-1 bg-gold-500 text-white text-xs rounded">D</span>
              )}
              {player.isSmallBlind && (
                <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded">SB</span>
              )}
              {player.isBigBlind && (
                <span className="px-2 py-1 bg-red-500 text-white text-xs rounded">BB</span>
              )}
            </div>
            
            {/* Player name */}
            <div className="font-semibold text-lg mb-2">{player.name}</div>
            
            {/* Player cards */}
            {player.cards && player.cards.length > 0 && (
              <div className="flex justify-center gap-1 mb-2">
                {player.cards.map((card, idx) => (
                  <div 
                    key={idx}
                    className={`playing-card text-sm w-8 h-12 ${
                      player.id === currentPlayerId ? 'bg-white' : 'bg-red-800 text-white'
                    }`}
                  >
                    {player.id === currentPlayerId ? getCardDisplay(card) : '🂠'}
                  </div>
                ))}
              </div>
            )}
            
            {/* Chips and status */}
            <div className="space-y-1">
              <div className="font-bold text-green-600">
                {formatChips(player.chips)}
              </div>
              
              {player.currentBet > 0 && (
                <div className="text-sm text-blue-600">
                  Bet: {formatChips(player.currentBet)}
                </div>
              )}
              
              {player.lastAction && (
                <div className="text-xs text-gray-500 capitalize">
                  {player.lastAction}
                </div>
              )}
              
              <div className={`text-xs px-2 py-1 rounded ${
                player.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                player.status === 'FOLDED' ? 'bg-red-100 text-red-800' :
                player.status === 'ALL_IN' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {player.status.replace('_', ' ').toLowerCase()}
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Game Info Header */}
      <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">Poker Table</h2>
            <p className="text-gray-600">
              Phase: <span className="font-semibold capitalize">{gamePhase.replace('_', ' ').toLowerCase()}</span>
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-green-600">
              Pot: {formatChips(totalPot)}
            </div>
            {gameConfig && (
              <div className="text-sm text-gray-500">
                Blinds: ${gameConfig.smallBlind}/${gameConfig.bigBlind}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Poker Table */}
      <div className="poker-table p-8 mb-6">
        {/* Community Cards */}
        <div className="text-center mb-8">
          <h3 className="text-white text-xl font-semibold mb-4">Community Cards</h3>
          <div className="flex justify-center gap-2">
            {communityCards.length === 0 ? (
              <div className="text-white text-lg">Waiting for cards...</div>
            ) : (
              communityCards.map((card, idx) => (
                <div key={idx} className="playing-card w-16 h-24 text-lg">
                  {getCardDisplay(card)}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Player Seats - dynamically arranged based on maxPlayers */}
        {(() => {
          const maxPlayers = gameConfig?.maxPlayers || 6
          const seats = Array.from({ length: maxPlayers }, (_, i) => i + 1)
          
          // Different layouts based on player count
          if (maxPlayers === 2) {
            return (
              <div className="flex justify-around items-center max-w-2xl mx-auto">
                <div>{renderSeat(1)}</div>
                <div className="px-8">
                  {canStartHand && (
                    <button
                      onClick={onStartHand}
                      className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold"
                    >
                      Start Hand
                    </button>
                  )}
                </div>
                <div>{renderSeat(2)}</div>
              </div>
            )
          } else if (maxPlayers === 3) {
            return (
              <div className="max-w-3xl mx-auto">
                <div className="flex justify-center mb-4">
                  {renderSeat(1)}
                </div>
                <div className="flex justify-around items-center">
                  <div>{renderSeat(3)}</div>
                  <div className="px-8">
                    {canStartHand && (
                      <button
                        onClick={onStartHand}
                        className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold"
                      >
                        Start Hand
                      </button>
                    )}
                  </div>
                  <div>{renderSeat(2)}</div>
                </div>
              </div>
            )
          } else if (maxPlayers === 4) {
            return (
              <div className="grid grid-cols-3 gap-4 max-w-3xl mx-auto">
                <div></div>
                <div>{renderSeat(1)}</div>
                <div></div>
                <div>{renderSeat(4)}</div>
                <div className="flex items-center justify-center">
                  {canStartHand && (
                    <button
                      onClick={onStartHand}
                      className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold"
                    >
                      Start Hand
                    </button>
                  )}
                </div>
                <div>{renderSeat(2)}</div>
                <div></div>
                <div>{renderSeat(3)}</div>
                <div></div>
              </div>
            )
          } else if (maxPlayers === 5) {
            return (
              <div className="max-w-4xl mx-auto">
                <div className="flex justify-center gap-4 mb-4">
                  <div>{renderSeat(1)}</div>
                  <div>{renderSeat(2)}</div>
                </div>
                <div className="flex justify-around items-center">
                  <div>{renderSeat(5)}</div>
                  <div className="px-8">
                    {canStartHand && (
                      <button
                        onClick={onStartHand}
                        className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold"
                      >
                        Start Hand
                      </button>
                    )}
                  </div>
                  <div>{renderSeat(3)}</div>
                </div>
                <div className="flex justify-center mt-4">
                  <div>{renderSeat(4)}</div>
                </div>
              </div>
            )
          } else {
            // 6+ players - use grid layout
            const topRowCount = Math.ceil(maxPlayers / 2)
            const bottomRowCount = maxPlayers - topRowCount
            
            return (
              <div className="max-w-5xl mx-auto space-y-4">
                {/* Top row */}
                <div className="flex justify-center gap-4">
                  {seats.slice(0, topRowCount).map(seat => (
                    <div key={seat}>{renderSeat(seat)}</div>
                  ))}
                </div>
                
                {/* Center with button */}
                <div className="flex justify-center">
                  {canStartHand && (
                    <button
                      onClick={onStartHand}
                      className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold"
                    >
                      Start Hand
                    </button>
                  )}
                </div>
                
                {/* Bottom row */}
                <div className="flex justify-center gap-4">
                  {seats.slice(topRowCount).map(seat => (
                    <div key={seat}>{renderSeat(seat)}</div>
                  ))}
                </div>
              </div>
            )
          }
        })()}
        </div>
      </div>

      {/* Action Panel */}
      {currentPlayerData && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-4">Your Turn</h3>
          
          {isMyTurn ? (
            <div className="space-y-4">
              {/* Action Buttons */}
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => setSelectedAction('fold')}
                  className={`btn-fold ${selectedAction === 'fold' ? 'ring-2 ring-red-300' : ''}`}
                >
                  Fold
                </button>
                <button
                  onClick={() => setSelectedAction('check')}
                  className={`btn-call ${selectedAction === 'check' ? 'ring-2 ring-blue-300' : ''}`}
                >
                  Check
                </button>
                <button
                  onClick={() => setSelectedAction('call')}
                  className={`btn-call ${selectedAction === 'call' ? 'ring-2 ring-blue-300' : ''}`}
                >
                  Call
                </button>
                <button
                  onClick={() => setSelectedAction('raise')}
                  className={`btn-raise ${selectedAction === 'raise' ? 'ring-2 ring-green-300' : ''}`}
                >
                  Raise
                </button>
                <button
                  onClick={() => setSelectedAction('allin')}
                  className={`btn-all-in ${selectedAction === 'allin' ? 'ring-2 ring-yellow-300' : ''}`}
                >
                  All In
                </button>
              </div>

              {/* Bet Amount Input */}
              {selectedAction === 'raise' && (
                <div className="flex items-center gap-4">
                  <label htmlFor="betAmount" className="font-semibold">Raise to:</label>
                  <input
                    id="betAmount"
                    type="number"
                    value={betAmount}
                    onChange={(e) => setBetAmount(Number(e.target.value))}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    min="0"
                    max={currentPlayerData.chips}
                  />
                  <span className="text-gray-500">Max: {formatChips(currentPlayerData.chips)}</span>
                </div>
              )}

              {/* Confirm Action */}
              {selectedAction && (
                <button
                  onClick={handleAction}
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold"
                >
                  Confirm {selectedAction.charAt(0).toUpperCase() + selectedAction.slice(1)}
                  {selectedAction === 'raise' && betAmount > 0 ? ` $${betAmount}` : ''}
                </button>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-lg text-gray-600">Waiting for other players...</p>
              {currentPlayer && (
                <p className="text-sm text-gray-500 mt-2">
                  Current player: {players.find(p => p.id === currentPlayer)?.name || 'Unknown'}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Join Seat Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">Join Seat {showJoinModal}</h3>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="buyIn" className="block text-sm font-medium text-gray-700 mb-2">
                  Buy-in Amount
                </label>
                <input
                  id="buyIn"
                  type="number"
                  value={buyIn}
                  onChange={(e) => setBuyIn(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={gameConfig?.minimumBuyIn || 200}
                  max={gameConfig?.maximumBuyIn || 2000}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Range: ${gameConfig?.minimumBuyIn || 200} - ${gameConfig?.maximumBuyIn || 2000}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowJoinModal(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleJoinSeat(showJoinModal)}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Join Seat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}