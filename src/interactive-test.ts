import { GameManager } from "./core/GameManager";
import { PlayerAction, GamePhase } from "./types/game.types";
import { GameHelpers } from "./utils/gameHelpers";

async function runInteractiveTest() {
// Create a game
const game = new GameManager({
  smallBlind: 5,
  bigBlind: 10,
  minimumBuyIn: 200,
  maximumBuyIn: 2000,
  maxPlayers: 6,
  autoMoveButton: true,
  allowStraddle: false,
});

// Add players
console.log("Adding players...");
game.addPlayer("Alice", 1000, 1);
game.addPlayer("Bob", 800, 2);
game.addPlayer("Charlie", 1200, 3);

// Start a hand
console.log("Starting new hand...");
await game.startNewHand();

// Get game state
let gameInfo = game.getGameInfo();
console.log(`\nPhase: ${GameHelpers.formatPhase(gameInfo.currentPhase)}`);
console.log(`Total Pot: ${GameHelpers.formatChips(gameInfo.totalPot)}`);
console.log(`Current Bet: ${GameHelpers.formatChips(gameInfo.currentBettingRound.currentBet)}`);

// Show players and their cards
console.log("\nPlayers:");
gameInfo.players.forEach((player: any) => {
  if (player.isActive) {
    const position = player.isDealer ? " (BTN)" : 
                    player.isSmallBlind ? " (SB)" : 
                    player.isBigBlind ? " (BB)" : "";
    console.log(`${player.name}${position}: ${GameHelpers.formatChips(player.chips)} [${GameHelpers.formatCards(player.cards)}]`);
    console.log(`  Current bet: ${GameHelpers.formatChips(player.currentBet)}`);
  }
});

// Find current player to act
const currentPlayerId = gameInfo.currentPlayer;
const currentPlayer = gameInfo.players.find((p: any) => p.id === currentPlayerId);
console.log(`\nNext to act: ${currentPlayer?.name}`);

// Show available actions (simplified for demo)
if (currentPlayer) {
  console.log(`Available actions: CALL, RAISE, FOLD`);
}

// Example actions - UTG calls
if (currentPlayer) {
  console.log(`\n${currentPlayer.name} calls...`);
  const result = await game.processPlayerAction(currentPlayer.id, PlayerAction.Call);
  console.log(`Action result: ${result.success ? "Success" : result.error}`);
}

// Show updated state
gameInfo = game.getGameInfo();
console.log(`\nUpdated pot: ${GameHelpers.formatChips(gameInfo.totalPot)}`);
const nextPlayer = gameInfo.players.find((p: any) => p.id === gameInfo.currentPlayer);
console.log(`Next to act: ${nextPlayer?.name}`);

console.log("\n🎯 Try modifying this file to test different scenarios!");
console.log("- Change betting amounts");
console.log("- Test all-in situations"); 
console.log("- Try different player counts");
}

if (require.main === module) {
  runInteractiveTest().catch(console.error);
}
console.log("- Test fold scenarios");