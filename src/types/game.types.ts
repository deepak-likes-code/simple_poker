import { Card } from "../card";

export enum PlayerAction {
  Check = "CHECK",
  Call = "CALL",
  Raise = "RAISE",
  Fold = "FOLD",
  AllIn = "ALL_IN",
  PostSmallBlind = "POST_SMALL_BLIND",
  PostBigBlind = "POST_BIG_BLIND",
}

export enum GamePhase {
  Waiting = "WAITING",
  PreFlop = "PRE_FLOP",
  Flop = "FLOP",
  Turn = "TURN",
  River = "RIVER",
  Showdown = "SHOWDOWN",
  HandComplete = "HAND_COMPLETE",
}

export enum PlayerStatus {
  Active = "ACTIVE",
  Folded = "FOLDED",
  AllIn = "ALL_IN",
  SittingOut = "SITTING_OUT",
  Eliminated = "ELIMINATED",
}

export enum Position {
  Dealer = "DEALER",
  SmallBlind = "SMALL_BLIND",
  BigBlind = "BIG_BLIND",
  UnderTheGun = "UNDER_THE_GUN",
  Middle = "MIDDLE",
  CutOff = "CUT_OFF",
}

export interface IPlayer {
  id: string;
  name: string;
  seatNumber: number;
  chips: number;
  status: PlayerStatus;
  cards: Card[];
  currentBet: number;
  totalBetThisRound: number;
  hasActed: boolean;
  position?: Position;
  isDealer: boolean;
  isSmallBlind: boolean;
  isBigBlind: boolean;
  lastAction?: PlayerAction;
  winnings: number;
}

export interface IBettingRound {
  currentBet: number;
  minimumRaise: number;
  totalPot: number;
  playersToAct: string[];
  lastRaiser?: string;
  bettingComplete: boolean;
  allPlayersAllIn: boolean;
}

export interface IPot {
  amount: number;
  eligiblePlayers: string[];
  isMain: boolean;
  isClosed: boolean;
}

export interface IGameState {
  gameId: string;
  players: IPlayer[];
  dealerPosition: number;
  smallBlindPosition: number;
  bigBlindPosition: number;
  currentPlayerIndex: number;
  deck: Card[];
  communityCards: Card[];
  pots: IPot[];
  currentPhase: GamePhase;
  currentBettingRound: IBettingRound;
  smallBlindAmount: number;
  bigBlindAmount: number;
  minimumBuyIn: number;
  maximumBuyIn: number;
  handNumber: number;
  winners?: IWinnerResult[];
}

export interface IActionResult {
  success: boolean;
  error?: string;
  newState?: Partial<IGameState>;
}

export interface IActionValidation {
  isValid: boolean;
  error?: string;
  minAmount?: number;
  maxAmount?: number;
}

export interface IPlayerAction {
  playerId: string;
  action: PlayerAction;
  amount?: number;
  timestamp: Date;
}

export interface IWinnerResult {
  playerId: string;
  potIndex: number;
  amount: number;
  handRank: string;
  cards: Card[];
}

export interface IGameConfig {
  smallBlind: number;
  bigBlind: number;
  minimumBuyIn: number;
  maximumBuyIn: number;
  maxPlayers: number;
  autoMoveButton: boolean;
  allowStraddle: boolean;
}

export interface IHandHistory {
  handNumber: number;
  players: IPlayer[];
  communityCards: Card[];
  actions: IPlayerAction[];
  pots: IPot[];
  winners: IWinnerResult[];
  timestamp: Date;
}