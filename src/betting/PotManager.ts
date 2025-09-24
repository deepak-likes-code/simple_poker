import { Player } from "../core/Player";
import { IPot, PlayerStatus } from "../types/game.types";

export class PotManager {
  private pots: IPot[];
  private players: Player[];

  constructor(players: Player[]) {
    this.players = players;
    this.pots = [];
  }

  public calculatePots(): IPot[] {
    this.pots = [];
    
    const activePlayers = this.players.filter(
      p => p.totalBetThisRound > 0 && 
      (p.status === PlayerStatus.Active || 
       p.status === PlayerStatus.AllIn ||
       p.status === PlayerStatus.Folded)
    );

    if (activePlayers.length === 0) {
      return this.pots;
    }

    const contributions: Map<string, number> = new Map();
    const eligiblePlayers: Set<string> = new Set();

    activePlayers.forEach(player => {
      contributions.set(player.id, player.totalBetThisRound);
      if (player.status !== PlayerStatus.Folded) {
        eligiblePlayers.add(player.id);
      }
    });

    const sortedContributions = Array.from(contributions.entries())
      .sort((a, b) => a[1] - b[1]);

    let previousAmount = 0;
    let isMainPot = true;

    for (let i = 0; i < sortedContributions.length; i++) {
      const [playerId, contribution] = sortedContributions[i];
      const currentAmount = contribution - previousAmount;

      if (currentAmount > 0) {
        let potAmount = 0;
        const potEligiblePlayers: string[] = [];

        for (const [pid, playerContribution] of contributions) {
          const contributionToPot = Math.min(
            playerContribution - previousAmount,
            currentAmount
          );
          
          if (contributionToPot > 0) {
            potAmount += contributionToPot;
            
            if (eligiblePlayers.has(pid)) {
              potEligiblePlayers.push(pid);
            }
          }
        }

        if (potAmount > 0 && potEligiblePlayers.length > 0) {
          this.pots.push({
            amount: potAmount,
            eligiblePlayers: potEligiblePlayers,
            isMain: isMainPot,
            isClosed: false,
          });
          
          isMainPot = false;
        }
      }

      previousAmount = contribution;
      
      const player = this.players.find(p => p.id === playerId);
      if (player && player.status === PlayerStatus.AllIn) {
        const remainingPlayers = this.players.filter(
          p => p.status === PlayerStatus.Active && 
          contributions.get(p.id)! > contribution
        );
        
        if (remainingPlayers.length > 0 && this.pots.length > 0) {
          this.pots[this.pots.length - 1].isClosed = true;
        }
      }
    }

    return this.pots;
  }

  public getPots(): IPot[] {
    return [...this.pots];
  }

  public getTotalPotAmount(): number {
    return this.pots.reduce((total, pot) => total + pot.amount, 0);
  }

  public getMainPot(): IPot | undefined {
    return this.pots.find(pot => pot.isMain);
  }

  public getSidePots(): IPot[] {
    return this.pots.filter(pot => !pot.isMain);
  }

  public distributePots(
    winnersByPot: Map<number, string[]>
  ): Map<string, number> {
    const winnings: Map<string, number> = new Map();

    this.pots.forEach((pot, potIndex) => {
      const winners = winnersByPot.get(potIndex) || [];
      
      const eligibleWinners = winners.filter(winnerId =>
        pot.eligiblePlayers.includes(winnerId)
      );

      if (eligibleWinners.length === 0) {
        return;
      }

      const amountPerWinner = Math.floor(pot.amount / eligibleWinners.length);
      let remainder = pot.amount % eligibleWinners.length;

      eligibleWinners.forEach((winnerId, index) => {
        const currentWinnings = winnings.get(winnerId) || 0;
        let winAmount = amountPerWinner;
        
        if (index < remainder) {
          winAmount += 1;
        }
        
        winnings.set(winnerId, currentWinnings + winAmount);
      });
    });

    return winnings;
  }

  public reset(): void {
    this.pots = [];
  }

  public addDeadMoney(amount: number): void {
    if (this.pots.length === 0) {
      this.pots.push({
        amount: amount,
        eligiblePlayers: this.players
          .filter(p => p.status !== PlayerStatus.Folded)
          .map(p => p.id),
        isMain: true,
        isClosed: false,
      });
    } else {
      this.pots[0].amount += amount;
    }
  }

  public getPotsInfo(): string[] {
    const info: string[] = [];
    
    this.pots.forEach((pot, index) => {
      const potType = pot.isMain ? "Main pot" : `Side pot ${index}`;
      const eligibleCount = pot.eligiblePlayers.length;
      info.push(`${potType}: $${pot.amount} (${eligibleCount} players eligible)`);
    });
    
    return info;
  }

  public mergePots(): void {
    if (this.pots.length <= 1) {
      return;
    }

    const mergedPots: IPot[] = [];
    
    for (const pot of this.pots) {
      const existingPot = mergedPots.find(
        p => this.arePlayerListsEqual(p.eligiblePlayers, pot.eligiblePlayers)
      );
      
      if (existingPot) {
        existingPot.amount += pot.amount;
      } else {
        mergedPots.push({
          ...pot,
          isMain: mergedPots.length === 0,
        });
      }
    }
    
    this.pots = mergedPots;
  }

  private arePlayerListsEqual(list1: string[], list2: string[]): boolean {
    if (list1.length !== list2.length) {
      return false;
    }
    
    const set1 = new Set(list1);
    return list2.every(player => set1.has(player));
  }
}