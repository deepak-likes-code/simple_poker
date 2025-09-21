import express from 'express';
import path from 'path';
import { shuffle, createDeck, dealCards } from './shuffle';
import { findWinner } from './winner';
import { runSimulation, analyzeStartingHands, getNotableStartingHands } from './simulation';
import { Card, Suit, Value } from './card';

const app = express();
const port = process.env.PORT || 3000;

// Middleware for parsing JSON
app.use(express.json());

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, '../public')));

// Store running simulations for progress tracking
const runningSimulations = new Map<string, {
  completed: number;
  total: number;
  results?: any;
  startTime: number;
}>();

// API endpoint to deal a new hand
app.get('/api/deal', (req, res) => {
  try {
    const playerCount = parseInt(req.query.players as string) || 8;
    
    // Validate player count
    if (playerCount < 2 || playerCount > 8) {
      return res.status(400).json({ 
        error: 'Player count must be between 2 and 8' 
      });
    }

    // Create and shuffle deck
    const cards = createDeck();
    const shuffledCards = shuffle(cards);

    // Deal cards
    const { communityCards, playerCards } = dealCards(shuffledCards, playerCount);

    // Find winners
    const results = findWinner(playerCards, communityCards);

    // Return game data
    res.json({
      communityCards,
      playerCards,
      results
    });

  } catch (error) {
    console.error('Error dealing cards:', error);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
});

// API endpoint to run a general simulation
app.post('/api/simulate', (req, res) => {
  try {
    const { players, iterations } = req.body;
    
    // Validate inputs
    if (!players || !iterations) {
      return res.status(400).json({ 
        error: 'Players and iterations are required' 
      });
    }
    
    const playerCount = parseInt(players);
    const iterationCount = parseInt(iterations);
    
    if (playerCount < 2 || playerCount > 8) {
      return res.status(400).json({ 
        error: 'Player count must be between 2 and 8' 
      });
    }
    
    if (iterationCount < 1 || iterationCount > 1000000) {
      return res.status(400).json({ 
        error: 'Iterations must be between 1 and 1,000,000' 
      });
    }
    
    // For smaller simulations, run synchronously
    if (iterationCount <= 10000) {
      const results = runSimulation(playerCount, iterationCount);
      return res.json(results);
    }
    
    // For larger simulations, run asynchronously with progress tracking
    const simulationId = `sim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    runningSimulations.set(simulationId, {
      completed: 0,
      total: iterationCount,
      startTime: Date.now()
    });
    
    // Run simulation in background
    setTimeout(() => {
      try {
        const results = runSimulation(playerCount, iterationCount, (completed, total, currentResults) => {
          const simData = runningSimulations.get(simulationId);
          if (simData) {
            simData.completed = completed;
            simData.results = currentResults;
          }
        });
        
        const simData = runningSimulations.get(simulationId);
        if (simData) {
          simData.results = results;
          simData.completed = iterationCount;
        }
      } catch (error) {
        console.error('Simulation error:', error);
        runningSimulations.delete(simulationId);
      }
    }, 100);
    
    res.json({ simulationId, message: 'Simulation started' });
    
  } catch (error) {
    console.error('Error starting simulation:', error);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
});

// API endpoint to check simulation progress
app.get('/api/simulate/progress/:id', (req, res) => {
  const simulationId = req.params.id;
  const simulation = runningSimulations.get(simulationId);
  
  if (!simulation) {
    return res.status(404).json({ error: 'Simulation not found' });
  }
  
  const progress = {
    completed: simulation.completed,
    total: simulation.total,
    percentage: (simulation.completed / simulation.total) * 100,
    isComplete: simulation.completed >= simulation.total,
    elapsedTime: Date.now() - simulation.startTime,
    currentResults: simulation.results
  };
  
  // Clean up completed simulations after they're retrieved
  if (progress.isComplete && simulation.results) {
    setTimeout(() => runningSimulations.delete(simulationId), 60000); // Clean up after 1 minute
  }
  
  res.json(progress);
});

// API endpoint to analyze specific starting hands
app.post('/api/simulate/cards', (req, res) => {
  try {
    const { cards, players, iterations } = req.body;
    
    // Validate inputs
    if (!cards || !Array.isArray(cards) || cards.length !== 2) {
      return res.status(400).json({ 
        error: 'Must provide exactly 2 cards' 
      });
    }
    
    if (!players || !iterations) {
      return res.status(400).json({ 
        error: 'Players and iterations are required' 
      });
    }
    
    const playerCount = parseInt(players);
    const iterationCount = parseInt(iterations);
    
    if (playerCount < 2 || playerCount > 8) {
      return res.status(400).json({ 
        error: 'Player count must be between 2 and 8' 
      });
    }
    
    if (iterationCount < 1 || iterationCount > 100000) {
      return res.status(400).json({ 
        error: 'Iterations must be between 1 and 100,000 for card analysis' 
      });
    }
    
    // Convert card objects to Card type
    const startingCards: Card[] = cards.map((card: any) => ({
      suit: parseInt(card.suit),
      value: parseInt(card.value)
    }));
    
    const results = analyzeStartingHands(startingCards, playerCount, iterationCount);
    res.json(results);
    
  } catch (error) {
    console.error('Error analyzing starting hands:', error);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
});

// API endpoint to get notable starting hands for analysis
app.get('/api/starting-hands', (req, res) => {
  try {
    const notableHands = getNotableStartingHands();
    res.json(notableHands);
  } catch (error) {
    console.error('Error getting starting hands:', error);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
});

// Serve the main page for any route (SPA routing)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(port, () => {
  console.log(`🎲 Poker Hand Evaluator running at http://localhost:${port}`);
  console.log(`🃏 Open your browser and start evaluating poker hands!`);
});

export default app;