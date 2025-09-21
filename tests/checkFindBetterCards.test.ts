import { findBetterCards } from "../src/helper";
import { Card, Suit, Value } from "../src/card";

describe("findBetterCards - High Card", () => {
  it("should return player with Ace high over King high", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Seven },
      { suit: Suit.Diamonds, value: Value.Five },
      { suit: Suit.Clubs, value: Value.Three },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "High Card",
        cardIndex: 9,
        cards: [
          { suit: Suit.Hearts, value: Value.Ace },
          { suit: Suit.Diamonds, value: Value.Six },
        ],
      },
      {
        player: 2,
        hand: "High Card",
        cardIndex: 9,
        cards: [
          { suit: Suit.Hearts, value: Value.King },
          { suit: Suit.Diamonds, value: Value.Queen },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });

  it("should return player with better second card when first cards are equal", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Seven },
      { suit: Suit.Diamonds, value: Value.Five },
      { suit: Suit.Clubs, value: Value.Three },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "High Card",
        cardIndex: 9,
        cards: [
          { suit: Suit.Hearts, value: Value.Ace },
          { suit: Suit.Diamonds, value: Value.King },
        ],
      },
      {
        player: 2,
        hand: "High Card",
        cardIndex: 9,
        cards: [
          { suit: Suit.Clubs, value: Value.Ace },
          { suit: Suit.Spades, value: Value.Queen },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });

  it("should return player with better kicker deep in comparison", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Diamonds, value: Value.Queen },
      { suit: Suit.Clubs, value: Value.Jack },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Three },
    ];

    const winners = [
      {
        player: 1,
        hand: "High Card",
        cardIndex: 9,
        cards: [
          { suit: Suit.Hearts, value: Value.Nine },
          { suit: Suit.Diamonds, value: Value.Eight },
        ],
      },
      {
        player: 2,
        hand: "High Card",
        cardIndex: 9,
        cards: [
          { suit: Suit.Clubs, value: Value.Nine },
          { suit: Suit.Spades, value: Value.Seven },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });

  it("should return both players when all 5 cards are identical", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.King },
      { suit: Suit.Clubs, value: Value.Queen },
      { suit: Suit.Spades, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
    ];

    const winners = [
      {
        player: 1,
        hand: "High Card",
        cardIndex: 9,
        cards: [
          { suit: Suit.Hearts, value: Value.Two },
          { suit: Suit.Diamonds, value: Value.Three },
        ],
      },
      {
        player: 2,
        hand: "High Card",
        cardIndex: 9,
        cards: [
          { suit: Suit.Clubs, value: Value.Four },
          { suit: Suit.Spades, value: Value.Five },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(Array.isArray(result)).toBe(true);
    if (Array.isArray(result)) {
      expect(result).toHaveLength(2);
      expect(result[0].player).toBe(1);
      expect(result[1].player).toBe(2);
    }
  });

  it("should handle three-way comparison correctly", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Seven },
      { suit: Suit.Diamonds, value: Value.Five },
      { suit: Suit.Clubs, value: Value.Three },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "High Card",
        cardIndex: 9,
        cards: [
          { suit: Suit.Hearts, value: Value.Ace },
          { suit: Suit.Diamonds, value: Value.Six },
        ],
      },
      {
        player: 2,
        hand: "High Card",
        cardIndex: 9,
        cards: [
          { suit: Suit.Clubs, value: Value.King },
          { suit: Suit.Spades, value: Value.Queen },
        ],
      },
      {
        player: 3,
        hand: "High Card",
        cardIndex: 9,
        cards: [
          { suit: Suit.Diamonds, value: Value.Ace },
          { suit: Suit.Clubs, value: Value.Eight },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 3 }));
  });

  it("should return multiple winners when they have identical high cards", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Diamonds, value: Value.Queen },
      { suit: Suit.Clubs, value: Value.Jack },
      { suit: Suit.Spades, value: Value.Ten },
      { suit: Suit.Hearts, value: Value.Nine },
    ];

    const winners = [
      {
        player: 1,
        hand: "High Card",
        cardIndex: 9,
        cards: [
          { suit: Suit.Hearts, value: Value.Two },
          { suit: Suit.Diamonds, value: Value.Three },
        ],
      },
      {
        player: 2,
        hand: "High Card",
        cardIndex: 9,
        cards: [
          { suit: Suit.Clubs, value: Value.Four },
          { suit: Suit.Spades, value: Value.Five },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(Array.isArray(result)).toBe(true);
    if (Array.isArray(result)) {
      expect(result).toHaveLength(2);
    }
  });
});

describe("findBetterCards - One Pair", () => {
  it("should return player with higher pair (Aces over Kings)", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Seven },
      { suit: Suit.Diamonds, value: Value.Five },
      { suit: Suit.Clubs, value: Value.Three },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Hearts, value: Value.Ace },
          { suit: Suit.Diamonds, value: Value.Ace },
        ],
      },
      {
        player: 2,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Hearts, value: Value.King },
          { suit: Suit.Spades, value: Value.King },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });

  it("should return player with better kicker when pairs are equal", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Diamonds, value: Value.Five },
      { suit: Suit.Clubs, value: Value.Three },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Hearts, value: Value.Queen },
          { suit: Suit.Diamonds, value: Value.King },
        ],
      },
      {
        player: 2,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Clubs, value: Value.Queen },
          { suit: Suit.Spades, value: Value.Jack },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });

  it("should return player with better second kicker when first kickers are equal", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.Three },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Hearts, value: Value.Ten },
          { suit: Suit.Diamonds, value: Value.Queen },
        ],
      },
      {
        player: 2,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Clubs, value: Value.Ten },
          { suit: Suit.Spades, value: Value.Jack },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });

  it("should return player with better third kicker when first two kickers are equal", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Three },
    ];

    const winners = [
      {
        player: 1,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Hearts, value: Value.Ten },
          { suit: Suit.Diamonds, value: Value.Five },
        ],
      },
      {
        player: 2,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Clubs, value: Value.Ten },
          { suit: Suit.Spades, value: Value.Four },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });

  it("should return both players when pair and all kickers are identical", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
    ];

    const winners = [
      {
        player: 1,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Hearts, value: Value.Ten },
          { suit: Suit.Diamonds, value: Value.Two },
        ],
      },
      {
        player: 2,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Clubs, value: Value.Ten },
          { suit: Suit.Spades, value: Value.Three },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(Array.isArray(result)).toBe(true);
    if (Array.isArray(result)) {
      expect(result).toHaveLength(2);
      expect(result[0].player).toBe(1);
      expect(result[1].player).toBe(2);
    }
  });

  it("should handle three-way comparison with different pairs correctly", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Seven },
      { suit: Suit.Diamonds, value: Value.Five },
      { suit: Suit.Clubs, value: Value.Three },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Hearts, value: Value.Queen },
          { suit: Suit.Diamonds, value: Value.Queen },
        ],
      },
      {
        player: 2,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Clubs, value: Value.King },
          { suit: Suit.Spades, value: Value.King },
        ],
      },
      {
        player: 3,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Diamonds, value: Value.Jack },
          { suit: Suit.Clubs, value: Value.Jack },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 2 }));
  });

  it("should correctly find pair from community cards", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Seven },
      { suit: Suit.Diamonds, value: Value.Seven },
      { suit: Suit.Clubs, value: Value.Three },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Hearts, value: Value.Ace },
          { suit: Suit.Diamonds, value: Value.King },
        ],
      },
      {
        player: 2,
        hand: "One Pair",
        cardIndex: 8,
        cards: [
          { suit: Suit.Clubs, value: Value.Ace },
          { suit: Suit.Spades, value: Value.Queen },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });
});

describe("findBetterCards - Two Pair", () => {
  it("should return player with higher top pair", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Seven },
      { suit: Suit.Diamonds, value: Value.Five },
      { suit: Suit.Clubs, value: Value.Three },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Two },
    ];

    const winners = [
      {
        player: 1,
        hand: "Two Pair",
        cardIndex: 7,
        cards: [
          { suit: Suit.Hearts, value: Value.Ace },
          { suit: Suit.Diamonds, value: Value.Ace },
        ],
      },
      {
        player: 2,
        hand: "Two Pair",
        cardIndex: 7,
        cards: [
          { suit: Suit.Hearts, value: Value.King },
          { suit: Suit.Spades, value: Value.King },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });

  it("should return player with higher second pair when top pairs are equal", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.Three },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "Two Pair",
        cardIndex: 7,
        cards: [
          { suit: Suit.Hearts, value: Value.King },
          { suit: Suit.Diamonds, value: Value.King },
        ],
      },
      {
        player: 2,
        hand: "Two Pair",
        cardIndex: 7,
        cards: [
          { suit: Suit.Hearts, value: Value.Queen },
          { suit: Suit.Spades, value: Value.Queen },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });
});

describe("findBetterCards - Three of a Kind", () => {
  it("should return player with higher three of a kind", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Seven },
      { suit: Suit.Diamonds, value: Value.Five },
      { suit: Suit.Clubs, value: Value.Three },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "Three of a Kind",
        cardIndex: 6,
        cards: [
          { suit: Suit.Hearts, value: Value.Ace },
          { suit: Suit.Diamonds, value: Value.Ace },
          { suit: Suit.Clubs, value: Value.Ace },
        ],
      },
      {
        player: 2,
        hand: "Three of a Kind",
        cardIndex: 6,
        cards: [
          { suit: Suit.Hearts, value: Value.King },
          { suit: Suit.Spades, value: Value.King },
          { suit: Suit.Clubs, value: Value.King },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });
});

describe("findBetterCards - Straight", () => {
  it("should return player with higher straight", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Six },
      { suit: Suit.Diamonds, value: Value.Seven },
      { suit: Suit.Clubs, value: Value.Eight },
      { suit: Suit.Spades, value: Value.Nine },
      { suit: Suit.Hearts, value: Value.Two },
    ];

    const winners = [
      {
        player: 1,
        hand: "Straight",
        cardIndex: 5,
        cards: [
          { suit: Suit.Hearts, value: Value.Ten },
          { suit: Suit.Diamonds, value: Value.Jack },
        ],
      },
      {
        player: 2,
        hand: "Straight",
        cardIndex: 5,
        cards: [
          { suit: Suit.Hearts, value: Value.Five },
          { suit: Suit.Spades, value: Value.Four },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });

  it("should handle wheel straight correctly", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Two },
      { suit: Suit.Diamonds, value: Value.Three },
      { suit: Suit.Clubs, value: Value.Four },
      { suit: Suit.Spades, value: Value.Five },
      { suit: Suit.Hearts, value: Value.King },
    ];

    const winners = [
      {
        player: 1,
        hand: "Straight",
        cardIndex: 5,
        cards: [
          { suit: Suit.Hearts, value: Value.Ace },
          { suit: Suit.Diamonds, value: Value.Queen },
        ],
      },
      {
        player: 2,
        hand: "Straight",
        cardIndex: 5,
        cards: [
          { suit: Suit.Hearts, value: Value.Six },
          { suit: Suit.Spades, value: Value.Seven },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 2 })); // 7-high beats wheel
  });
});

describe("findBetterCards - Flush", () => {
  it("should return player with higher flush cards", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Seven },
      { suit: Suit.Hearts, value: Value.Five },
      { suit: Suit.Hearts, value: Value.Three },
      { suit: Suit.Hearts, value: Value.Two },
      { suit: Suit.Diamonds, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "Flush",
        cardIndex: 4,
        cards: [
          { suit: Suit.Hearts, value: Value.Ace },
          { suit: Suit.Hearts, value: Value.King },
        ],
      },
      {
        player: 2,
        hand: "Flush",
        cardIndex: 4,
        cards: [
          { suit: Suit.Hearts, value: Value.Queen },
          { suit: Suit.Hearts, value: Value.Jack },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });
});

describe("findBetterCards - Full House", () => {
  it("should return player with higher three of a kind in full house", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Two },
      { suit: Suit.Diamonds, value: Value.Two },
      { suit: Suit.Clubs, value: Value.Three },
      { suit: Suit.Spades, value: Value.Three },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "Full House",
        cardIndex: 3,
        cards: [
          { suit: Suit.Hearts, value: Value.Ace },
          { suit: Suit.Diamonds, value: Value.Ace },
          { suit: Suit.Clubs, value: Value.Ace },
        ],
      },
      {
        player: 2,
        hand: "Full House",
        cardIndex: 3,
        cards: [
          { suit: Suit.Hearts, value: Value.King },
          { suit: Suit.Spades, value: Value.King },
          { suit: Suit.Clubs, value: Value.King },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });

  it("should return player with higher pair when three of a kinds are equal", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.Ace },
      { suit: Suit.Spades, value: Value.Three },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "Full House",
        cardIndex: 3,
        cards: [
          { suit: Suit.Hearts, value: Value.King },
          { suit: Suit.Diamonds, value: Value.King },
        ],
      },
      {
        player: 2,
        hand: "Full House",
        cardIndex: 3,
        cards: [
          { suit: Suit.Hearts, value: Value.Queen },
          { suit: Suit.Spades, value: Value.Queen },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });
});

describe("findBetterCards - Four of a Kind", () => {
  it("should return player with higher four of a kind", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Seven },
      { suit: Suit.Diamonds, value: Value.Five },
      { suit: Suit.Clubs, value: Value.Three },
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "Four of a Kind",
        cardIndex: 2,
        cards: [
          { suit: Suit.Hearts, value: Value.Ace },
          { suit: Suit.Diamonds, value: Value.Ace },
          { suit: Suit.Clubs, value: Value.Ace },
          { suit: Suit.Spades, value: Value.Ace },
        ],
      },
      {
        player: 2,
        hand: "Four of a Kind",
        cardIndex: 2,
        cards: [
          { suit: Suit.Hearts, value: Value.King },
          { suit: Suit.Spades, value: Value.King },
          { suit: Suit.Clubs, value: Value.King },
          { suit: Suit.Diamonds, value: Value.King },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });

  it("should return player with higher kicker when quads are equal", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.Ace },
      { suit: Suit.Spades, value: Value.Ace },
      { suit: Suit.Hearts, value: Value.Four },
    ];

    const winners = [
      {
        player: 1,
        hand: "Four of a Kind",
        cardIndex: 2,
        cards: [
          { suit: Suit.Hearts, value: Value.King },
          { suit: Suit.Diamonds, value: Value.Two },
        ],
      },
      {
        player: 2,
        hand: "Four of a Kind",
        cardIndex: 2,
        cards: [
          { suit: Suit.Hearts, value: Value.Queen },
          { suit: Suit.Spades, value: Value.Three },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });
});

describe("findBetterCards - Straight Flush", () => {
  it("should return player with higher straight flush", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Six },
      { suit: Suit.Hearts, value: Value.Seven },
      { suit: Suit.Hearts, value: Value.Eight },
      { suit: Suit.Hearts, value: Value.Nine },
      { suit: Suit.Diamonds, value: Value.Two },
    ];

    const winners = [
      {
        player: 1,
        hand: "Straight Flush",
        cardIndex: 1,
        cards: [
          { suit: Suit.Hearts, value: Value.Ten },
          { suit: Suit.Diamonds, value: Value.Jack },
        ],
      },
      {
        player: 2,
        hand: "Straight Flush",
        cardIndex: 1,
        cards: [
          { suit: Suit.Hearts, value: Value.Five },
          { suit: Suit.Spades, value: Value.Four },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(result).toEqual(expect.objectContaining({ player: 1 }));
  });
});

describe("findBetterCards - Royal Flush", () => {
  it("should return all players with royal flush as tied", () => {
    const communityCards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Hearts, value: Value.Ace },
    ];

    const winners = [
      {
        player: 1,
        hand: "Royal Flush",
        cardIndex: 0,
        cards: [
          { suit: Suit.Diamonds, value: Value.Two },
          { suit: Suit.Diamonds, value: Value.Three },
        ],
      },
      {
        player: 2,
        hand: "Royal Flush",
        cardIndex: 0,
        cards: [
          { suit: Suit.Clubs, value: Value.Four },
          { suit: Suit.Spades, value: Value.Five },
        ],
      },
    ];

    const result = findBetterCards(winners, communityCards);
    expect(Array.isArray(result)).toBe(true);
    if (Array.isArray(result)) {
      expect(result).toHaveLength(2);
    }
  });
});
