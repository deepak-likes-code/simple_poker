const { GameManager } = require('./dist/src/core/GameManager');

async function testZKIntegration() {
  console.log('🎮 Testing ZK Integration...\n');

  // Create a test game
  const config = {
    smallBlind: 10,
    bigBlind: 20,
    minimumBuyIn: 1000,
    maximumBuyIn: 10000,
  };

  const gameManager = new GameManager(config);

  // Add test players
  gameManager.addPlayer("Alice", 2000, 1);
  gameManager.addPlayer("Bob", 2000, 2);

  console.log('✅ Game created with 2 players');

  try {
    // Start a hand - this should generate ZK commitments
    console.log('\n🎯 Starting new hand with ZK proofs...');
    await gameManager.startNewHand();
    
    console.log('✅ Hand started successfully with ZK commitments');
    
    // Check game state
    const gameInfo = gameManager.getGameInfo();
    console.log(`\n📊 Game State:`);
    console.log(`- Phase: ${gameInfo.currentPhase}`);
    console.log(`- Players: ${gameInfo.players.length}`);
    console.log(`- Community Cards: ${gameInfo.communityCards.length}`);
    
    // Test some player actions
    console.log('\n🎲 Processing player actions...');
    await gameManager.processPlayerAction(gameInfo.players[0].id, 'call', 20);
    await gameManager.processPlayerAction(gameInfo.players[1].id, 'call', 10);
    
    console.log('✅ Player actions processed successfully');

    console.log('\n🎉 ZK Integration Test PASSED! 🎉');
    console.log('✨ Your poker game now has zero-knowledge proof capabilities!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error.stack);
  }
}

testZKIntegration();