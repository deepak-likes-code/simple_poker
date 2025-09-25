import { Card } from "../card";

export interface ZKProof {
  proof: any;
  publicSignals: string[];
}

export interface CardCommitment {
  commitment: string;
  nonce: string;
  card1Rank: number;
  card1Suit: number;
  card2Rank: number;
  card2Suit: number;
}

export interface CardCommitmentProof extends ZKProof {
  commitment: string;
}

export interface CardRevealProof extends ZKProof {
  revealedCards: {
    card1Rank: number;
    card1Suit: number;
    card2Rank: number;
    card2Suit: number;
  };
}

export interface ShuffleProof extends ZKProof {
  pythEntropy: string;
  gameId: string;
  shuffledDeck: number[];
}

export interface HandEvaluationProof extends ZKProof {
  handStrength: number;
  holeCards: Card[];
  communityCards: Card[];
}

export interface ZKGameState {
  commitments: Map<string, CardCommitment>;
  proofs: Map<string, ZKProof>;
  shuffleProof?: ShuffleProof;
  handEvaluationProofs: Map<string, HandEvaluationProof>;
}

export interface ZKConfig {
  enabled: boolean;
  circuitPaths: {
    cardCommit: string;
    cardReveal: string;
    shuffleVerify: string;
    handEval: string;
  };
  keyPaths: {
    cardCommit: string;
    cardReveal: string;
    shuffleVerify: string;
    handEval: string;
  };
}

export interface CircuitInput {
  [key: string]: string | number | string[] | number[];
}

export interface CircuitWitness {
  [key: string]: bigint | bigint[];
}

export enum ZKCircuitType {
  CardCommit = "cardCommit",
  CardReveal = "cardReveal",
  ShuffleVerify = "shuffleVerify",
  HandEval = "handEval",
}