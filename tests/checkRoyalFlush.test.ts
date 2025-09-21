import { Card, Suit, Value } from "../src/card";
import { checkRoyalFlush } from "../src/winner";

describe("checkRoyalFlush - Highest Poker Hand", () => {
  describe("Valid Royal Flush Hands", () => {
    it("should return true for a Royal Flush in Hearts", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Jack },
        { suit: Suit.Hearts, value: Value.Ten },
        { suit: Suit.Diamonds, value: Value.Two },
        { suit: Suit.Clubs, value: Value.Three },
      ];
      expect(checkRoyalFlush(cards)).toBe(true);
    });

    it("should return true for a Royal Flush in Spades", () => {
      const cards: Card[] = [
        { suit: Suit.Spades, value: Value.Ace },
        { suit: Suit.Spades, value: Value.King },
        { suit: Suit.Spades, value: Value.Queen },
        { suit: Suit.Spades, value: Value.Jack },
        { suit: Suit.Spades, value: Value.Ten },
        { suit: Suit.Hearts, value: Value.Two },
        { suit: Suit.Clubs, value: Value.Three },
      ];
      expect(checkRoyalFlush(cards)).toBe(true);
    });

    it("should return true for a Royal Flush in Diamonds", () => {
      const cards: Card[] = [
        { suit: Suit.Diamonds, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.King },
        { suit: Suit.Diamonds, value: Value.Queen },
        { suit: Suit.Diamonds, value: Value.Jack },
        { suit: Suit.Diamonds, value: Value.Ten },
        { suit: Suit.Hearts, value: Value.Two },
        { suit: Suit.Clubs, value: Value.Three },
      ];
      expect(checkRoyalFlush(cards)).toBe(true);
    });

    it("should return true for a Royal Flush in Clubs", () => {
      const cards: Card[] = [
        { suit: Suit.Clubs, value: Value.Ace },
        { suit: Suit.Clubs, value: Value.King },
        { suit: Suit.Clubs, value: Value.Queen },
        { suit: Suit.Clubs, value: Value.Jack },
        { suit: Suit.Clubs, value: Value.Ten },
        { suit: Suit.Hearts, value: Value.Two },
        { suit: Suit.Diamonds, value: Value.Three },
      ];
      expect(checkRoyalFlush(cards)).toBe(true);
    });

    it("should return true even with extra cards of the same suit", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Jack },
        { suit: Suit.Hearts, value: Value.Ten },
        { suit: Suit.Hearts, value: Value.Nine },
        { suit: Suit.Hearts, value: Value.Eight },
      ];
      expect(checkRoyalFlush(cards)).toBe(true);
    });
  });

  describe("Invalid Royal Flush Hands", () => {
    it("should return false when missing one royal card", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Jack },
        { suit: Suit.Hearts, value: Value.Nine },
        { suit: Suit.Diamonds, value: Value.Ten },
        { suit: Suit.Clubs, value: Value.Three },
      ];
      expect(checkRoyalFlush(cards)).toBe(false);
    });

    it("should return false when royal cards are in different suits", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.King },
        { suit: Suit.Clubs, value: Value.Queen },
        { suit: Suit.Spades, value: Value.Jack },
        { suit: Suit.Hearts, value: Value.Ten },
        { suit: Suit.Hearts, value: Value.Nine },
        { suit: Suit.Hearts, value: Value.Eight },
      ];
      expect(checkRoyalFlush(cards)).toBe(false);
    });

    it("should return false for a straight flush that is not royal", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Jack },
        { suit: Suit.Hearts, value: Value.Ten },
        { suit: Suit.Hearts, value: Value.Nine },
        { suit: Suit.Diamonds, value: Value.Ace },
        { suit: Suit.Clubs, value: Value.Two },
      ];
      expect(checkRoyalFlush(cards)).toBe(false);
    });

    it("should return false for less than 5 cards of the same suit", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Jack },
        { suit: Suit.Diamonds, value: Value.Ten },
        { suit: Suit.Clubs, value: Value.Nine },
        { suit: Suit.Spades, value: Value.Eight },
      ];
      expect(checkRoyalFlush(cards)).toBe(false);
    });

    it("should return false for empty array", () => {
      const cards: Card[] = [];
      expect(checkRoyalFlush(cards)).toBe(false);
    });

    it("should return false for single card", () => {
      const cards: Card[] = [{ suit: Suit.Hearts, value: Value.Ace }];
      expect(checkRoyalFlush(cards)).toBe(false);
    });
  });
});