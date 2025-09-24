import { GameManager } from "../src/core/GameManager";
import { PlayerAction, GamePhase } from "../src/types/game.types";

describe("GameManager", () => {
  let game: GameManager;

  beforeEach(() => {
    game = new GameManager({
      smallBlind: 10,
      bigBlind: 20,
      minimumBuyIn: 100,
      maximumBuyIn: 1000,
      maxPlayers: 9,
      autoMoveButton: true,
      allowStraddle: false,
    });
  });

  describe("Player Management", () => {
    test("should add players successfully", () => {
      expect(game.addPlayer("Alice", 500, 1)).toBe(true);
      expect(game.addPlayer("Bob", 500, 2)).toBe(true);
      expect(game.addPlayer("Charlie", 500, 3)).toBe(true);
    });

    test("should reject players with invalid buy-in", () => {
      expect(game.addPlayer("Alice", 50, 1)).toBe(false);
      expect(game.addPlayer("Bob", 2000, 2)).toBe(false);
    });

    test("should not allow duplicate seat numbers", () => {
      expect(game.addPlayer("Alice", 500, 1)).toBe(true);
      expect(game.addPlayer("Bob", 500, 1)).toBe(false);
    });
  });

  describe("Hand Management", () => {
    beforeEach(() => {
      game.addPlayer("Alice", 500, 1);
      game.addPlayer("Bob", 500, 2);
      game.addPlayer("Charlie", 500, 3);
    });

    test("should start a new hand", () => {
      expect(game.startNewHand()).toBe(true);
      const state = game.getGameState();
      expect(state.currentPhase).toBe(GamePhase.PreFlop);
    });

    test("should post blinds correctly", () => {
      game.startNewHand();
      const state = game.getGameState();
      
      const smallBlind = state.players[state.smallBlindPosition];
      const bigBlind = state.players[state.bigBlindPosition];
      
      expect(smallBlind.totalBetThisRound).toBe(10);
      expect(bigBlind.totalBetThisRound).toBe(20);
      expect(state.currentBettingRound.currentBet).toBe(20);
    });

    test("should deal cards to all players", () => {
      game.startNewHand();
      const state = game.getGameState();
      
      state.players.forEach(player => {
        if (player.isActive()) {
          expect(player.cards.length).toBe(2);
        }
      });
    });
  });

  describe("Betting Actions", () => {
    beforeEach(() => {
      game.addPlayer("Alice", 500, 1);
      game.addPlayer("Bob", 500, 2);
      game.addPlayer("Charlie", 500, 3);
      game.startNewHand();
    });

    test("should process check action", () => {
      const state = game.getGameState();
      const bigBlind = state.players[state.bigBlindPosition];
      
      const utg = state.players[state.currentPlayerIndex];
      game.processPlayerAction(utg.id, PlayerAction.Call);
      
      const nextPlayer = state.players[state.currentPlayerIndex];
      const result = game.processPlayerAction(nextPlayer.id, PlayerAction.Call);
      
      expect(result.success).toBe(true);
    });

    test("should process raise action", () => {
      const state = game.getGameState();
      const utg = state.players[state.currentPlayerIndex];
      
      const result = game.processPlayerAction(utg.id, PlayerAction.Raise, 60);
      expect(result.success).toBe(true);
      expect(utg.currentBet).toBe(60);
    });

    test("should process fold action", () => {
      const state = game.getGameState();
      const utg = state.players[state.currentPlayerIndex];
      
      const result = game.processPlayerAction(utg.id, PlayerAction.Fold);
      expect(result.success).toBe(true);
      expect(utg.status).toBe("FOLDED");
    });

    test("should handle all-in correctly", () => {
      const state = game.getGameState();
      const utg = state.players[state.currentPlayerIndex];
      const startingChips = utg.chips;
      
      const result = game.processPlayerAction(utg.id, PlayerAction.AllIn);
      expect(result.success).toBe(true);
      expect(utg.chips).toBe(0);
      expect(utg.status).toBe("ALL_IN");
    });
  });

  describe("Pot Calculations", () => {
    test("should calculate side pots correctly", () => {
      game.addPlayer("Alice", 200, 1);
      game.addPlayer("Bob", 500, 2);
      game.addPlayer("Charlie", 1000, 3);
      game.startNewHand();
      
      const state = game.getGameState();
      const [alice, bob, charlie] = state.players;
      
      game.processPlayerAction(state.players[state.currentPlayerIndex].id, PlayerAction.AllIn);
      
      const nextIndex = (state.currentPlayerIndex + 1) % state.players.length;
      game.processPlayerAction(state.players[state.currentPlayerIndex].id, PlayerAction.Call, 200);
      
      game.processPlayerAction(state.players[state.currentPlayerIndex].id, PlayerAction.Call, 200);
    });
  });

  describe("Hand Completion", () => {
    test("should handle single player remaining", () => {
      game.addPlayer("Alice", 500, 1);
      game.addPlayer("Bob", 500, 2);
      game.startNewHand();
      
      const state = game.getGameState();
      const utg = state.players[state.currentPlayerIndex];
      
      game.processPlayerAction(utg.id, PlayerAction.Fold);
      
      expect(state.currentPhase).toBe(GamePhase.HandComplete);
      expect(state.winners).toBeDefined();
      expect(state.winners!.length).toBe(1);
    });
  });

  describe("Game State Persistence", () => {
    test("should save and load game state", () => {
      game.addPlayer("Alice", 500, 1);
      game.addPlayer("Bob", 500, 2);
      game.startNewHand();
      
      const savedState = game.saveGame();
      
      const newGame = new GameManager({
        smallBlind: 10,
        bigBlind: 20,
        minimumBuyIn: 100,
        maximumBuyIn: 1000,
        maxPlayers: 9,
        autoMoveButton: true,
        allowStraddle: false,
      });
      
      expect(newGame.loadGame(savedState)).toBe(true);
      
      const loadedState = newGame.getGameState();
      expect(loadedState.players.length).toBe(2);
      expect(loadedState.currentPhase).toBe(GamePhase.PreFlop);
    });
  });
});