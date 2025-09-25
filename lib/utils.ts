import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function generateGameCode(): string {
  const chars = 'ABCDEFGHIJKLMNPQRSTUVWXYZ123456789' // Removed O, 0 for clarity
  let result = ''
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export function formatChips(amount: number): string {
  if (amount === 0) return '$0'
  if (amount < 1000) return `$${amount}`
  if (amount < 1000000) return `$${(amount / 1000).toFixed(1)}K`
  return `$${(amount / 1000000).toFixed(1)}M`
}

export function getCardDisplay(card: any): string {
  if (!card) return ''
  
  // Handle both enum numbers and string values
  const suitNames = ['♥️', '♦️', '♣️', '♠️']  // Hearts, Diamonds, Clubs, Spades
  const valueNames = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] // Ace, Two, Three, ..., King
  
  let suitDisplay = ''
  let valueDisplay = ''
  
  // Handle suit
  if (typeof card.suit === 'number') {
    suitDisplay = suitNames[card.suit] || '?'
  } else if (typeof card.suit === 'string') {
    const suits = { 'HEARTS': '♥️', 'DIAMONDS': '♦️', 'CLUBS': '♣️', 'SPADES': '♠️' }
    suitDisplay = suits[card.suit.toUpperCase() as keyof typeof suits] || '?'
  }
  
  // Handle value
  if (typeof card.value === 'number') {
    valueDisplay = valueNames[card.value] || '?'
  } else if (typeof card.value === 'string') {
    const values = {
      'ACE': 'A', 'TWO': '2', 'THREE': '3', 'FOUR': '4', 'FIVE': '5', 'SIX': '6', 'SEVEN': '7',
      'EIGHT': '8', 'NINE': '9', 'TEN': '10', 'JACK': 'J', 'QUEEN': 'Q', 'KING': 'K'
    }
    valueDisplay = values[card.value.toUpperCase() as keyof typeof values] || '?'
  }
  
  return `${valueDisplay}${suitDisplay}`
}

export function isRedSuit(suit: string): boolean {
  return suit === 'HEARTS' || suit === 'DIAMONDS'
}