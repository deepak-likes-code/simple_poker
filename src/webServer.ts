import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import { GameManager } from './core/GameManager';
import { PlayerAction } from './types/game.types';

const app = express();
const server = createServer(app);
const io = new SocketIOServer(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const port = process.env.PORT || 3000;

// Middleware for parsing JSON
app.use(express.json());

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, '../public')));

// Create a single game instance (can be extended to support multiple tables)
const pokerGame = new GameManager({
    smallBlind: 5,
    bigBlind: 10,
    minimumBuyIn: 200,
    maximumBuyIn: 2000,
    maxPlayers: 6,
    autoMoveButton: true,
    allowStraddle: false,
});

// Store connected players
const connectedPlayers = new Map<string, {
    socketId: string;
    playerId: string;
    playerName: string;
}>();

const socketToPlayer = new Map<string, string>();

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log(`Player connected: ${socket.id}`);

    socket.on('joinGame', (data) => {
        try {
            const { name, buyIn, seat } = data;
            
            // Validate input
            if (!name || !buyIn || !seat) {
                socket.emit('error', { message: 'Invalid join data' });
                return;
            }

            if (buyIn < 200 || buyIn > 2000) {
                socket.emit('error', { message: 'Buy-in must be between $200 and $2000' });
                return;
            }

            // Check if seat is already taken
            const gameState = pokerGame.getGameState();
            const seatTaken = gameState.players.some(p => p.seatNumber === seat);
            if (seatTaken) {
                socket.emit('error', { message: 'Seat already taken' });
                return;
            }

            // Add player to game
            const success = pokerGame.addPlayer(name, buyIn, seat);
            if (!success) {
                socket.emit('error', { message: 'Could not join game' });
                return;
            }

            // Find the player that was just added
            const updatedState = pokerGame.getGameState();
            const newPlayer = updatedState.players.find(p => p.name === name && p.seatNumber === seat);
            
            if (!newPlayer) {
                socket.emit('error', { message: 'Player not found after joining' });
                return;
            }

            // Store player connection
            connectedPlayers.set(newPlayer.id, {
                socketId: socket.id,
                playerId: newPlayer.id,
                playerName: name
            });
            socketToPlayer.set(socket.id, newPlayer.id);

            // Notify player they joined successfully
            socket.emit('playerJoined', { 
                playerId: newPlayer.id,
                playerName: name 
            });

            // Broadcast to all players that someone joined
            socket.broadcast.emit('playerJoined', { 
                playerId: newPlayer.id,
                playerName: name 
            });

            // Send current game state to all players
            broadcastGameState();

            console.log(`${name} joined the game at seat ${seat}`);

        } catch (error) {
            console.error('Error joining game:', error);
            socket.emit('error', { message: 'Failed to join game' });
        }
    });

    socket.on('leaveGame', () => {
        handlePlayerDisconnect(socket.id);
    });

    socket.on('playerAction', async (data) => {
        try {
            const { playerId, action, amount } = data;
            const playerData = connectedPlayers.get(playerId);
            
            if (!playerData || playerData.socketId !== socket.id) {
                socket.emit('error', { message: 'Invalid player action' });
                return;
            }

            // Convert string action to PlayerAction enum
            let playerAction: PlayerAction;
            switch (action) {
                case 'CHECK':
                    playerAction = PlayerAction.Check;
                    break;
                case 'CALL':
                    playerAction = PlayerAction.Call;
                    break;
                case 'RAISE':
                    playerAction = PlayerAction.Raise;
                    break;
                case 'FOLD':
                    playerAction = PlayerAction.Fold;
                    break;
                case 'ALL_IN':
                    playerAction = PlayerAction.AllIn;
                    break;
                default:
                    socket.emit('error', { message: 'Invalid action type' });
                    return;
            }

            // Process the action
            const result = await pokerGame.processPlayerAction(playerId, playerAction, amount);
            
            // Send result back to player
            socket.emit('actionResult', result);
            
            if (result.success) {
                // Broadcast updated game state
                broadcastGameState();
                
                // Check if hand is complete
                const gameState = pokerGame.getGameState();
                if (gameState.currentPhase === 'HAND_COMPLETE') {
                    const winners = pokerGame.getWinners();
                    if (winners) {
                        io.emit('handComplete', winners);
                    }
                }
                
                console.log(`${playerData.playerName} performed action: ${action}`);
            } else {
                console.log(`${playerData.playerName} action failed: ${result.error}`);
            }

        } catch (error) {
            console.error('Error processing player action:', error);
            socket.emit('error', { message: 'Failed to process action' });
        }
    });

    socket.on('startHand', async () => {
        try {
            const playerId = socketToPlayer.get(socket.id);
            if (!playerId) return;

            const success = await pokerGame.startNewHand();
            if (success) {
                io.emit('handStarted');
                broadcastGameState();
                console.log('New hand started');
            } else {
                socket.emit('error', { message: 'Cannot start hand - not enough players' });
            }

        } catch (error) {
            console.error('Error starting hand:', error);
            socket.emit('error', { message: 'Failed to start hand' });
        }
    });

    socket.on('disconnect', () => {
        console.log(`Player disconnected: ${socket.id}`);
        handlePlayerDisconnect(socket.id);
    });
});

function handlePlayerDisconnect(socketId: string) {
    const playerId = socketToPlayer.get(socketId);
    if (!playerId) return;

    const playerData = connectedPlayers.get(playerId);
    if (playerData) {
        // Remove player from game
        pokerGame.removePlayer(playerId);
        
        // Clean up connections
        connectedPlayers.delete(playerId);
        socketToPlayer.delete(socketId);

        // Notify other players
        io.emit('playerLeft', { 
            playerId: playerId,
            playerName: playerData.playerName 
        });

        // Broadcast updated game state
        broadcastGameState();

        console.log(`${playerData.playerName} left the game`);
    }
}

function broadcastGameState() {
    const gameInfo = pokerGame.getGameInfo();
    io.emit('gameState', gameInfo);
}

// API endpoint for game status (optional, for debugging)
app.get('/api/game-status', (req, res) => {
    const gameInfo = pokerGame.getGameInfo();
    res.json({
        ...gameInfo,
        connectedPlayers: Array.from(connectedPlayers.values()).map(p => ({
            playerId: p.playerId,
            playerName: p.playerName
        }))
    });
});

// Serve the main page for any route
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

server.listen(port, () => {
    console.log(`🃏 Texas Hold'em Poker Server running at http://localhost:${port}`);
    console.log(`🎮 Open your browser and start playing!`);
    console.log(`📊 Game status available at http://localhost:${port}/api/game-status`);
});

export default app;