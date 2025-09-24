class PokerGameClient {
    constructor() {
        this.socket = null;
        this.playerId = null;
        this.playerName = null;
        this.gameState = null;
        this.currentBet = 0;
        this.betAmount = 0;
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Login form
        document.getElementById('join-game').addEventListener('click', () => this.joinGame());
        document.getElementById('leave-game').addEventListener('click', () => this.leaveGame());
        
        // Action buttons
        document.getElementById('fold-btn').addEventListener('click', () => this.performAction('FOLD'));
        document.getElementById('check-call-btn').addEventListener('click', () => this.performAction('CHECK_CALL'));
        document.getElementById('raise-btn').addEventListener('click', () => this.performAction('RAISE'));
        document.getElementById('all-in-btn').addEventListener('click', () => this.performAction('ALL_IN'));
        document.getElementById('start-hand-btn').addEventListener('click', () => this.startNewHand());
        
        // Bet slider
        const betSlider = document.getElementById('bet-slider');
        betSlider.addEventListener('input', (e) => {
            this.betAmount = parseInt(e.target.value);
            document.getElementById('bet-amount').textContent = `$${this.betAmount}`;
        });
        
        // Enter key on name input
        document.getElementById('player-name').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.joinGame();
        });
    }

    connectToServer() {
        if (this.socket) return;
        
        this.socket = io();
        
        this.socket.on('connect', () => {
            console.log('Connected to server');
        });
        
        this.socket.on('disconnect', () => {
            console.log('Disconnected from server');
            this.showToast('Connection lost', 'error');
        });
        
        this.socket.on('gameState', (state) => {
            this.updateGameState(state);
        });
        
        this.socket.on('playerJoined', (data) => {
            this.playerId = data.playerId;
            this.showToast(`Joined as ${this.playerName}`, 'success');
            this.showGameScreen();
        });
        
        this.socket.on('playerLeft', (data) => {
            this.showToast(`${data.playerName} left the game`, 'info');
        });
        
        this.socket.on('actionResult', (result) => {
            if (!result.success) {
                this.showToast(result.error, 'error');
            }
        });
        
        this.socket.on('handStarted', () => {
            this.showToast('New hand started!', 'info');
            this.clearCommunityCards();
        });
        
        this.socket.on('handComplete', (winners) => {
            this.displayWinners(winners);
        });
        
        this.socket.on('error', (error) => {
            this.showToast(error.message, 'error');
        });
    }

    joinGame() {
        const name = document.getElementById('player-name').value.trim();
        const buyIn = parseInt(document.getElementById('buy-in').value);
        const seat = parseInt(document.getElementById('seat-selection').value);
        
        if (!name) {
            this.showToast('Please enter your name', 'error');
            return;
        }
        
        if (!seat) {
            this.showToast('Please select a seat', 'error');
            return;
        }
        
        if (buyIn < 200 || buyIn > 2000) {
            this.showToast('Buy-in must be between $200 and $2000', 'error');
            return;
        }
        
        this.playerName = name;
        this.connectToServer();
        
        this.socket.emit('joinGame', {
            name: name,
            buyIn: buyIn,
            seat: seat
        });
    }

    leaveGame() {
        if (this.socket) {
            this.socket.emit('leaveGame');
            this.socket.disconnect();
            this.socket = null;
        }
        
        this.playerId = null;
        this.playerName = null;
        this.gameState = null;
        this.showLoginScreen();
    }

    performAction(actionType) {
        if (!this.socket || !this.playerId) return;
        
        let action, amount;
        
        switch (actionType) {
            case 'FOLD':
                action = 'FOLD';
                break;
            case 'CHECK_CALL':
                action = this.currentBet === 0 ? 'CHECK' : 'CALL';
                break;
            case 'RAISE':
                action = 'RAISE';
                amount = this.betAmount;
                break;
            case 'ALL_IN':
                action = 'ALL_IN';
                break;
        }
        
        this.socket.emit('playerAction', {
            playerId: this.playerId,
            action: action,
            amount: amount
        });
    }

    startNewHand() {
        if (!this.socket) return;
        this.socket.emit('startHand');
    }

    updateGameState(state) {
        this.gameState = state;
        this.updateDisplay();
    }

    updateDisplay() {
        if (!this.gameState) return;
        
        // Update header info
        document.getElementById('hand-number').textContent = `Hand #${this.gameState.handNumber}`;
        document.getElementById('game-phase').textContent = this.formatPhase(this.gameState.currentPhase);
        document.getElementById('total-pot').textContent = this.formatChips(this.gameState.totalPot || 0);
        document.getElementById('pot-display').textContent = this.formatChips(this.gameState.totalPot || 0);
        
        // Update community cards
        this.updateCommunityCards();
        
        // Update players
        this.updatePlayers();
        
        // Update action panel
        this.updateActionPanel();
        
        // Show/hide start hand button
        const startHandBtn = document.getElementById('start-hand-btn');
        if (this.gameState.currentPhase === 'WAITING' || this.gameState.currentPhase === 'HAND_COMPLETE') {
            startHandBtn.classList.remove('hidden');
        } else {
            startHandBtn.classList.add('hidden');
        }
    }

    updateCommunityCards() {
        const cards = this.gameState.communityCards || [];
        const cardElements = ['flop-1', 'flop-2', 'flop-3', 'turn', 'river'];
        
        cardElements.forEach((elementId, index) => {
            const element = document.getElementById(elementId);
            
            if (cards[index]) {
                element.classList.remove('hidden');
                element.textContent = this.formatCard(cards[index]);
                element.className = `card ${this.getCardColor(cards[index])}`;
            } else {
                element.classList.add('hidden');
                element.textContent = '';
                element.className = 'card hidden';
            }
        });
    }

    updatePlayers() {
        const players = this.gameState.players || [];
        
        // Clear all seats
        for (let i = 1; i <= 6; i++) {
            const seat = document.getElementById(`seat-${i}`);
            seat.classList.remove('occupied', 'active', 'current-player');
            
            const nameEl = seat.querySelector('.player-name');
            const chipsEl = seat.querySelector('.player-chips');
            const betEl = seat.querySelector('.player-bet');
            const statusEl = seat.querySelector('.player-status');
            const cardElements = seat.querySelectorAll('.player-cards .card');
            
            nameEl.textContent = '';
            chipsEl.textContent = '';
            betEl.textContent = '';
            statusEl.textContent = '';
            statusEl.className = 'player-status';
            
            cardElements.forEach(card => {
                card.textContent = '';
                card.className = 'card hidden';
            });
        }
        
        // Update occupied seats
        players.forEach(player => {
            const seat = document.getElementById(`seat-${player.seatNumber}`);
            if (!seat) return;
            
            seat.classList.add('occupied');
            if (player.isActive) seat.classList.add('active');
            if (player.id === this.gameState.currentPlayer) seat.classList.add('current-player');
            
            const nameEl = seat.querySelector('.player-name');
            const chipsEl = seat.querySelector('.player-chips');
            const betEl = seat.querySelector('.player-bet');
            const statusEl = seat.querySelector('.player-status');
            const cardElements = seat.querySelectorAll('.player-cards .card');
            
            // Player info
            let displayName = player.name;
            if (player.isDealer) displayName += ' (D)';
            if (player.isSmallBlind) displayName += ' (SB)';
            if (player.isBigBlind) displayName += ' (BB)';
            
            nameEl.textContent = displayName;
            chipsEl.textContent = this.formatChips(player.chips);
            
            if (player.currentBet > 0) {
                betEl.textContent = `Bet: ${this.formatChips(player.currentBet)}`;
            }
            
            // Player status
            statusEl.textContent = this.formatStatus(player.status);
            statusEl.className = `player-status ${player.status.toLowerCase().replace('_', '-')}`;
            
            // Player cards
            if (player.cards && player.cards.length > 0) {
                cardElements.forEach((cardEl, index) => {
                    if (player.cards[index]) {
                        cardEl.classList.remove('hidden');
                        
                        if (player.id === this.playerId) {
                            // Show own cards
                            cardEl.textContent = this.formatCard(player.cards[index]);
                            cardEl.className = `card ${this.getCardColor(player.cards[index])}`;
                        } else {
                            // Hide other players' cards
                            cardEl.className = 'card hidden';
                            cardEl.textContent = '';
                        }
                    }
                });
            }
        });
    }

    updateActionPanel() {
        const currentPlayer = this.gameState.players?.find(p => p.id === this.playerId);
        const isMyTurn = this.gameState.currentPlayer === this.playerId;
        const canAct = currentPlayer && currentPlayer.status === 'ACTIVE' && isMyTurn;
        
        // Enable/disable action buttons
        const buttons = document.querySelectorAll('.action-buttons .btn');
        buttons.forEach(btn => btn.disabled = !canAct);
        
        if (canAct && currentPlayer) {
            // Update current bet for calculations
            this.currentBet = this.gameState.currentBettingRound?.currentBet || 0;
            
            // Update check/call button text
            const checkCallBtn = document.getElementById('check-call-btn');
            if (this.currentBet === currentPlayer.currentBet) {
                checkCallBtn.textContent = 'Check';
            } else {
                const callAmount = this.currentBet - currentPlayer.currentBet;
                checkCallBtn.textContent = `Call $${callAmount}`;
            }
            
            // Update bet slider range
            const betSlider = document.getElementById('bet-slider');
            const minRaise = this.currentBet + (this.gameState.currentBettingRound?.minimumRaise || 10);
            const maxRaise = currentPlayer.chips + currentPlayer.currentBet;
            
            betSlider.min = minRaise;
            betSlider.max = maxRaise;
            betSlider.value = Math.max(minRaise, this.betAmount);
            this.betAmount = parseInt(betSlider.value);
            document.getElementById('bet-amount').textContent = `$${this.betAmount}`;
        }
    }

    clearCommunityCards() {
        const cardElements = ['flop-1', 'flop-2', 'flop-3', 'turn', 'river'];
        cardElements.forEach(elementId => {
            const element = document.getElementById(elementId);
            element.classList.add('hidden');
            element.textContent = '';
        });
    }

    displayWinners(winners) {
        let message = 'Hand Complete!\n\n';
        winners.forEach(winner => {
            const player = this.gameState.players?.find(p => p.id === winner.playerId);
            if (player) {
                message += `${player.name} wins ${this.formatChips(winner.amount)} with ${winner.handRank}\n`;
            }
        });
        
        this.addLogEntry(message, 'winner');
        this.showToast('Hand complete! Check results in log.', 'info');
    }

    formatCard(card) {
        const suits = ['♠', '♣', '♦', '♥'];
        const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        
        return `${values[card.value]}${suits[card.suit]}`;
    }

    getCardColor(card) {
        return (card.suit === 0 || card.suit === 3) ? 'black' : 'red'; // Spades/Clubs = black, Diamonds/Hearts = red
    }

    formatChips(amount) {
        return `$${amount.toLocaleString()}`;
    }

    formatPhase(phase) {
        const phases = {
            'WAITING': 'Waiting for players',
            'PRE_FLOP': 'Pre-Flop',
            'FLOP': 'Flop',
            'TURN': 'Turn',
            'RIVER': 'River',
            'SHOWDOWN': 'Showdown',
            'HAND_COMPLETE': 'Hand Complete'
        };
        
        return phases[phase] || phase;
    }

    formatStatus(status) {
        const statuses = {
            'ACTIVE': 'Active',
            'FOLDED': 'Folded',
            'ALL_IN': 'All-In',
            'SITTING_OUT': 'Sitting Out',
            'ELIMINATED': 'Eliminated'
        };
        
        return statuses[status] || status;
    }

    addLogEntry(message, type = 'info') {
        const logContent = document.getElementById('log-content');
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        
        logContent.appendChild(entry);
        logContent.scrollTop = logContent.scrollHeight;
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        container.appendChild(toast);
        
        // Show toast
        setTimeout(() => toast.classList.add('show'), 100);
        
        // Hide and remove toast
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => container.removeChild(toast), 300);
        }, 3000);
    }

    showLoginScreen() {
        document.getElementById('login-screen').classList.remove('hidden');
        document.getElementById('game-screen').classList.add('hidden');
    }

    showGameScreen() {
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('game-screen').classList.remove('hidden');
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.pokerGame = new PokerGameClient();
});