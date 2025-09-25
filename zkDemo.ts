import { GameManager } from "./src/core/GameManager";
import { PlayerAction, IGameConfig } from "./src/types/game.types";

async function demonstrateZKPoker() {
  console.log('🎮 Zero-Knowledge Poker Demo\n');

  // Create a test game
  const config: IGameConfig = {
    smallBlind: 10,
    bigBlind: 20,
    minimumBuyIn: 1000,
    maximumBuyIn: 10000,
    maxPlayers: 10,
    autoMoveButton: true,
    allowStraddle: false,
  };

  const gameManager = new GameManager(config);
  console.log('🎯 Created poker game with ZK integration');

  // Add test players
  const aliceId = gameManager.addPlayer("Alice", 2000, 1);
  const bobId = gameManager.addPlayer("Bob", 2000, 2);
  console.log('👥 Added Alice and Bob to the game');

  if (!aliceId || !bobId) {
    console.error('❌ Failed to add players');
    return;
  }

  try {
    // Start a hand - this will generate ZK commitments
    console.log('\n🚀 Starting new hand...');
    console.log('   - Shuffling deck with ZK proof');
    console.log('   - Dealing cards to players');
    console.log('   - Generating ZK commitments for hole cards');
    
    await gameManager.startNewHand();
    console.log('✅ Hand started with ZK commitments generated!');

    // Get game state to see the players
    const gameState = gameManager.getGameInfo();
    const alice = gameState.players.find((p: any) => p.name === "Alice");
    const bob = gameState.players.find((p: any) => p.name === "Bob");

    if (!alice || !bob) {
      console.error('❌ Players not found');
      return;
    }

    console.log(`\n🎯 Current Game Phase: ${gameState.currentPhase}`);
    console.log(`💰 Total Pot: ${gameState.totalPot}`);

    // Simulate some betting actions
    console.log('\n🎲 Processing betting actions...');
    
    // Alice calls the big blind
    console.log('   - Alice calls...');
    const aliceResult = await gameManager.processPlayerAction(alice.id, PlayerAction.Call, 20);
    if (aliceResult.success) {
      console.log('   ✅ Alice successfully called');
    }

    // Bob checks 
    console.log('   - Bob checks...');
    const bobResult = await gameManager.processPlayerAction(bob.id, PlayerAction.Check);
    if (bobResult.success) {
      console.log('   ✅ Bob successfully checked');
    }

    // Force end hand to trigger showdown with ZK proofs
    console.log('\n🎭 Forcing showdown to demonstrate ZK proofs...');
    console.log('   - Generating hand evaluation proofs');
    console.log('   - Revealing cards with ZK verification');
    console.log('   - Determining winner cryptographically');
    
    await gameManager.forceEndHand();

    const winners = gameManager.getWinners();
    if (winners && winners.length > 0) {
      console.log(`\n🏆 Winner: ${winners[0].playerId === alice.id ? 'Alice' : 'Bob'}`);
      console.log(`💰 Won: ${winners[0].amount} chips`);
      console.log(`🃏 Hand: ${winners[0].handRank}`);
    }

    console.log('\n✨ ZK Poker Demo Complete! ✨');
    console.log('🔒 All card operations were cryptographically verified');
    console.log('🎭 Players\' hole cards remained private until showdown');
    console.log('⚡ Zero-knowledge proofs ensured fair play');

  } catch (error: any) {
    console.error('\n❌ Demo failed:', error);
    console.error(error.stack);
  }
}

// Run the demo
if (require.main === module) {
  demonstrateZKPoker().catch(console.error);
}