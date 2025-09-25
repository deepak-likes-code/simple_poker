interface Card {
  suit: Suit;
  value: Value;
}

enum Suit {
  Hearts,
  Diamonds,
  Clubs,
  Spades,
}

enum Value {
  Ace,
  Two,
  Three,
  Four,
  Five,
  Six,
  Seven,
  Eight,
  Nine,
  Ten,
  Jack,
  Queen,
  King,
}

export { Suit, Value };
export type { Card };
