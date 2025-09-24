# 🃏 Texas Hold'em Poker Web Interface

A complete multiplayer poker game with real-time betting, beautiful UI, and full game logic.

## 🚀 Quick Start

1. **Start the server:**
   ```bash
   npm run web
   ```

2. **Open your browser:**
   ```
   http://localhost:3000
   ```

3. **Join the game:**
   - Enter your name
   - Set buy-in amount ($200-$2000)  
   - Select a seat (1-6)
   - Click "Join Game"

## 🎮 How to Play

### **Joining a Game**
- Each table supports up to 6 players
- Choose your seat and buy-in amount
- Wait for other players to join

### **Starting a Hand**
- At least 2 players needed to start
- Click "Start New Hand" button
- Blinds are automatically posted ($5 Small Blind, $10 Big Blind)

### **Playing Your Turn**
When it's your turn (your seat will be highlighted):

- **Fold** - Give up your cards and sit out the hand
- **Check** - Pass the action (when no bet to call)
- **Call** - Match the current bet
- **Raise** - Increase the bet (use slider to set amount)
- **All-In** - Bet all your remaining chips

### **Game Flow**
1. **Pre-Flop** - Each player gets 2 hole cards
2. **Flop** - 3 community cards revealed
3. **Turn** - 4th community card revealed  
4. **River** - 5th and final community card
5. **Showdown** - Best hands win the pot

## 🎯 Features

### **Real-Time Multiplayer**
- WebSocket-based real-time updates
- See all player actions instantly
- Live pot and chip count updates

### **Complete Poker Rules**
- Texas Hold'em betting rounds
- Proper blind structure and rotation
- Side pot calculations for all-in scenarios
- Professional hand evaluation

### **Beautiful Interface**
- Realistic poker table layout
- Animated card reveals
- Player position indicators (Dealer, SB, BB)
- Responsive design for mobile/desktop

### **Game Features**
- **Action Validation** - Only legal moves allowed
- **Pot Management** - Automatic side pot calculations
- **Hand History** - Complete action log
- **Position Tracking** - Dealer button rotation
- **Status Updates** - Real-time notifications

## 🔧 Technical Details

### **Architecture**
- **Backend**: Node.js + TypeScript + Socket.IO
- **Frontend**: Vanilla JavaScript + CSS3
- **Real-time**: WebSocket communication
- **Game Engine**: Complete poker logic with 164+ unit tests

### **API Endpoints**
- `GET /` - Game interface
- `GET /api/game-status` - Current game state (JSON)
- WebSocket events for real-time gameplay

### **Supported Actions**
- `joinGame` - Join a poker table
- `leaveGame` - Leave the table
- `startHand` - Begin new hand (when waiting)
- `playerAction` - Make poker moves (fold/check/call/raise/all-in)

## 🎨 Interface Guide

### **Poker Table Elements**
- **Community Cards** - Center of table, revealed by betting round
- **Player Seats** - 6 positions around the table
- **Pot Display** - Shows current pot size
- **Action Panel** - Your betting controls

### **Player Information**
- **Name & Position** - Shows dealer (D), small blind (SB), big blind (BB)
- **Chip Stack** - Current chip count
- **Current Bet** - Amount bet this round
- **Status** - Active, Folded, All-In, etc.

### **Betting Controls**
- **Bet Slider** - Set raise amounts
- **Action Buttons** - Fold, Check/Call, Raise, All-In
- **Real-time Validation** - Only shows legal actions

### **Game Log**
- **Action History** - See all player moves
- **Phase Updates** - Track betting rounds
- **Winner Announcements** - Hand results

## 🏆 Example Gameplay

1. **Alice joins Seat 1** with $1000 buy-in
2. **Bob joins Seat 3** with $800 buy-in  
3. **Alice starts new hand** - becomes dealer
4. **Bob posts $5 small blind**, **Alice posts $10 big blind**
5. **Betting begins** - Bob can call $5, raise, or fold
6. **Community cards revealed** through flop, turn, river
7. **Best hand wins** - automatic pot distribution

## 🛠️ Development

### **Run in Development Mode**
```bash
npm run web    # Start server with hot reload
npm test       # Run all tests
npm run demo   # CLI demo of game engine
```

### **Project Structure**
```
src/
├── core/           # Game engine (Player, GameManager, etc.)
├── betting/        # Betting logic and pot management  
├── types/          # TypeScript interfaces
├── webServer.ts    # Express + Socket.IO server
public/
├── index.html      # Game interface
├── styles.css      # Poker table styling
├── game.js         # Client-side JavaScript
```

The web interface provides a complete, professional poker playing experience with all the features you'd expect from a real online poker room!

## 🎲 Try It Now

Start the server and visit `http://localhost:3000` to begin playing!

Multiple browser windows/tabs can join the same game to test multiplayer functionality.