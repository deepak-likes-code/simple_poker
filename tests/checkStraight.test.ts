import { Card, Suit, Value } from "../src/card";
import { checkStraight } from "../src/winner";

describe("checkStraight - Five Consecutive Cards", () => {
  describe("Valid Straight Hands", () => {
    it("should return true for Broadway straight (10-J-Q-K-A)", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.King },
        { suit: Suit.Clubs, value: Value.Queen },
        { suit: Suit.Spades, value: Value.Jack },
        { suit: Suit.Hearts, value: Value.Ten },
        { suit: Suit.Diamonds, value: Value.Two },
        { suit: Suit.Clubs, value: Value.Three },
      ];
      expect(checkStraight(cards)).toBe(true);
    });

    it("should return true for Wheel straight (A-2-3-4-5)", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.Two },
        { suit: Suit.Clubs, value: Value.Three },
        { suit: Suit.Spades, value: Value.Four },
        { suit: Suit.Hearts, value: Value.Five },
        { suit: Suit.Diamonds, value: Value.King },
        { suit: Suit.Clubs, value: Value.Queen },
      ];
      expect(checkStraight(cards)).toBe(true);
    });

    it("should return true for middle straight (6-7-8-9-10)", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Six },
        { suit: Suit.Diamonds, value: Value.Seven },
        { suit: Suit.Clubs, value: Value.Eight },
        { suit: Suit.Spades, value: Value.Nine },
        { suit: Suit.Hearts, value: Value.Ten },
        { suit: Suit.Diamonds, value: Value.Ace },
        { suit: Suit.Clubs, value: Value.King },
      ];
      expect(checkStraight(cards)).toBe(true);
    });

    it("should return true for low straight (2-3-4-5-6)", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Two },
        { suit: Suit.Diamonds, value: Value.Three },
        { suit: Suit.Clubs, value: Value.Four },
        { suit: Suit.Spades, value: Value.Five },
        { suit: Suit.Hearts, value: Value.Six },
        { suit: Suit.Diamonds, value: Value.King },
        { suit: Suit.Clubs, value: Value.Ace },
      ];
      expect(checkStraight(cards)).toBe(true);
    });

    it("should return true when straight is mixed with other cards", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Seven },
        { suit: Suit.Diamonds, value: Value.Eight },
        { suit: Suit.Clubs, value: Value.Nine },
        { suit: Suit.Spades, value: Value.Ten },
        { suit: Suit.Hearts, value: Value.Jack },
        { suit: Suit.Diamonds, value: Value.Ace },
        { suit: Suit.Clubs, value: Value.Two },
      ];
      expect(checkStraight(cards)).toBe(true);
    });

    it("should return true with duplicate cards (ignores duplicates)", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Nine },
        { suit: Suit.Diamonds, value: Value.Nine },
        { suit: Suit.Clubs, value: Value.Ten },
        { suit: Suit.Spades, value: Value.Jack },
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Diamonds, value: Value.King },
        { suit: Suit.Clubs, value: Value.Ace },
      ];
      expect(checkStraight(cards)).toBe(true);
    });
  });

  describe("Invalid Straight Hands", () => {
    it("should return false for K-A-2-3-4 (no wrapping)", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Diamonds, value: Value.Ace },
        { suit: Suit.Clubs, value: Value.Two },
        { suit: Suit.Spades, value: Value.Three },
        { suit: Suit.Hearts, value: Value.Four },
        { suit: Suit.Diamonds, value: Value.Seven },
        { suit: Suit.Clubs, value: Value.Eight },
      ];
      expect(checkStraight(cards)).toBe(false);
    });

    it("should return false when missing one card in sequence", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Two },
        { suit: Suit.Diamonds, value: Value.Three },
        { suit: Suit.Clubs, value: Value.Four },
        { suit: Suit.Spades, value: Value.Six },
        { suit: Suit.Hearts, value: Value.Seven },
        { suit: Suit.Diamonds, value: Value.King },
        { suit: Suit.Clubs, value: Value.Ace },
      ];
      expect(checkStraight(cards)).toBe(false);
    });

    it("should return false for scattered cards", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Two },
        { suit: Suit.Diamonds, value: Value.Five },
        { suit: Suit.Clubs, value: Value.Eight },
        { suit: Suit.Spades, value: Value.Jack },
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Diamonds, value: Value.Ace },
        { suit: Suit.Clubs, value: Value.Three },
      ];
      expect(checkStraight(cards)).toBe(false);
    });

    it("should return false when only 4 consecutive cards", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Seven },
        { suit: Suit.Diamonds, value: Value.Eight },
        { suit: Suit.Clubs, value: Value.Nine },
        { suit: Suit.Spades, value: Value.Ten },
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Diamonds, value: Value.Ace },
        { suit: Suit.Clubs, value: Value.Two },
      ];
      expect(checkStraight(cards)).toBe(false);
    });

    it("should return false for less than 5 unique cards", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.King },
        { suit: Suit.Clubs, value: Value.Queen },
        { suit: Suit.Spades, value: Value.Jack },
      ];
      expect(checkStraight(cards)).toBe(false);
    });
  });

  describe("Edge Cases for Straight", () => {
    it("should handle empty array", () => {
      const cards: Card[] = [];
      expect(checkStraight(cards)).toBe(false);
    });

    it("should handle single card", () => {
      const cards: Card[] = [{ suit: Suit.Hearts, value: Value.Ace }];
      expect(checkStraight(cards)).toBe(false);
    });

    it("should handle exactly 5 cards forming a straight", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Five },
        { suit: Suit.Diamonds, value: Value.Six },
        { suit: Suit.Clubs, value: Value.Seven },
        { suit: Suit.Spades, value: Value.Eight },
        { suit: Suit.Hearts, value: Value.Nine },
      ];
      expect(checkStraight(cards)).toBe(true);
    });

    it("should handle multiple possible straights (chooses any)", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.Two },
        { suit: Suit.Clubs, value: Value.Three },
        { suit: Suit.Spades, value: Value.Four },
        { suit: Suit.Hearts, value: Value.Five },
        { suit: Suit.Diamonds, value: Value.Six },
        { suit: Suit.Clubs, value: Value.Seven },
      ];
      expect(checkStraight(cards)).toBe(true);
    });
  });

  describe("Special Ace Cases", () => {
    it("should handle Ace as low in A-2-3-4-5", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.Two },
        { suit: Suit.Clubs, value: Value.Three },
        { suit: Suit.Spades, value: Value.Four },
        { suit: Suit.Hearts, value: Value.Five },
        { suit: Suit.Diamonds, value: Value.King },
        { suit: Suit.Clubs, value: Value.Queen },
      ];
      expect(checkStraight(cards)).toBe(true);
    });

    it("should handle Ace as high in 10-J-Q-K-A", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ten },
        { suit: Suit.Diamonds, value: Value.Jack },
        { suit: Suit.Clubs, value: Value.Queen },
        { suit: Suit.Spades, value: Value.King },
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.Two },
        { suit: Suit.Clubs, value: Value.Three },
      ];
      expect(checkStraight(cards)).toBe(true);
    });

    it("should reject Q-K-A-2-3 (Ace cannot wrap)", () => {
      const cards: Card[] = [
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Diamonds, value: Value.King },
        { suit: Suit.Clubs, value: Value.Ace },
        { suit: Suit.Spades, value: Value.Two },
        { suit: Suit.Hearts, value: Value.Three },
        { suit: Suit.Diamonds, value: Value.Seven },
        { suit: Suit.Clubs, value: Value.Eight },
      ];
      expect(checkStraight(cards)).toBe(false);
    });
  });
});