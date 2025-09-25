import { Card } from "../card";
import { PlayerStatus, PlayerAction, Position, IPlayer } from "../types/game.types";

export class Player implements IPlayer {
  public id: string;
  public name: string;
  public seatNumber: number;
  public chips: number;
  public status: PlayerStatus;
  public cards: Card[];
  public currentBet: number;
  public totalBetThisRound: number;
  public hasActed: boolean;
  public position?: Position;
  public isDealer: boolean;
  public isSmallBlind: boolean;
  public isBigBlind: boolean;
  public lastAction?: PlayerAction;
  public winnings: number;
  private startingChips: number;
  
  public zkCommitment?: string;
  public zkCommitmentGenerated: boolean;

  constructor(
    id: string,
    name: string,
    seatNumber: number,
    buyInAmount: number
  ) {
    this.id = id;
    this.name = name;
    this.seatNumber = seatNumber;
    this.chips = buyInAmount;
    this.startingChips = buyInAmount;
    this.status = PlayerStatus.Active;
    this.cards = [];
    this.currentBet = 0;
    this.totalBetThisRound = 0;
    this.hasActed = false;
    this.isDealer = false;
    this.isSmallBlind = false;
    this.isBigBlind = false;
    this.winnings = 0;
    this.zkCommitmentGenerated = false;
  }

  public placeBet(amount: number): boolean {
    if (amount > this.chips) {
      return false;
    }
    
    this.chips -= amount;
    this.currentBet += amount;
    this.totalBetThisRound += amount;
    
    if (this.chips === 0) {
      this.status = PlayerStatus.AllIn;
    }
    
    return true;
  }

  public fold(): void {
    this.status = PlayerStatus.Folded;
    this.hasActed = true;
    this.lastAction = PlayerAction.Fold;
    this.cards = [];
  }

  public check(): void {
    this.hasActed = true;
    this.lastAction = PlayerAction.Check;
  }

  public call(amount: number): boolean {
    const callAmount = Math.min(amount - this.currentBet, this.chips);
    
    if (this.placeBet(callAmount)) {
      this.hasActed = true;
      this.lastAction = this.chips === 0 ? PlayerAction.AllIn : PlayerAction.Call;
      return true;
    }
    
    return false;
  }

  public raise(raiseToAmount: number): boolean {
    const raiseAmount = raiseToAmount - this.currentBet;
    
    if (raiseAmount > this.chips) {
      return false;
    }
    
    if (this.placeBet(raiseAmount)) {
      this.hasActed = true;
      this.lastAction = this.chips === 0 ? PlayerAction.AllIn : PlayerAction.Raise;
      return true;
    }
    
    return false;
  }

  public allIn(): boolean {
    const allInAmount = this.chips;
    
    if (this.placeBet(allInAmount)) {
      this.hasActed = true;
      this.lastAction = PlayerAction.AllIn;
      this.status = PlayerStatus.AllIn;
      return true;
    }
    
    return false;
  }

  public resetForNewRound(): void {
    this.currentBet = 0;
    this.hasActed = false;
    this.lastAction = undefined;
  }

  public resetForNewHand(): void {
    this.cards = [];
    this.currentBet = 0;
    this.totalBetThisRound = 0;
    this.hasActed = false;
    this.lastAction = undefined;
    this.winnings = 0;
    this.zkCommitment = undefined;
    this.zkCommitmentGenerated = false;
    
    if (this.status !== PlayerStatus.Eliminated && this.status !== PlayerStatus.SittingOut) {
      this.status = PlayerStatus.Active;
    }
    
    if (this.chips === 0) {
      this.status = PlayerStatus.Eliminated;
    }
  }

  public addWinnings(amount: number): void {
    this.chips += amount;
    this.winnings += amount;
  }

  public receiveCards(cards: Card[]): void {
    this.cards = cards;
  }

  public sitOut(): void {
    this.status = PlayerStatus.SittingOut;
  }

  public sitIn(): void {
    if (this.chips > 0) {
      this.status = PlayerStatus.Active;
    }
  }

  public addChips(amount: number): void {
    this.chips += amount;
  }

  public isActive(): boolean {
    return this.status === PlayerStatus.Active || this.status === PlayerStatus.AllIn;
  }

  public canAct(): boolean {
    return this.status === PlayerStatus.Active && !this.hasActed;
  }

  public getProfit(): number {
    return this.chips - this.startingChips;
  }

  public setPosition(position: Position): void {
    this.position = position;
  }

  public setZkCommitment(commitment: string): void {
    this.zkCommitment = commitment;
    this.zkCommitmentGenerated = true;
  }

  public getZkCommitment(): string | undefined {
    return this.zkCommitment;
  }

  public hasZkCommitment(): boolean {
    return this.zkCommitmentGenerated && !!this.zkCommitment;
  }

  public toJSON(): IPlayer {
    return {
      id: this.id,
      name: this.name,
      seatNumber: this.seatNumber,
      chips: this.chips,
      status: this.status,
      cards: this.cards,
      currentBet: this.currentBet,
      totalBetThisRound: this.totalBetThisRound,
      hasActed: this.hasActed,
      position: this.position,
      isDealer: this.isDealer,
      isSmallBlind: this.isSmallBlind,
      isBigBlind: this.isBigBlind,
      lastAction: this.lastAction,
      winnings: this.winnings,
    };
  }
}