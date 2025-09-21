import { Card, Suit, Value } from "../src/card";
import { checkFlush } from "../src/winner";

describe("checkFlush - Five Cards of Same Suit", () => {
  it("should return true when there are exactly 5 cards of the same suit", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Diamonds, value: Value.Two },
      { suit: Suit.Clubs, value: Value.Three },
    ];
    expect(checkFlush(cards)).toBe(true);
  });

  it("should return true when there are more than 5 cards of the same suit", () => {
    const cards: Card[] = [
      { suit: Suit.Spades, value: Value.Two },
      { suit: Suit.Spades, value: Value.Three },
      { suit: Suit.Spades, value: Value.Four },
      { suit: Suit.Spades, value: Value.Five },
      { suit: Suit.Spades, value: Value.Six },
      { suit: Suit.Spades, value: Value.Seven },
      { suit: Suit.Hearts, value: Value.Ace },
    ];
    expect(checkFlush(cards)).toBe(true);
  });

  it("should return false when there are less than 5 cards of the same suit", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Diamonds, value: Value.Ten },
      { suit: Suit.Clubs, value: Value.Nine },
      { suit: Suit.Spades, value: Value.Eight },
    ];
    expect(checkFlush(cards)).toBe(false);
  });

  it("should return false for empty array", () => {
    const cards: Card[] = [];
    expect(checkFlush(cards)).toBe(false);
  });

  it("should return false for array with less than 5 cards total", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
    ];
    expect(checkFlush(cards)).toBe(false);
  });

  it("should return false for single card", () => {
    const cards: Card[] = [{ suit: Suit.Hearts, value: Value.Ace }];
    expect(checkFlush(cards)).toBe(false);
  });
});