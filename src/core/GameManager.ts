import { GameState } from "./GameState";
import { Player } from "./Player";
import { RoundManager } from "./RoundManager";
import { PotManager } from "../betting/PotManager";
import { shuffle, createDeck } from "../shuffle";
import { findWinner } from "../winner";
import { Card } from "../card";
import { ZKManager } from "../zk";
import {
  GamePhase,
  PlayerAction,
  IActionResult,
  IGameConfig,
  IWinnerResult,
  PlayerStatus,
} from "../types/game.types";

export class GameManager {
  private gameState: GameState;
  private roundManager: RoundManager;
  private potManager: PotManager;
  private config: IGameConfig;
  private zkManager: ZKManager;

  constructor(config: IGameConfig) {
    this.config = config;
    this.gameState = new GameState(
      this.generateGameId(),
      config.smallBlind,
      config.bigBlind,
      config.minimumBuyIn,
      config.maximumBuyIn
    );
    this.roundManager = new RoundManager(this.gameState);
    this.potManager = new PotManager(this.gameState.players);
    this.zkManager = new ZKManager();
  }

  private generateGameId(): string {
    return `game_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  public addPlayer(name: string, buyIn: number, seatNumber: number): boolean {
    if (buyIn < this.config.minimumBuyIn || buyIn > this.config.maximumBuyIn) {
      return false;
    }

    const playerId = `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const player = new Player(playerId, name, seatNumber, buyIn);
    
    return this.gameState.addPlayer(player);
  }

  public removePlayer(playerId: string): boolean {
    if (this.gameState.currentPhase !== GamePhase.Waiting && 
        this.gameState.currentPhase !== GamePhase.HandComplete) {
      return false;
    }
    
    return this.gameState.removePlayer(playerId);
  }

  public async startNewHand(): Promise<boolean> {
    if (!this.gameState.canStartHand()) {
      return false;
    }

    if (this.gameState.currentPhase !== GamePhase.Waiting && 
        this.gameState.currentPhase !== GamePhase.HandComplete) {
      return false;
    }

    this.gameState.saveHandHistory();
    this.gameState.resetForNewHand();
    
    if (this.gameState.handNumber > 0) {
      this.gameState.moveButton();
    } else {
      this.gameState.updatePositions();
    }

    await this.dealCards();
    this.roundManager = new RoundManager(this.gameState);
    this.potManager = new PotManager(this.gameState.players);
    this.roundManager.startPreFlop();
    
    return true;
  }

  private async dealCards(): Promise<void> {
    const deck = createDeck();
    const shuffledDeck = shuffle(deck);
    this.gameState.deck = shuffledDeck;

    // Generate ZK shuffle proof
    const shuffledDeckNumbers = shuffledDeck.map(card => card.suit * 13 + card.value);
    try {
      await this.zkManager.generateShuffleProof(
        this.gameState.gameId,
        shuffledDeckNumbers
      );
    } catch (error) {
      console.error("Failed to generate shuffle proof:", error);
    }

    const activePlayers = this.gameState.getActivePlayers();
    
    // Deal hole cards and generate commitments
    for (let i = 0; i < 2; i++) {
      for (const player of activePlayers) {
        const card = shuffledDeck.pop();
        if (card) {
          player.cards.push(card);
        }
      }
    }

    // Generate ZK commitments for each player's hole cards
    for (const player of activePlayers) {
      if (player.cards.length === 2) {
        try {
          const commitment = await this.zkManager.generatePlayerCardCommitment(
            player.id,
            player.cards[0],
            player.cards[1]
          );
          player.setZkCommitment(commitment);
        } catch (error) {
          console.error(`Failed to generate commitment for player ${player.id}:`, error);
        }
      }
    }

    // Deal community cards (flop, turn, river with burn cards)
    shuffledDeck.pop(); // burn card
    for (let i = 0; i < 3; i++) {
      const card = shuffledDeck.pop();
      if (card) {
        this.gameState.communityCards.push(card);
      }
    }

    shuffledDeck.pop(); // burn card
    const turnCard = shuffledDeck.pop();
    if (turnCard) {
      this.gameState.communityCards.push(turnCard);
    }

    shuffledDeck.pop(); // burn card
    const riverCard = shuffledDeck.pop();
    if (riverCard) {
      this.gameState.communityCards.push(riverCard);
    }
  }

  public async processPlayerAction(
    playerId: string,
    action: PlayerAction,
    amount?: number
  ): Promise<IActionResult> {
    if (this.gameState.currentPhase === GamePhase.Waiting ||
        this.gameState.currentPhase === GamePhase.HandComplete ||
        this.gameState.currentPhase === GamePhase.Showdown) {
      return {
        success: false,
        error: "Cannot perform actions in current phase",
      };
    }

    const result = this.roundManager.processPlayerAction(playerId, action, amount);
    
    if (result.success) {
      await this.checkForHandCompletion();
    }
    
    return result;
  }

  private async checkForHandCompletion(): Promise<void> {
    const activePlayers = this.gameState.players.filter(
      p => p.status === PlayerStatus.Active || p.status === PlayerStatus.AllIn
    );

    if (activePlayers.length === 1) {
      this.handleSinglePlayerWin(activePlayers[0]);
      return;
    }

    if (this.gameState.currentPhase === GamePhase.Showdown) {
      await this.handleShowdown();
    }
  }

  private handleSinglePlayerWin(winner: Player): void {
    this.potManager = new PotManager(this.gameState.players);
    const pots = this.potManager.calculatePots();
    this.gameState.setPots(pots);

    const totalPot = pots.reduce((sum, pot) => sum + pot.amount, 0);
    winner.addWinnings(totalPot);

    const winnerResult: IWinnerResult = {
      playerId: winner.id,
      potIndex: 0,
      amount: totalPot,
      handRank: "Winner by default",
      cards: [],
    };

    this.gameState.setWinners([winnerResult]);
    this.gameState.setPhase(GamePhase.HandComplete);
  }

  private async handleShowdown(): Promise<void> {
    const activePlayers = this.gameState.players.filter(
      p => p.status === PlayerStatus.Active || p.status === PlayerStatus.AllIn
    );

    // Generate ZK hand evaluation proofs for all active players
    const communityCards = this.getCommunityCardsForPhase();
    const zkHandResults: Map<string, number> = new Map();

    for (const player of activePlayers) {
      try {
        // Reveal player cards using ZK proof
        const revealProof = await this.zkManager.revealPlayerCards(player.id);
        if (revealProof) {
          console.log(`Player ${player.id} revealed cards via ZK proof`);
        }

        // Generate hand evaluation proof
        const handProof = await this.zkManager.generateHandEvaluationProof(
          player.id,
          player.cards,
          communityCards
        );
        
        if (handProof) {
          zkHandResults.set(player.id, handProof.handStrength);
          console.log(`Player ${player.id} hand strength: ${handProof.handStrength}`);
        }
      } catch (error) {
        console.error(`ZK proof generation failed for player ${player.id}:`, error);
        // Fall back to traditional evaluation if ZK fails
      }
    }

    // Use traditional winner finding for now (ZK hand evaluation is simplified)
    const playerCards = activePlayers.map(p => p.cards);
    const { winners } = findWinner(playerCards, communityCards);
    
    this.potManager = new PotManager(this.gameState.players);
    const pots = this.potManager.calculatePots();
    this.gameState.setPots(pots);

    const winnerResults: IWinnerResult[] = [];
    const winnersByPot: Map<number, string[]> = new Map();

    pots.forEach((pot, potIndex) => {
      const eligibleWinners = winners.filter(w => {
        const player = activePlayers[w.player - 1];
        return player && pot.eligiblePlayers.includes(player.id);
      });

      if (eligibleWinners.length > 0) {
        const winnerIds = eligibleWinners.map(w => activePlayers[w.player - 1].id);
        winnersByPot.set(potIndex, winnerIds);
      }
    });

    const winnings = this.potManager.distributePots(winnersByPot);
    
    winnings.forEach((amount, playerId) => {
      const player = this.gameState.players.find(p => p.id === playerId);
      if (player) {
        player.addWinnings(amount);
        
        const winnerInfo = winners.find(w => {
          const winnerPlayer = activePlayers[w.player - 1];
          return winnerPlayer && winnerPlayer.id === playerId;
        });
        
        winnerResults.push({
          playerId,
          potIndex: 0,
          amount,
          handRank: winnerInfo?.hand || "Unknown",
          cards: player.cards,
        });
      }
    });

    this.gameState.setWinners(winnerResults);
    this.gameState.setPhase(GamePhase.HandComplete);
  }

  private getCommunityCardsForPhase(): Card[] {
    switch (this.gameState.currentPhase) {
      case GamePhase.PreFlop:
        return [];
      case GamePhase.Flop:
        return this.gameState.communityCards.slice(0, 3);
      case GamePhase.Turn:
        return this.gameState.communityCards.slice(0, 4);
      case GamePhase.River:
      case GamePhase.Showdown:
        return this.gameState.communityCards.slice(0, 5);
      default:
        return [];
    }
  }

  public getGameState(): GameState {
    return this.gameState;
  }

  public getGameInfo(): any {
    const state = this.gameState.toJSON();
    const visibleCommunityCards = this.getCommunityCardsForPhase();
    
    return {
      ...state,
      communityCards: visibleCommunityCards,
      currentPlayer: this.roundManager.getCurrentPlayer(),
      totalPot: this.roundManager.getTotalPot(),
      potsInfo: this.potManager.getPotsInfo(),
    };
  }

  public async forceEndHand(): Promise<void> {
    const activePlayers = this.gameState.players.filter(
      p => p.status === PlayerStatus.Active || p.status === PlayerStatus.AllIn
    );

    if (activePlayers.length === 1) {
      this.handleSinglePlayerWin(activePlayers[0]);
    } else if (this.gameState.currentPhase !== GamePhase.HandComplete) {
      this.gameState.setPhase(GamePhase.Showdown);
      await this.handleShowdown();
    }
    // If phase is already HandComplete, showdown has already been handled
  }

  public getWinners(): IWinnerResult[] | undefined {
    return this.gameState.winners;
  }

  public saveGame(): string {
    return JSON.stringify(this.gameState.toJSON());
  }

  public loadGame(savedState: string): boolean {
    try {
      const data = JSON.parse(savedState);
      this.gameState = GameState.fromJSON(data);
      this.roundManager = new RoundManager(this.gameState);
      this.potManager = new PotManager(this.gameState.players);
      return true;
    } catch (error) {
      return false;
    }
  }
}