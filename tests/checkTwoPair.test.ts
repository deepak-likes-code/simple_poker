import { Card, Suit, Value } from "../src/card";
import { checkTwoPair } from "../src/winner";

describe("checkTwoPair - Two Different Pairs", () => {
  it("should return true when there are two different pairs", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Diamonds, value: Value.Jack },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.King },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Hearts, value: Value.Nine },
      { suit: Suit.Hearts, value: Value.Eight },
    ];
    expect(checkTwoPair(cards)).toBe(true);
  });

  it("should return true for Aces and Kings", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.King },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
    ];
    expect(checkTwoPair(cards)).toBe(true);
  });

  it("should return true when there are more than two pairs", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Diamonds, value: Value.Jack },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.King },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Diamonds, value: Value.Ten },
      { suit: Suit.Hearts, value: Value.Nine },
    ];
    expect(checkTwoPair(cards)).toBe(true);
  });

  it("should return false when there is only one pair", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Diamonds, value: Value.Jack },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Hearts, value: Value.Nine },
      { suit: Suit.Hearts, value: Value.Eight },
    ];
    expect(checkTwoPair(cards)).toBe(false);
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
    expect(checkTwoPair(cards)).toBe(false);
  });

  it("should return false when there are three of a kind", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Diamonds, value: Value.King },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Hearts, value: Value.Nine },
    ];
    expect(checkTwoPair(cards)).toBe(false);
  });

  it("should return false for empty array", () => {
    const cards: Card[] = [];
    expect(checkTwoPair(cards)).toBe(false);
  });

  it("should return false for single card", () => {
    const cards: Card[] = [{ suit: Suit.Hearts, value: Value.Ace }];
    expect(checkTwoPair(cards)).toBe(false);
  });
});