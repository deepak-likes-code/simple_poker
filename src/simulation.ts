import { Card, Suit, Value } from "./card";
import { shuffle, createDeck, dealCards } from "./shuffle";
import { findWinner, checkPokerHand } from "./winner";
import { getCardString } from "./helper";

export interface SimulationResults {
  totalGames: number;
  playerCount: number;
  handFrequencies: HandFrequencies;
  winRates: PlayerWinRates;
  averageHandStrength: number[];
  executionTimeMs: number;
  iterations: number;
}

export interface HandFrequencies {
  "Royal Flush": number;
  "Straight Flush": number;
  "Four of a Kind": number;
  "Full House": number;
  "Flush": number;
  "Straight": number;
  "Three of a Kind": number;
  "Two Pair": number;
  "One Pair": number;
  "High Card": number;
}

export interface PlayerWinRates {
  [playerId: number]: {
    wins: number;
    ties: number;
    winPercentage: number;
    tiePercentage: number;
  };
}

export interface StartingHandAnalysis {
  hand: string;
  cards: Card[];
  totalGames: number;
  wins: number;
  ties: number;
  winPercentage: number;
  tiePercentage: number;
  averageOpponents: number;
  handFrequencies: HandFrequencies;
}

export interface ProgressCallback {
  (completed: number, total: number, currentResults?: Partial<SimulationResults>): void;
}

const pokerHands = [
  "Royal Flush",
  "Straight Flush", 
  "Four of a Kind",
  "Full House",
  "Flush",
  "Straight",
  "Three of a Kind",
  "Two Pair",
  "One Pair",
  "High Card",
];

/**
 * Run a comprehensive poker simulation with statistics tracking
 */
export function runSimulation(
  playerCount: number,
  iterations: number,
  progressCallback?: ProgressCallback
): SimulationResults {
  if (playerCount < 2 || playerCount > 8) {
    throw new Error("Player count must be between 2 and 8");
  }
  
  if (iterations < 1) {
    throw new Error("Iterations must be at least 1");
  }

  const startTime = performance.now();
  
  // Initialize statistics tracking
  const handFrequencies: HandFrequencies = {
    "Royal Flush": 0,
    "Straight Flush": 0,
    "Four of a Kind": 0,
    "Full House": 0,
    "Flush": 0,
    "Straight": 0,
    "Three of a Kind": 0,
    "Two Pair": 0,
    "One Pair": 0,
    "High Card": 0,
  };

  const winRates: PlayerWinRates = {};
  const handStrengthTotals: number[] = new Array(playerCount).fill(0);

  // Initialize win rate tracking for each player
  for (let i = 1; i <= playerCount; i++) {
    winRates[i] = {
      wins: 0,
      ties: 0,
      winPercentage: 0,
      tiePercentage: 0
    };
  }

  // Progress tracking
  const progressInterval = Math.max(1, Math.floor(iterations / 100)); // Update progress 100 times max

  // Run simulation iterations
  for (let iteration = 0; iteration < iterations; iteration++) {
    // Create and shuffle a new deck for each game
    const deck = createDeck();
    const shuffledDeck = shuffle([...deck]); // Create copy to avoid mutation

    // Deal cards
    const { communityCards, playerCards } = dealCards(shuffledDeck, playerCount);

    // Evaluate hands for all players
    const results = findWinner(playerCards, communityCards);

    // Track hand frequencies
    results.hands.forEach(hand => {
      handFrequencies[hand.hand as keyof HandFrequencies]++;
    });

    // Track hand strength (lower cardIndex = stronger hand)
    results.hands.forEach((hand, index) => {
      handStrengthTotals[index] += (9 - hand.cardIndex); // Invert so higher = stronger
    });

    // Track wins and ties
    const winnerIds = new Set(results.winners.map(w => w.player));
    const isMultipleWinners = results.winners.length > 1;

    for (let playerId = 1; playerId <= playerCount; playerId++) {
      if (winnerIds.has(playerId)) {
        if (isMultipleWinners) {
          winRates[playerId].ties++;
        } else {
          winRates[playerId].wins++;
        }
      }
    }

    // Report progress
    if (progressCallback && (iteration + 1) % progressInterval === 0) {
      const currentResults: Partial<SimulationResults> = {
        totalGames: iteration + 1,
        handFrequencies: { ...handFrequencies },
        winRates: calculateWinPercentages(winRates, iteration + 1)
      };
      progressCallback(iteration + 1, iterations, currentResults);
    }
  }

  const executionTime = performance.now() - startTime;

  // Calculate final percentages
  const finalWinRates = calculateWinPercentages(winRates, iterations);
  const averageHandStrength = handStrengthTotals.map(total => total / iterations);

  return {
    totalGames: iterations,
    playerCount,
    handFrequencies,
    winRates: finalWinRates,
    averageHandStrength,
    executionTimeMs: executionTime,
    iterations
  };
}

/**
 * Analyze specific starting hand combinations
 */
export function analyzeStartingHands(
  startingCards: Card[],
  playerCount: number,
  iterations: number,
  progressCallback?: ProgressCallback
): StartingHandAnalysis {
  if (startingCards.length !== 2) {
    throw new Error("Starting hand must contain exactly 2 cards");
  }

  if (playerCount < 2 || playerCount > 8) {
    throw new Error("Player count must be between 2 and 8");
  }

  const handName = `${getCardString(startingCards[0])}, ${getCardString(startingCards[1])}`;
  
  let wins = 0;
  let ties = 0;

  const handFrequencies: HandFrequencies = {
    "Royal Flush": 0,
    "Straight Flush": 0,
    "Four of a Kind": 0,
    "Full House": 0,
    "Flush": 0,
    "Straight": 0,
    "Three of a Kind": 0,
    "Two Pair": 0,
    "One Pair": 0,
    "High Card": 0,
  };

  const progressInterval = Math.max(1, Math.floor(iterations / 100));

  for (let iteration = 0; iteration < iterations; iteration++) {
    // Create deck without the specified starting cards
    const fullDeck = createDeck();
    const availableDeck = fullDeck.filter(card => 
      !(card.suit === startingCards[0].suit && card.value === startingCards[0].value) &&
      !(card.suit === startingCards[1].suit && card.value === startingCards[1].value)
    );

    const shuffledDeck = shuffle([...availableDeck]);

    // Deal cards to other players first
    const playerCards: Card[][] = [];
    
    // Player 1 gets the specified starting hand
    playerCards.push([...startingCards]);

    // Deal to other players
    for (let player = 1; player < playerCount; player++) {
      playerCards.push([
        shuffledDeck.pop()!,
        shuffledDeck.pop()!
      ]);
    }

    // Deal community cards (following Texas Hold'em rules)
    shuffledDeck.pop(); // Burn card
    const communityCards: Card[] = [
      shuffledDeck.pop()!, // Flop
      shuffledDeck.pop()!,
      shuffledDeck.pop()!
    ];
    
    shuffledDeck.pop(); // Burn card
    communityCards.push(shuffledDeck.pop()!); // Turn
    
    shuffledDeck.pop(); // Burn card
    communityCards.push(shuffledDeck.pop()!); // River

    // Evaluate the hand
    const results = findWinner(playerCards, communityCards);
    
    // Track the specific hand's performance (Player 1)
    const player1Result = results.hands.find(h => h.player === 1);
    if (player1Result) {
      handFrequencies[player1Result.hand as keyof HandFrequencies]++;
    }

    // Check if Player 1 won or tied
    const winners = results.winners;
    const player1Won = winners.some(w => w.player === 1);
    
    if (player1Won) {
      if (winners.length > 1) {
        ties++;
      } else {
        wins++;
      }
    }

    // Report progress
    if (progressCallback && (iteration + 1) % progressInterval === 0) {
      progressCallback(iteration + 1, iterations);
    }
  }

  return {
    hand: handName,
    cards: startingCards,
    totalGames: iterations,
    wins,
    ties,
    winPercentage: (wins / iterations) * 100,
    tiePercentage: (ties / iterations) * 100,
    averageOpponents: playerCount - 1,
    handFrequencies
  };
}

/**
 * Helper function to calculate win percentages
 */
function calculateWinPercentages(winRates: PlayerWinRates, totalGames: number): PlayerWinRates {
  const result: PlayerWinRates = {};
  
  for (const [playerId, stats] of Object.entries(winRates)) {
    result[parseInt(playerId)] = {
      ...stats,
      winPercentage: (stats.wins / totalGames) * 100,
      tiePercentage: (stats.ties / totalGames) * 100
    };
  }
  
  return result;
}

/**
 * Generate all possible starting hand combinations for analysis
 */
export function getAllStartingHands(): Card[][] {
  const startingHands: Card[][] = [];
  const deck = createDeck();
  
  for (let i = 0; i < deck.length; i++) {
    for (let j = i + 1; j < deck.length; j++) {
      startingHands.push([deck[i], deck[j]]);
    }
  }
  
  return startingHands;
}

/**
 * Get notable starting hands (pocket pairs, suited connectors, etc.)
 */
export function getNotableStartingHands(): { name: string; cards: Card[] }[] {
  const notable: { name: string; cards: Card[] }[] = [];
  
  // Pocket Aces through Pocket Twos
  for (let value = Value.Ace; value <= Value.King; value++) {
    notable.push({
      name: `Pocket ${getValueName(value)}s`,
      cards: [
        { suit: Suit.Hearts, value },
        { suit: Suit.Spades, value }
      ]
    });
  }
  
  // Notable suited hands
  notable.push(
    {
      name: "AK Suited",
      cards: [{ suit: Suit.Hearts, value: Value.Ace }, { suit: Suit.Hearts, value: Value.King }]
    },
    {
      name: "AQ Suited", 
      cards: [{ suit: Suit.Hearts, value: Value.Ace }, { suit: Suit.Hearts, value: Value.Queen }]
    },
    {
      name: "KQ Suited",
      cards: [{ suit: Suit.Hearts, value: Value.King }, { suit: Suit.Hearts, value: Value.Queen }]
    }
  );
  
  return notable;
}

function getValueName(value: Value): string {
  const names = {
    [Value.Ace]: "Ace",
    [Value.King]: "King", 
    [Value.Queen]: "Queen",
    [Value.Jack]: "Jack",
    [Value.Ten]: "Ten",
    [Value.Nine]: "Nine",
    [Value.Eight]: "Eight",
    [Value.Seven]: "Seven",
    [Value.Six]: "Six",
    [Value.Five]: "Five",
    [Value.Four]: "Four",
    [Value.Three]: "Three",
    [Value.Two]: "Two"
  };
  return names[value];
}