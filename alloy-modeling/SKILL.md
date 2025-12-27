---
name: alloy-modeling
description: Expert at formal software modeling using Alloy. Use when modeling software systems, databases, state machines, protocols, or relational structures. Also use when verifying invariants, generating test cases from formal models, or reasoning about complex system behaviors. Especially useful for relational databases, authentication flows, and concurrent systems.
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# Alloy Modeling Expert

This skill provides expertise in formal software modeling using the Alloy language and analyzer. Alloy is a declarative language for describing structures and behaviors, with an automated analyzer that can generate instances and find counterexamples.

## What is Alloy?

Alloy is a formal modeling language that excels at:
- Modeling relational structures (databases, graphs, state machines)
- Finding edge cases and counterexamples
- Verifying system invariants and properties
- Exploring design alternatives before implementation

## Core Workflow

When asked to model a system or verify a design:

1. **Understand the Domain**
   - Read relevant code or documentation
   - Identify key entities, relationships, and constraints
   - Clarify ambiguities with the user

2. **Create the Alloy Model**
   - Define signatures (entities/types)
   - Define relations between signatures
   - Write facts (invariants that always hold)
   - Write predicates (conditions that may hold)
   - Write assertions (properties to verify)
   - Create commands to generate instances or check assertions

3. **Execute and Analyze**
   - Run the model using the Alloy analyzer
   - Generate examples showing valid system states
   - Find counterexamples that violate assertions
   - Interpret results in the context of the original system

4. **Generate Test Cases**
   - Translate Alloy instances into concrete test scenarios
   - Create unit tests in the target language
   - Include both positive cases (valid behaviors) and negative cases (from counterexamples)

## When to Use This Skill

Apply Alloy modeling when:

- **Database Design**: Model schema constraints, referential integrity, access control
- **State Machines**: Model valid state transitions and verify reachability
- **Authentication/Authorization**: Model user roles, permissions, and security properties
- **Concurrent Systems**: Model race conditions and synchronization
- **API Design**: Model request/response relationships and error states
- **Business Logic**: Model complex rules and verify consistency

## Alloy Basics

### Signatures (Types)
```alloy
sig User {
  friends: set User,
  email: one Email
}

sig Email {}
```

### Facts (Invariants)
```alloy
fact NoSelfFriends {
  no u: User | u in u.friends
}
```

### Predicates (Scenarios)
```alloy
pred canMessage[from, to: User] {
  to in from.friends
}
```

### Assertions (Properties to Verify)
```alloy
assert FriendshipSymmetric {
  all u1, u2: User | u2 in u1.friends implies u1 in u2.friends
}
```

### Commands (Run/Check)
```alloy
run canMessage for 5  -- Generate example with 5 objects
check FriendshipSymmetric for 5  -- Look for counterexamples
```

## Progressive Learning

- For detailed Alloy syntax and built-in operators, see [ALLOY_REFERENCE.md](ALLOY_REFERENCE.md)
- For common modeling patterns and templates, see [EXAMPLES.md](EXAMPLES.md)

## Executing Alloy Models

Use the utility scripts in this skill to execute models:

```bash
node alloy-modeling/scripts/execute_alloy.js model.als
```

This returns JSON with instances or counterexamples that can be analyzed and converted to tests.

## Best Practices

1. **Start Simple**: Begin with basic entities and relationships, then add constraints
2. **Small Scopes**: Use small bounds (3-7 objects) to find issues quickly
3. **Incremental Verification**: Add one assertion at a time
4. **Interpret Results**: Alloy finds possibilities within bounds, not universal truths
5. **Explain Models**: Always explain the model to the user before generating tests

## Test Generation Process

After finding interesting instances or counterexamples:

1. **Extract Concrete Values**: Convert abstract Alloy atoms to concrete test data
2. **Map to Code**: Relate Alloy signatures to classes/tables in the codebase
3. **Generate Test Code**: Create runnable unit tests in the target language
4. **Add Assertions**: Translate Alloy facts/assertions to test assertions

## Example Session

User: "I'm implementing a role-based access control system. Help me verify the design."

Response:
1. Ask about roles, resources, and permission rules
2. Create Alloy model with User, Role, Resource, Permission signatures
3. Add facts for constraints (e.g., users inherit role permissions)
4. Write assertions (e.g., no user can delete without admin role)
5. Run the model to find edge cases
6. Generate test cases covering normal access and boundary conditions
7. Provide unit tests in the project's language

## Integration with Codebase

When working with an existing codebase:

1. **Explore First**: Use Read, Grep, Glob to understand the system
2. **Map Concepts**: Connect code structures to Alloy signatures
3. **Extract Constraints**: Identify implicit invariants in the code
4. **Find Gaps**: Use Alloy to discover missing checks or edge cases
5. **Improve Tests**: Generate tests for scenarios not covered by existing tests

## Common Pitfalls to Avoid

- **Overconstraining**: Too many facts can make models unsatisfiable
- **Underconstraining**: Too few facts allow unrealistic instances
- **Large Scopes**: Start small (3-5 objects), increase only if needed
- **Ignoring Counterexamples**: Every counterexample reveals a design issue or modeling error

## Output Format

When presenting Alloy models:

1. Show the complete model with comments
2. Explain each signature, fact, and assertion
3. Show example instances or counterexamples
4. Interpret results in plain language
5. If generating tests, show the mapping from model to code

## Requirements

This skill requires:
- Node.js installed in the environment
- The `alloy-lang` npm package (installed via package.json in this skill directory)

To install dependencies, run:
```bash
cd alloy-modeling && npm install
```
