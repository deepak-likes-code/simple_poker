import express from 'express';
import path from 'path';
import { shuffle, createDeck, dealCards } from './shuffle';
import { findWinner } from './winner';

const app = express();
const port = process.env.PORT || 3000;

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, '../public')));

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

// Serve the main page for any route (SPA routing)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(port, () => {
  console.log(`🎲 Poker Hand Evaluator running at http://localhost:${port}`);
  console.log(`🃏 Open your browser and start evaluating poker hands!`);
});

export default app;