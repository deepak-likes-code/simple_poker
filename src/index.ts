import { shuffle, createDeck, dealCards } from "./shuffle";
import { getCardString } from "./helper";
import { findWinner } from "./winner";

const cards = createDeck();

const shuffledCards = shuffle(cards);

console.log("Shuffled Cards:");

console.log(shuffledCards);

const { communityCards, playerCards } = dealCards(shuffledCards, 8);

console.log("Player Cards:", playerCards);

playerCards.forEach((playerCards, index) => {
  console.log(`Player ${index + 1}'s Cards:`);
  playerCards.forEach((card) => {
    console.log(getCardString(card));
  });
});

console.log("Community Cards:");
communityCards.forEach((card) => {
  console.log(getCardString(card));
});

const winners = findWinner(playerCards, communityCards);

console.log("PokerHands:", winners.hands);
console.log("Winners:", winners.winners);
