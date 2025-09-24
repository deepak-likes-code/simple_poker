import { Player } from "../core/Player";
import { IActionValidation } from "../types/game.types";

export class ActionValidator {
  public static validateCheck(
    player: Player,
    currentBet: number
  ): IActionValidation {
    if (!player.canAct()) {
      return {
        isValid: false,
        error: "Player cannot act",
      };
    }

    if (currentBet > player.currentBet) {
      return {
        isValid: false,
        error: "Cannot check when there is a bet to call",
      };
    }

    return { isValid: true };
  }

  public static validateCall(
    player: Player,
    currentBet: number
  ): IActionValidation {
    if (!player.canAct()) {
      return {
        isValid: false,
        error: "Player cannot act",
      };
    }

    if (currentBet === 0 || currentBet === player.currentBet) {
      return {
        isValid: false,
        error: "Nothing to call",
      };
    }

    const callAmount = currentBet - player.currentBet;
    
    if (callAmount > player.chips) {
      return {
        isValid: true,
        minAmount: player.chips,
        maxAmount: player.chips,
      };
    }

    return {
      isValid: true,
      minAmount: callAmount,
      maxAmount: callAmount,
    };
  }

  public static validateRaise(
    player: Player,
    currentBet: number,
    raiseToAmount: number,
    minimumRaise: number,
    isPreFlop: boolean = false,
    isBigBlind: boolean = false
  ): IActionValidation {
    if (!player.canAct()) {
      return {
        isValid: false,
        error: "Player cannot act",
      };
    }

    const raiseAmount = raiseToAmount - player.currentBet;
    
    if (raiseAmount > player.chips) {
      return {
        isValid: false,
        error: "Insufficient chips for raise",
      };
    }

    const minRaiseToAmount = currentBet + minimumRaise;
    
    if (raiseToAmount < minRaiseToAmount && raiseAmount < player.chips) {
      return {
        isValid: false,
        error: `Minimum raise is ${minRaiseToAmount}`,
        minAmount: minRaiseToAmount,
      };
    }

    if (isPreFlop && isBigBlind && currentBet === minimumRaise) {
      const minRaiseForBB = currentBet * 2;
      if (raiseToAmount < minRaiseForBB && raiseAmount < player.chips) {
        return {
          isValid: false,
          error: `Minimum raise is ${minRaiseForBB}`,
          minAmount: minRaiseForBB,
        };
      }
    }

    return {
      isValid: true,
      minAmount: minRaiseToAmount,
      maxAmount: player.currentBet + player.chips,
    };
  }

  public static validateFold(player: Player): IActionValidation {
    if (!player.canAct()) {
      return {
        isValid: false,
        error: "Player cannot act",
      };
    }

    return { isValid: true };
  }

  public static validateAllIn(player: Player): IActionValidation {
    if (!player.canAct()) {
      return {
        isValid: false,
        error: "Player cannot act",
      };
    }

    if (player.chips === 0) {
      return {
        isValid: false,
        error: "No chips to go all-in",
      };
    }

    return {
      isValid: true,
      minAmount: player.chips,
      maxAmount: player.chips,
    };
  }

  public static calculateCallAmount(player: Player, currentBet: number): number {
    return Math.min(currentBet - player.currentBet, player.chips);
  }

  public static calculateMinimumRaise(
    currentBet: number,
    lastRaise: number,
    bigBlind: number
  ): number {
    if (currentBet === 0) {
      return bigBlind;
    }
    
    if (lastRaise > 0) {
      return lastRaise;
    }
    
    return Math.max(currentBet, bigBlind);
  }

  public static isLegalRaiseAmount(
    raiseToAmount: number,
    currentBet: number,
    minimumRaise: number,
    playerChips: number,
    playerCurrentBet: number
  ): boolean {
    const raiseAmount = raiseToAmount - playerCurrentBet;
    
    if (raiseAmount > playerChips) {
      return false;
    }
    
    const minRaiseToAmount = currentBet + minimumRaise;
    
    if (raiseAmount === playerChips) {
      return true;
    }
    
    return raiseToAmount >= minRaiseToAmount;
  }
}