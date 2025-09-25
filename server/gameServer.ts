import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { gameRoomManager } from '../src/core/GameRoomManager';
import { PlayerAction, IGameConfig } from '../src/types/game.types';

const app = express();
const server = createServer(app);
const io = new SocketIOServer(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const port = process.env.GAME_PORT || 3001;

// Middleware for CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    } else {
        next();
    }
});

// Middleware for parsing JSON
app.use(express.json());

// Store connected players with room information
const connectedPlayers = new Map<string, {
    socketId: string;
    playerId: string;
    playerName: string;
    roomId: string;
}>();

const socketToPlayer = new Map<string, string>();
const socketToRoom = new Map<string, string>();

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log(`🔌 Player connected: ${socket.id}`);
    
    // Log all events received for debugging
    socket.onAny((eventName, ...args) => {
        console.log(`📨 Event received: ${eventName}`, args);
    });

    // Create a new game room
    socket.on('createGame', (config: IGameConfig) => {
        try {
            console.log('Creating game with config:', config);
            
            const gameConfig: IGameConfig = {
                smallBlind: config.smallBlind || 5,
                bigBlind: config.bigBlind || 10,
                minimumBuyIn: config.minimumBuyIn || 500,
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
            console.log('joinGameByCode event received:', data);
            const { code, playerName } = data;
            console.log(`Player ${playerName} trying to join game ${code}`);
            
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
    socket.on('joinSeat', (data) => {
        try {
            const { name, buyIn, seat } = data;
            const roomId = socketToRoom.get(socket.id);
            
            console.log(`${name} trying to join seat ${seat} with buy-in ${buyIn} in room ${roomId}`);
            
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

            // Prevent joining during active hands
            const isHandActive = gameState.currentPhase !== 'WAITING' && gameState.currentPhase !== 'HAND_COMPLETE';
            if (isHandActive) {
                socket.emit('error', { message: 'Cannot join seat while hand is in progress' });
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
            socket.emit('seatJoined', { 
                playerId: newPlayer.id,
                playerName: name,
                seat: seat,
                chips: buyIn
            });

            // Broadcast to room that someone joined
            socket.to(roomId).emit('playerJoined', { 
                playerId: newPlayer.id,
                playerName: name,
                seat: seat,
                chips: buyIn
            });

            // Send current game state to all players in room
            broadcastGameState(roomId);

            console.log(`✅ ${name} joined seat ${seat} in room ${room.code}`);

        } catch (error) {
            console.error('Error joining seat:', error);
            socket.emit('error', { message: 'Failed to join seat' });
        }
    });

    socket.on('playerAction', (data) => {
        try {
            const { action, amount } = data;
            const playerId = socketToPlayer.get(socket.id);
            
            if (!playerId) {
                socket.emit('error', { message: 'Player ID not found' });
                return;
            }
            
            const playerData = connectedPlayers.get(playerId);
            
            console.log(`Player action: ${action} ${amount ? 'for $' + amount : ''} from ${playerData?.playerName}`);
            
            if (!playerData) {
                socket.emit('error', { message: 'Player not found' });
                return;
            }

            const room = gameRoomManager.getRoomById(playerData.roomId);
            if (!room) {
                socket.emit('error', { message: 'Room not found' });
                return;
            }

            // Convert string action to PlayerAction enum
            let playerAction: PlayerAction;
            switch (action.toLowerCase()) {
                case 'check':
                    playerAction = PlayerAction.Check;
                    break;
                case 'call':
                    playerAction = PlayerAction.Call;
                    break;
                case 'raise':
                    playerAction = PlayerAction.Raise;
                    break;
                case 'fold':
                    playerAction = PlayerAction.Fold;
                    break;
                case 'allin':
                case 'all_in':
                    playerAction = PlayerAction.AllIn;
                    break;
                default:
                    socket.emit('error', { message: 'Invalid action type: ' + action });
                    return;
            }

            // Process the action
            const result = room.gameManager.processPlayerAction(playerId, playerAction, amount);
            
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
                
                console.log(`✅ ${playerData.playerName} performed action: ${action}`);
            } else {
                console.log(`❌ ${playerData.playerName} action failed: ${result.error}`);
            }

        } catch (error) {
            console.error('Error processing player action:', error);
            socket.emit('error', { message: 'Failed to process action' });
        }
    });

    socket.on('startHand', () => {
        try {
            const playerId = socketToPlayer.get(socket.id);
            if (!playerId) return;

            const playerData = connectedPlayers.get(playerId);
            if (!playerData) return;

            const room = gameRoomManager.getRoomById(playerData.roomId);
            if (!room) return;

            const success = room.gameManager.startNewHand();
            if (success) {
                gameRoomManager.updateRoomActivity(playerData.roomId);
                io.to(playerData.roomId).emit('handStarted');
                broadcastGameState(playerData.roomId);
                console.log(`🎲 New hand started in room ${room.code}`);
            } else {
                socket.emit('error', { message: 'Cannot start hand - need at least 2 players' });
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

            console.log(`👋 ${playerData.playerName} left room ${room.code}`);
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
        console.log('📤 Broadcasting game state:', {
            currentPlayer: gameInfo.currentPlayer,
            currentPhase: gameInfo.currentPhase,
            totalPot: gameInfo.totalPot,
            players: gameInfo.players.map((p: any) => ({ id: p.id, name: p.name }))
        });
        io.to(roomId).emit('gameState', gameInfo);
    }
}

// API endpoints
app.post('/api/games/create', (req, res) => {
    try {
        const { smallBlind, bigBlind, minimumBuyIn, maximumBuyIn, maxPlayers } = req.body;

        const gameConfig: IGameConfig = {
            smallBlind: Number(smallBlind) || 5,
            bigBlind: Number(bigBlind) || 10,
            minimumBuyIn: Number(minimumBuyIn) || 500,
            maximumBuyIn: Number(maximumBuyIn) || 2000,
            maxPlayers: Number(maxPlayers) || 6,
            autoMoveButton: true,
            allowStraddle: false,
        };

        const room = gameRoomManager.createRoom(gameConfig);

        res.status(201).json({
            success: true,
            room: {
                id: room.id,
                code: room.code,
                config: room.config,
                createdAt: room.createdAt,
                playerCount: room.playerCount,
                status: room.status
            }
        });

    } catch (error) {
        console.error('Error creating game:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/games/:code', (req, res) => {
    try {
        const { code } = req.params;
        const room = gameRoomManager.getRoomByCode(code);
        
        if (!room) {
            res.status(404).json({ error: 'Game not found' });
            return;
        }

        const gameInfo = room.gameManager.getGameInfo();
        
        res.json({
            success: true,
            room: {
                id: room.id,
                code: room.code,
                config: room.config,
                createdAt: room.createdAt,
                playerCount: room.playerCount,
                status: room.status
            },
            gameState: gameInfo
        });

    } catch (error) {
        console.error('Error fetching room:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

server.listen(port, () => {
    console.log(`🃏 Poker Game Server running at http://localhost:${port}`);
    console.log(`🎮 Ready to host poker games!`);
});

export default app;