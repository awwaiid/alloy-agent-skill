# Alloy Modeling Agent Skill

A Claude Code skill that provides expert-level formal software modeling using the Alloy language and analyzer. This skill helps you model complex software systems, verify invariants, generate test cases, and reason about system behaviors before writing code.

## What is Alloy?

[Alloy](https://alloytools.org/) is a declarative modeling language for describing structures and a tool for exploring them. It's especially powerful for:

- Modeling relational structures (databases, graphs, state machines)
- Finding edge cases and counterexamples
- Verifying system invariants and properties
- Exploring design alternatives before implementation
- Generating comprehensive test cases

## Features

This skill enables Claude to:

1. **Model Complex Systems**: Create formal Alloy models from your codebase or requirements
2. **Find Edge Cases**: Discover counterexamples and boundary conditions
3. **Verify Properties**: Check that your design satisfies important invariants
4. **Generate Tests**: Automatically create unit tests from Alloy instances
5. **Reason About Design**: Use formal analysis to validate architectural decisions

## Installation

### 1. Install the Skill

Clone or copy this skill into your Claude Code skills directory:

```bash
# For personal use (available across all projects)
mkdir -p ~/.claude/skills/
cp -r alloy-modeling ~/.claude/skills/

# For project use (shared with team via git)
mkdir -p .claude/skills/
cp -r alloy-modeling .claude/skills/
```

### 2. Install Dependencies

The skill requires Node.js and the `alloy-lang` npm package:

```bash
cd ~/.claude/skills/alloy-modeling  # or .claude/skills/alloy-modeling
npm install
```

### 3. Verify Installation

Restart Claude Code and ask:

```
What Skills are available?
```

You should see `alloy-modeling` in the list.

## Usage

### Basic Workflow

When working on a software project, you can ask Claude to use Alloy modeling:

```
Help me model the user authentication system using Alloy.
```

Claude will:
1. Examine your codebase to understand the domain
2. Create an Alloy model with signatures, facts, and assertions
3. Execute the model to find instances or counterexamples
4. Interpret the results and suggest improvements
5. Generate unit tests based on the Alloy instances

### Example Sessions

#### Database Schema Validation

```
I'm designing a database for an e-commerce site with Users, Orders, and Products.
Help me verify that the foreign key constraints are correct.
```

Claude will create an Alloy model of your schema, add constraints for referential integrity, and check for issues like orphaned records or circular dependencies.

#### State Machine Verification

```
I have an order processing state machine with states: Pending, Confirmed, Shipped, Delivered, Cancelled.
Verify that once an order is cancelled, it can't transition to Shipped.
```

Claude will model the state transitions and check your assertion, potentially finding counterexamples if the property doesn't hold.

#### Access Control Analysis

```
Help me model our RBAC system and verify that viewers can never delete resources.
```

Claude will model users, roles, permissions, and resources, then verify the security property.

#### API Design

```
I'm designing a REST API. Model the relationship between endpoints, HTTP methods, and resources.
```

Claude will model your API structure and can verify properties like idempotency or proper method usage.

## When to Use This Skill

The skill is automatically triggered when you:

- Mention **modeling**, **formal verification**, or **Alloy**
- Ask about **invariants**, **properties**, or **counterexamples**
- Work with **relational databases**, **state machines**, or **authentication**
- Request **test generation** from formal specifications
- Need to **verify design assumptions** before implementation

## Skill Components

### Core Files

- **SKILL.md**: Main skill definition and instructions for Claude
- **ALLOY_REFERENCE.md**: Detailed Alloy language syntax and semantics
- **EXAMPLES.md**: Common modeling patterns (RBAC, databases, state machines, etc.)
- **package.json**: Dependencies and npm scripts

### Utility Scripts

- **scripts/execute_alloy.js**: Execute Alloy models and return JSON results
- **scripts/generate_tests.js**: Convert Alloy instances into unit tests

### Direct Script Usage

You can also use the scripts directly:

```bash
# Execute an Alloy model
node scripts/execute_alloy.js my-model.als

# Generate tests from results
node scripts/execute_alloy.js my-model.als > results.json
node scripts/generate_tests.js results.json --language javascript --framework jest
```

## Best Practices

1. **Start Simple**: Begin with basic entities and relationships
2. **Small Scopes**: Use small bounds (3-7 objects) to find issues quickly
3. **Incremental Verification**: Add one assertion at a time
4. **Interpret Results**: Alloy finds possibilities within bounds, not universal truths
5. **Generate Tests**: Use Alloy instances to create comprehensive test suites

## Example: Database Modeling

Here's a quick example of what the skill can do:

**Your Request:**
```
Model a blog system with Users, Posts, and Comments. Verify that every comment belongs to a post.
```

**Claude's Response:**

Claude will create an Alloy model like:

```alloy
sig User {
  posts: set Post,
  comments: set Comment
}

sig Post {
  author: one User,
  comments: set Comment
}

sig Comment {
  author: one User,
  post: one Post
}

fact Consistency {
  all c: Comment | c in c.post.comments
  all p: Post | p in p.author.posts
}

assert CommentsHavePosts {
  all c: Comment | one c.post
}

check CommentsHavePosts for 5
```

Then execute it, analyze the results, and generate test cases like:

```javascript
describe('Blog System', () => {
  test('Every comment belongs to a post', () => {
    const user1 = createUser('Alice');
    const post1 = createPost(user1, 'Hello World');
    const comment1 = createComment(user1, 'Great post!');

    attachCommentToPost(comment1, post1);

    expect(comment1.post).toBe(post1);
    expect(post1.comments).toContain(comment1);
  });
});
```

## Integration with MCP

This skill can be used alongside [mcp-server-alloy](https://github.com/awwaiid/mcp-server-alloy) for enhanced Alloy integration. The MCP server provides:

- **Resources**: Alloy documentation and examples
- **Tools**: Direct Alloy execution via MCP protocol
- **Prompts**: Guided model creation workflows

To use both together:

1. Install this skill (for Claude's modeling expertise)
2. Install mcp-server-alloy (for direct Alloy tool access)
3. Claude will automatically use both when appropriate

## Troubleshooting

### Skill Not Triggering

Make sure your request includes keywords like:
- "model", "Alloy", "formal"
- "verify", "check", "assert"
- "state machine", "database", "authentication"
- "counterexample", "invariant"

### Execution Errors

If Alloy execution fails:

1. Check that npm packages are installed: `cd ~/.claude/skills/alloy-modeling && npm install`
2. Verify Node.js version: `node --version` (requires >= 16.0.0)
3. Check that the alloy-lang package is working: `npm test`

### Dependencies

The skill requires:
- **Node.js** >= 16.0.0
- **npm** (comes with Node.js)
- **alloy-lang** npm package (installed via `npm install`)

## Resources

- [Alloy Official Website](https://alloytools.org/)
- [Alloy Documentation](https://alloytools.org/documentation.html)
- [Software Abstractions Book](https://mitpress.mit.edu/9780262528900/software-abstractions/) by Daniel Jackson
- [alloy-lang npm package](https://www.npmjs.com/package/alloy-lang)
- [mcp-server-alloy](https://github.com/awwaiid/mcp-server-alloy)

## Contributing

This skill is open source under the MIT license. Contributions are welcome!

- Add more examples to EXAMPLES.md
- Improve test generation for additional languages
- Add support for more testing frameworks
- Enhance Alloy execution with better parsing

## License

MIT License - see LICENSE file for details

## Author

Brock Wilcox (@awwaiid)

## Version

1.0.0 - Initial release
