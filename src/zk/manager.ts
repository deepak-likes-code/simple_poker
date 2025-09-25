import { Card } from "../card";
import { ZKProver } from "./prover";
import {
  ZKGameState,
  ZKConfig,
  CardCommitment,
  CardCommitmentProof,
  CardRevealProof,
  ShuffleProof,
  HandEvaluationProof,
  ZKCircuitType,
} from "./types";

export class ZKManager {
  private prover: ZKProver;
  private config: ZKConfig;
  private gameState: ZKGameState;

  constructor(config?: Partial<ZKConfig>) {
    this.config = {
      enabled: config?.enabled ?? true,
      circuitPaths: {
        cardCommit: "./circuits/cardCommit.wasm",
        cardReveal: "./circuits/cardReveal.wasm",
        shuffleVerify: "./circuits/shuffleVerify.wasm",
        handEval: "./circuits/handEval.wasm",
        ...config?.circuitPaths,
      },
      keyPaths: {
        cardCommit: "./circuits/cardCommit_0001.zkey",
        cardReveal: "./circuits/cardReveal_0001.zkey",
        shuffleVerify: "./circuits/shuffleVerify_0001.zkey",
        handEval: "./circuits/handEval_0001.zkey",
        ...config?.keyPaths,
      },
    };

    this.prover = new ZKProver();
    this.gameState = {
      commitments: new Map(),
      proofs: new Map(),
      handEvaluationProofs: new Map(),
    };
  }

  isEnabled(): boolean {
    return this.config.enabled;
  }

  async generatePlayerCardCommitment(
    playerId: string,
    card1: Card,
    card2: Card
  ): Promise<string> {
    if (!this.isEnabled()) {
      return "";
    }

    try {
      const { commitment, proof } = await this.prover.generateCardCommitment(
        card1,
        card2
      );

      this.gameState.commitments.set(playerId, commitment);
      this.gameState.proofs.set(`${playerId}_commit`, proof);

      return commitment.commitment;
    } catch (error) {
      console.error(`Failed to generate commitment for player ${playerId}:`, error);
      throw error;
    }
  }

  async revealPlayerCards(playerId: string): Promise<CardRevealProof | null> {
    if (!this.isEnabled()) {
      return null;
    }

    const commitment = this.gameState.commitments.get(playerId);
    if (!commitment) {
      throw new Error(`No commitment found for player ${playerId}`);
    }

    try {
      const revealProof = await this.prover.generateCardRevealProof(commitment);
      this.gameState.proofs.set(`${playerId}_reveal`, revealProof);
      return revealProof;
    } catch (error) {
      console.error(`Failed to reveal cards for player ${playerId}:`, error);
      throw error;
    }
  }

  async generateShuffleProof(
    gameId: string,
    shuffledDeck: number[],
    entropy?: string
  ): Promise<ShuffleProof | null> {
    if (!this.isEnabled()) {
      return null;
    }

    const pythEntropy = entropy || this.generatePythEntropy();

    try {
      const shuffleProof = await this.prover.generateShuffleProof(
        pythEntropy,
        gameId,
        shuffledDeck
      );

      this.gameState.shuffleProof = shuffleProof;
      return shuffleProof;
    } catch (error) {
      console.error(`Failed to generate shuffle proof for game ${gameId}:`, error);
      throw error;
    }
  }

  async generateHandEvaluationProof(
    playerId: string,
    holeCards: Card[],
    communityCards: Card[]
  ): Promise<HandEvaluationProof | null> {
    if (!this.isEnabled()) {
      return null;
    }

    try {
      const handProof = await this.prover.generateHandEvaluationProof(
        holeCards,
        communityCards
      );

      this.gameState.handEvaluationProofs.set(playerId, handProof);
      return handProof;
    } catch (error) {
      console.error(`Failed to generate hand evaluation proof for player ${playerId}:`, error);
      throw error;
    }
  }

  async verifyCommitment(
    playerId: string,
    commitment: string
  ): Promise<boolean> {
    if (!this.isEnabled()) {
      return true;
    }

    const proof = this.gameState.proofs.get(`${playerId}_commit`) as CardCommitmentProof;
    if (!proof) {
      return false;
    }

    return proof.commitment === commitment;
  }

  async verifyReveal(playerId: string): Promise<boolean> {
    if (!this.isEnabled()) {
      return true;
    }

    const revealProof = this.gameState.proofs.get(`${playerId}_reveal`);
    if (!revealProof) {
      return false;
    }

    return await this.prover.verifyProof(revealProof, ZKCircuitType.CardReveal);
  }

  async verifyShuffleProof(): Promise<boolean> {
    if (!this.isEnabled()) {
      return true;
    }

    if (!this.gameState.shuffleProof) {
      return false;
    }

    return await this.prover.verifyProof(
      this.gameState.shuffleProof,
      ZKCircuitType.ShuffleVerify
    );
  }

  async verifyHandEvaluation(playerId: string): Promise<boolean> {
    if (!this.isEnabled()) {
      return true;
    }

    const handProof = this.gameState.handEvaluationProofs.get(playerId);
    if (!handProof) {
      return false;
    }

    return await this.prover.verifyProof(handProof, ZKCircuitType.HandEval);
  }

  getPlayerCommitment(playerId: string): string | undefined {
    const commitment = this.gameState.commitments.get(playerId);
    return commitment?.commitment;
  }

  getPlayerRevealedCards(playerId: string): Card[] | null {
    const revealProof = this.gameState.proofs.get(`${playerId}_reveal`) as CardRevealProof;
    if (!revealProof) {
      return null;
    }

    return [
      {
        value: revealProof.revealedCards.card1Rank,
        suit: revealProof.revealedCards.card1Suit,
      },
      {
        value: revealProof.revealedCards.card2Rank,
        suit: revealProof.revealedCards.card2Suit,
      },
    ];
  }

  getHandEvaluationResult(playerId: string): number | null {
    const handProof = this.gameState.handEvaluationProofs.get(playerId);
    return handProof?.handStrength ?? null;
  }

  clearGameState(): void {
    this.gameState = {
      commitments: new Map(),
      proofs: new Map(),
      handEvaluationProofs: new Map(),
    };
  }

  private generatePythEntropy(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  exportGameState(): any {
    return {
      commitments: Array.from(this.gameState.commitments.entries()),
      proofs: Array.from(this.gameState.proofs.entries()),
      shuffleProof: this.gameState.shuffleProof,
      handEvaluationProofs: Array.from(this.gameState.handEvaluationProofs.entries()),
    };
  }

  importGameState(state: any): void {
    this.gameState = {
      commitments: new Map(state.commitments || []),
      proofs: new Map(state.proofs || []),
      shuffleProof: state.shuffleProof,
      handEvaluationProofs: new Map(state.handEvaluationProofs || []),
    };
  }
}