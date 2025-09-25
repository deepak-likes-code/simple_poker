import { GameState } from "./GameState";
import { BettingManager } from "../betting/BettingManager";
import { PotManager } from "../betting/PotManager";
import { GamePhase, PlayerAction, IActionResult } from "../types/game.types";
import { Card } from "../card";

export class RoundManager {
  private gameState: GameState;
  private bettingManager: BettingManager;
  private potManager: PotManager;

  constructor(gameState: GameState) {
    this.gameState = gameState;
    this.bettingManager = new BettingManager(
      gameState.players,
      gameState.bigBlindAmount,
      gameState.currentPhase
    );
    this.potManager = new PotManager(gameState.players);
  }

  public startPreFlop(): void {
    this.gameState.setPhase(GamePhase.PreFlop);
    this.postBlinds();
    this.initializePreFlopBettingRound();
  }

  private postBlinds(): void {
    const smallBlindPlayer = this.gameState.players[this.gameState.smallBlindPosition];
    const bigBlindPlayer = this.gameState.players[this.gameState.bigBlindPosition];

    if (smallBlindPlayer) {
      const sbAmount = Math.min(this.gameState.smallBlindAmount, smallBlindPlayer.chips);
      smallBlindPlayer.placeBet(sbAmount);
      this.bettingManager.addToPot(sbAmount);
      
      this.gameState.addAction({
        playerId: smallBlindPlayer.id,
        action: PlayerAction.PostSmallBlind,
        amount: sbAmount,
        timestamp: new Date(),
      });
    }

    if (bigBlindPlayer) {
      const bbAmount = Math.min(this.gameState.bigBlindAmount, bigBlindPlayer.chips);
      bigBlindPlayer.placeBet(bbAmount);
      this.bettingManager.addToPot(bbAmount);
      this.bettingManager.setCurrentBet(bbAmount);
      
      this.gameState.addAction({
        playerId: bigBlindPlayer.id,
        action: PlayerAction.PostBigBlind,
        amount: bbAmount,
        timestamp: new Date(),
      });
    }

    const utg = this.getNextActivePlayerIndex(this.gameState.bigBlindPosition);
    this.gameState.currentPlayerIndex = utg;
  }

  public startFlop(): void {
    this.gameState.setPhase(GamePhase.Flop);
    this.resetPlayersForNewRound();
    this.initializeBettingRound();
    
    // In both heads-up and multi-player, small blind acts first post-flop.
    this.gameState.currentPlayerIndex = this.gameState.smallBlindPosition;
  }

  public startTurn(): void {
    this.gameState.setPhase(GamePhase.Turn);
    this.resetPlayersForNewRound();
    this.initializeBettingRound();
    
    // In both heads-up and multi-player, small blind acts first post-flop.
    this.gameState.currentPlayerIndex = this.gameState.smallBlindPosition;
  }

  public startRiver(): void {
    this.gameState.setPhase(GamePhase.River);
    this.resetPlayersForNewRound();
    this.initializeBettingRound();
    
    // In both heads-up and multi-player, small blind acts first post-flop.
    this.gameState.currentPlayerIndex = this.gameState.smallBlindPosition;
  }

  private initializePreFlopBettingRound(): void {
    // Save the pot amount before creating a new BettingManager
    const existingPot = this.bettingManager.getTotalPot();
    
    this.bettingManager = new BettingManager(
      this.gameState.players,
      this.gameState.bigBlindAmount,
      this.gameState.currentPhase
    );
    
    this.bettingManager.initializePreFlopBettingRound(
      this.gameState.bigBlindAmount,
      this.gameState.smallBlindPosition,
      this.gameState.bigBlindPosition
    );
    
    // Restore the pot amount from blind posting
    this.bettingManager.addToPot(existingPot);
    
    const totalPot = this.potManager.getTotalPotAmount() + this.bettingManager.getTotalPot();
    const bettingRound = this.bettingManager.getCurrentBettingRound();
    bettingRound.totalPot = totalPot;
    
    this.gameState.updateBettingRound(bettingRound);
  }

  private initializeBettingRound(): void {
    const startingBet = this.gameState.currentPhase === GamePhase.PreFlop 
      ? this.gameState.bigBlindAmount 
      : 0;
    
    this.bettingManager = new BettingManager(
      this.gameState.players,
      this.gameState.bigBlindAmount,
      this.gameState.currentPhase
    );
    
    this.bettingManager.initializeBettingRound(startingBet);
    
    const totalPot = this.potManager.getTotalPotAmount() + this.bettingManager.getTotalPot();
    const bettingRound = this.bettingManager.getCurrentBettingRound();
    bettingRound.totalPot = totalPot;
    
    this.gameState.updateBettingRound(bettingRound);
  }

  private resetPlayersForNewRound(): void {
    this.gameState.players.forEach(player => {
      player.resetForNewRound();
    });
  }

  public processPlayerAction(
    playerId: string,
    action: PlayerAction,
    amount?: number
  ): IActionResult {
    const result = this.bettingManager.processAction(playerId, action, amount);
    
    if (result.success) {
      this.gameState.addAction({
        playerId,
        action,
        amount,
        timestamp: new Date(),
      });

      this.gameState.updateBettingRound(this.bettingManager.getCurrentBettingRound());
      
      if (this.bettingManager.isBettingComplete()) {
        this.endBettingRound();
      } else {
        const nextPlayer = this.bettingManager.getNextPlayerToAct();
        if (nextPlayer) {
          const playerIndex = this.gameState.players.findIndex(p => p.id === nextPlayer);
          if (playerIndex !== -1) {
            this.gameState.currentPlayerIndex = playerIndex;
          }
        }
      }
    }
    
    return result;
  }

  private endBettingRound(): void {
    this.calculatePots();
    
    const activePlayers = this.gameState.getActivePlayers();
    if (activePlayers.length === 1) {
      this.gameState.setPhase(GamePhase.HandComplete);
      return;
    }

    const allPlayersAllIn = this.bettingManager.getCurrentBettingRound().allPlayersAllIn;
    
    switch (this.gameState.currentPhase) {
      case GamePhase.PreFlop:
        if (allPlayersAllIn) {
          this.runOutRemainingCards();
        } else {
          this.startFlop();
        }
        break;
      case GamePhase.Flop:
        if (allPlayersAllIn) {
          this.runOutRemainingCards();
        } else {
          this.startTurn();
        }
        break;
      case GamePhase.Turn:
        if (allPlayersAllIn) {
          this.runOutRemainingCards();
        } else {
          this.startRiver();
        }
        break;
      case GamePhase.River:
        this.gameState.setPhase(GamePhase.Showdown);
        break;
    }
  }

  private runOutRemainingCards(): void {
    this.calculatePots();
    this.gameState.setPhase(GamePhase.Showdown);
  }

  private calculatePots(): void {
    const pots = this.potManager.calculatePots();
    this.gameState.setPots(pots);
  }

  public isBettingComplete(): boolean {
    return this.bettingManager.isBettingComplete();
  }

  public getCurrentPlayer(): string | undefined {
    return this.bettingManager.getNextPlayerToAct();
  }

  public getTotalPot(): number {
    return this.potManager.getTotalPotAmount() + this.bettingManager.getTotalPot();
  }

  private getNextActivePlayerIndex(fromIndex: number): number {
    let nextIndex = (fromIndex + 1) % this.gameState.players.length;
    let attempts = 0;

    while (attempts < this.gameState.players.length) {
      if (this.gameState.players[nextIndex]?.isActive()) {
        return nextIndex;
      }
      nextIndex = (nextIndex + 1) % this.gameState.players.length;
      attempts++;
    }

    return fromIndex;
  }
}