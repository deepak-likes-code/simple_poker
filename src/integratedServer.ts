import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
const next = require('next');
import { gameRoomManager } from './core/GameRoomManager';
import { PlayerAction, IGameConfig } from './types/game.types';

const dev = process.env.NODE_ENV !== 'production';
const nextApp = next({ dev });
const nextHandler = nextApp.getRequestHandler();

const port = process.env.PORT || 3000;

// Store connected players with room information
const connectedPlayers = new Map<string, {
    socketId: string;
    playerId: string;
    playerName: string;
    roomId: string;
}>();

const socketToPlayer = new Map<string, string>();
const socketToRoom = new Map<string, string>();

nextApp.prepare().then(() => {
    const app = express();
    const server = createServer(app);
    const io = new SocketIOServer(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    // Middleware for parsing JSON
    app.use(express.json());

    // Socket.IO connection handling
    io.on('connection', (socket) => {
        console.log(`🔌 Player connected: ${socket.id}`);

        // Create a new game room
        socket.on('createGame', (config: IGameConfig) => {
            try {
                // Validate config
                if (!config.smallBlind || !config.bigBlind || !config.minimumBuyIn || !config.maximumBuyIn) {
                    socket.emit('error', { message: 'Invalid game configuration' });
                    return;
                }

                // Set defaults
                const gameConfig: IGameConfig = {
                    smallBlind: config.smallBlind || 5,
                    bigBlind: config.bigBlind || 10,
                    minimumBuyIn: config.minimumBuyIn || 200,
                    maximumBuyIn: config.maximumBuyIn || 2000,
                    maxPlayers: config.maxPlayers || 6,
                    autoMoveButton: config.autoMoveButton ?? true,
                    allowStraddle: config.allowStraddle ?? false,
                };

                const room = gameRoomManager.createRoom(gameConfig);
                
                socket.emit('gameCreated', {
                    id: room.id,
                    code: room.code,
                    config: room.config,
                    createdAt: room.createdAt,
                    playerCount: 0,
                    status: 'waiting'
                });

                console.log(`🎮 Game created: ${room.code} by ${socket.id}`);

            } catch (error) {
                console.error('Error creating game:', error);
                socket.emit('error', { message: 'Failed to create game' });
            }
        });

        // Join game by code
        socket.on('joinGameByCode', (data) => {
            try {
                const { code, playerName } = data;
                
                if (!code || !playerName) {
                    socket.emit('error', { message: 'Game code and player name are required' });
                    return;
                }

                const room = gameRoomManager.getRoomByCode(code);
                if (!room) {
                    socket.emit('error', { message: 'Game not found' });
                    return;
                }

                // Join the socket.io room
                socket.join(room.id);
                socketToRoom.set(socket.id, room.id);

                socket.emit('gameJoined', { 
                    success: true, 
                    roomId: room.id,
                    code: room.code,
                    config: room.config
                });

                // Send current game state
                const gameInfo = room.gameManager.getGameInfo();
                socket.emit('gameState', gameInfo);

                console.log(`👥 ${playerName} joined room ${room.code}`);

            } catch (error) {
                console.error('Error joining game by code:', error);
                socket.emit('error', { message: 'Failed to join game' });
            }
        });

        // Join game at specific seat (after joining by code)
        socket.on('joinGame', (data) => {
            try {
                const { name, buyIn, seat } = data;
                const roomId = socketToRoom.get(socket.id);
                
                if (!roomId) {
                    socket.emit('error', { message: 'Must join a room first' });
                    return;
                }

                const room = gameRoomManager.getRoomById(roomId);
                if (!room) {
                    socket.emit('error', { message: 'Room not found' });
                    return;
                }

                // Validate input
                if (!name || !buyIn || !seat) {
                    socket.emit('error', { message: 'Invalid join data' });
                    return;
                }

                if (buyIn < room.config.minimumBuyIn || buyIn > room.config.maximumBuyIn) {
                    socket.emit('error', { 
                        message: `Buy-in must be between $${room.config.minimumBuyIn} and $${room.config.maximumBuyIn}` 
                    });
                    return;
                }

                // Check if seat is already taken
                const gameState = room.gameManager.getGameState();
                const seatTaken = gameState.players.some(p => p.seatNumber === seat);
                if (seatTaken) {
                    socket.emit('error', { message: 'Seat already taken' });
                    return;
                }

                // Add player to game
                const success = room.gameManager.addPlayer(name, buyIn, seat);
                if (!success) {
                    socket.emit('error', { message: 'Could not join game' });
                    return;
                }

                // Find the player that was just added
                const updatedState = room.gameManager.getGameState();
                const newPlayer = updatedState.players.find(p => p.name === name && p.seatNumber === seat);
                
                if (!newPlayer) {
                    socket.emit('error', { message: 'Player not found after joining' });
                    return;
                }

                // Store player connection
                connectedPlayers.set(newPlayer.id, {
                    socketId: socket.id,
                    playerId: newPlayer.id,
                    playerName: name,
                    roomId: roomId
                });
                socketToPlayer.set(socket.id, newPlayer.id);

                // Update room player count
                gameRoomManager.updateRoomPlayerCount(roomId, updatedState.players.length);

                // Notify player they joined successfully
                socket.emit('playerJoined', { 
                    playerId: newPlayer.id,
                    playerName: name 
                });

                // Broadcast to room that someone joined
                socket.to(roomId).emit('playerJoined', { 
                    playerId: newPlayer.id,
                    playerName: name 
                });

                // Send current game state to all players in room
                broadcastGameState(roomId);

                console.log(`${name} joined the game at seat ${seat} in room ${room.code}`);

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

                const room = gameRoomManager.getRoomById(playerData.roomId);
                if (!room) {
                    socket.emit('error', { message: 'Room not found' });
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
                const result = await room.gameManager.processPlayerAction(playerId, playerAction, amount);
                
                // Update room activity
                gameRoomManager.updateRoomActivity(playerData.roomId);
                
                // Send result back to player
                socket.emit('actionResult', result);
                
                if (result.success) {
                    // Broadcast updated game state to room
                    broadcastGameState(playerData.roomId);
                    
                    // Check if hand is complete
                    const gameState = room.gameManager.getGameState();
                    if (gameState.currentPhase === 'HAND_COMPLETE') {
                        const winners = room.gameManager.getWinners();
                        if (winners) {
                            io.to(playerData.roomId).emit('handComplete', winners);
                        }
                    }
                    
                    console.log(`${playerData.playerName} performed action: ${action} in room ${room.code}`);
                } else {
                    console.log(`${playerData.playerName} action failed: ${result.error} in room ${room.code}`);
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

                const playerData = connectedPlayers.get(playerId);
                if (!playerData) return;

                const room = gameRoomManager.getRoomById(playerData.roomId);
                if (!room) return;

                const success = await room.gameManager.startNewHand();
                if (success) {
                    gameRoomManager.updateRoomActivity(playerData.roomId);
                    io.to(playerData.roomId).emit('handStarted');
                    broadcastGameState(playerData.roomId);
                    console.log(`New hand started in room ${room.code}`);
                } else {
                    socket.emit('error', { message: 'Cannot start hand - not enough players' });
                }

            } catch (error) {
                console.error('Error starting hand:', error);
                socket.emit('error', { message: 'Failed to start hand' });
            }
        });

        socket.on('disconnect', () => {
            console.log(`🔌 Player disconnected: ${socket.id}`);
            handlePlayerDisconnect(socket.id);
        });
    });

    function handlePlayerDisconnect(socketId: string) {
        const playerId = socketToPlayer.get(socketId);
        if (!playerId) return;

        const playerData = connectedPlayers.get(playerId);
        if (playerData) {
            const room = gameRoomManager.getRoomById(playerData.roomId);
            if (room) {
                // Remove player from game
                room.gameManager.removePlayer(playerId);
                
                // Update room player count
                const gameState = room.gameManager.getGameState();
                gameRoomManager.updateRoomPlayerCount(playerData.roomId, gameState.players.length);

                // Notify other players in the room
                io.to(playerData.roomId).emit('playerLeft', { 
                    playerId: playerId,
                    playerName: playerData.playerName 
                });

                // Broadcast updated game state to room
                broadcastGameState(playerData.roomId);

                console.log(`${playerData.playerName} left room ${room.code}`);
            }
            
            // Clean up connections
            connectedPlayers.delete(playerId);
        }
        
        socketToPlayer.delete(socketId);
        socketToRoom.delete(socketId);
    }

    function broadcastGameState(roomId: string) {
        const room = gameRoomManager.getRoomById(roomId);
        if (room) {
            const gameInfo = room.gameManager.getGameInfo();
            io.to(roomId).emit('gameState', gameInfo);
        }
    }

    // API endpoint for room status
    app.get('/api/room/:code/status', (req, res) => {
        const { code } = req.params;
        const room = gameRoomManager.getRoomByCode(code);
        
        if (!room) {
            res.status(404).json({ error: 'Room not found' });
            return;
        }

        const gameInfo = room.gameManager.getGameInfo();
        res.json({
            ...gameInfo,
            roomInfo: {
                id: room.id,
                code: room.code,
                config: room.config,
                createdAt: room.createdAt,
                playerCount: room.playerCount,
                status: room.status
            }
        });
    });

    // Handle all other routes with Next.js
    app.all('*', (req, res) => {
        return nextHandler(req, res);
    });

    server.listen(port, () => {
        console.log(`🃏 Texas Hold'em Poker Server running at http://localhost:${port}`);
        console.log(`🎮 Multi-room poker with Next.js frontend!`);
        console.log(`📊 Server stats available at http://localhost:${port}/api/stats`);
        console.log(`🚀 Ready to accept players!`);
    });
});

export default nextApp;