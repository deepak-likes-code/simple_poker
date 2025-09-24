import { PotManager } from "../src/betting/PotManager";
import { Player } from "../src/core/Player";
import { PlayerStatus } from "../src/types/game.types";

describe("PotManager", () => {
  let players: Player[];
  let potManager: PotManager;

  beforeEach(() => {
    players = [
      new Player("p1", "Alice", 1, 1000),
      new Player("p2", "Bob", 2, 1000),
      new Player("p3", "Charlie", 3, 1000),
    ];
    potManager = new PotManager(players);
  });

  describe("Simple Pot Calculations", () => {
    test("should calculate single main pot correctly", () => {
      players[0].placeBet(100);
      players[0].totalBetThisRound = 100;
      players[1].placeBet(100);
      players[1].totalBetThisRound = 100;
      players[2].placeBet(100);
      players[2].totalBetThisRound = 100;

      const pots = potManager.calculatePots();
      
      expect(pots.length).toBe(1);
      expect(pots[0].amount).toBe(300);
      expect(pots[0].isMain).toBe(true);
      expect(pots[0].eligiblePlayers.length).toBe(3);
    });

    test("should exclude folded players from pot eligibility", () => {
      players[0].placeBet(100);
      players[0].totalBetThisRound = 100;
      players[1].placeBet(100);
      players[1].totalBetThisRound = 100;
      players[2].placeBet(100);
      players[2].totalBetThisRound = 100;
      players[2].fold();

      const pots = potManager.calculatePots();
      
      expect(pots[0].eligiblePlayers).toContain("p1");
      expect(pots[0].eligiblePlayers).toContain("p2");
      expect(pots[0].eligiblePlayers).not.toContain("p3");
    });
  });

  describe("Side Pot Calculations", () => {
    test("should create side pot when player goes all-in", () => {
      players[0].chips = 100;
      players[0].placeBet(100);
      players[0].totalBetThisRound = 100;
      players[0].status = PlayerStatus.AllIn;
      
      players[1].placeBet(300);
      players[1].totalBetThisRound = 300;
      
      players[2].placeBet(300);
      players[2].totalBetThisRound = 300;

      const pots = potManager.calculatePots();
      
      expect(pots.length).toBe(2);
      
      expect(pots[0].amount).toBe(300);
      expect(pots[0].isMain).toBe(true);
      expect(pots[0].eligiblePlayers.length).toBe(3);
      
      expect(pots[1].amount).toBe(400);
      expect(pots[1].isMain).toBe(false);
      expect(pots[1].eligiblePlayers.length).toBe(2);
      expect(pots[1].eligiblePlayers).not.toContain("p1");
    });

    test("should handle multiple all-ins correctly", () => {
      players[0].chips = 50;
      players[0].placeBet(50);
      players[0].totalBetThisRound = 50;
      players[0].status = PlayerStatus.AllIn;
      
      players[1].chips = 150;
      players[1].placeBet(150);
      players[1].totalBetThisRound = 150;
      players[1].status = PlayerStatus.AllIn;
      
      players[2].placeBet(300);
      players[2].totalBetThisRound = 300;

      const pots = potManager.calculatePots();
      
      expect(pots.length).toBe(3);
      
      expect(pots[0].amount).toBe(150);
      expect(pots[0].eligiblePlayers.length).toBe(3);
      
      expect(pots[1].amount).toBe(200);
      expect(pots[1].eligiblePlayers.length).toBe(2);
      
      expect(pots[2].amount).toBe(150);
      expect(pots[2].eligiblePlayers.length).toBe(1);
    });
  });

  describe("Pot Distribution", () => {
    test("should distribute pot to single winner", () => {
      players[0].totalBetThisRound = 100;
      players[1].totalBetThisRound = 100;
      players[2].totalBetThisRound = 100;

      const pots = potManager.calculatePots();
      const winnersByPot = new Map([[0, ["p1"]]]);
      const winnings = potManager.distributePots(winnersByPot);
      
      expect(winnings.get("p1")).toBe(300);
      expect(winnings.get("p2")).toBeUndefined();
      expect(winnings.get("p3")).toBeUndefined();
    });

    test("should split pot between multiple winners", () => {
      players[0].totalBetThisRound = 100;
      players[1].totalBetThisRound = 100;
      players[2].totalBetThisRound = 100;

      const pots = potManager.calculatePots();
      const winnersByPot = new Map([[0, ["p1", "p2"]]]);
      const winnings = potManager.distributePots(winnersByPot);
      
      expect(winnings.get("p1")).toBe(150);
      expect(winnings.get("p2")).toBe(150);
      expect(winnings.get("p3")).toBeUndefined();
    });

    test("should handle odd chip distribution", () => {
      players[0].totalBetThisRound = 101;
      players[1].totalBetThisRound = 101;
      players[2].totalBetThisRound = 101;

      const pots = potManager.calculatePots();
      const winnersByPot = new Map([[0, ["p1", "p2"]]]);
      const winnings = potManager.distributePots(winnersByPot);
      
      const totalWinnings = (winnings.get("p1") || 0) + (winnings.get("p2") || 0);
      expect(totalWinnings).toBe(303);
    });

    test("should distribute side pots correctly", () => {
      players[0].chips = 100;
      players[0].placeBet(100);
      players[0].totalBetThisRound = 100;
      players[0].status = PlayerStatus.AllIn;
      
      players[1].placeBet(300);
      players[1].totalBetThisRound = 300;
      
      players[2].placeBet(300);
      players[2].totalBetThisRound = 300;

      const pots = potManager.calculatePots();
      
      const winnersByPot = new Map([
        [0, ["p1"]],
        [1, ["p2"]]
      ]);
      
      const winnings = potManager.distributePots(winnersByPot);
      
      expect(winnings.get("p1")).toBe(300);
      expect(winnings.get("p2")).toBe(400);
      expect(winnings.get("p3")).toBeUndefined();
    });
  });

  describe("Pot Information", () => {
    test("should format pot information correctly", () => {
      players[0].placeBet(100);
      players[0].totalBetThisRound = 100;
      players[0].status = PlayerStatus.AllIn;
      
      players[1].placeBet(200);
      players[1].totalBetThisRound = 200;
      
      players[2].placeBet(200);
      players[2].totalBetThisRound = 200;

      potManager.calculatePots();
      const info = potManager.getPotsInfo();
      
      expect(info.length).toBe(2);
      expect(info[0]).toContain("Main pot");
      expect(info[0]).toContain("$300");
      expect(info[1]).toContain("Side pot");
      expect(info[1]).toContain("$200");
    });
  });
});