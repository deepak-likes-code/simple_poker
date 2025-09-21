import { Card, Suit, Value } from "./card";
import { findBetterCards } from "./helper";

export interface Winner {
  player: number;
  hand: any;
  cardIndex: number;
  cards: Card[];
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

export const findWinner = (playerCards: Card[][], communityCards: Card[]) => {
  const hands = [];

  for (let cards = 0; cards < playerCards.length; cards++) {
    hands[cards] = {
      player: cards + 1,
      hand: checkPokerHand(playerCards[cards], communityCards),
      cardIndex: pokerHands.indexOf(
        checkPokerHand(playerCards[cards], communityCards)
      ),
      cards: playerCards[cards],
    };
  }

  hands.sort((a, b) => {
    if (a.cardIndex < b.cardIndex) {
      return -1;
    }
    if (a.cardIndex > b.cardIndex) {
      return 1;
    }
    return 0;
  });

  const winningHand = hands[0].cardIndex;
  const winners = hands.filter((hand) => hand.cardIndex === winningHand);

  let finalWinners = winners;

  if (winners.length > 1) {
    const tieBreakResult = findBetterCards(winners, communityCards);
    finalWinners = Array.isArray(tieBreakResult)
      ? tieBreakResult
      : [tieBreakResult];
  }

  return {
    hands,
    winners: finalWinners,
  };
};

export const checkPokerHand = (playerCards: Card[], communityCards: Card[]) => {
  const allCards = [...playerCards, ...communityCards];

  if (checkRoyalFlush(allCards)) {
    return pokerHands[0];
  }

  if (checkStraightFlush(allCards)) {
    return pokerHands[1];
  }
  if (checkFourOfAKind(allCards)) {
    return pokerHands[2];
  }
  if (checkFullHouse(allCards)) {
    return pokerHands[3];
  }
  if (checkFlush(allCards)) {
    return pokerHands[4];
  }
  if (checkStraight(allCards)) {
    return pokerHands[5];
  }
  if (checkThreeOfAKind(allCards)) {
    return pokerHands[6];
  }
  if (checkTwoPair(allCards)) {
    return pokerHands[7];
  }
  if (checkOnePair(allCards)) {
    return pokerHands[8];
  }
  return pokerHands[9];
};

export const checkRoyalFlush = (allCards: Card[]): boolean => {
  for (let suit = 0; suit < 4; suit++) {
    const cardsOfSuit = allCards.filter((card) => card.suit === suit);

    if (cardsOfSuit.length < 5) continue;

    const royalValues = [
      Value.Ace,
      Value.King,
      Value.Queen,
      Value.Jack,
      Value.Ten,
    ];

    const hasAllRoyalValues = royalValues.every((value) => {
      return cardsOfSuit.some((card) => card.value === value);
    });

    if (hasAllRoyalValues) {
      return true;
    }
  }

  return false;
};

const checkStraightFlush = (allCards: Card[]): boolean => {
  return checkFlush(allCards) && checkStraight(allCards);
};

export const checkFlush = (allCards: Card[]): boolean => {
  for (let suit = 0; suit < 4; suit++) {
    const cardsOfSuit = allCards.filter((card) => card.suit === suit);

    if (cardsOfSuit.length >= 5) return true;
  }
  return false;
};

export const checkFullHouse = (allCards: Card[]): boolean => {
  // TODO: Fix logic - should check for three of a kind AND a pair
  return checkThreeOfAKind(allCards) && checkOnePair(allCards);
};

export const checkStraight = (allCards: Card[]): boolean => {
  // 1. Get unique card values (remove duplicates)
  const uniqueValues = [...new Set(allCards.map((card) => card.value))];

  // 2. Sort the values
  uniqueValues.sort((a, b) => a - b);

  // 3. Check for 5 consecutive values
  for (let i = 0; i <= uniqueValues.length - 5; i++) {
    let consecutive = true;
    for (let j = 1; j < 5; j++) {
      if (uniqueValues[i + j] !== uniqueValues[i] + j) {
        consecutive = false;
        break;
      }
    }
    if (consecutive) return true;
  }

  // 4. Special case: Check for A-2-3-4-5 (wheel straight)
  const wheelStraight = [
    Value.Ace,
    Value.Two,
    Value.Three,
    Value.Four,
    Value.Five,
  ];
  const hasWheelStraight = wheelStraight.every((value) =>
    uniqueValues.includes(value)
  );

  // 5. Special case: Check for 10-J-Q-K-A (broadway straight)
  const broadwayStraight = [
    Value.Ten,
    Value.Jack,
    Value.Queen,
    Value.King,
    Value.Ace,
  ];
  const hasBroadwayStraight = broadwayStraight.every((value) =>
    uniqueValues.includes(value)
  );

  return hasWheelStraight || hasBroadwayStraight;
};

export const checkFourOfAKind = (allCards: Card[]): boolean => {
  for (let value = 0; value < 13; value++) {
    const cardsOfValue = allCards.filter((card) => card.value === value);

    if (cardsOfValue.length >= 4) {
      return true;
    }
  }
  return false;
};

export const checkThreeOfAKind = (allCards: Card[]): boolean => {
  for (let value = 0; value < 13; value++) {
    const cardsOfValue = allCards.filter((card) => card.value === value);

    if (cardsOfValue.length === 3) {
      return true;
    }
  }
  return false;
};

export const checkTwoPair = (allCards: Card[]): boolean => {
  let pairs = 0;
  for (let value = 0; value < 13; value++) {
    const cardsOfValue = allCards.filter((card) => card.value === value);

    if (cardsOfValue.length === 2) {
      pairs++;
    }
  }
  return pairs >= 2;
};

export const checkOnePair = (allCards: Card[]): boolean => {
  for (let value = 0; value < 13; value++) {
    const cardsOfValue = allCards.filter((card) => card.value === value);

    if (cardsOfValue.length === 2) {
      return true;
    }
  }
  return false;
};

export const checkHighCard = (allCards: Card[]): boolean => {
  // High card is always true if we have at least one card
  return allCards.length > 0;
};
