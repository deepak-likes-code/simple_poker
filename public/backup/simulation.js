class PokerSimulation {
    constructor() {
        this.runSimulationBtn = document.getElementById('runSimulation');
        this.analyzeHandBtn = document.getElementById('analyzeHand');
        this.progressSection = document.getElementById('progressSection');
        this.progressFill = document.getElementById('progressFill');
        this.progressPercent = document.getElementById('progressPercent');
        this.progressDetails = document.getElementById('progressDetails');
        this.resultsContainer = document.getElementById('simulationResults');
        
        this.currentSimulationId = null;
        this.progressInterval = null;
        
        this.init();
    }
    
    init() {
        this.runSimulationBtn.addEventListener('click', () => this.runGeneralSimulation());
        this.analyzeHandBtn.addEventListener('click', () => this.analyzeStartingHand());
        
        // Preset hand buttons
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectPresetHand(e.target.dataset.cards));
        });
    }
    
    async runGeneralSimulation() {
        try {
            const players = parseInt(document.getElementById('simPlayers').value);
            const iterations = parseInt(document.getElementById('simIterations').value);
            
            this.showProgress();
            this.runSimulationBtn.disabled = true;
            this.runSimulationBtn.textContent = 'Running...';
            
            const response = await fetch('/api/simulate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ players, iterations })
            });
            
            if (!response.ok) {
                throw new Error('Simulation failed');
            }
            
            const data = await response.json();
            
            // If we get results immediately (small simulation)
            if (data.totalGames) {
                this.hideProgress();
                this.displayGeneralResults(data);
            } else if (data.simulationId) {
                // Start polling for progress
                this.currentSimulationId = data.simulationId;
                this.startProgressPolling();
            }
            
        } catch (error) {
            console.error('Error running simulation:', error);
            this.showError('Failed to run simulation. Please try again.');
        } finally {
            this.runSimulationBtn.disabled = false;
            this.runSimulationBtn.textContent = 'Run Simulation';
        }
    }
    
    async analyzeStartingHand() {
        try {
            const players = parseInt(document.getElementById('handPlayers').value);
            const iterations = parseInt(document.getElementById('handIterations').value);
            
            const card1 = {
                value: parseInt(document.getElementById('card1Value').value),
                suit: parseInt(document.getElementById('card1Suit').value)
            };
            
            const card2 = {
                value: parseInt(document.getElementById('card2Value').value),
                suit: parseInt(document.getElementById('card2Suit').value)
            };
            
            // Validate that cards are different
            if (card1.value === card2.value && card1.suit === card2.suit) {
                this.showError('Please select two different cards.');
                return;
            }
            
            this.showProgress();
            this.analyzeHandBtn.disabled = true;
            this.analyzeHandBtn.textContent = 'Analyzing...';
            
            const response = await fetch('/api/simulate/cards', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    cards: [card1, card2],
                    players,
                    iterations
                })
            });
            
            if (!response.ok) {
                throw new Error('Hand analysis failed');
            }
            
            const data = await response.json();
            this.hideProgress();
            this.displayHandAnalysis(data);
            
        } catch (error) {
            console.error('Error analyzing hand:', error);
            this.showError('Failed to analyze hand. Please try again.');
        } finally {
            this.analyzeHandBtn.disabled = false;
            this.analyzeHandBtn.textContent = 'Analyze Hand';
            this.hideProgress();
        }
    }
    
    selectPresetHand(cardsJson) {
        const cards = JSON.parse(cardsJson);
        
        document.getElementById('card1Value').value = cards[0].value;
        document.getElementById('card1Suit').value = cards[0].suit;
        document.getElementById('card2Value').value = cards[1].value;
        document.getElementById('card2Suit').value = cards[1].suit;
    }
    
    startProgressPolling() {
        this.progressInterval = setInterval(async () => {
            try {
                const response = await fetch(`/api/simulate/progress/${this.currentSimulationId}`);
                const progress = await response.json();
                
                this.updateProgress(progress.percentage, progress.completed, progress.total);
                
                if (progress.isComplete && progress.currentResults) {
                    clearInterval(this.progressInterval);
                    this.hideProgress();
                    this.displayGeneralResults(progress.currentResults);
                }
                
            } catch (error) {
                console.error('Error checking progress:', error);
                clearInterval(this.progressInterval);
                this.hideProgress();
                this.showError('Lost connection to simulation. Please try again.');
            }
        }, 1000);
    }
    
    showProgress() {
        this.progressSection.style.display = 'block';
        this.updateProgress(0, 0, 0);
    }
    
    hideProgress() {
        this.progressSection.style.display = 'none';
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
            this.progressInterval = null;
        }
    }
    
    updateProgress(percentage, completed, total) {
        this.progressFill.style.width = `${percentage}%`;
        this.progressPercent.textContent = `${percentage.toFixed(1)}%`;
        
        if (total > 0) {
            this.progressDetails.textContent = `${completed.toLocaleString()} / ${total.toLocaleString()} games completed`;
        } else {
            this.progressDetails.textContent = 'Starting simulation...';
        }
    }
    
    displayGeneralResults(results) {
        const html = `
            <h3>Simulation Results</h3>
            <div class="results-grid">
                <div class="result-card">
                    <h3>Simulation Details</h3>
                    <p><strong>Players:</strong> ${results.playerCount}</p>
                    <p><strong>Games:</strong> ${results.totalGames.toLocaleString()}</p>
                    <p><strong>Execution Time:</strong> ${(results.executionTimeMs / 1000).toFixed(2)}s</p>
                    <p><strong>Games/Second:</strong> ${Math.round(results.totalGames / (results.executionTimeMs / 1000)).toLocaleString()}</p>
                </div>
                
                <div class="result-card">
                    <h3>Hand Frequencies</h3>
                    <table class="stats-table">
                        <thead>
                            <tr>
                                <th>Hand</th>
                                <th>Count</th>
                                <th>Frequency</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.generateHandFrequencyRows(results.handFrequencies, results.totalGames * results.playerCount)}
                        </tbody>
                    </table>
                </div>
                
                <div class="result-card">
                    <h3>Win Rates by Position</h3>
                    <table class="stats-table">
                        <thead>
                            <tr>
                                <th>Player</th>
                                <th>Wins</th>
                                <th>Win %</th>
                                <th>Ties</th>
                                <th>Tie %</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.generateWinRateRows(results.winRates)}
                        </tbody>
                    </table>
                </div>
                
                <div class="result-card">
                    <h3>Average Hand Strength</h3>
                    <table class="stats-table">
                        <thead>
                            <tr>
                                <th>Player</th>
                                <th>Avg Strength</th>
                                <th>Relative</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.generateHandStrengthRows(results.averageHandStrength)}
                        </tbody>
                    </table>
                </div>
            </div>
            
            ${this.generateExportButtons('general', results)}
        `;
        
        this.resultsContainer.innerHTML = html;
        this.attachExportListeners('general', results);
    }
    
    displayHandAnalysis(results) {
        const html = `
            <div class="hand-analysis">
                <h3>Starting Hand Analysis: ${results.hand}</h3>
                
                <div class="hand-cards">
                    ${this.createCardElement(results.cards[0])}
                    ${this.createCardElement(results.cards[1])}
                </div>
                
                <div class="analysis-summary">
                    <div class="summary-stat">
                        <span class="value">${results.winPercentage.toFixed(1)}%</span>
                        <span class="label">Win Rate</span>
                    </div>
                    <div class="summary-stat">
                        <span class="value">${results.tiePercentage.toFixed(1)}%</span>
                        <span class="label">Tie Rate</span>
                    </div>
                    <div class="summary-stat">
                        <span class="value">${results.wins.toLocaleString()}</span>
                        <span class="label">Wins</span>
                    </div>
                    <div class="summary-stat">
                        <span class="value">${results.averageOpponents}</span>
                        <span class="label">Opponents</span>
                    </div>
                </div>
                
                <div class="result-card">
                    <h3>Hand Frequencies When Playing ${results.hand}</h3>
                    <table class="stats-table">
                        <thead>
                            <tr>
                                <th>Final Hand</th>
                                <th>Count</th>
                                <th>Frequency</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.generateHandFrequencyRows(results.handFrequencies, results.totalGames)}
                        </tbody>
                    </table>
                </div>
                
                ${this.generateExportButtons('hand', results)}
            </div>
        `;
        
        this.resultsContainer.innerHTML = html;
        this.attachExportListeners('hand', results);
    }
    
    generateHandFrequencyRows(frequencies, totalHands) {
        return Object.entries(frequencies)
            .sort((a, b) => b[1] - a[1])
            .map(([hand, count]) => {
                const percentage = ((count / totalHands) * 100).toFixed(3);
                return `
                    <tr>
                        <td>${hand}</td>
                        <td>${count.toLocaleString()}</td>
                        <td>${percentage}%</td>
                    </tr>
                `;
            }).join('');
    }
    
    generateWinRateRows(winRates) {
        return Object.entries(winRates)
            .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
            .map(([player, stats]) => `
                <tr>
                    <td>Player ${player}</td>
                    <td>${stats.wins.toLocaleString()}</td>
                    <td>${stats.winPercentage.toFixed(2)}%</td>
                    <td>${stats.ties.toLocaleString()}</td>
                    <td>${stats.tiePercentage.toFixed(2)}%</td>
                </tr>
            `).join('');
    }
    
    generateHandStrengthRows(strengths) {
        const max = Math.max(...strengths);
        return strengths.map((strength, index) => {
            const relative = ((strength / max) * 100).toFixed(1);
            return `
                <tr>
                    <td>Player ${index + 1}</td>
                    <td>${strength.toFixed(2)}</td>
                    <td>${relative}%</td>
                </tr>
            `;
        }).join('');
    }
    
    createCardElement(card) {
        const suitSymbols = { 0: '♥', 1: '♦', 2: '♣', 3: '♠' };
        const valueSymbols = {
            0: 'A', 1: '2', 2: '3', 3: '4', 4: '5', 5: '6',
            6: '7', 7: '8', 8: '9', 9: '10', 10: 'J', 11: 'Q', 12: 'K'
        };
        
        const suitSymbol = suitSymbols[card.suit];
        const valueSymbol = valueSymbols[card.value];
        const colorClass = (card.suit === 0 || card.suit === 1) ? 'red' : 'black';
        
        return `
            <div class="analysis-card ${colorClass}">
                <div class="card-value">${valueSymbol}</div>
                <div class="card-suit">${suitSymbol}</div>
                <div class="card-value" style="transform: rotate(180deg);">${valueSymbol}</div>
            </div>
        `;
    }
    
    generateExportButtons(type, results) {
        return `
            <div class="export-buttons">
                <button class="export-btn" data-type="${type}" data-format="json">Export JSON</button>
                <button class="export-btn" data-type="${type}" data-format="csv">Export CSV</button>
            </div>
        `;
    }
    
    attachExportListeners(type, results) {
        document.querySelectorAll('.export-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const format = btn.dataset.format;
                this.exportResults(type, results, format);
            });
        });
    }
    
    exportResults(type, results, format) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `poker-${type}-${timestamp}.${format}`;
        
        let content, mimeType;
        
        if (format === 'json') {
            content = JSON.stringify(results, null, 2);
            mimeType = 'application/json';
        } else if (format === 'csv') {
            content = this.convertToCSV(type, results);
            mimeType = 'text/csv';
        }
        
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }
    
    convertToCSV(type, results) {
        if (type === 'general') {
            let csv = 'Hand,Count,Frequency\\n';
            const totalHands = results.totalGames * results.playerCount;
            
            Object.entries(results.handFrequencies).forEach(([hand, count]) => {
                const freq = ((count / totalHands) * 100).toFixed(3);
                csv += `"${hand}",${count},${freq}%\\n`;
            });
            
            csv += '\\nPlayer,Wins,Win%,Ties,Tie%\\n';
            Object.entries(results.winRates).forEach(([player, stats]) => {
                csv += `Player ${player},${stats.wins},${stats.winPercentage.toFixed(2)}%,${stats.ties},${stats.tiePercentage.toFixed(2)}%\\n`;
            });
            
            return csv;
        } else if (type === 'hand') {
            let csv = `Starting Hand,${results.hand}\\n`;
            csv += `Win Rate,${results.winPercentage.toFixed(2)}%\\n`;
            csv += `Tie Rate,${results.tiePercentage.toFixed(2)}%\\n`;
            csv += `Total Games,${results.totalGames}\\n\\n`;
            
            csv += 'Final Hand,Count,Frequency\\n';
            Object.entries(results.handFrequencies).forEach(([hand, count]) => {
                const freq = ((count / results.totalGames) * 100).toFixed(3);
                csv += `"${hand}",${count},${freq}%\\n`;
            });
            
            return csv;
        }
    }
    
    showError(message) {
        this.resultsContainer.innerHTML = `
            <div class="result-card" style="border-color: #f44336; background: rgba(244, 67, 54, 0.1);">
                <h3 style="color: #f44336;">Error</h3>
                <p>${message}</p>
            </div>
        `;
    }
}

// Initialize the simulation interface when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new PokerSimulation();
});