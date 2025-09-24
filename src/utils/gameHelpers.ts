import { Player } from "../core/Player";
import { Card } from "../card";
import { getCardString } from "../helper";
import {
  GamePhase,
  PlayerAction,
  PlayerStatus,
  IWinnerResult,
} from "../types/game.types";

export class GameHelpers {
  public static formatChips(amount: number): string {
    return `$${amount.toLocaleString()}`;
  }

  public static formatAction(action: PlayerAction, amount?: number): string {
    switch (action) {
      case PlayerAction.Check:
        return "checks";
      case PlayerAction.Call:
        return `calls ${amount ? GameHelpers.formatChips(amount) : ""}`;
      case PlayerAction.Raise:
        return `raises to ${amount ? GameHelpers.formatChips(amount) : ""}`;
      case PlayerAction.Fold:
        return "folds";
      case PlayerAction.AllIn:
        return `goes all-in ${amount ? `for ${GameHelpers.formatChips(amount)}` : ""}`;
      case PlayerAction.PostSmallBlind:
        return `posts small blind ${amount ? GameHelpers.formatChips(amount) : ""}`;
      case PlayerAction.PostBigBlind:
        return `posts big blind ${amount ? GameHelpers.formatChips(amount) : ""}`;
      default:
        return "unknown action";
    }
  }

  public static formatPhase(phase: GamePhase): string {
    switch (phase) {
      case GamePhase.Waiting:
        return "Waiting for players";
      case GamePhase.PreFlop:
        return "Pre-Flop";
      case GamePhase.Flop:
        return "Flop";
      case GamePhase.Turn:
        return "Turn";
      case GamePhase.River:
        return "River";
      case GamePhase.Showdown:
        return "Showdown";
      case GamePhase.HandComplete:
        return "Hand Complete";
      default:
        return "Unknown";
    }
  }

  public static formatPlayerStatus(status: PlayerStatus): string {
    switch (status) {
      case PlayerStatus.Active:
        return "Active";
      case PlayerStatus.Folded:
        return "Folded";
      case PlayerStatus.AllIn:
        return "All-In";
      case PlayerStatus.SittingOut:
        return "Sitting Out";
      case PlayerStatus.Eliminated:
        return "Eliminated";
      default:
        return "Unknown";
    }
  }

  public static formatCards(cards: Card[]): string {
    return cards.map(card => getCardString(card)).join(", ");
  }

  public static formatPlayerInfo(player: Player): string {
    const position = player.isDealer ? " (D)" : 
                     player.isSmallBlind ? " (SB)" : 
                     player.isBigBlind ? " (BB)" : "";
    
    return `${player.name}${position}: ${GameHelpers.formatChips(player.chips)} [${GameHelpers.formatPlayerStatus(player.status)}]`;
  }

  public static formatWinnerResult(winner: IWinnerResult, playerName: string): string {
    return `${playerName} wins ${GameHelpers.formatChips(winner.amount)} with ${winner.handRank}`;
  }

  public static calculatePotOdds(callAmount: number, potSize: number): number {
    if (callAmount === 0) return 0;
    return (callAmount / (potSize + callAmount)) * 100;
  }

  public static getPositionName(seatNumber: number, dealerPosition: number, totalPlayers: number): string {
    if (totalPlayers <= 2) {
      return seatNumber === dealerPosition ? "Button/SB" : "BB";
    }

    const positionsFromDealer = (seatNumber - dealerPosition + totalPlayers) % totalPlayers;
    
    switch (positionsFromDealer) {
      case 0:
        return "Button";
      case 1:
        return "Small Blind";
      case 2:
        return "Big Blind";
      case 3:
        return "UTG";
      case totalPlayers - 1:
        return "Cutoff";
      default:
        if (positionsFromDealer < totalPlayers / 2) {
          return `UTG+${positionsFromDealer - 3}`;
        } else {
          return `MP${positionsFromDealer - Math.floor(totalPlayers / 2)}`;
        }
    }
  }

  public static getAvailableActions(
    player: Player,
    currentBet: number,
    minimumRaise: number
  ): PlayerAction[] {
    const actions: PlayerAction[] = [];

    if (!player.canAct()) {
      return actions;
    }

    if (currentBet === player.currentBet) {
      actions.push(PlayerAction.Check);
    } else {
      actions.push(PlayerAction.Call);
    }

    if (player.chips > currentBet - player.currentBet) {
      actions.push(PlayerAction.Raise);
    }

    actions.push(PlayerAction.Fold);

    if (player.chips > 0) {
      actions.push(PlayerAction.AllIn);
    }

    return actions;
  }

  public static validateBetAmount(
    amount: number,
    minBet: number,
    maxBet: number
  ): { valid: boolean; error?: string } {
    if (amount < minBet) {
      return { valid: false, error: `Minimum bet is ${GameHelpers.formatChips(minBet)}` };
    }

    if (amount > maxBet) {
      return { valid: false, error: `Maximum bet is ${GameHelpers.formatChips(maxBet)}` };
    }

    if (!Number.isInteger(amount)) {
      return { valid: false, error: "Bet amount must be a whole number" };
    }

    return { valid: true };
  }

  public static sortPlayersBySeat(players: Player[]): Player[] {
    return [...players].sort((a, b) => a.seatNumber - b.seatNumber);
  }

  public static getActivePlayerCount(players: Player[]): number {
    return players.filter(p => p.isActive()).length;
  }

  public static getAllInPlayerCount(players: Player[]): number {
    return players.filter(p => p.status === PlayerStatus.AllIn).length;
  }

  public static formatHandHistory(
    playerName: string,
    action: PlayerAction,
    amount?: number,
    timestamp?: Date
  ): string {
    const time = timestamp ? `[${timestamp.toLocaleTimeString()}]` : "";
    const actionStr = GameHelpers.formatAction(action, amount);
    return `${time} ${playerName} ${actionStr}`;
  }

  public static calculateMinimumRaise(
    currentBet: number,
    lastRaise: number,
    bigBlind: number
  ): number {
    if (currentBet === 0) {
      return bigBlind;
    }
    
    return Math.max(lastRaise, bigBlind);
  }

  public static isHeadsUp(players: Player[]): boolean {
    return GameHelpers.getActivePlayerCount(players) === 2;
  }
}