import { Card, Suit, Value } from "../src/card";
import { checkFourOfAKind } from "../src/winner";

describe("checkFourOfAKind - Four Cards of Same Value", () => {
  it("should return true when there are 4 cards of the same value", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.Ace },
      { suit: Suit.Spades, value: Value.Ace },
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
    ];
    expect(checkFourOfAKind(cards)).toBe(true);
  });

  it("should return true for four Kings", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Diamonds, value: Value.King },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.King },
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
    ];
    expect(checkFourOfAKind(cards)).toBe(true);
  });

  it("should return false when there are less than 4 cards of the same value", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.Ace },
      { suit: Suit.Spades, value: Value.King },
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
    ];
    expect(checkFourOfAKind(cards)).toBe(false);
  });

  it("should return false when there are multiple pairs but no quads", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.King },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Diamonds, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
    ];
    expect(checkFourOfAKind(cards)).toBe(false);
  });

  it("should return false for empty array", () => {
    const cards: Card[] = [];
    expect(checkFourOfAKind(cards)).toBe(false);
  });

  it("should return false for single card", () => {
    const cards: Card[] = [{ suit: Suit.Hearts, value: Value.Ace }];
    expect(checkFourOfAKind(cards)).toBe(false);
  });
});