pragma circom 2.0.0;

template CardReveal() {
    // Public inputs
    signal input commitment;           // Previously submitted commitment
    
    // Private inputs
    signal input card1Rank;
    signal input card1Suit;
    signal input card2Rank;
    signal input card2Suit;
    signal input nonce;
    
    // Public outputs
    signal output revealedCard1Rank;
    signal output revealedCard1Suit;
    signal output revealedCard2Rank;
    signal output revealedCard2Suit;

    // Verify the commitment matches using the same hash function
    signal temp1;
    signal temp2;
    signal temp3;
    signal temp4;
    signal computedCommitment;
    
    temp1 <== card1Rank * 1000;
    temp2 <== card1Suit * 100 + temp1;
    temp3 <== card2Rank * 10 + temp2;
    temp4 <== card2Suit * 1 + temp3;
    computedCommitment <== temp4 + nonce;
    
    // Constraint: computed commitment must match input commitment
    commitment === computedCommitment;

    // Output the revealed cards
    revealedCard1Rank <== card1Rank;
    revealedCard1Suit <== card1Suit;
    revealedCard2Rank <== card2Rank;
    revealedCard2Suit <== card2Suit;
}

component main = CardReveal();