pragma circom 2.0.0;

include "circomlib/circuits/comparators.circom";
include "circomlib/circuits/gates.circom";

// Helper template to find the maximum value in an array
template FindMax(n) {
    signal input values[n];
    signal output maxValue;
    signal output maxIndex;
    
    component gt[n-1];
    signal maxSoFar[n];
    signal indexSoFar[n];
    
    maxSoFar[0] <== values[0];
    indexSoFar[0] <== 0;
    
    for (var i = 1; i < n; i++) {
        gt[i-1] = GreaterThan(4);
        gt[i-1].in[0] <== values[i];
        gt[i-1].in[1] <== maxSoFar[i-1];
        
        // Update max if current value is greater
        maxSoFar[i] <== gt[i-1].out * values[i] + (1 - gt[i-1].out) * maxSoFar[i-1];
        indexSoFar[i] <== gt[i-1].out * i + (1 - gt[i-1].out) * indexSoFar[i-1];
    }
    
    maxValue <== maxSoFar[n-1];
    maxIndex <== indexSoFar[n-1];
}

// Helper template to sort ranks in descending order
template SortDescending(n) {
    signal input ranks[n];
    signal output sorted[n];
    
    // Simplified sorting - for production, implement full bubble sort
    // This is a placeholder that copies input to output
    for (var i = 0; i < n; i++) {
        sorted[i] <== ranks[i];
    }
}

// Helper template to check if all cards in flush are same suit
template FlushSuitCheck() {
    signal input suits[7];
    signal input flushSuit;
    signal output flushCards[5]; // Indices of cards that form the flush
    signal output isValid;
    
    component eq[7];
    signal matchingSuit[7];
    signal runningCount[8];
    
    runningCount[0] <== 0;
    
    for (var i = 0; i < 7; i++) {
        eq[i] = IsEqual();
        eq[i].in[0] <== suits[i];
        eq[i].in[1] <== flushSuit;
        matchingSuit[i] <== eq[i].out;
        
        runningCount[i + 1] <== runningCount[i] + matchingSuit[i];
    }
    
    // Check if we have at least 5 cards of the flush suit
    component ge = GreaterEqualThan(3);
    ge.in[0] <== runningCount[7];
    ge.in[1] <== 5;
    isValid <== ge.out;
    
    // Extract first 5 matching cards (simplified)
    var flushIndex = 0;
    for (var i = 0; i < 7 && flushIndex < 5; i++) {
        if (i < 5) {
            flushCards[i] <== matchingSuit[i] * i;
        }
    }
}

// Helper template for tie-breaking high cards
template HighCardTieBreaker() {
    signal input ranks1[5];
    signal input ranks2[5];
    signal output winner; // 1 if player1 wins, 0 if player2 wins, -1 if tie
    
    component gt[5];
    component lt[5];
    signal isGreater[5];
    signal isLess[5];
    signal result[6];
    
    result[0] <== 0; // Start with tie
    
    for (var i = 0; i < 5; i++) {
        gt[i] = GreaterThan(4);
        gt[i].in[0] <== ranks1[i];
        gt[i].in[1] <== ranks2[i];
        isGreater[i] <== gt[i].out;
        
        lt[i] = LessThan(4);
        lt[i].in[0] <== ranks1[i];
        lt[i].in[1] <== ranks2[i];
        isLess[i] <== lt[i].out;
        
        // Update result: if greater -> 1, if less -> 0, else keep previous
        result[i + 1] <== isGreater[i] * 1 + 
                          isLess[i] * 0 + 
                          (1 - isGreater[i] - isLess[i]) * result[i];
    }
    
    winner <== result[5];
}

// Helper template to extract kickers (unused cards for tie-breaking)
template ExtractKickers() {
    signal input allRanks[7];
    signal input usedRanks[5]; // Ranks used in the main hand
    signal output kickers[2];   // Remaining high cards
    
    // Simplified: just take first two unused ranks
    // In production, implement proper kicker extraction logic
    signal unusedCount;
    signal tempKickers[7];
    
    // Mark which ranks are used
    component used[7];
    signal isUsed[7];
    
    for (var i = 0; i < 7; i++) {
        // Check if this rank is in the used ranks array
        signal matchCount;
        component eq[5];
        signal matches[5];
        
        for (var j = 0; j < 5; j++) {
            eq[j] = IsEqual();
            eq[j].in[0] <== allRanks[i];
            eq[j].in[1] <== usedRanks[j];
            matches[j] <== eq[j].out;
        }
        
        matchCount <== matches[0] + matches[1] + matches[2] + matches[3] + matches[4];
        
        component gtZero = GreaterThan(3);
        gtZero.in[0] <== matchCount;
        gtZero.in[1] <== 0;
        isUsed[i] <== gtZero.out;
        
        tempKickers[i] <== (1 - isUsed[i]) * allRanks[i];
    }
    
    // Extract first two non-zero kickers (simplified)
    kickers[0] <== tempKickers[0];
    kickers[1] <== tempKickers[1];
}

// Helper template for pair/trip/quad detection with specific rank
template DetectMultiples() {
    signal input ranks[7];
    signal input targetRank;
    signal input targetCount; // 2 for pair, 3 for trips, 4 for quads
    signal output hasMultiple;
    signal output actualCount;
    
    component eq[7];
    signal matches[7];
    signal runningSum[8];
    
    runningSum[0] <== 0;
    
    for (var i = 0; i < 7; i++) {
        eq[i] = IsEqual();
        eq[i].in[0] <== ranks[i];
        eq[i].in[1] <== targetRank;
        matches[i] <== eq[i].out;
        
        runningSum[i + 1] <== runningSum[i] + matches[i];
    }
    
    actualCount <== runningSum[7];
    
    component ge = GreaterEqualThan(3);
    ge.in[0] <== actualCount;
    ge.in[1] <== targetCount;
    hasMultiple <== ge.out;
}

// Helper template for straight flush detection
template StraightFlushChecker() {
    signal input ranks[7];
    signal input suits[7];
    signal input targetSuit;
    signal output isStraightFlush;
    signal output straightRanks[5];
    
    // Extract cards of target suit
    component suitEq[7];
    signal suitMatches[7];
    signal suitedRanks[7];
    
    for (var i = 0; i < 7; i++) {
        suitEq[i] = IsEqual();
        suitEq[i].in[0] <== suits[i];
        suitEq[i].in[1] <== targetSuit;
        suitMatches[i] <== suitEq[i].out;
        
        suitedRanks[i] <== suitMatches[i] * ranks[i];
    }
    
    // Check for straight in suited cards (simplified)
    // In production, implement full straight checking logic for suited cards
    isStraightFlush <== 0; // Placeholder
    
    for (var i = 0; i < 5; i++) {
        straightRanks[i] <== 0; // Placeholder
    }
}