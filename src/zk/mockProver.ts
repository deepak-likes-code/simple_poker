import * as crypto from "crypto";
import { Card } from "../card";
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

/**
 * Mock ZK Prover for Development and Demo Purposes
 * 
 * This implementation simulates ZK proofs without requiring circom/snarkjs.
 * For production, replace this with the real ZKProver that uses compiled circuits.
 */
export class MockZKProver {
  private commitmentStore: Map<string, CardCommitment> = new Map();

  private cardToNumbers(card: Card): { rank: number; suit: number } {
    return {
      rank: card.value,
      suit: card.suit,
    };
  }

  private generateNonce(): string {
    return Math.floor(Math.random() * 1000000000).toString();
  }

  private mockHash(data: any[]): string {
    const hash = crypto.createHash('sha256');
    hash.update(JSON.stringify(data));
    return hash.digest('hex').substring(0, 32);
  }

  private simulateProofGeneration(circuitType: string, inputs: any): ZKProof {
    // Simulate proof generation time
    const delay = Math.random() * 200 + 50; // 50-250ms
    
    return {
      proof: {
        pi_a: [`0x${this.mockHash([circuitType, inputs, 'a'])}`, `0x${this.mockHash([circuitType, inputs, 'a2'])}`, "1"],
        pi_b: [
          [`0x${this.mockHash([circuitType, inputs, 'b1'])}`, `0x${this.mockHash([circuitType, inputs, 'b2'])}`],
          [`0x${this.mockHash([circuitType, inputs, 'b3'])}`, `0x${this.mockHash([circuitType, inputs, 'b4'])}`],
          ["1", "0"]
        ],
        pi_c: [`0x${this.mockHash([circuitType, inputs, 'c'])}`, `0x${this.mockHash([circuitType, inputs, 'c2'])}`, "1"],
        protocol: "groth16",
        curve: "bn128"
      },
      publicSignals: inputs.publicSignals || []
    };
  }

  async generateCardCommitment(
    card1: Card,
    card2: Card
  ): Promise<{ commitment: CardCommitment; proof: CardCommitmentProof }> {
    console.log(`🎲 [Mock ZK] Generating card commitment for cards: ${card1.value}${card1.suit}, ${card2.value}${card2.suit}`);
    
    // Simulate async proof generation
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));

    const card1Nums = this.cardToNumbers(card1);
    const card2Nums = this.cardToNumbers(card2);
    const nonce = this.generateNonce();

    // Create mock commitment hash
    const commitmentHash = this.mockHash([
      card1Nums.rank,
      card1Nums.suit,
      card2Nums.rank,
      card2Nums.suit,
      nonce
    ]);

    const commitment: CardCommitment = {
      commitment: commitmentHash,
      nonce,
      card1Rank: card1Nums.rank,
      card1Suit: card1Nums.suit,
      card2Rank: card2Nums.rank,
      card2Suit: card2Nums.suit,
    };

    // Store commitment for later verification
    this.commitmentStore.set(commitmentHash, commitment);

    const proof = this.simulateProofGeneration('cardCommit', {
      publicSignals: [commitmentHash]
    });

    const commitmentProof: CardCommitmentProof = {
      ...proof,
      commitment: commitmentHash,
    };

    console.log(`✅ [Mock ZK] Card commitment generated: ${commitmentHash.substring(0, 8)}...`);
    return { commitment, proof: commitmentProof };
  }

  async generateCardRevealProof(
    commitment: CardCommitment
  ): Promise<CardRevealProof> {
    console.log(`🔓 [Mock ZK] Generating card reveal proof for commitment: ${commitment.commitment.substring(0, 8)}...`);
    
    // Simulate async proof generation
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));

    // Verify commitment exists in our store
    const storedCommitment = this.commitmentStore.get(commitment.commitment);
    if (!storedCommitment) {
      throw new Error(`Mock commitment not found: ${commitment.commitment}`);
    }

    const proof = this.simulateProofGeneration('cardReveal', {
      publicSignals: [
        commitment.card1Rank.toString(),
        commitment.card1Suit.toString(),
        commitment.card2Rank.toString(),
        commitment.card2Suit.toString()
      ]
    });

    const revealProof: CardRevealProof = {
      ...proof,
      revealedCards: {
        card1Rank: commitment.card1Rank,
        card1Suit: commitment.card1Suit,
        card2Rank: commitment.card2Rank,
        card2Suit: commitment.card2Suit,
      },
    };

    console.log(`✅ [Mock ZK] Card reveal proof generated for cards: ${commitment.card1Rank}${commitment.card1Suit}, ${commitment.card2Rank}${commitment.card2Suit}`);
    return revealProof;
  }

  async generateShuffleProof(
    pythEntropy: string,
    gameId: string,
    shuffledDeck: number[]
  ): Promise<ShuffleProof> {
    console.log(`🔀 [Mock ZK] Generating shuffle proof for game: ${gameId}`);
    
    // Simulate longer proof generation for shuffle (more complex)
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

    // Verify deck contains all cards exactly once
    const expectedCards = Array.from({ length: 52 }, (_, i) => i);
    const sortedDeck = [...shuffledDeck].sort((a, b) => a - b);
    const isValidDeck = JSON.stringify(sortedDeck) === JSON.stringify(expectedCards);
    
    if (!isValidDeck) {
      throw new Error("Invalid shuffle: deck does not contain all cards exactly once");
    }

    const proof = this.simulateProofGeneration('shuffleVerify', {
      publicSignals: ["1"] // isValidShuffle = true
    });

    const shuffleProof: ShuffleProof = {
      ...proof,
      pythEntropy,
      gameId,
      shuffledDeck,
    };

    console.log(`✅ [Mock ZK] Shuffle proof generated for ${shuffledDeck.length} cards`);
    return shuffleProof;
  }

  async generateHandEvaluationProof(
    holeCards: Card[],
    communityCards: Card[]
  ): Promise<HandEvaluationProof> {
    console.log(`🃏 [Mock ZK] Generating hand evaluation proof`);
    
    if (holeCards.length !== 2) {
      throw new Error("Must have exactly 2 hole cards");
    }
    if (communityCards.length !== 5) {
      throw new Error("Must have exactly 5 community cards");
    }

    // Simulate async proof generation
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));

    // Calculate simplified hand strength (sum of all card values)
    const allCards = [...holeCards, ...communityCards];
    const handStrength = allCards.reduce((sum, card) => sum + card.value, 0);

    const proof = this.simulateProofGeneration('handEval', {
      publicSignals: [handStrength.toString()]
    });

    const handProof: HandEvaluationProof = {
      ...proof,
      handStrength,
      holeCards,
      communityCards,
    };

    console.log(`✅ [Mock ZK] Hand evaluation proof generated, strength: ${handStrength}`);
    return handProof;
  }

  async verifyProof(
    proof: ZKProof,
    circuitType: ZKCircuitType
  ): Promise<boolean> {
    console.log(`🔍 [Mock ZK] Verifying proof for circuit: ${circuitType}`);
    
    // Simulate verification time
    await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));

    // Mock verification always returns true for valid-looking proofs
    const hasValidStructure = proof.proof && 
      proof.proof.pi_a && 
      proof.proof.pi_b && 
      proof.proof.pi_c && 
      proof.publicSignals;

    const isValid = hasValidStructure && Math.random() > 0.01; // 99% success rate
    
    console.log(`${isValid ? '✅' : '❌'} [Mock ZK] Proof verification ${isValid ? 'passed' : 'failed'}`);
    return isValid;
  }

  // Clear stored commitments (useful for testing)
  clearCommitments(): void {
    this.commitmentStore.clear();
    console.log(`🧹 [Mock ZK] Cleared all stored commitments`);
  }
}