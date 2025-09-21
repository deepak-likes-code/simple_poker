import { Card, Suit, Value } from "../src/card";
import { checkOnePair } from "../src/winner";

describe("checkOnePair - Two Cards of Same Value", () => {
  it("should return true when there are exactly 2 cards of the same value", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Diamonds, value: Value.Jack },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Hearts, value: Value.Nine },
      { suit: Suit.Hearts, value: Value.Eight },
    ];
    expect(checkOnePair(cards)).toBe(true);
  });

  it("should return true for pair of Aces", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Hearts, value: Value.Nine },
    ];
    expect(checkOnePair(cards)).toBe(true);
  });

  it("should return true for pair of Twos", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Two },
      { suit: Suit.Diamonds, value: Value.Two },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Hearts, value: Value.Nine },
    ];
    expect(checkOnePair(cards)).toBe(true);
  });

  it("should return false when there are no pairs", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.King },
      { suit: Suit.Clubs, value: Value.Queen },
      { suit: Suit.Spades, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Hearts, value: Value.Nine },
      { suit: Suit.Hearts, value: Value.Eight },
    ];
    expect(checkOnePair(cards)).toBe(false);
  });

  it("should return false when there are 3 cards of the same value (not exactly 2)", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Diamonds, value: Value.Jack },
      { suit: Suit.Clubs, value: Value.Jack },
      { suit: Suit.Spades, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Hearts, value: Value.Nine },
      { suit: Suit.Hearts, value: Value.Eight },
    ];
    expect(checkOnePair(cards)).toBe(false);
  });

  it("should return true even when there are two pairs (any pair qualifies)", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Diamonds, value: Value.Jack },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.King },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Hearts, value: Value.Nine },
      { suit: Suit.Hearts, value: Value.Eight },
    ];
    expect(checkOnePair(cards)).toBe(true);
  });

  it("should return false for empty array", () => {
    const cards: Card[] = [];
    expect(checkOnePair(cards)).toBe(false);
  });

  it("should return false for single card", () => {
    const cards: Card[] = [{ suit: Suit.Hearts, value: Value.Ace }];
    expect(checkOnePair(cards)).toBe(false);
  });
});