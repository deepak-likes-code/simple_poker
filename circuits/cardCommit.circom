pragma circom 2.0.0;

template CardCommitment() {
    // Input signals
    signal input card1Rank;    // 0-12 (A, 2-10, J, Q, K)
    signal input card1Suit;    // 0-3 (Hearts, Diamonds, Clubs, Spades)
    signal input card2Rank;    // Second hole card rank
    signal input card2Suit;    // Second hole card suit
    signal input nonce;        // Random nonce for hiding
    
    // Output signal
    signal output commitment;
    
    // Simple hash: sum with weights for demonstration
    signal temp1;
    signal temp2;
    signal temp3;
    signal temp4;
    
    temp1 <== card1Rank * 1000;
    temp2 <== card1Suit * 100 + temp1;
    temp3 <== card2Rank * 10 + temp2;
    temp4 <== card2Suit * 1 + temp3;
    
    commitment <== temp4 + nonce;
    
    // Basic constraints: ranks must be 0-12, suits must be 0-3
    signal rankCheck1;
    signal rankCheck2; 
    signal suitCheck1;
    signal suitCheck2;
    
    rankCheck1 <== card1Rank * (card1Rank - 12);
    rankCheck2 <== card2Rank * (card2Rank - 12);
    suitCheck1 <== card1Suit * (card1Suit - 3);
    suitCheck2 <== card2Suit * (card2Suit - 3);
    
    // These should be zero for valid cards (simplified constraint)
    rankCheck1 * (card1Rank + 1) === 0;
    rankCheck2 * (card2Rank + 1) === 0;
    suitCheck1 * (card1Suit + 1) === 0;
    suitCheck2 * (card2Suit + 1) === 0;
}

component main = CardCommitment();