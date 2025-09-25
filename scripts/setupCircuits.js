#!/usr/bin/env node

/**
 * Circuit Setup Script for ZK Poker
 * 
 * This script performs the trusted setup ceremony for all poker circuits:
 * 1. Powers of Tau ceremony (universal setup)
 * 2. Circuit-specific setup for each circuit
 * 3. Generate proving/verification keys
 * 4. Export Solidity verifier contracts
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CIRCUITS_DIR = path.resolve(__dirname, '../circuits');
const CIRCUIT_NAMES = ['cardCommit', 'cardReveal', 'shuffleVerify', 'handEval'];

// Colors for console output
const colors = {
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function execCommand(command, description) {
  try {
    log(`\n📦 ${description}...`, 'blue');
    const output = execSync(command, { 
      stdio: 'pipe',
      encoding: 'utf8',
      cwd: CIRCUITS_DIR 
    });
    log(`✅ ${description} completed successfully`, 'green');
    return output;
  } catch (error) {
    log(`❌ ${description} failed:`, 'red');
    console.error(error.message);
    throw error;
  }
}

function checkCircuitFiles() {
  log('🔍 Checking circuit files...', 'yellow');
  
  for (const circuitName of CIRCUIT_NAMES) {
    const circuitPath = path.join(CIRCUITS_DIR, `${circuitName}.circom`);
    if (!fs.existsSync(circuitPath)) {
      throw new Error(`Circuit file not found: ${circuitPath}`);
    }
    log(`  ✓ ${circuitName}.circom found`);
  }
}

function setupPowersOfTau() {
  log('\n🔧 Setting up Powers of Tau ceremony...', 'yellow');
  
  const tauFiles = [
    'pot12_0000.ptau',
    'pot12_0001.ptau', 
    'pot12_final.ptau'
  ];
  
  // Check if final tau file already exists
  if (fs.existsSync(path.join(CIRCUITS_DIR, 'pot12_final.ptau'))) {
    log('Powers of Tau ceremony already completed', 'green');
    return;
  }
  
  // Generate new powers of tau
  execCommand(
    'snarkjs powersoftau new bn128 12 pot12_0000.ptau -v',
    'Generating initial powers of tau'
  );
  
  execCommand(
    'snarkjs powersoftau contribute pot12_0000.ptau pot12_0001.ptau --name="First contribution" -v',
    'Contributing to powers of tau'
  );
  
  execCommand(
    'snarkjs powersoftau prepare phase2 pot12_0001.ptau pot12_final.ptau -v',
    'Preparing phase 2'
  );
  
  log('✅ Powers of Tau ceremony completed', 'green');
}

function setupCircuit(circuitName) {
  log(`\n🔧 Setting up ${circuitName} circuit...`, 'yellow');
  
  const files = {
    zkey: `${circuitName}_0000.zkey`,
    finalZkey: `${circuitName}_0001.zkey`,
    vkey: `${circuitName}_vk.json`,
    solidityVerifier: `${circuitName}Verifier.sol`
  };
  
  // Check if circuit already set up
  if (fs.existsSync(path.join(CIRCUITS_DIR, files.finalZkey))) {
    log(`${circuitName} circuit already set up`, 'green');
    return;
  }
  
  try {
    // Generate R1CS and witness files (if not already done by compile step)
    if (!fs.existsSync(path.join(CIRCUITS_DIR, `${circuitName}.r1cs`))) {
      execCommand(
        `circom ${circuitName}.circom --r1cs --wasm --sym`,
        `Compiling ${circuitName} circuit`
      );
    }
    
    // Groth16 setup
    execCommand(
      `snarkjs groth16 setup ${circuitName}.r1cs pot12_final.ptau ${files.zkey}`,
      `Performing Groth16 setup for ${circuitName}`
    );
    
    // Contribute to the ceremony
    execCommand(
      `snarkjs zkey contribute ${files.zkey} ${files.finalZkey} --name="First contribution" -v`,
      `Contributing to ${circuitName} ceremony`
    );
    
    // Export verification key
    execCommand(
      `snarkjs zkey export verificationkey ${files.finalZkey} ${files.vkey}`,
      `Exporting ${circuitName} verification key`
    );
    
    // Export Solidity verifier
    execCommand(
      `snarkjs zkey export solidityverifier ${files.finalZkey} ${files.solidityVerifier}`,
      `Exporting ${circuitName} Solidity verifier`
    );
    
    log(`✅ ${circuitName} circuit setup completed`, 'green');
    
  } catch (error) {
    log(`❌ ${circuitName} circuit setup failed`, 'red');
    throw error;
  }
}

function cleanupIntermediateFiles() {
  log('\n🧹 Cleaning up intermediate files...', 'yellow');
  
  const filesToClean = [
    'pot12_0000.ptau',
    'pot12_0001.ptau',
    ...CIRCUIT_NAMES.map(name => `${name}_0000.zkey`)
  ];
  
  filesToClean.forEach(file => {
    const filePath = path.join(CIRCUITS_DIR, file);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      log(`  🗑️  Removed ${file}`);
    }
  });
  
  log('✅ Cleanup completed', 'green');
}

function generateBuildSummary() {
  log('\n📋 Build Summary:', 'blue');
  
  const generatedFiles = [];
  
  CIRCUIT_NAMES.forEach(circuitName => {
    const files = [
      `${circuitName}.r1cs`,
      `${circuitName}.wasm`, 
      `${circuitName}_0001.zkey`,
      `${circuitName}_vk.json`,
      `${circuitName}Verifier.sol`
    ];
    
    files.forEach(file => {
      const filePath = path.join(CIRCUITS_DIR, file);
      if (fs.existsSync(filePath)) {
        generatedFiles.push(`  ✓ ${file}`);
      } else {
        generatedFiles.push(`  ❌ ${file} (missing)`);
      }
    });
  });
  
  generatedFiles.forEach(file => console.log(file));
  
  log('\n🎉 ZK Circuit setup completed successfully!', 'green');
  log('You can now run: npm run circuits:build', 'blue');
}

async function main() {
  try {
    log('🚀 Starting ZK Circuit Setup', 'blue');
    log('This may take several minutes...', 'yellow');
    
    // Check prerequisites
    checkCircuitFiles();
    
    // Step 1: Powers of Tau ceremony
    setupPowersOfTau();
    
    // Step 2: Setup each circuit
    for (const circuitName of CIRCUIT_NAMES) {
      setupCircuit(circuitName);
    }
    
    // Step 3: Cleanup
    cleanupIntermediateFiles();
    
    // Step 4: Summary
    generateBuildSummary();
    
  } catch (error) {
    log('\n💥 Setup failed:', 'red');
    console.error(error.message);
    process.exit(1);
  }
}

// Check if running as main module
if (require.main === module) {
  main();
}

module.exports = {
  main,
  setupCircuit,
  setupPowersOfTau
};