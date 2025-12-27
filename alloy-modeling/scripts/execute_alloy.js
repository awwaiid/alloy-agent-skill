#!/usr/bin/env node

/**
 * Execute Alloy models and return structured JSON results
 *
 * Usage: node execute_alloy.js <model-file.als> [--command <command-name>]
 *
 * This script executes an Alloy model and returns results in a JSON format
 * that can be easily parsed and analyzed by Claude or other tools.
 */

import { execSync } from 'child_process';
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Parse command line arguments
const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node execute_alloy.js <model-file.als> [--command <command-name>] [--scope <scope>]');
  console.error('\nExample: node execute_alloy.js model.als');
  console.error('Example: node execute_alloy.js model.als --command run1 --scope 5');
  process.exit(1);
}

const modelFile = args[0];
let commandName = null;
let scope = 5;

// Parse optional arguments
for (let i = 1; i < args.length; i++) {
  if (args[i] === '--command' && i + 1 < args.length) {
    commandName = args[i + 1];
    i++;
  } else if (args[i] === '--scope' && i + 1 < args.length) {
    scope = parseInt(args[i + 1]);
    i++;
  }
}

// Check if model file exists
if (!existsSync(modelFile)) {
  console.error(`Error: Model file not found: ${modelFile}`);
  process.exit(1);
}

/**
 * Execute Alloy model using alloy-lang package
 */
async function executeAlloy() {
  try {
    // Dynamically import alloy-lang
    const { default: alloy } = await import('alloy-lang');

    // Read the model file
    const modelContent = readFileSync(modelFile, 'utf-8');

    console.error(`Executing Alloy model: ${modelFile}`);
    console.error(`Command: ${commandName || 'default'}`);
    console.error(`Scope: ${scope}`);

    // Execute the model
    const result = await alloy.execute({
      model: modelContent,
      command: commandName,
      scope: scope
    });

    // Parse and structure the results
    const output = {
      success: true,
      modelFile: modelFile,
      command: commandName,
      scope: scope,
      satisfiable: result.satisfiable !== false,
      instances: [],
      statistics: {
        variables: result.stats?.variables || 0,
        clauses: result.stats?.clauses || 0,
        solvingTime: result.stats?.time || 0
      }
    };

    // Extract instances if satisfiable
    if (result.satisfiable) {
      if (result.instances && Array.isArray(result.instances)) {
        output.instances = result.instances.map(instance => parseInstance(instance));
      } else if (result.instance) {
        output.instances = [parseInstance(result.instance)];
      }
    }

    // Output as JSON
    console.log(JSON.stringify(output, null, 2));

  } catch (error) {
    // Handle execution errors
    const errorOutput = {
      success: false,
      modelFile: modelFile,
      error: error.message,
      stack: error.stack
    };

    console.error('Error executing Alloy model:');
    console.error(error.message);
    console.log(JSON.stringify(errorOutput, null, 2));
    process.exit(1);
  }
}

/**
 * Parse an Alloy instance into a structured format
 */
function parseInstance(instance) {
  const parsed = {
    signatures: {},
    relations: {},
    atoms: []
  };

  // This is a simplified parser - actual alloy-lang output may vary
  // Adapt based on the actual structure returned by alloy-lang

  if (typeof instance === 'string') {
    // Parse text-based output
    const lines = instance.split('\n');
    let currentSig = null;

    for (const line of lines) {
      const trimmed = line.trim();

      // Detect signature declarations
      if (trimmed.match(/^sig\s+(\w+)/)) {
        const match = trimmed.match(/^sig\s+(\w+)/);
        currentSig = match[1];
        parsed.signatures[currentSig] = [];
      }
      // Detect atoms
      else if (trimmed.match(/^(\w+\d+)$/)) {
        const atom = trimmed;
        parsed.atoms.push(atom);
        if (currentSig) {
          parsed.signatures[currentSig].push(atom);
        }
      }
      // Detect relations
      else if (trimmed.match(/^(\w+)\s*=\s*(.+)$/)) {
        const match = trimmed.match(/^(\w+)\s*=\s*(.+)$/);
        const relation = match[1];
        const value = match[2];
        parsed.relations[relation] = value;
      }
    }
  } else if (typeof instance === 'object') {
    // If instance is already structured as an object
    Object.assign(parsed, instance);
  }

  return parsed;
}

/**
 * Alternative: Execute using Java CLI if alloy-lang doesn't work
 * This requires Alloy JAR file to be available
 */
async function executeWithJAR() {
  console.error('Note: Using alloy-lang package. If this fails, you may need to use the Alloy JAR directly.');
  console.error('Download from: https://github.com/AlloyTools/org.alloytools.alloy/releases');
}

// Run the execution
executeAlloy().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
