import { Card, Suit, Value } from "./card";

const createDeck = (): Card[] => {
  const deck: Card[] = [];
  // TypeScript enums have both number keys and string keys
  // We only want the number values (0, 1, 2, 3 for Suit and 0-12 for Value)
  const suits = Object.keys(Suit)
    .filter((key) => !isNaN(Number(key)))
    .map(Number);
  const values = Object.keys(Value)
    .filter((key) => !isNaN(Number(key)))
    .map(Number);

  for (const suit of suits) {
    for (const value of values) {
      deck.push({ suit, value });
    }
  }
  return deck;
};

const shuffle = (cards: Card[]) => {
  // shuffle the deck using Fisher-Yates algorithm

  let m = cards.length;
  let t;
  let i;

  // While there remain elements to shuffle…
  while (m) {
    // Pick a remaining element…
    i = Math.floor(Math.random() * m--);

    // And swap it with the current element.
    t = cards[m];
    cards[m] = cards[i];
    cards[i] = t;
  }

  return cards;
};

const dealCards = (shuffledCards: Card[], numberofPlayers: number) => {
  const communityCards: Card[] = [];
  const playerCards: Card[][] = [];

  // player cards
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < numberofPlayers; i++) {
      if (j === 0) {
        playerCards.push([]);
      }

      const card = shuffledCards.pop();
      if (card) {
        playerCards[i].push(card);
      }
    }
  }

  //community cards

  // burn a card

  shuffledCards.pop();

  for (let n = 0; n < 3; n++) {
    const card = shuffledCards.pop();
    if (card) {
      communityCards.push(card);
    }
  }

  // burn a card
  shuffledCards.pop();
  communityCards.push(shuffledCards.pop()!);

  //   burn another card
  shuffledCards.pop();
  communityCards.push(shuffledCards.pop()!);

  return { communityCards, playerCards };
};

// Helper function to get string representation of a card

export { shuffle, createDeck, dealCards };
