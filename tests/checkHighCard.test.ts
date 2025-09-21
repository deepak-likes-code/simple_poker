import { Card, Suit, Value } from "../src/card";
import { checkHighCard } from "../src/winner";

describe("checkHighCard - At Least One Card Present", () => {
  it("should return true when there is at least one card", () => {
    const cards: Card[] = [{ suit: Suit.Hearts, value: Value.Ace }];
    expect(checkHighCard(cards)).toBe(true);
  });

  it("should return true for any non-empty hand", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Two },
      { suit: Suit.Diamonds, value: Value.Three },
      { suit: Suit.Clubs, value: Value.Five },
      { suit: Suit.Spades, value: Value.Seven },
      { suit: Suit.Hearts, value: Value.Nine },
    ];
    expect(checkHighCard(cards)).toBe(true);
  });

  it("should return true for single Ace", () => {
    const cards: Card[] = [{ suit: Suit.Hearts, value: Value.Ace }];
    expect(checkHighCard(cards)).toBe(true);
  });

  it("should return true for single Two", () => {
    const cards: Card[] = [{ suit: Suit.Hearts, value: Value.Two }];
    expect(checkHighCard(cards)).toBe(true);
  });

  it("should return true for seven cards", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.King },
      { suit: Suit.Clubs, value: Value.Queen },
      { suit: Suit.Spades, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Diamonds, value: Value.Nine },
      { suit: Suit.Clubs, value: Value.Eight },
    ];
    expect(checkHighCard(cards)).toBe(true);
  });

  it("should return true even when other poker hands are present", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
    ];
    expect(checkHighCard(cards)).toBe(true);
  });

  it("should return false for empty array", () => {
    const cards: Card[] = [];
    expect(checkHighCard(cards)).toBe(false);
  });
});