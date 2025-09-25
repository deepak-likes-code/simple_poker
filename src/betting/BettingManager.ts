import { Player } from "../core/Player";
import { ActionValidator } from "./Actions";
import {
  PlayerAction,
  IActionResult,
  IBettingRound,
  PlayerStatus,
  GamePhase,
} from "../types/game.types";

export class BettingManager {
  private players: Player[];
  private currentBet: number;
  private minimumRaise: number;
  private lastRaise: number;
  private totalPot: number;
  private playersToAct: string[];
  private lastRaiser?: string;
  private bettingComplete: boolean;
  private bigBlind: number;
  private currentPhase: GamePhase;

  constructor(players: Player[], bigBlind: number, currentPhase: GamePhase) {
    this.players = players;
    this.bigBlind = bigBlind;
    this.currentPhase = currentPhase;
    this.currentBet = 0;
    this.minimumRaise = bigBlind;
    this.lastRaise = 0;
    this.totalPot = 0;
    this.playersToAct = [];
    this.bettingComplete = false;
  }

  public initializePreFlopBettingRound(
    bigBlindAmount: number,
    smallBlindPosition: number,
    bigBlindPosition: number
  ): void {
    this.currentBet = bigBlindAmount;
    this.lastRaise = 0;
    this.minimumRaise = this.bigBlind;
    this.bettingComplete = false;
    this.lastRaiser = undefined;

    const activePlayers = this.players.filter(p => p.isActive() && p.status !== PlayerStatus.AllIn);
    
    // Reset players for new round, but preserve blind bets
    const blindBets = new Map();
    this.players.forEach((player, index) => {
      if (index === smallBlindPosition || index === bigBlindPosition) {
        blindBets.set(player.id, player.currentBet);
      }
      player.resetForNewRound();
      if (blindBets.has(player.id)) {
        player.currentBet = blindBets.get(player.id);
      }
    });
    
    this.playersToAct = [];
    
    // Handle 2-player game (heads-up) specially
    if (activePlayers.length === 2) {
      // In heads-up, small blind acts first pre-flop
      const smallBlindPlayer = this.players[smallBlindPosition];
      if (smallBlindPlayer && smallBlindPlayer.isActive() && smallBlindPlayer.status !== PlayerStatus.AllIn) {
        this.playersToAct.push(smallBlindPlayer.id);
      }
    } else {
      // Multi-player game: start with players after the big blind (UTG)
      // Small blind and big blind will be added back later if needed
      let currentIndex = (bigBlindPosition + 1) % this.players.length;
      let attempts = 0;
      
      while (attempts < this.players.length) {
        const player = this.players[currentIndex];
        if (player && player.isActive() && player.status !== PlayerStatus.AllIn) {
          // Skip small blind and big blind initially - they've already acted by posting blinds
          if (currentIndex !== smallBlindPosition && currentIndex !== bigBlindPosition) {
            this.playersToAct.push(player.id);
          }
        }
        currentIndex = (currentIndex + 1) % this.players.length;
        attempts++;
        
        // Stop when we've gone full circle back to small blind
        if (currentIndex === smallBlindPosition) {
          break;
        }
      }
    }

    if (activePlayers.length <= 1) {
      this.bettingComplete = true;
    }
  }

  public initializeBettingRound(startingBet: number = 0): void {
    this.currentBet = startingBet;
    this.lastRaise = 0;
    this.minimumRaise = this.bigBlind;
    this.bettingComplete = false;
    this.lastRaiser = undefined;

    const activePlayers = this.players.filter(p => p.isActive() && p.status !== PlayerStatus.AllIn);
    this.playersToAct = activePlayers.map(p => p.id);

    this.players.forEach(player => {
      player.resetForNewRound();
    });

    if (activePlayers.length <= 1) {
      this.bettingComplete = true;
    }
  }

  public processAction(
    playerId: string,
    action: PlayerAction,
    amount?: number
  ): IActionResult {
    const player = this.players.find(p => p.id === playerId);
    
    if (!player) {
      return {
        success: false,
        error: "Player not found",
      };
    }

    if (!this.playersToAct.includes(playerId)) {
      return {
        success: false,
        error: "Not player's turn to act",
      };
    }

    let result: IActionResult;

    switch (action) {
      case PlayerAction.Check:
        result = this.handleCheck(player);
        break;
      case PlayerAction.Call:
        result = this.handleCall(player);
        break;
      case PlayerAction.Raise:
        result = this.handleRaise(player, amount!);
        break;
      case PlayerAction.Fold:
        result = this.handleFold(player);
        break;
      case PlayerAction.AllIn:
        result = this.handleAllIn(player);
        break;
      default:
        return {
          success: false,
          error: "Invalid action",
        };
    }

    if (result.success) {
      this.removePlayerFromActing(playerId);
      this.checkBettingComplete();
    }

    return result;
  }

  private handleCheck(player: Player): IActionResult {
    const validation = ActionValidator.validateCheck(player, this.currentBet);
    
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.error,
      };
    }

    player.check();
    
    return {
      success: true,
    };
  }

  private handleCall(player: Player): IActionResult {
    const validation = ActionValidator.validateCall(player, this.currentBet);
    
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.error,
      };
    }

    const callAmount = this.currentBet - player.currentBet;
    const actualCallAmount = Math.min(callAmount, player.chips);
    
    if (!player.call(this.currentBet)) {
      return {
        success: false,
        error: "Failed to place bet",
      };
    }

    this.totalPot += actualCallAmount;
    
    return {
      success: true,
    };
  }

  private handleRaise(player: Player, raiseToAmount: number): IActionResult {
    const validation = ActionValidator.validateRaise(
      player,
      this.currentBet,
      raiseToAmount,
      this.minimumRaise,
      this.currentPhase === GamePhase.PreFlop,
      player.isBigBlind
    );
    
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.error,
      };
    }

    const previousBet = player.currentBet;
    
    if (!player.raise(raiseToAmount)) {
      return {
        success: false,
        error: "Failed to place raise",
      };
    }

    const actualRaiseAmount = player.currentBet - previousBet;
    this.totalPot += actualRaiseAmount;
    
    this.lastRaise = raiseToAmount - this.currentBet;
    this.minimumRaise = this.lastRaise;
    this.currentBet = raiseToAmount;
    this.lastRaiser = player.id;

    const activePlayers = this.players.filter(
      p => p.isActive() && 
      p.status !== PlayerStatus.AllIn && 
      p.id !== player.id
    );
    
    // Reset hasActed for all players who need to respond to the raise
    activePlayers.forEach(p => {
      p.hasActed = false;
    });
    
    this.playersToAct = activePlayers.map(p => p.id);

    return {
      success: true,
    };
  }

  private handleFold(player: Player): IActionResult {
    const validation = ActionValidator.validateFold(player);
    
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.error,
      };
    }

    player.fold();
    
    return {
      success: true,
    };
  }

  private handleAllIn(player: Player): IActionResult {
    const validation = ActionValidator.validateAllIn(player);
    
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.error,
      };
    }

    const allInAmount = player.chips;
    const totalBetAfterAllIn = player.currentBet + allInAmount;
    
    if (!player.allIn()) {
      return {
        success: false,
        error: "Failed to go all-in",
      };
    }

    this.totalPot += allInAmount;

    if (totalBetAfterAllIn > this.currentBet) {
      this.lastRaise = totalBetAfterAllIn - this.currentBet;
      this.minimumRaise = Math.max(this.minimumRaise, this.lastRaise);
      this.currentBet = totalBetAfterAllIn;
      this.lastRaiser = player.id;

      const activePlayers = this.players.filter(
        p => p.isActive() && 
        p.status !== PlayerStatus.AllIn && 
        p.id !== player.id
      );
      
      this.playersToAct = activePlayers.map(p => p.id);
    }

    return {
      success: true,
    };
  }

  private removePlayerFromActing(playerId: string): void {
    const index = this.playersToAct.indexOf(playerId);
    if (index > -1) {
      this.playersToAct.splice(index, 1);
    }
  }

  private checkBettingComplete(): void {
    const activePlayers = this.players.filter(p => p.status === PlayerStatus.Active);
    
    if (activePlayers.length <= 1) {
      this.bettingComplete = true;
      return;
    }

    const allPlayersActed = this.playersToAct.length === 0;
    
    const allBetsEqual = activePlayers.every(
      p => p.currentBet === this.currentBet || p.status === PlayerStatus.AllIn
    );

    // Special case for pre-flop: handle blind players getting their turn
    if (this.currentPhase === GamePhase.PreFlop && allPlayersActed) {
      // First, if small blind hasn't completed their bet, let them act
      if (!allBetsEqual) {
        const smallBlindPlayer = activePlayers.find(p => p.isSmallBlind);
        if (smallBlindPlayer && smallBlindPlayer.currentBet < this.currentBet) {
          this.playersToAct.push(smallBlindPlayer.id);
          return;
        }
      }
      
      // Then, if no one raised and big blind hasn't had a chance to check/raise, let them act
      if (allBetsEqual && !this.lastRaiser) {
        const bigBlindPlayer = activePlayers.find(p => p.isBigBlind);
        if (bigBlindPlayer && !bigBlindPlayer.hasActed) {
          this.playersToAct.push(bigBlindPlayer.id);
          return;
        }
      }
    }

    this.bettingComplete = allPlayersActed && allBetsEqual;
  }

  public isBettingComplete(): boolean {
    return this.bettingComplete;
  }

  public getCurrentBettingRound(): IBettingRound {
    return {
      currentBet: this.currentBet,
      minimumRaise: this.minimumRaise,
      totalPot: this.totalPot,
      playersToAct: [...this.playersToAct],
      lastRaiser: this.lastRaiser,
      bettingComplete: this.bettingComplete,
      allPlayersAllIn: this.areAllPlayersAllIn(),
    };
  }

  private areAllPlayersAllIn(): boolean {
    const activePlayers = this.players.filter(
      p => p.status === PlayerStatus.Active || p.status === PlayerStatus.AllIn
    );
    
    const nonAllInPlayers = activePlayers.filter(
      p => p.status !== PlayerStatus.AllIn
    );
    
    return nonAllInPlayers.length <= 1;
  }

  public getNextPlayerToAct(): string | undefined {
    return this.playersToAct[0];
  }

  public getTotalPot(): number {
    return this.totalPot;
  }

  public addToPot(amount: number): void {
    this.totalPot += amount;
  }

  public setCurrentBet(amount: number): void {
    this.currentBet = amount;
  }
}