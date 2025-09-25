# ZK Circuit Integration for Poker Game

This document describes the zero-knowledge (ZK) circuit integration added to the TypeScript poker game.

## Overview

The ZK integration provides cryptographic verification for:
- **Card Commitments**: Players commit to their hole cards without revealing them
- **Shuffle Verification**: Proves the deck was shuffled fairly using verifiable randomness
- **Hand Evaluation**: Generates proofs of hand strength without revealing cards
- **Card Reveals**: Selectively reveal cards with cryptographic proof they match commitments

## Architecture

### Circuit Files (`circuits/`)
- `cardCommit.circom` - Generates commitments to hole cards
- `cardReveal.circom` - Proves revealed cards match previous commitments  
- `shuffleVerify.circom` - Verifies deck shuffle was generated from public entropy
- `handEval.circom` - Evaluates poker hand strength (simplified for demo)

### ZK Implementation (`src/zk/`)
- `types.ts` - TypeScript interfaces for ZK proofs and commitments
- `prover.ts` - Handles proof generation using snarkjs
- `manager.ts` - High-level ZK game state management
- `index.ts` - Exports for easy importing

### Integration Points

#### Player Class (`src/core/Player.ts`)
```typescript
public zkCommitment?: string;
public zkCommitmentGenerated: boolean;

public setZkCommitment(commitment: string): void
public getZkCommitment(): string | undefined  
public hasZkCommitment(): boolean
```

#### GameManager Class (`src/core/GameManager.ts`)
- `dealCards()` - Now generates ZK commitments when dealing cards
- `handleShowdown()` - Generates hand evaluation proofs and reveals cards
- `startNewHand()` - Made async to support ZK proof generation
- `processPlayerAction()` - Made async to support ZK verification

## Game Flow with ZK

### 1. Hand Start
```typescript
await gameManager.startNewHand();
// - Creates and shuffles deck
// - Generates shuffle proof using entropy
// - Deals hole cards to players  
// - Generates card commitments for each player
```

### 2. Showdown Phase
```typescript
await gameManager.handleShowdown();
// - Reveals player cards using ZK proofs
// - Generates hand evaluation proofs
// - Verifies all proofs before determining winners
// - Falls back to traditional evaluation if ZK fails
```

## Circuit Specifications

### Card Commitment Circuit
**Private Inputs:**
- `card1Rank`, `card1Suit` - First hole card
- `card2Rank`, `card2Suit` - Second hole card
- `nonce` - Random value for hiding

**Public Outputs:**
- `commitment` - Poseidon hash of cards + nonce

**Constraints:**
- Ranks must be 0-12 (Ace through King)
- Suits must be 0-3 (Hearts, Diamonds, Clubs, Spades) 
- Cards must be different

### Card Reveal Circuit
**Public Inputs:**
- `commitment` - Previously submitted commitment

**Private Inputs:**
- Card details and nonce from original commitment

**Public Outputs:**
- `revealedCard1Rank`, `revealedCard1Suit`
- `revealedCard2Rank`, `revealedCard2Suit`

**Constraints:**
- Revealed cards must hash to the same commitment

### Shuffle Verification Circuit  
**Public Inputs:**
- `pythEntropy` - Randomness from external source
- `gameId` - Unique game identifier

**Private Inputs:**
- `shuffledDeck[52]` - Array representing shuffled deck

**Public Outputs:**
- `isValidShuffle` - Boolean indicating valid shuffle

**Constraints:**
- Each card (0-51) appears exactly once in the deck

### Hand Evaluation Circuit
**Inputs:**
- `holeCard1Rank`, `holeCard1Suit` - Player's hole cards
- `communityRanks[5]`, `communitySuits[5]` - Community cards

**Outputs:**
- `handStrength` - Numeric hand strength for comparison

## Build Process

### Installation
```bash
npm install  # Installs snarkjs and circomlib dependencies
```

### Circuit Compilation
```bash
npm run circuits:compile  # Compiles all .circom files to .wasm and .r1cs
```

### Trusted Setup
```bash
npm run circuits:setup   # Runs trusted setup ceremony for all circuits
```

### Complete Build
```bash
npm run circuits:build   # Runs both compile and setup steps
```

## Development Workflow

### 1. Circuit Development
- Modify `.circom` files in `circuits/` directory
- Test constraints and logic
- Run `npm run circuits:compile` to compile

### 2. Setup Ceremony
- Run `npm run circuits:setup` to generate proving/verification keys
- This creates `.zkey` files and verification keys
- Solidity verifier contracts are also generated

### 3. TypeScript Integration
- ZK functionality is automatically integrated via `ZKManager`
- Enable/disable via configuration in `ZKManager` constructor
- Proofs are generated asynchronously and logged

## Configuration

### Enabling/Disabling ZK
```typescript
const zkManager = new ZKManager({
  enabled: true, // Set to false to disable ZK verification
  // ... other config options
});
```

### Circuit Paths
Circuit and key file paths are automatically resolved relative to the project structure:
- Circuits: `./circuits/*.wasm`
- Keys: `./circuits/*_0001.zkey` 
- Verification keys: `./circuits/*_vk.json`

## Error Handling

The ZK integration includes comprehensive error handling:
- **Proof Generation Failures**: Falls back to traditional game mechanics
- **Circuit Compilation Issues**: Clear error messages with build suggestions
- **Key File Missing**: Automatic detection with setup instructions
- **Invalid Proofs**: Rejected with detailed logging

## Security Considerations

### Trusted Setup
- The trusted setup ceremony must be run honestly
- In production, use a multi-party ceremony
- Verification keys should be publicly auditable

### Randomness
- Shuffle entropy should come from verifiable random source (e.g., Pyth Network)
- Nonces for commitments must be cryptographically random
- Private inputs must never be logged or transmitted

### Circuit Auditing  
- All circuits should be formally audited before production use
- Constraints should be thoroughly tested for completeness
- Edge cases and malformed inputs must be handled properly

## Limitations & Future Work

### Current Limitations
- Hand evaluation is simplified (sum of ranks) for demo purposes
- No multi-party shuffle (single dealer model)
- Circuits not formally audited
- Setup ceremony is single-party

### Future Enhancements
- Complete poker hand ranking implementation
- Multi-party shuffle protocols
- Formal circuit audit and optimization
- Integration with blockchain for public verifiability
- Advanced features like mental poker protocols

## Performance

### Proof Generation Times (Approximate)
- Card Commitment: ~100-500ms
- Card Reveal: ~100-500ms  
- Shuffle Verification: ~1-5 seconds (depends on deck size)
- Hand Evaluation: ~100-500ms

### Memory Usage
- Each circuit requires ~10-100MB during proof generation
- Compiled circuits (.wasm files) are ~1-10MB each
- Proving keys (.zkey files) are ~10-100MB each

## Testing

### Manual Testing
```typescript
// Create a test game and verify ZK integration
const gameManager = new GameManager(config);
await gameManager.startNewHand(); // Should generate commitments
await gameManager.processPlayerAction(playerId, "call", amount);
// Verify commitments are generated and proofs work
```

### Circuit Testing
```bash
# Test individual circuits with sample inputs
cd circuits
node testCircuit.js cardCommit
```

## Troubleshooting

### Common Issues

1. **"Circuit compilation failed"**
   - Install circom: `npm install -g circom`
   - Check circuit syntax in `.circom` files

2. **"Proving key not found"** 
   - Run trusted setup: `npm run circuits:setup`
   - Check file paths in `ZKProver`

3. **"Proof generation timeout"**
   - Increase timeout values
   - Check system memory availability
   - Verify circuit constraints are satisfiable

4. **"snarkjs not found"**
   - Install dependencies: `npm install`
   - Check that snarkjs is in package.json

### Debug Mode
Enable detailed logging by setting environment variable:
```bash
DEBUG=zk:* npm run dev
```

This provides verbose output for all ZK operations including:
- Proof generation timing
- Circuit input/output values  
- Verification results
- Error stack traces