import { Card, Suit, Value } from "./card";
import { Winner } from "./winner";

export const getCardString = (card: Card): string => {
  // Map suits to their symbols
  const suitSymbols: { [key in Suit]: string } = {
    [Suit.Hearts]: "♥",
    [Suit.Diamonds]: "♦",
    [Suit.Clubs]: "♣",
    [Suit.Spades]: "♠",
  };

  // Map values to their display symbols
  const valueSymbols: { [key in Value]: string } = {
    [Value.Ace]: "A",
    [Value.Two]: "2",
    [Value.Three]: "3",
    [Value.Four]: "4",
    [Value.Five]: "5",
    [Value.Six]: "6",
    [Value.Seven]: "7",
    [Value.Eight]: "8",
    [Value.Nine]: "9",
    [Value.Ten]: "10",
    [Value.Jack]: "J",
    [Value.Queen]: "Q",
    [Value.King]: "K",
  };

  return `${valueSymbols[card.value]}${suitSymbols[card.suit]}`;
};

export const findBetterCards = (
  winners: Winner[],
  communityCards: Card[]
): Winner | Winner[] => {
  const winnerHand = winners[0].cardIndex;

  // if high cards
  if (winnerHand === 9) {
    // For each winner, get all 7 cards and sort them by value (highest first)
    const winnersWithSortedCards = winners.map((winner) => {
      const allCards = [...winner.cards, ...communityCards];
      // Sort cards by value in descending order (Ace is 0 but treated as highest)
      allCards.sort((a, b) => {
        const aValue = a.value === Value.Ace ? 14 : a.value;
        const bValue = b.value === Value.Ace ? 14 : b.value;
        return bValue - aValue;
      });

      return {
        ...winner,
        sortedCards: allCards.slice(0, 5), // Take best 5 cards
      };
    });

    // Compare cards position by position
    for (let i = 0; i < 5; i++) {
      let highestValue = -1;
      let currentWinners: typeof winnersWithSortedCards = [];

      // Find the highest card value at position i
      for (const player of winnersWithSortedCards) {
        const cardValue =
          player.sortedCards[i].value === Value.Ace
            ? 14
            : player.sortedCards[i].value;
        if (cardValue > highestValue) {
          highestValue = cardValue;
          currentWinners = [player];
        } else if (cardValue === highestValue) {
          currentWinners.push(player);
        }
      }

      // If only one winner at this position, they win
      if (currentWinners.length === 1) {
        return {
          player: currentWinners[0].player,
          hand: currentWinners[0].hand,
          cardIndex: currentWinners[0].cardIndex,
          cards: currentWinners[0].cards,
        };
      }

      // If multiple winners, continue to next card
      winnersWithSortedCards.length = 0;
      winnersWithSortedCards.push(...currentWinners);
    }

    // If all 5 cards are the same, it's a true tie - return original Winner objects
    return winnersWithSortedCards.map((w) => ({
      player: w.player,
      hand: w.hand,
      cardIndex: w.cardIndex,
      cards: w.cards,
    }));
  }

  // if one pair
  if (winnerHand === 8) {
    // Step 1: For each winner, find their pair value and kickers
    const winnersWithPairInfo = winners.map((winner) => {
      const allCards = [...winner.cards, ...communityCards];
      
      // Find the pair value - check each possible value
      let pairValue = -1;
      for (let value = Value.Ace; value <= Value.King; value++) {
        const cardsOfValue = allCards.filter((card) => card.value === value);
        if (cardsOfValue.length === 2) {
          pairValue = value;
          break;
        }
      }
      
      // Get all non-pair cards for kickers
      const nonPairCards = allCards.filter((card) => card.value !== pairValue);
      
      // Sort kickers by value (highest first, treating Ace as 14)
      nonPairCards.sort((a, b) => {
        const aValue = a.value === Value.Ace ? 14 : a.value;
        const bValue = b.value === Value.Ace ? 14 : b.value;
        return bValue - aValue;
      });
      
      return {
        ...winner,
        pairValue: pairValue === Value.Ace ? 14 : pairValue, // Treat Ace as 14 for comparison
        kickers: nonPairCards.slice(0, 3), // Take best 3 kickers (pair + 3 = 5 cards)
      };
    });
    
    // Step 2: Find player(s) with highest pair
    let highestPairValue = -1;
    let playersWithHighestPair: typeof winnersWithPairInfo = [];
    
    for (const player of winnersWithPairInfo) {
      if (player.pairValue > highestPairValue) {
        highestPairValue = player.pairValue;
        playersWithHighestPair = [player];
      } else if (player.pairValue === highestPairValue) {
        playersWithHighestPair.push(player);
      }
    }
    
    // If only one player has the highest pair, they win
    if (playersWithHighestPair.length === 1) {
      return {
        player: playersWithHighestPair[0].player,
        hand: playersWithHighestPair[0].hand,
        cardIndex: playersWithHighestPair[0].cardIndex,
        cards: playersWithHighestPair[0].cards,
      };
    }
    
    // Step 3: Compare kickers for players with same pair
    for (let i = 0; i < 3; i++) {
      let highestKicker = -1;
      let currentWinners: typeof playersWithHighestPair = [];
      
      for (const player of playersWithHighestPair) {
        const kickerValue = player.kickers[i].value === Value.Ace ? 14 : player.kickers[i].value;
        if (kickerValue > highestKicker) {
          highestKicker = kickerValue;
          currentWinners = [player];
        } else if (kickerValue === highestKicker) {
          currentWinners.push(player);
        }
      }
      
      // If only one winner at this kicker position, they win
      if (currentWinners.length === 1) {
        return {
          player: currentWinners[0].player,
          hand: currentWinners[0].hand,
          cardIndex: currentWinners[0].cardIndex,
          cards: currentWinners[0].cards,
        };
      }
      
      // Continue with remaining players
      playersWithHighestPair = currentWinners;
    }
    
    // If all pairs and kickers are the same, it's a true tie
    return playersWithHighestPair.map((w) => ({
      player: w.player,
      hand: w.hand,
      cardIndex: w.cardIndex,
      cards: w.cards,
    }));
  }

  // if two pair
  if (winnerHand === 7) {
    const winnersWithPairs = winners.map((winner) => {
      const allCards = [...winner.cards, ...communityCards];
      const pairs: number[] = [];
      let kicker = -1;
      
      // Find all pairs
      for (let value = Value.Ace; value <= Value.King; value++) {
        const cardsOfValue = allCards.filter((card) => card.value === value);
        if (cardsOfValue.length === 2) {
          pairs.push(value === Value.Ace ? 14 : value);
        } else if (cardsOfValue.length === 1 && kicker === -1) {
          // Keep track of highest kicker
          kicker = value === Value.Ace ? 14 : value;
        }
      }
      
      // Sort pairs descending
      pairs.sort((a, b) => b - a);
      
      // Find highest kicker from remaining cards
      const pairValues = pairs.map(p => p === 14 ? Value.Ace : p);
      const kickerCards = allCards.filter(card => !pairValues.includes(card.value));
      kickerCards.sort((a, b) => {
        const aValue = a.value === Value.Ace ? 14 : a.value;
        const bValue = b.value === Value.Ace ? 14 : b.value;
        return bValue - aValue;
      });
      
      return {
        ...winner,
        higherPair: pairs[0],
        lowerPair: pairs[1],
        kicker: kickerCards.length > 0 ? (kickerCards[0].value === Value.Ace ? 14 : kickerCards[0].value) : -1
      };
    });
    
    // Compare higher pair, then lower pair, then kicker
    winnersWithPairs.sort((a, b) => {
      if (a.higherPair !== b.higherPair) return b.higherPair - a.higherPair;
      if (a.lowerPair !== b.lowerPair) return b.lowerPair - a.lowerPair;
      return b.kicker - a.kicker;
    });
    
    const bestPlayer = winnersWithPairs[0];
    const tied = winnersWithPairs.filter(p => 
      p.higherPair === bestPlayer.higherPair && 
      p.lowerPair === bestPlayer.lowerPair && 
      p.kicker === bestPlayer.kicker
    );
    
    if (tied.length === 1) {
      return {
        player: tied[0].player,
        hand: tied[0].hand,
        cardIndex: tied[0].cardIndex,
        cards: tied[0].cards
      };
    }
    
    return tied.map(w => ({
      player: w.player,
      hand: w.hand,
      cardIndex: w.cardIndex,
      cards: w.cards
    }));
  }

  // if three of a kind
  if (winnerHand === 6) {
    const winnersWithTrips = winners.map((winner) => {
      const allCards = [...winner.cards, ...communityCards];
      let tripsValue = -1;
      
      // Find the three of a kind value
      for (let value = Value.Ace; value <= Value.King; value++) {
        const cardsOfValue = allCards.filter((card) => card.value === value);
        if (cardsOfValue.length === 3) {
          tripsValue = value === Value.Ace ? 14 : value;
          break;
        }
      }
      
      // Get kickers
      const nonTripsCards = allCards.filter((card) => 
        (card.value === Value.Ace ? 14 : card.value) !== tripsValue
      );
      nonTripsCards.sort((a, b) => {
        const aValue = a.value === Value.Ace ? 14 : a.value;
        const bValue = b.value === Value.Ace ? 14 : b.value;
        return bValue - aValue;
      });
      
      return {
        ...winner,
        tripsValue,
        kickers: nonTripsCards.slice(0, 2) // Take best 2 kickers
      };
    });
    
    // Compare trips value first, then kickers
    winnersWithTrips.sort((a, b) => {
      if (a.tripsValue !== b.tripsValue) return b.tripsValue - a.tripsValue;
      for (let i = 0; i < 2; i++) {
        const aKicker = a.kickers[i]?.value === Value.Ace ? 14 : a.kickers[i]?.value || 0;
        const bKicker = b.kickers[i]?.value === Value.Ace ? 14 : b.kickers[i]?.value || 0;
        if (aKicker !== bKicker) return bKicker - aKicker;
      }
      return 0;
    });
    
    const bestPlayer = winnersWithTrips[0];
    const tied = winnersWithTrips.filter(p => {
      if (p.tripsValue !== bestPlayer.tripsValue) return false;
      for (let i = 0; i < 2; i++) {
        const pKicker = p.kickers[i]?.value === Value.Ace ? 14 : p.kickers[i]?.value || 0;
        const bestKicker = bestPlayer.kickers[i]?.value === Value.Ace ? 14 : bestPlayer.kickers[i]?.value || 0;
        if (pKicker !== bestKicker) return false;
      }
      return true;
    });
    
    if (tied.length === 1) {
      return {
        player: tied[0].player,
        hand: tied[0].hand,
        cardIndex: tied[0].cardIndex,
        cards: tied[0].cards
      };
    }
    
    return tied.map(w => ({
      player: w.player,
      hand: w.hand,
      cardIndex: w.cardIndex,
      cards: w.cards
    }));
  }

  // if straight
  if (winnerHand === 5) {
    const winnersWithHighCard = winners.map((winner) => {
      const allCards = [...winner.cards, ...communityCards];
      const uniqueValues = [...new Set(allCards.map((card) => card.value))];
      uniqueValues.sort((a, b) => a - b);
      
      let highestStraightCard = -1;
      
      // Check for regular straights
      for (let i = 0; i <= uniqueValues.length - 5; i++) {
        let consecutive = true;
        for (let j = 1; j < 5; j++) {
          if (uniqueValues[i + j] !== uniqueValues[i] + j) {
            consecutive = false;
            break;
          }
        }
        if (consecutive) {
          highestStraightCard = Math.max(highestStraightCard, uniqueValues[i + 4]);
        }
      }
      
      // Check for wheel (A-2-3-4-5)
      const wheelValues = [Value.Ace, Value.Two, Value.Three, Value.Four, Value.Five];
      if (wheelValues.every(v => uniqueValues.includes(v))) {
        highestStraightCard = Math.max(highestStraightCard, Value.Five); // 5 is high in wheel
      }
      
      // Check for broadway (10-J-Q-K-A)
      const broadwayValues = [Value.Ten, Value.Jack, Value.Queen, Value.King, Value.Ace];
      if (broadwayValues.every(v => uniqueValues.includes(v))) {
        highestStraightCard = 14; // Ace high
      }
      
      return {
        ...winner,
        highCard: highestStraightCard
      };
    });
    
    // Find highest straight
    const maxHigh = Math.max(...winnersWithHighCard.map(w => w.highCard));
    const tied = winnersWithHighCard.filter(w => w.highCard === maxHigh);
    
    if (tied.length === 1) {
      return {
        player: tied[0].player,
        hand: tied[0].hand,
        cardIndex: tied[0].cardIndex,
        cards: tied[0].cards
      };
    }
    
    return tied.map(w => ({
      player: w.player,
      hand: w.hand,
      cardIndex: w.cardIndex,
      cards: w.cards
    }));
  }

  // if flush
  if (winnerHand === 4) {
    const winnersWithFlush = winners.map((winner) => {
      const allCards = [...winner.cards, ...communityCards];
      
      // Find the flush suit
      let flushSuit = -1;
      for (let suit = 0; suit < 4; suit++) {
        const cardsOfSuit = allCards.filter((card) => card.suit === suit);
        if (cardsOfSuit.length >= 5) {
          flushSuit = suit;
          break;
        }
      }
      
      // Get flush cards and sort them
      const flushCards = allCards.filter((card) => card.suit === flushSuit);
      flushCards.sort((a, b) => {
        const aValue = a.value === Value.Ace ? 14 : a.value;
        const bValue = b.value === Value.Ace ? 14 : b.value;
        return bValue - aValue;
      });
      
      return {
        ...winner,
        flushCards: flushCards.slice(0, 5) // Best 5 flush cards
      };
    });
    
    // Compare flush cards position by position
    for (let i = 0; i < 5; i++) {
      let highestValue = -1;
      let currentWinners: typeof winnersWithFlush = [];
      
      for (const player of winnersWithFlush) {
        const cardValue = player.flushCards[i].value === Value.Ace ? 14 : player.flushCards[i].value;
        if (cardValue > highestValue) {
          highestValue = cardValue;
          currentWinners = [player];
        } else if (cardValue === highestValue) {
          currentWinners.push(player);
        }
      }
      
      if (currentWinners.length === 1) {
        return {
          player: currentWinners[0].player,
          hand: currentWinners[0].hand,
          cardIndex: currentWinners[0].cardIndex,
          cards: currentWinners[0].cards
        };
      }
      
      winnersWithFlush.length = 0;
      winnersWithFlush.push(...currentWinners);
    }
    
    return winnersWithFlush.map(w => ({
      player: w.player,
      hand: w.hand,
      cardIndex: w.cardIndex,
      cards: w.cards
    }));
  }

  // if full house
  if (winnerHand === 3) {
    const winnersWithFullHouse = winners.map((winner) => {
      const allCards = [...winner.cards, ...communityCards];
      let tripsValue = -1;
      let pairValue = -1;
      
      // Find three of a kind and pair
      for (let value = Value.King; value >= Value.Ace; value--) {
        const cardsOfValue = allCards.filter((card) => card.value === value);
        if (cardsOfValue.length === 3 && tripsValue === -1) {
          tripsValue = value === Value.Ace ? 14 : value;
        } else if (cardsOfValue.length >= 2 && pairValue === -1 && value !== (tripsValue === 14 ? Value.Ace : tripsValue)) {
          pairValue = value === Value.Ace ? 14 : value;
        }
      }
      
      return {
        ...winner,
        tripsValue,
        pairValue
      };
    });
    
    // Compare trips first, then pair
    winnersWithFullHouse.sort((a, b) => {
      if (a.tripsValue !== b.tripsValue) return b.tripsValue - a.tripsValue;
      return b.pairValue - a.pairValue;
    });
    
    const bestPlayer = winnersWithFullHouse[0];
    const tied = winnersWithFullHouse.filter(p => 
      p.tripsValue === bestPlayer.tripsValue && 
      p.pairValue === bestPlayer.pairValue
    );
    
    if (tied.length === 1) {
      return {
        player: tied[0].player,
        hand: tied[0].hand,
        cardIndex: tied[0].cardIndex,
        cards: tied[0].cards
      };
    }
    
    return tied.map(w => ({
      player: w.player,
      hand: w.hand,
      cardIndex: w.cardIndex,
      cards: w.cards
    }));
  }

  // if four of a kind
  if (winnerHand === 2) {
    const winnersWithQuads = winners.map((winner) => {
      const allCards = [...winner.cards, ...communityCards];
      let quadsValue = -1;
      let kicker = -1;
      
      // Find four of a kind
      for (let value = Value.Ace; value <= Value.King; value++) {
        const cardsOfValue = allCards.filter((card) => card.value === value);
        if (cardsOfValue.length === 4) {
          quadsValue = value === Value.Ace ? 14 : value;
          break;
        }
      }
      
      // Find best kicker
      const nonQuadsCards = allCards.filter((card) => 
        (card.value === Value.Ace ? 14 : card.value) !== quadsValue
      );
      nonQuadsCards.sort((a, b) => {
        const aValue = a.value === Value.Ace ? 14 : a.value;
        const bValue = b.value === Value.Ace ? 14 : b.value;
        return bValue - aValue;
      });
      
      if (nonQuadsCards.length > 0) {
        kicker = nonQuadsCards[0].value === Value.Ace ? 14 : nonQuadsCards[0].value;
      }
      
      return {
        ...winner,
        quadsValue,
        kicker
      };
    });
    
    // Compare quads value, then kicker
    winnersWithQuads.sort((a, b) => {
      if (a.quadsValue !== b.quadsValue) return b.quadsValue - a.quadsValue;
      return b.kicker - a.kicker;
    });
    
    const bestPlayer = winnersWithQuads[0];
    const tied = winnersWithQuads.filter(p => 
      p.quadsValue === bestPlayer.quadsValue && 
      p.kicker === bestPlayer.kicker
    );
    
    if (tied.length === 1) {
      return {
        player: tied[0].player,
        hand: tied[0].hand,
        cardIndex: tied[0].cardIndex,
        cards: tied[0].cards
      };
    }
    
    return tied.map(w => ({
      player: w.player,
      hand: w.hand,
      cardIndex: w.cardIndex,
      cards: w.cards
    }));
  }

  // if straight flush
  if (winnerHand === 1) {
    // Same as straight - compare highest card
    const winnersWithHighCard = winners.map((winner) => {
      const allCards = [...winner.cards, ...communityCards];
      
      // Find straight flush suit and highest card
      let highestCard = -1;
      
      for (let suit = 0; suit < 4; suit++) {
        const cardsOfSuit = allCards.filter((card) => card.suit === suit);
        if (cardsOfSuit.length < 5) continue;
        
        const values = cardsOfSuit.map(c => c.value);
        values.sort((a, b) => a - b);
        
        // Check for regular straight flush
        for (let i = 0; i <= values.length - 5; i++) {
          let consecutive = true;
          for (let j = 1; j < 5; j++) {
            if (values[i + j] !== values[i] + j) {
              consecutive = false;
              break;
            }
          }
          if (consecutive) {
            highestCard = Math.max(highestCard, values[i + 4]);
          }
        }
        
        // Check wheel straight flush
        const wheelValues = [Value.Ace, Value.Two, Value.Three, Value.Four, Value.Five];
        if (wheelValues.every(v => values.includes(v))) {
          highestCard = Math.max(highestCard, Value.Five);
        }
      }
      
      return {
        ...winner,
        highCard: highestCard === Value.Ace ? 14 : highestCard
      };
    });
    
    const maxHigh = Math.max(...winnersWithHighCard.map(w => w.highCard));
    const tied = winnersWithHighCard.filter(w => w.highCard === maxHigh);
    
    if (tied.length === 1) {
      return {
        player: tied[0].player,
        hand: tied[0].hand,
        cardIndex: tied[0].cardIndex,
        cards: tied[0].cards
      };
    }
    
    return tied.map(w => ({
      player: w.player,
      hand: w.hand,
      cardIndex: w.cardIndex,
      cards: w.cards
    }));
  }

  // if royal flush
  if (winnerHand === 0) {
    // Royal flush always ties - all are 10-J-Q-K-A of same suit
    return winners;
  }

  // Default: return all winners if no tie-breaker implemented yet
  return winners;
};
