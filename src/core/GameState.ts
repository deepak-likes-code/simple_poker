import { Card } from "../card";
import { Player } from "./Player";
import {
  IGameState,
  IPot,
  GamePhase,
  IBettingRound,
  IWinnerResult,
  IPlayerAction,
  IHandHistory,
} from "../types/game.types";

export class GameState implements IGameState {
  public gameId: string;
  public players: Player[];
  public dealerPosition: number;
  public smallBlindPosition: number;
  public bigBlindPosition: number;
  public currentPlayerIndex: number;
  public deck: Card[];
  public communityCards: Card[];
  public pots: IPot[];
  public currentPhase: GamePhase;
  public currentBettingRound: IBettingRound;
  public smallBlindAmount: number;
  public bigBlindAmount: number;
  public minimumBuyIn: number;
  public maximumBuyIn: number;
  public handNumber: number;
  public winners?: IWinnerResult[];
  private handHistory: IHandHistory[];
  private actionHistory: IPlayerAction[];

  constructor(
    gameId: string,
    smallBlind: number,
    bigBlind: number,
    minBuyIn: number,
    maxBuyIn: number
  ) {
    this.gameId = gameId;
    this.players = [];
    this.dealerPosition = 0;
    this.smallBlindPosition = 0;
    this.bigBlindPosition = 0;
    this.currentPlayerIndex = 0;
    this.deck = [];
    this.communityCards = [];
    this.pots = [];
    this.currentPhase = GamePhase.Waiting;
    this.currentBettingRound = {
      currentBet: 0,
      minimumRaise: bigBlind,
      totalPot: 0,
      playersToAct: [],
      bettingComplete: false,
      allPlayersAllIn: false,
    };
    this.smallBlindAmount = smallBlind;
    this.bigBlindAmount = bigBlind;
    this.minimumBuyIn = minBuyIn;
    this.maximumBuyIn = maxBuyIn;
    this.handNumber = 0;
    this.handHistory = [];
    this.actionHistory = [];
  }

  public addPlayer(player: Player): boolean {
    if (this.players.length >= 9) {
      return false;
    }

    const seatTaken = this.players.some(p => p.seatNumber === player.seatNumber);
    if (seatTaken) {
      return false;
    }

    this.players.push(player);
    this.players.sort((a, b) => a.seatNumber - b.seatNumber);
    
    return true;
  }

  public removePlayer(playerId: string): boolean {
    const index = this.players.findIndex(p => p.id === playerId);
    if (index === -1) {
      return false;
    }

    this.players.splice(index, 1);
    return true;
  }

  public updatePositions(): void {
    const activePlayers = this.players.filter(p => p.isActive());
    
    if (activePlayers.length < 2) {
      return;
    }

    this.players.forEach(p => {
      p.isDealer = false;
      p.isSmallBlind = false;
      p.isBigBlind = false;
    });

    const dealer = this.players[this.dealerPosition];
    if (dealer) {
      dealer.isDealer = true;
    }

    if (activePlayers.length === 2) {
      this.smallBlindPosition = this.dealerPosition;
      this.bigBlindPosition = this.getNextActivePlayerIndex(this.dealerPosition);
    } else {
      this.smallBlindPosition = this.getNextActivePlayerIndex(this.dealerPosition);
      this.bigBlindPosition = this.getNextActivePlayerIndex(this.smallBlindPosition);
    }

    const smallBlind = this.players[this.smallBlindPosition];
    const bigBlind = this.players[this.bigBlindPosition];
    
    if (smallBlind) {
      smallBlind.isSmallBlind = true;
    }
    
    if (bigBlind) {
      bigBlind.isBigBlind = true;
    }
  }

  public moveButton(): void {
    this.dealerPosition = this.getNextActivePlayerIndex(this.dealerPosition);
    this.updatePositions();
  }

  private getNextActivePlayerIndex(fromIndex: number): number {
    let nextIndex = (fromIndex + 1) % this.players.length;
    let attempts = 0;

    while (attempts < this.players.length) {
      if (this.players[nextIndex] && this.players[nextIndex].isActive()) {
        return nextIndex;
      }
      nextIndex = (nextIndex + 1) % this.players.length;
      attempts++;
    }

    return fromIndex;
  }

  public getNextPlayerToAct(): Player | undefined {
    let nextIndex = this.currentPlayerIndex;
    let attempts = 0;

    while (attempts < this.players.length) {
      const player = this.players[nextIndex];
      if (player && player.canAct()) {
        return player;
      }
      nextIndex = (nextIndex + 1) % this.players.length;
      attempts++;
    }

    return undefined;
  }

  public moveToNextPlayer(): void {
    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
  }

  public setPhase(phase: GamePhase): void {
    this.currentPhase = phase;
  }

  public updateBettingRound(bettingRound: IBettingRound): void {
    this.currentBettingRound = bettingRound;
  }

  public setPots(pots: IPot[]): void {
    this.pots = pots;
  }

  public setWinners(winners: IWinnerResult[]): void {
    this.winners = winners;
  }

  public addAction(action: IPlayerAction): void {
    this.actionHistory.push(action);
  }

  public resetForNewHand(): void {
    this.handNumber++;
    this.deck = [];
    this.communityCards = [];
    this.pots = [];
    this.currentPhase = GamePhase.Waiting;
    this.winners = undefined;
    this.actionHistory = [];
    
    this.currentBettingRound = {
      currentBet: 0,
      minimumRaise: this.bigBlindAmount,
      totalPot: 0,
      playersToAct: [],
      bettingComplete: false,
      allPlayersAllIn: false,
    };

    this.players.forEach(player => {
      player.resetForNewHand();
    });
  }

  public saveHandHistory(): void {
    if (this.winners && this.actionHistory.length > 0) {
      const history: IHandHistory = {
        handNumber: this.handNumber,
        players: this.players.map(p => p.toJSON()),
        communityCards: [...this.communityCards],
        actions: [...this.actionHistory],
        pots: [...this.pots],
        winners: [...this.winners],
        timestamp: new Date(),
      };
      
      this.handHistory.push(history);
    }
  }

  public getHandHistory(): IHandHistory[] {
    return [...this.handHistory];
  }

  public getActivePlayers(): Player[] {
    return this.players.filter(p => p.isActive());
  }

  public getActivePlayerCount(): number {
    return this.getActivePlayers().length;
  }

  public canStartHand(): boolean {
    return this.getActivePlayerCount() >= 2;
  }

  public toJSON(): IGameState {
    return {
      gameId: this.gameId,
      players: this.players.map(p => p.toJSON()),
      dealerPosition: this.dealerPosition,
      smallBlindPosition: this.smallBlindPosition,
      bigBlindPosition: this.bigBlindPosition,
      currentPlayerIndex: this.currentPlayerIndex,
      deck: [...this.deck],
      communityCards: [...this.communityCards],
      pots: [...this.pots],
      currentPhase: this.currentPhase,
      currentBettingRound: { ...this.currentBettingRound },
      smallBlindAmount: this.smallBlindAmount,
      bigBlindAmount: this.bigBlindAmount,
      minimumBuyIn: this.minimumBuyIn,
      maximumBuyIn: this.maximumBuyIn,
      handNumber: this.handNumber,
      winners: this.winners ? [...this.winners] : undefined,
    };
  }

  public static fromJSON(data: IGameState): GameState {
    const state = new GameState(
      data.gameId,
      data.smallBlindAmount,
      data.bigBlindAmount,
      data.minimumBuyIn,
      data.maximumBuyIn
    );

    state.players = data.players.map(p => {
      const player = new Player(p.id, p.name, p.seatNumber, p.chips);
      Object.assign(player, p);
      return player;
    });

    state.dealerPosition = data.dealerPosition;
    state.smallBlindPosition = data.smallBlindPosition;
    state.bigBlindPosition = data.bigBlindPosition;
    state.currentPlayerIndex = data.currentPlayerIndex;
    state.deck = data.deck;
    state.communityCards = data.communityCards;
    state.pots = data.pots;
    state.currentPhase = data.currentPhase;
    state.currentBettingRound = data.currentBettingRound;
    state.handNumber = data.handNumber;
    state.winners = data.winners;

    return state;
  }
}