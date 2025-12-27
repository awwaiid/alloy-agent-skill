#!/usr/bin/env node

/**
 * Generate unit tests from Alloy instances
 *
 * Usage: node generate_tests.js <results.json> --language <lang> --output <file>
 *
 * This script takes JSON output from execute_alloy.js and generates unit tests
 * in the target programming language.
 */

import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';

// Parse command line arguments
const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node generate_tests.js <results.json> --language <lang> [--output <file>] [--framework <framework>]');
  console.error('\nLanguages: javascript, typescript, python, java, rust');
  console.error('Frameworks: jest, mocha, pytest, junit');
  console.error('\nExample: node generate_tests.js results.json --language javascript --framework jest');
  process.exit(1);
}

const resultsFile = args[0];
let language = 'javascript';
let framework = null;
let outputFile = null;

// Parse optional arguments
for (let i = 1; i < args.length; i++) {
  if (args[i] === '--language' && i + 1 < args.length) {
    language = args[i + 1].toLowerCase();
    i++;
  } else if (args[i] === '--framework' && i + 1 < args.length) {
    framework = args[i + 1].toLowerCase();
    i++;
  } else if (args[i] === '--output' && i + 1 < args.length) {
    outputFile = args[i + 1];
    i++;
  }
}

// Infer framework from language if not specified
if (!framework) {
  const defaultFrameworks = {
    javascript: 'jest',
    typescript: 'jest',
    python: 'pytest',
    java: 'junit',
    rust: 'cargo'
  };
  framework = defaultFrameworks[language] || 'jest';
}

/**
 * Generate tests from Alloy execution results
 */
function generateTests() {
  try {
    // Read the results file
    const results = JSON.parse(readFileSync(resultsFile, 'utf-8'));

    if (!results.success) {
      console.error('Error: Alloy execution was not successful');
      console.error(results.error);
      process.exit(1);
    }

    if (!results.satisfiable) {
      console.error('Warning: Model is unsatisfiable - cannot generate test cases');
      console.log(generateUnsatisfiableTest(language, framework));
      return;
    }

    // Generate test code based on language and framework
    let testCode;
    switch (language) {
      case 'javascript':
      case 'typescript':
        testCode = generateJavaScriptTests(results, framework, language === 'typescript');
        break;
      case 'python':
        testCode = generatePythonTests(results, framework);
        break;
      case 'java':
        testCode = generateJavaTests(results, framework);
        break;
      case 'rust':
        testCode = generateRustTests(results);
        break;
      default:
        console.error(`Unsupported language: ${language}`);
        process.exit(1);
    }

    // Output the test code
    if (outputFile) {
      writeFileSync(outputFile, testCode);
      console.error(`Tests written to: ${outputFile}`);
    } else {
      console.log(testCode);
    }

  } catch (error) {
    console.error('Error generating tests:', error.message);
    process.exit(1);
  }
}

/**
 * Generate JavaScript/TypeScript tests
 */
function generateJavaScriptTests(results, framework, isTypeScript) {
  const instances = results.instances || [];
  const testSuite = [];

  // Add file header
  testSuite.push(`// Generated from Alloy model: ${results.modelFile}`);
  testSuite.push(`// Command: ${results.command || 'default'}`);
  testSuite.push(`// Generated: ${new Date().toISOString()}`);
  testSuite.push('');

  // Add imports based on framework
  if (framework === 'jest') {
    testSuite.push("// Import your module under test");
    testSuite.push("// import { YourClass } from './your-module';");
    testSuite.push('');
  } else if (framework === 'mocha') {
    testSuite.push("import { expect } from 'chai';");
    testSuite.push("// Import your module under test");
    testSuite.push('');
  }

  // Generate test suite
  testSuite.push(`describe('Alloy Model: ${results.modelFile}', () => {`);

  // Generate tests for each instance
  instances.forEach((instance, idx) => {
    testSuite.push(`  test('Instance ${idx + 1}: Valid model state', () => {`);
    testSuite.push(`    // This test represents a valid state found by Alloy`);
    testSuite.push('');

    // Generate test data from instance
    const testData = extractTestData(instance);
    testSuite.push(`    // Test data extracted from Alloy instance`);
    testSuite.push(`    const testData = ${JSON.stringify(testData, null, 6).split('\n').join('\n    ')};`);
    testSuite.push('');

    testSuite.push(`    // TODO: Replace with actual assertions based on your code`);
    testSuite.push(`    // Example: expect(yourFunction(testData)).toBeDefined();`);
    testSuite.push(`    expect(testData).toBeDefined();`);
    testSuite.push('  });');
    testSuite.push('');
  });

  testSuite.push('});');

  return testSuite.join('\n');
}

/**
 * Generate Python tests
 */
function generatePythonTests(results, framework) {
  const instances = results.instances || [];
  const testSuite = [];

  // Add file header
  testSuite.push(`# Generated from Alloy model: ${results.modelFile}`);
  testSuite.push(`# Command: ${results.command || 'default'}`);
  testSuite.push(`# Generated: ${new Date().toISOString()}`);
  testSuite.push('');

  // Add imports
  if (framework === 'pytest') {
    testSuite.push('import pytest');
  } else {
    testSuite.push('import unittest');
  }
  testSuite.push('# Import your module under test');
  testSuite.push('# from your_module import YourClass');
  testSuite.push('');

  if (framework === 'pytest') {
    // pytest-style tests
    testSuite.push('class TestAlloyModel:');
    testSuite.push(`    """Tests generated from Alloy model: ${results.modelFile}"""`);
    testSuite.push('');

    instances.forEach((instance, idx) => {
      testSuite.push(`    def test_instance_${idx + 1}(self):`);
      testSuite.push(`        """Instance ${idx + 1}: Valid model state"""`);
      testSuite.push('');

      const testData = extractTestData(instance);
      testSuite.push(`        # Test data extracted from Alloy instance`);
      testSuite.push(`        test_data = ${JSON.stringify(testData, null, 8).split('\n').join('\n        ')}`);
      testSuite.push('');

      testSuite.push(`        # TODO: Replace with actual assertions`);
      testSuite.push(`        assert test_data is not None`);
      testSuite.push('');
    });
  } else {
    // unittest-style tests
    testSuite.push('class TestAlloyModel(unittest.TestCase):');
    testSuite.push(`    """Tests generated from Alloy model: ${results.modelFile}"""`);
    testSuite.push('');

    instances.forEach((instance, idx) => {
      testSuite.push(`    def test_instance_${idx + 1}(self):`);
      testSuite.push(`        """Instance ${idx + 1}: Valid model state"""`);
      testSuite.push('');

      const testData = extractTestData(instance);
      testSuite.push(`        # Test data extracted from Alloy instance`);
      testSuite.push(`        test_data = ${JSON.stringify(testData, null, 8).split('\n').join('\n        ')}`);
      testSuite.push('');

      testSuite.push(`        # TODO: Replace with actual assertions`);
      testSuite.push(`        self.assertIsNotNone(test_data)`);
      testSuite.push('');
    });

    testSuite.push('');
    testSuite.push('if __name__ == "__main__":');
    testSuite.push('    unittest.main()');
  }

  return testSuite.join('\n');
}

/**
 * Generate Java tests
 */
function generateJavaTests(results, framework) {
  const instances = results.instances || [];
  const testSuite = [];

  testSuite.push(`// Generated from Alloy model: ${results.modelFile}`);
  testSuite.push(`// Generated: ${new Date().toISOString()}`);
  testSuite.push('');
  testSuite.push('import org.junit.Test;');
  testSuite.push('import static org.junit.Assert.*;');
  testSuite.push('');
  testSuite.push('public class AlloyModelTest {');
  testSuite.push('');

  instances.forEach((instance, idx) => {
    testSuite.push('    @Test');
    testSuite.push(`    public void testInstance${idx + 1}() {`);
    testSuite.push(`        // Instance ${idx + 1}: Valid model state`);
    testSuite.push('');

    const testData = extractTestData(instance);
    testSuite.push(`        // Test data: ${JSON.stringify(testData)}`);
    testSuite.push('');
    testSuite.push('        // TODO: Implement assertions');
    testSuite.push('        assertTrue(true);');
    testSuite.push('    }');
    testSuite.push('');
  });

  testSuite.push('}');
  return testSuite.join('\n');
}

/**
 * Generate Rust tests
 */
function generateRustTests(results) {
  const instances = results.instances || [];
  const testSuite = [];

  testSuite.push(`// Generated from Alloy model: ${results.modelFile}`);
  testSuite.push(`// Generated: ${new Date().toISOString()}`);
  testSuite.push('');
  testSuite.push('#[cfg(test)]');
  testSuite.push('mod tests {');
  testSuite.push('    use super::*;');
  testSuite.push('');

  instances.forEach((instance, idx) => {
    testSuite.push('    #[test]');
    testSuite.push(`    fn test_instance_${idx + 1}() {`);
    testSuite.push(`        // Instance ${idx + 1}: Valid model state`);
    testSuite.push('');

    const testData = extractTestData(instance);
    testSuite.push(`        // Test data: ${JSON.stringify(testData)}`);
    testSuite.push('');
    testSuite.push('        // TODO: Implement assertions');
    testSuite.push('        assert!(true);');
    testSuite.push('    }');
    testSuite.push('');
  });

  testSuite.push('}');
  return testSuite.join('\n');
}

/**
 * Generate test for unsatisfiable model
 */
function generateUnsatisfiableTest(language, framework) {
  if (language === 'python') {
    return `# Model is UNSATISFIABLE - no valid instances exist\n# This indicates a constraint contradiction in your model`;
  }
  return `// Model is UNSATISFIABLE - no valid instances exist\n// This indicates a constraint contradiction in your model`;
}

/**
 * Extract test data from an Alloy instance
 */
function extractTestData(instance) {
  const data = {
    signatures: instance.signatures || {},
    relations: instance.relations || {},
    atoms: instance.atoms || []
  };

  // Simplify the data structure for easier use in tests
  return data;
}

// Run the test generation
generateTests();
