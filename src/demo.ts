import { GameManager } from "./core/GameManager";
import { PlayerAction, GamePhase } from "./types/game.types";
import { GameHelpers } from "./utils/gameHelpers";

class PokerGameDemo {
  private game: GameManager;

  constructor() {
    this.game = new GameManager({
      smallBlind: 5,
      bigBlind: 10,
      minimumBuyIn: 200,
      maximumBuyIn: 2000,
      maxPlayers: 6,
      autoMoveButton: true,
      allowStraddle: false,
    });
  }

  public async runDemo(): Promise<void> {
    console.log("🃏 TEXAS HOLD'EM POKER GAME DEMO");
    console.log("================================");
    
    this.setupPlayers();
    await this.playDemoHand();
  }

  private setupPlayers(): void {
    console.log("\n👥 Adding Players:");
    console.log("------------------");
    
    const players = [
      { name: "Alice", buyIn: 1000, seat: 1 },
      { name: "Bob", buyIn: 800, seat: 2 },
      { name: "Charlie", buyIn: 1200, seat: 3 },
      { name: "Diana", buyIn: 600, seat: 4 },
    ];
    
    players.forEach(({ name, buyIn, seat }) => {
      const success = this.game.addPlayer(name, buyIn, seat);
      console.log(`${success ? "✅" : "❌"} ${name} - ${GameHelpers.formatChips(buyIn)} (Seat ${seat})`);
    });
  }

  private async playDemoHand(): Promise<void> {
    console.log("\n🎲 Starting New Hand:");
    console.log("--------------------");
    
    const success = await this.game.startNewHand();
    if (!success) {
      console.log("❌ Cannot start hand - not enough players");
      return;
    }

    this.displayGameState();
    await this.simulateBetting();
  }

  private displayGameState(): void {
    const gameInfo = this.game.getGameInfo();
    
    console.log(`\n🎯 Hand #${gameInfo.handNumber} - ${GameHelpers.formatPhase(gameInfo.currentPhase)}`);
    console.log(`💰 Total Pot: ${GameHelpers.formatChips(gameInfo.totalPot)}`);
    
    if (gameInfo.communityCards.length > 0) {
      console.log(`🎴 Community Cards: ${GameHelpers.formatCards(gameInfo.communityCards)}`);
    }
    
    console.log("\n👤 Players:");
    gameInfo.players
      .filter((p: any) => p.status === "ACTIVE" || p.status === "ALL_IN")
      .forEach((player: any) => {
        const position = player.isDealer ? " (BTN)" : 
                        player.isSmallBlind ? " (SB)" : 
                        player.isBigBlind ? " (BB)" : "";
        
        const bet = player.currentBet > 0 ? ` [Bet: ${GameHelpers.formatChips(player.currentBet)}]` : "";
        const lastAction = player.lastAction ? ` (${GameHelpers.formatAction(player.lastAction, player.currentBet)})` : "";
        
        console.log(`  ${player.name}${position}: ${GameHelpers.formatChips(player.chips)}${bet}${lastAction}`);
        if (player.cards.length > 0 && gameInfo.currentPhase !== GamePhase.HandComplete) {
          console.log(`    Cards: ${GameHelpers.formatCards(player.cards)}`);
        }
      });
  }

  private async simulateBetting(): Promise<void> {
    console.log("\n🎯 Pre-Flop Betting:");
    console.log("--------------------");
    await this.simulateBettingRound(GamePhase.PreFlop);
    await this.continueToNextPhase();
  }

  private getRandomAction(player: any, currentBet: number): { action: PlayerAction; amount?: number } {
    const availableActions = GameHelpers.getAvailableActions(player, currentBet, 10);
    
    // Big blind should rarely fold when they can check for free
    const canCheck = currentBet === player.currentBet;
    const foldChance = canCheck && player.isBigBlind ? 0.02 : 0.1;
    
    if (Math.random() < foldChance) {
      return { action: PlayerAction.Fold };
    }
    
    if (canCheck && Math.random() < 0.7) {
      return { action: PlayerAction.Check };
    }
    
    if (currentBet > player.currentBet && Math.random() < 0.6) {
      return { action: PlayerAction.Call };
    }
    
    if (availableActions.includes(PlayerAction.Raise) && Math.random() < 0.3) {
      const minRaise = currentBet + 10; // Minimum raise: current bet + big blind
      const maxRaise = Math.min(player.chips + player.currentBet, currentBet * 3);
      
      if (minRaise <= maxRaise && minRaise <= player.chips + player.currentBet) {
        const raiseAmount = Math.floor(Math.random() * (maxRaise - minRaise + 1)) + minRaise;
        return { action: PlayerAction.Raise, amount: raiseAmount };
      }
    }
    
    if (currentBet > player.currentBet) {
      return { action: PlayerAction.Call };
    }
    
    return { action: PlayerAction.Check };
  }

  private async simulateBettingRound(phase: GamePhase): Promise<void> {
    const gameState = this.game.getGameState();
    
    let roundCount = 0;
    const maxRounds = 20; // Prevent infinite loops
    
    while (gameState.currentPhase === phase && roundCount < maxRounds) {
      const gameInfo = this.game.getGameInfo();
      const currentPlayer = gameInfo.currentPlayer;
      
      if (!currentPlayer) {
        break;
      }
      
      const player = gameState.players.find(p => p.id === currentPlayer);
      if (!player) {
        break;
      }

      const action = this.getRandomAction(player, gameInfo.currentBettingRound.currentBet);
      const result = await this.game.processPlayerAction(player.id, action.action, action.amount);
      
      if (result.success) {
        console.log(`${player.name}: ${GameHelpers.formatAction(action.action, action.amount)}`);
        
        if (action.action === PlayerAction.Fold) {
          console.log(`  💔 ${player.name} is out of the hand`);
        }
      } else {
        console.log(`❌ ${player.name}: ${result.error}`);
      }
      
      roundCount++;
    }
  }

  private async continueToNextPhase(): Promise<void> {
    const gameState = this.game.getGameState();
    
    switch (gameState.currentPhase) {
      case GamePhase.Flop:
        console.log("\n🎴 Flop:");
        console.log("--------");
        this.displayGameState();
        console.log("\n🎯 Flop Betting:");
        console.log("----------------");
        await this.simulateBettingRound(GamePhase.Flop);
        await this.continueToNextPhase();
        break;
        
      case GamePhase.Turn:
        console.log("\n🎴 Turn:");
        console.log("--------");
        this.displayGameState();
        console.log("\n🎯 Turn Betting:");
        console.log("----------------");
        await this.simulateBettingRound(GamePhase.Turn);
        await this.continueToNextPhase();
        break;
        
      case GamePhase.River:
        console.log("\n🎴 River:");
        console.log("---------");
        this.displayGameState();
        console.log("\n🎯 River Betting:");
        console.log("-----------------");
        await this.simulateBettingRound(GamePhase.River);
        await this.continueToNextPhase();
        break;
        
      case GamePhase.Showdown:
      case GamePhase.HandComplete:
        this.finishHand();
        break;
    }
  }

  private finishHand(): void {
    this.game.forceEndHand();
    
    console.log("\n🏆 Hand Results:");
    console.log("----------------");
    this.displayGameState();
    
    const winners = this.game.getWinners();
    if (winners) {
      console.log("\n🎉 Winners:");
      winners.forEach(winner => {
        const player = this.game.getGameState().players.find(p => p.id === winner.playerId);
        if (player) {
          console.log(`  ${player.name}: ${GameHelpers.formatChips(winner.amount)} with ${winner.handRank}`);
        }
      });
    }

    const potManager = this.game.getGameInfo();
    if (potManager.potsInfo) {
      console.log("\n💰 Pot Distribution:");
      potManager.potsInfo.forEach((info: any) => {
        console.log(`  ${info}`);
      });
    }

    console.log("\n📊 Final Chip Counts:");
    this.game.getGameState().players.forEach(player => {
      const netProfit = player.winnings - player.totalBetThisRound;
      const profit = netProfit > 0 ? ` (+${GameHelpers.formatChips(netProfit)})` : 
                     netProfit < 0 ? ` (${GameHelpers.formatChips(netProfit)})` : "";
      console.log(`  ${player.name}: ${GameHelpers.formatChips(player.chips)}${profit}`);
    });
  }
}

if (require.main === module) {
  const demo = new PokerGameDemo();
  demo.runDemo().catch(console.error);
}

export { PokerGameDemo };