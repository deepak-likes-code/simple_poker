# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

**Development:**
- `npm run dev` - Run the application with hot reload via nodemon

**Build:**
- `npx tsc` - Compile TypeScript to JavaScript (outputs to ./dist)

## Architecture

This is a TypeScript poker game implementation focusing on Texas Hold'em mechanics.

**Core Components:**
- `src/card.ts` - Card, Suit, and Value type definitions using TypeScript enums
- `src/shuffle.ts` - Deck creation, shuffling (Fisher-Yates), and card dealing logic
- `src/helper.ts` - Card string representation utilities  
- `src/winner.ts` - Poker hand evaluation (currently implementing Royal Flush and Flush detection)
- `src/index.ts` - Main entry point that demonstrates shuffling and dealing

**Key Implementation Details:**
- Uses TypeScript strict mode with CommonJS module system
- Card dealing follows Texas Hold'em rules: 2 cards per player, 5 community cards with proper burn cards
- Enums are used for type-safe suit (Hearts, Diamonds, Clubs, Spades) and value (Ace through King) representations