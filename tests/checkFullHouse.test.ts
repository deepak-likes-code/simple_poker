import { Card, Suit, Value } from "../src/card";
import { checkFullHouse } from "../src/winner";

describe("checkFullHouse - Three of a Kind plus a Pair", () => {
  it("should return true for Aces full of Kings", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.Ace },
      { suit: Suit.Spades, value: Value.King },
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Diamonds, value: Value.Queen },
      { suit: Suit.Clubs, value: Value.Jack },
    ];
    expect(checkFullHouse(cards)).toBe(true);
  });

  it("should return true for Kings full of Queens", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Diamonds, value: Value.King },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Diamonds, value: Value.Jack },
      { suit: Suit.Clubs, value: Value.Ten },
    ];
    expect(checkFullHouse(cards)).toBe(true);
  });

  it("should return true for Twos full of Threes", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Two },
      { suit: Suit.Diamonds, value: Value.Two },
      { suit: Suit.Clubs, value: Value.Two },
      { suit: Suit.Spades, value: Value.Three },
      { suit: Suit.Hearts, value: Value.Three },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.King },
    ];
    expect(checkFullHouse(cards)).toBe(true);
  });

  it("should return false when there is only three of a kind", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Diamonds, value: Value.King },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.Ace },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Diamonds, value: Value.Jack },
      { suit: Suit.Clubs, value: Value.Ten },
    ];
    expect(checkFullHouse(cards)).toBe(false);
  });

  it("should return false when there is only a pair", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Diamonds, value: Value.King },
      { suit: Suit.Clubs, value: Value.Queen },
      { suit: Suit.Spades, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Diamonds, value: Value.Nine },
      { suit: Suit.Clubs, value: Value.Eight },
    ];
    expect(checkFullHouse(cards)).toBe(false);
  });

  it("should return false when there are two pairs but no three of a kind", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Diamonds, value: Value.King },
      { suit: Suit.Clubs, value: Value.Queen },
      { suit: Suit.Spades, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Diamonds, value: Value.Ten },
      { suit: Suit.Clubs, value: Value.Nine },
    ];
    expect(checkFullHouse(cards)).toBe(false);
  });

  it("should return false for four of a kind", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Diamonds, value: Value.King },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.King },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Diamonds, value: Value.Jack },
      { suit: Suit.Clubs, value: Value.Ten },
    ];
    expect(checkFullHouse(cards)).toBe(false);
  });

  it("should return false for high card only", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.King },
      { suit: Suit.Clubs, value: Value.Queen },
      { suit: Suit.Spades, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Nine },
      { suit: Suit.Diamonds, value: Value.Seven },
      { suit: Suit.Clubs, value: Value.Five },
    ];
    expect(checkFullHouse(cards)).toBe(false);
  });

  it("should return false for empty array", () => {
    const cards: Card[] = [];
    expect(checkFullHouse(cards)).toBe(false);
  });

  it("should return false for single card", () => {
    const cards: Card[] = [{ suit: Suit.Hearts, value: Value.Ace }];
    expect(checkFullHouse(cards)).toBe(false);
  });
});