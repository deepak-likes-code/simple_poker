import { BettingManager } from "../src/betting/BettingManager";
import { Player } from "../src/core/Player";
import { PlayerAction, GamePhase } from "../src/types/game.types";

describe("BettingManager", () => {
  let players: Player[];
  let bettingManager: BettingManager;

  beforeEach(() => {
    players = [
      new Player("p1", "Alice", 1, 1000),
      new Player("p2", "Bob", 2, 1000),
      new Player("p3", "Charlie", 3, 1000),
    ];
    bettingManager = new BettingManager(players, 20, GamePhase.PreFlop);
  });

  describe("Action Validation", () => {
    test("should allow check when no bet is placed", () => {
      bettingManager.initializeBettingRound(0);
      const result = bettingManager.processAction("p1", PlayerAction.Check);
      expect(result.success).toBe(true);
    });

    test("should not allow check when there is a bet", () => {
      bettingManager.initializeBettingRound(20);
      const result = bettingManager.processAction("p1", PlayerAction.Check);
      expect(result.success).toBe(false);
      expect(result.error).toContain("Cannot check");
    });

    test("should allow call when there is a bet", () => {
      bettingManager.initializeBettingRound(20);
      const result = bettingManager.processAction("p1", PlayerAction.Call);
      expect(result.success).toBe(true);
      expect(players[0].currentBet).toBe(20);
    });

    test("should enforce minimum raise amount", () => {
      bettingManager.initializeBettingRound(20);
      const result = bettingManager.processAction("p1", PlayerAction.Raise, 30);
      expect(result.success).toBe(false);
      expect(result.error).toContain("Minimum raise");
    });

    test("should allow valid raise", () => {
      bettingManager.initializeBettingRound(20);
      const result = bettingManager.processAction("p1", PlayerAction.Raise, 60);
      expect(result.success).toBe(true);
      expect(players[0].currentBet).toBe(60);
    });

    test("should handle all-in correctly", () => {
      players[0].chips = 100;
      bettingManager.initializeBettingRound(20);
      const result = bettingManager.processAction("p1", PlayerAction.AllIn);
      expect(result.success).toBe(true);
      expect(players[0].chips).toBe(0);
      expect(players[0].status).toBe("ALL_IN");
    });
  });

  describe("Betting Round Completion", () => {
    test("should complete when all players have acted and bets are equal", () => {
      bettingManager.initializeBettingRound(0);
      
      bettingManager.processAction("p1", PlayerAction.Check);
      bettingManager.processAction("p2", PlayerAction.Check);
      bettingManager.processAction("p3", PlayerAction.Check);
      
      expect(bettingManager.isBettingComplete()).toBe(true);
    });

    test("should not complete until all raises are called", () => {
      bettingManager.initializeBettingRound(0);
      
      bettingManager.processAction("p1", PlayerAction.Raise, 40);
      bettingManager.processAction("p2", PlayerAction.Call);
      
      expect(bettingManager.isBettingComplete()).toBe(false);
      
      bettingManager.processAction("p3", PlayerAction.Call);
      
      expect(bettingManager.isBettingComplete()).toBe(true);
    });

    test("should reopen betting after re-raise", () => {
      bettingManager.initializeBettingRound(0);
      
      bettingManager.processAction("p1", PlayerAction.Raise, 40);
      bettingManager.processAction("p2", PlayerAction.Raise, 100);
      
      const round = bettingManager.getCurrentBettingRound();
      expect(round.playersToAct).toContain("p1");
      expect(round.playersToAct).toContain("p3");
      expect(round.playersToAct).not.toContain("p2");
    });
  });

  describe("Special Situations", () => {
    test("should handle heads-up betting correctly", () => {
      const headsUpPlayers = [
        new Player("p1", "Alice", 1, 1000),
        new Player("p2", "Bob", 2, 1000),
      ];
      const headsUpManager = new BettingManager(headsUpPlayers, 20, GamePhase.PreFlop);
      
      headsUpPlayers[0].placeBet(10);
      headsUpPlayers[1].placeBet(20);
      
      headsUpManager.initializeBettingRound(20);
      
      const round = headsUpManager.getCurrentBettingRound();
      expect(round.currentBet).toBe(20);
    });

    test("should complete immediately when only one active player", () => {
      players[1].fold();
      players[2].fold();
      
      bettingManager.initializeBettingRound(0);
      
      expect(bettingManager.isBettingComplete()).toBe(true);
    });

    test("should handle all players all-in", () => {
      players[0].chips = 100;
      players[1].chips = 200;
      players[2].chips = 300;
      
      bettingManager.initializeBettingRound(0);
      
      bettingManager.processAction("p1", PlayerAction.AllIn);
      bettingManager.processAction("p2", PlayerAction.AllIn);
      bettingManager.processAction("p3", PlayerAction.AllIn);
      
      const round = bettingManager.getCurrentBettingRound();
      expect(round.allPlayersAllIn).toBe(true);
      expect(bettingManager.isBettingComplete()).toBe(true);
    });
  });
});