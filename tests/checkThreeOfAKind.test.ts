import { Card, Suit, Value } from "../src/card";
import { checkThreeOfAKind } from "../src/winner";

describe("checkThreeOfAKind - Three Cards of Same Value", () => {
  it("should return true when there are exactly 3 cards of the same value", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Diamonds, value: Value.King },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.Ace },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
    ];
    expect(checkThreeOfAKind(cards)).toBe(true);
  });

  it("should return true for three Aces", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.Ace },
      { suit: Suit.Spades, value: Value.King },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
    ];
    expect(checkThreeOfAKind(cards)).toBe(true);
  });

  it("should return false when there are no 3 cards of the same value", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Ace },
      { suit: Suit.Diamonds, value: Value.Ace },
      { suit: Suit.Clubs, value: Value.King },
      { suit: Suit.Spades, value: Value.King },
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
    ];
    expect(checkThreeOfAKind(cards)).toBe(false);
  });

  it("should return false when there are 4 cards of the same value (not exactly 3)", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.Queen },
      { suit: Suit.Diamonds, value: Value.Queen },
      { suit: Suit.Clubs, value: Value.Queen },
      { suit: Suit.Spades, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
    ];
    expect(checkThreeOfAKind(cards)).toBe(false);
  });

  it("should return false when there are only pairs", () => {
    const cards: Card[] = [
      { suit: Suit.Hearts, value: Value.King },
      { suit: Suit.Diamonds, value: Value.King },
      { suit: Suit.Clubs, value: Value.Queen },
      { suit: Suit.Spades, value: Value.Queen },
      { suit: Suit.Hearts, value: Value.Jack },
      { suit: Suit.Hearts, value: Value.Ten },
      { suit: Suit.Hearts, value: Value.Nine },
    ];
    expect(checkThreeOfAKind(cards)).toBe(false);
  });

  it("should return false for empty array", () => {
    const cards: Card[] = [];
    expect(checkThreeOfAKind(cards)).toBe(false);
  });

  it("should return false for single card", () => {
    const cards: Card[] = [{ suit: Suit.Hearts, value: Value.Ace }];
    expect(checkThreeOfAKind(cards)).toBe(false);
  });
});