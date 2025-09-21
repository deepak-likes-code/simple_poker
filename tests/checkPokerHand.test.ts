import { Card, Suit, Value } from "../src/card";
import { checkPokerHand } from "../src/winner";

describe("checkPokerHand - Complete Hand Evaluation Integration Tests", () => {
  describe("Hand Ranking Priority", () => {
    it("should return 'Royal Flush' for A-K-Q-J-10 of same suit", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Hearts, value: Value.King },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Jack },
        { suit: Suit.Hearts, value: Value.Ten },
        { suit: Suit.Diamonds, value: Value.Two },
        { suit: Suit.Clubs, value: Value.Three },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Royal Flush");
    });

    it("should return 'Four of a Kind' when player has quad aces", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.Ace },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Clubs, value: Value.Ace },
        { suit: Suit.Spades, value: Value.Ace },
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Diamonds, value: Value.Queen },
        { suit: Suit.Clubs, value: Value.Jack },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Four of a Kind");
    });

    it("should return 'Full House' when player has full house", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Spades, value: Value.Ace },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Diamonds, value: Value.Ace },
        { suit: Suit.Clubs, value: Value.King },
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Spades, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Jack },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Full House");
    });

    it("should return 'Flush' when player has hearts flush", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Two },
        { suit: Suit.Hearts, value: Value.Seven },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Hearts, value: Value.Nine },
        { suit: Suit.Diamonds, value: Value.Jack },
        { suit: Suit.Clubs, value: Value.Ten },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Flush");
    });

    it("should return 'Straight' when player has broadway straight", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.King },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Clubs, value: Value.Queen },
        { suit: Suit.Spades, value: Value.Jack },
        { suit: Suit.Hearts, value: Value.Ten },
        { suit: Suit.Diamonds, value: Value.Two },
        { suit: Suit.Clubs, value: Value.Three },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Straight");
    });

    it("should return 'Three of a Kind' when player has trip kings", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Diamonds, value: Value.King },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Clubs, value: Value.King },
        { suit: Suit.Spades, value: Value.Eight },
        { suit: Suit.Hearts, value: Value.Five },
        { suit: Suit.Diamonds, value: Value.Three },
        { suit: Suit.Clubs, value: Value.Two },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Three of a Kind");
    });

    it("should return 'Two Pair' when player has two pairs", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Diamonds, value: Value.Queen },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Clubs, value: Value.King },
        { suit: Suit.Spades, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Eight },
        { suit: Suit.Diamonds, value: Value.Five },
        { suit: Suit.Clubs, value: Value.Three },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Two Pair");
    });

    it("should return 'One Pair' when player has pocket pair", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Diamonds, value: Value.King },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Clubs, value: Value.Ace },
        { suit: Suit.Spades, value: Value.Eight },
        { suit: Suit.Hearts, value: Value.Six },
        { suit: Suit.Diamonds, value: Value.Four },
        { suit: Suit.Clubs, value: Value.Two },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("One Pair");
    });

    it("should return 'High Card' when no other hand is made", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Two },
        { suit: Suit.Diamonds, value: Value.Seven },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Clubs, value: Value.Ace },
        { suit: Suit.Spades, value: Value.King },
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Diamonds, value: Value.Jack },
        { suit: Suit.Clubs, value: Value.Nine },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("High Card");
    });
  });

  describe("Texas Hold'em Scenarios", () => {
    it("should evaluate best hand from 7 cards (2 player + 5 community)", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Spades, value: Value.Ace },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Diamonds, value: Value.Ace },
        { suit: Suit.Clubs, value: Value.King },
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Spades, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Jack },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Full House");
    });

    it("should work with player cards that don't improve community", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Two },
        { suit: Suit.Diamonds, value: Value.Three },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Clubs, value: Value.King },
        { suit: Suit.Spades, value: Value.King },
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Diamonds, value: Value.Queen },
        { suit: Suit.Clubs, value: Value.Jack },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Two Pair");
    });

    it("should prioritize player cards when they improve the hand", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Diamonds, value: Value.Queen },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Clubs, value: Value.King },
        { suit: Suit.Spades, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Eight },
        { suit: Suit.Diamonds, value: Value.Six },
        { suit: Suit.Clubs, value: Value.Four },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Two Pair");
    });
  });

  describe("Edge Cases for Hand Evaluation", () => {
    it("should handle empty player cards", () => {
      const playerCards: Card[] = [];
      const communityCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.Nine },
        { suit: Suit.Clubs, value: Value.Seven },
        { suit: Suit.Spades, value: Value.Five },
        { suit: Suit.Hearts, value: Value.Three },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("High Card");
    });

    it("should handle empty community cards", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.Ace },
      ];
      const communityCards: Card[] = [];
      expect(checkPokerHand(playerCards, communityCards)).toBe("One Pair");
    });

    it("should handle both empty arrays", () => {
      const playerCards: Card[] = [];
      const communityCards: Card[] = [];
      expect(checkPokerHand(playerCards, communityCards)).toBe("High Card");
    });

    it("should handle minimum cards (1 player + 1 community)", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Diamonds, value: Value.King },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("High Card");
    });
  });

  describe("Hand Priority Verification", () => {
    it("should prioritize Royal Flush over all other hands", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Hearts, value: Value.King },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Jack },
        { suit: Suit.Hearts, value: Value.Ten },
        { suit: Suit.Diamonds, value: Value.Ace },
        { suit: Suit.Clubs, value: Value.Ace },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Royal Flush");
    });

    it("should prioritize Four of a Kind over Full House", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.Ace },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Clubs, value: Value.Ace },
        { suit: Suit.Spades, value: Value.Ace },
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Diamonds, value: Value.King },
        { suit: Suit.Clubs, value: Value.Queen },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Four of a Kind");
    });

    it("should prioritize Flush over Straight", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Nine },
        { suit: Suit.Hearts, value: Value.Seven },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Two },
        { suit: Suit.Spades, value: Value.Eight },
        { suit: Suit.Diamonds, value: Value.Six },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Flush");
    });

    it("should prioritize Full House over Flush", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.Ace },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Clubs, value: Value.Ace },
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Jack },
        { suit: Suit.Hearts, value: Value.King },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Full House");
    });

    it("should prioritize Straight over Three of a Kind", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Four },
        { suit: Suit.Diamonds, value: Value.Five },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Clubs, value: Value.Six },
        { suit: Suit.Spades, value: Value.Seven },
        { suit: Suit.Hearts, value: Value.Eight },
        { suit: Suit.Diamonds, value: Value.Six },
        { suit: Suit.Clubs, value: Value.Six },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Straight");
    });
  });

  describe("Complex Scenarios", () => {
    it("should handle wheel straight (A-2-3-4-5)", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ace },
        { suit: Suit.Diamonds, value: Value.Two },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Clubs, value: Value.Three },
        { suit: Suit.Spades, value: Value.Four },
        { suit: Suit.Hearts, value: Value.Five },
        { suit: Suit.Diamonds, value: Value.King },
        { suit: Suit.Clubs, value: Value.Queen },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Straight");
    });

    it("should handle multiple possible hands and choose highest", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.King },
        { suit: Suit.Diamonds, value: Value.King },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Clubs, value: Value.King },
        { suit: Suit.Spades, value: Value.Queen },
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Diamonds, value: Value.Jack },
        { suit: Suit.Clubs, value: Value.Ten },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Full House");
    });

    it("should handle suited connectors making straight flush", () => {
      const playerCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Eight },
        { suit: Suit.Hearts, value: Value.Nine },
      ];
      const communityCards: Card[] = [
        { suit: Suit.Hearts, value: Value.Ten },
        { suit: Suit.Hearts, value: Value.Jack },
        { suit: Suit.Hearts, value: Value.Queen },
        { suit: Suit.Diamonds, value: Value.Ace },
        { suit: Suit.Clubs, value: Value.King },
      ];
      expect(checkPokerHand(playerCards, communityCards)).toBe("Straight Flush");
    });
  });
});