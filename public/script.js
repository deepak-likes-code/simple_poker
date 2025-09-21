class PokerUI {
    constructor() {
        this.dealButton = document.getElementById('dealButton');
        this.playerCountSelect = document.getElementById('playerCount');
        this.communityCardsContainer = document.getElementById('communityCards');
        this.playersContainer = document.getElementById('playersContainer');
        this.resultsContainer = document.getElementById('results');
        
        this.init();
    }
    
    init() {
        this.dealButton.addEventListener('click', () => this.dealNewHand());
        
        // Deal initial hand
        this.dealNewHand();
    }
    
    async dealNewHand() {
        try {
            this.dealButton.disabled = true;
            this.dealButton.textContent = 'Dealing...';
            
            const playerCount = parseInt(this.playerCountSelect.value);
            const response = await fetch(`/api/deal?players=${playerCount}`);
            
            if (!response.ok) {
                throw new Error('Failed to deal cards');
            }
            
            const data = await response.json();
            this.displayGame(data);
            
        } catch (error) {
            console.error('Error dealing cards:', error);
            this.resultsContainer.innerHTML = `
                <div class="error">
                    <h3>Error</h3>
                    <p>Failed to deal cards. Please try again.</p>
                </div>
            `;
        } finally {
            this.dealButton.disabled = false;
            this.dealButton.textContent = 'Deal New Hand';
        }
    }
    
    displayGame(data) {
        this.displayCommunityCards(data.communityCards);
        this.displayPlayers(data.playerCards, data.results.hands, data.results.winners);
        this.displayResults(data.results);
    }
    
    displayCommunityCards(communityCards) {
        this.communityCardsContainer.innerHTML = '';
        
        communityCards.forEach(card => {
            const cardElement = this.createCardElement(card);
            this.communityCardsContainer.appendChild(cardElement);
        });
    }
    
    displayPlayers(playerCards, hands, winners) {
        this.playersContainer.innerHTML = '';
        const winnerIds = new Set(winners.map(w => w.player));
        
        playerCards.forEach((cards, index) => {
            const playerDiv = document.createElement('div');
            playerDiv.className = `player ${winnerIds.has(index + 1) ? 'winner' : ''}`;
            
            const playerHeader = document.createElement('div');
            playerHeader.className = 'player-header';
            
            const playerName = document.createElement('div');
            playerName.className = 'player-name';
            playerName.textContent = `Player ${index + 1}`;
            
            const playerHand = document.createElement('div');
            playerHand.className = 'player-hand';
            playerHand.textContent = hands[index]?.hand || 'Unknown';
            
            playerHeader.appendChild(playerName);
            playerHeader.appendChild(playerHand);
            
            const playerCardsDiv = document.createElement('div');
            playerCardsDiv.className = 'player-cards';
            
            cards.forEach(card => {
                const cardElement = this.createCardElement(card);
                playerCardsDiv.appendChild(cardElement);
            });
            
            playerDiv.appendChild(playerHeader);
            playerDiv.appendChild(playerCardsDiv);
            this.playersContainer.appendChild(playerDiv);
        });
    }
    
    displayResults(results) {
        const winnersText = results.winners.length === 1 
            ? `Player ${results.winners[0].player} wins!`
            : `Tie between: ${results.winners.map(w => `Player ${w.player}`).join(', ')}`;
            
        this.resultsContainer.innerHTML = `
            <h3>${winnersText}</h3>
            <p><strong>Winning Hand:</strong> ${results.winners[0].hand}</p>
            
            <table class="results-table">
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Player</th>
                        <th>Hand</th>
                        <th>Cards</th>
                    </tr>
                </thead>
                <tbody>
                    ${results.hands.map((hand, index) => {
                        const isWinner = results.winners.some(w => w.player === hand.player);
                        return `
                            <tr class="${isWinner ? 'winner-row' : ''}">
                                <td>${index + 1}</td>
                                <td>Player ${hand.player}</td>
                                <td>${hand.hand}</td>
                                <td>${hand.cards.map(card => this.getCardString(card)).join(', ')}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    }
    
    createCardElement(card) {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'card';
        
        const suitSymbols = {
            0: '♥',  // Hearts
            1: '♦',  // Diamonds  
            2: '♣',  // Clubs
            3: '♠'   // Spades
        };
        
        const valueSymbols = {
            0: 'A',   // Ace
            1: '2',   // Two
            2: '3',   // Three
            3: '4',   // Four
            4: '5',   // Five
            5: '6',   // Six
            6: '7',   // Seven
            7: '8',   // Eight
            8: '9',   // Nine
            9: '10',  // Ten
            10: 'J',  // Jack
            11: 'Q',  // Queen
            12: 'K'   // King
        };
        
        const suitSymbol = suitSymbols[card.suit];
        const valueSymbol = valueSymbols[card.value];
        
        // Add color class for red suits
        if (card.suit === 0 || card.suit === 1) { // Hearts or Diamonds
            cardDiv.classList.add('red');
        } else {
            cardDiv.classList.add('black');
        }
        
        cardDiv.innerHTML = `
            <div class="card-value">${valueSymbol}</div>
            <div class="card-suit">${suitSymbol}</div>
            <div class="card-value" style="transform: rotate(180deg);">${valueSymbol}</div>
        `;
        
        return cardDiv;
    }
    
    getCardString(card) {
        const suitSymbols = {
            0: '♥',  // Hearts
            1: '♦',  // Diamonds  
            2: '♣',  // Clubs
            3: '♠'   // Spades
        };
        
        const valueSymbols = {
            0: 'A',   // Ace
            1: '2',   // Two
            2: '3',   // Three
            3: '4',   // Four
            4: '5',   // Five
            5: '6',   // Six
            6: '7',   // Seven
            7: '8',   // Eight
            8: '9',   // Nine
            9: '10',  // Ten
            10: 'J',  // Jack
            11: 'Q',  // Queen
            12: 'K'   // King
        };
        
        return `${valueSymbols[card.value]}${suitSymbols[card.suit]}`;
    }
}

// Initialize the poker UI when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new PokerUI();
});