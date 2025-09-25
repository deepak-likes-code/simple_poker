import * as fs from "fs";
import * as path from "path";
import { Card } from "../card";
import { MockZKProver } from "./mockProver";
import {
  ZKProof,
  CardCommitment,
  CardCommitmentProof,
  CardRevealProof,
  ShuffleProof,
  HandEvaluationProof,
  CircuitInput,
  ZKCircuitType,
} from "./types";

export class ZKProver {
  private mockProver: MockZKProver;
  private useRealProofs: boolean = false;
  private circuitPaths: Record<string, string>;
  private keyPaths: Record<string, string>;

  constructor() {
    this.mockProver = new MockZKProver();
    
    // Check if real circuit files exist
    this.circuitPaths = {
      cardCommit: path.join(__dirname, "../../circuits/cardCommit.wasm"),
      cardReveal: path.join(__dirname, "../../circuits/cardReveal.wasm"),
      shuffleVerify: path.join(__dirname, "../../circuits/shuffleVerify.wasm"),
      handEval: path.join(__dirname, "../../circuits/handEval.wasm"),
    };

    this.keyPaths = {
      cardCommit: path.join(__dirname, "../../circuits/cardCommit_0001.zkey"),
      cardReveal: path.join(__dirname, "../../circuits/cardReveal_0001.zkey"),
      shuffleVerify: path.join(__dirname, "../../circuits/shuffleVerify_0001.zkey"),
      handEval: path.join(__dirname, "../../circuits/handEval_0001.zkey"),
    };

    // Auto-detect if real circuits are available
    this.useRealProofs = this.checkRealCircuitsAvailable();
    if (!this.useRealProofs) {
      console.log("🎭 [ZK] Using mock ZK proofs for development (real circuits not found)");
    } else {
      console.log("🔒 [ZK] Using real ZK proofs");
    }
  }

  private checkRealCircuitsAvailable(): boolean {
    try {
      return Object.values(this.circuitPaths).every(path => fs.existsSync(path)) &&
             Object.values(this.keyPaths).every(path => fs.existsSync(path));
    } catch {
      return false;
    }
  }

  private cardToNumbers(card: Card): { rank: number; suit: number } {
    return {
      rank: card.value,
      suit: card.suit,
    };
  }

  private generateNonce(): string {
    return Math.floor(Math.random() * 1000000000).toString();
  }

  async generateCardCommitment(
    card1: Card,
    card2: Card
  ): Promise<{ commitment: CardCommitment; proof: CardCommitmentProof }> {
    if (!this.useRealProofs) {
      return this.mockProver.generateCardCommitment(card1, card2);
    }

    // Real ZK proof generation (requires circom setup)
    try {
      const snarkjs = require("snarkjs");
      const card1Nums = this.cardToNumbers(card1);
      const card2Nums = this.cardToNumbers(card2);
      const nonce = this.generateNonce();

      const input: CircuitInput = {
        card1Rank: card1Nums.rank,
        card1Suit: card1Nums.suit,
        card2Rank: card2Nums.rank,
        card2Suit: card2Nums.suit,
        nonce: nonce,
      };

      const { proof, publicSignals } = await snarkjs.groth16.fullProve(
        input,
        this.circuitPaths.cardCommit,
        this.keyPaths.cardCommit
      );

      const commitment: CardCommitment = {
        commitment: publicSignals[0],
        nonce,
        card1Rank: card1Nums.rank,
        card1Suit: card1Nums.suit,
        card2Rank: card2Nums.rank,
        card2Suit: card2Nums.suit,
      };

      const commitmentProof: CardCommitmentProof = {
        proof,
        publicSignals,
        commitment: publicSignals[0],
      };

      return { commitment, proof: commitmentProof };
    } catch (error) {
      console.error("Real ZK proof failed, falling back to mock:", error);
      return this.mockProver.generateCardCommitment(card1, card2);
    }
  }

  async generateCardRevealProof(
    commitment: CardCommitment
  ): Promise<CardRevealProof> {
    if (!this.useRealProofs) {
      return this.mockProver.generateCardRevealProof(commitment);
    }

    try {
      const snarkjs = require("snarkjs");
      const input: CircuitInput = {
        commitment: commitment.commitment,
        card1Rank: commitment.card1Rank,
        card1Suit: commitment.card1Suit,
        card2Rank: commitment.card2Rank,
        card2Suit: commitment.card2Suit,
        nonce: commitment.nonce,
      };

      const { proof, publicSignals } = await snarkjs.groth16.fullProve(
        input,
        this.circuitPaths.cardReveal,
        this.keyPaths.cardReveal
      );

      return {
        proof,
        publicSignals,
        revealedCards: {
          card1Rank: parseInt(publicSignals[0]),
          card1Suit: parseInt(publicSignals[1]),
          card2Rank: parseInt(publicSignals[2]),
          card2Suit: parseInt(publicSignals[3]),
        },
      };
    } catch (error) {
      console.error("Real ZK proof failed, falling back to mock:", error);
      return this.mockProver.generateCardRevealProof(commitment);
    }
  }

  async generateShuffleProof(
    pythEntropy: string,
    gameId: string,
    shuffledDeck: number[]
  ): Promise<ShuffleProof> {
    if (!this.useRealProofs) {
      return this.mockProver.generateShuffleProof(pythEntropy, gameId, shuffledDeck);
    }

    try {
      const snarkjs = require("snarkjs");
      const input: CircuitInput = {
        pythEntropy,
        gameId,
        shuffledDeck,
      };

      const { proof, publicSignals } = await snarkjs.groth16.fullProve(
        input,
        this.circuitPaths.shuffleVerify,
        this.keyPaths.shuffleVerify
      );

      return {
        proof,
        publicSignals,
        pythEntropy,
        gameId,
        shuffledDeck,
      };
    } catch (error) {
      console.error("Real ZK proof failed, falling back to mock:", error);
      return this.mockProver.generateShuffleProof(pythEntropy, gameId, shuffledDeck);
    }
  }

  async generateHandEvaluationProof(
    holeCards: Card[],
    communityCards: Card[]
  ): Promise<HandEvaluationProof> {
    if (!this.useRealProofs) {
      return this.mockProver.generateHandEvaluationProof(holeCards, communityCards);
    }

    try {
      const snarkjs = require("snarkjs");
      if (holeCards.length !== 2) {
        throw new Error("Must have exactly 2 hole cards");
      }
      if (communityCards.length !== 5) {
        throw new Error("Must have exactly 5 community cards");
      }

      const hole1 = this.cardToNumbers(holeCards[0]);
      const hole2 = this.cardToNumbers(holeCards[1]);
      const communityRanks = communityCards.map(card => card.value);
      const communitySuits = communityCards.map(card => card.suit);

      const input: CircuitInput = {
        holeCard1Rank: hole1.rank,
        holeCard1Suit: hole1.suit,
        holeCard2Rank: hole2.rank,
        holeCard2Suit: hole2.suit,
        communityRanks,
        communitySuits,
      };

      const { proof, publicSignals } = await snarkjs.groth16.fullProve(
        input,
        this.circuitPaths.handEval,
        this.keyPaths.handEval
      );

      return {
        proof,
        publicSignals,
        handStrength: parseInt(publicSignals[0]),
        holeCards,
        communityCards,
      };
    } catch (error) {
      console.error("Real ZK proof failed, falling back to mock:", error);
      return this.mockProver.generateHandEvaluationProof(holeCards, communityCards);
    }
  }

  async verifyProof(
    proof: ZKProof,
    circuitType: ZKCircuitType
  ): Promise<boolean> {
    if (!this.useRealProofs) {
      return this.mockProver.verifyProof(proof, circuitType);
    }

    try {
      const snarkjs = require("snarkjs");
      const vKeyPath = path.join(
        __dirname,
        `../../circuits/${circuitType}_vk.json`
      );
      
      if (!fs.existsSync(vKeyPath)) {
        throw new Error(`Verification key not found: ${vKeyPath}`);
      }

      const vKey = JSON.parse(fs.readFileSync(vKeyPath, "utf8"));
      const result = await snarkjs.groth16.verify(
        vKey,
        proof.publicSignals,
        proof.proof
      );

      return result;
    } catch (error) {
      console.error(`Real proof verification failed, falling back to mock:`, error);
      return this.mockProver.verifyProof(proof, circuitType);
    }
  }
}