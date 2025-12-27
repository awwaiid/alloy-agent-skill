# Alloy Agent Skill for Claude Code

A powerful Claude Code skill that brings formal software modeling capabilities to your development workflow using the Alloy language and analyzer.

## Overview

This skill enables Claude to:

- **Model complex software systems** using formal Alloy specifications
- **Find edge cases and counterexamples** through automated analysis
- **Verify design invariants** before writing code
- **Generate comprehensive test cases** from formal models
- **Reason about relational structures** like databases, state machines, and APIs

## What is Alloy?

[Alloy](https://alloytools.org/) is a declarative modeling language developed at MIT for describing and analyzing software designs. It's particularly powerful for:

- Database schema design and constraint verification
- Authentication and authorization systems
- State machine validation
- Protocol modeling
- Concurrent system analysis
- API design verification

## Quick Start

### Installation

1. **Clone this repository**:
   ```bash
   git clone https://github.com/awwaiid/alloy-agent-skill.git
   cd alloy-agent-skill
   ```

2. **Install the skill** (choose one):

   For personal use (available in all your projects):
   ```bash
   cp -r alloy-modeling ~/.claude/skills/
   cd ~/.claude/skills/alloy-modeling
   npm install
   ```

   For project use (shared with your team):
   ```bash
   mkdir -p .claude/skills
   cp -r alloy-modeling .claude/skills/
   cd .claude/skills/alloy-modeling
   npm install
   ```

3. **Restart Claude Code** and verify:
   ```
   What Skills are available?
   ```

### Usage Example

In Claude Code, simply ask:

```
Help me model a user authentication system with roles and permissions using Alloy.
Verify that regular users can never access admin resources.
```

Claude will:
1. Create an Alloy model of your auth system
2. Add formal constraints and security properties
3. Run the analyzer to verify your assertions
4. Generate test cases based on the model
5. Suggest improvements if counterexamples are found

## Features

### Comprehensive Modeling Support

The skill includes:

- **Detailed Alloy Reference**: Complete syntax guide with operators, quantifiers, and built-in relations
- **Common Patterns**: Pre-built templates for databases, RBAC, state machines, file systems, and more
- **Progressive Disclosure**: Documentation loaded only when needed to save context
- **Multi-Language Test Generation**: Create tests in JavaScript, TypeScript, Python, Java, or Rust

### Utility Scripts

Two powerful scripts for Alloy workflow:

1. **execute_alloy.js**: Run Alloy models and get structured JSON results
   ```bash
   node scripts/execute_alloy.js model.als --scope 5
   ```

2. **generate_tests.js**: Convert Alloy instances to unit tests
   ```bash
   node scripts/generate_tests.js results.json --language python --framework pytest
   ```

## Use Cases

### Database Design

Model your schema with foreign keys, constraints, and relationships. Verify referential integrity and find edge cases before implementing.

```
I'm designing a database for an e-commerce site. Model the relationship between
Users, Orders, Products, and verify that every Order has a valid Customer.
```

### State Machine Verification

Model complex workflows and verify state transition rules.

```
Model an order processing system with states: Pending, Confirmed, Shipped,
Delivered, Cancelled. Verify that cancelled orders can never be shipped.
```

### Security Analysis

Model authentication, authorization, and access control systems. Verify security properties.

```
Model our RBAC system and verify that users can only access resources they have
explicit permissions for through their assigned roles.
```

### API Design

Model REST APIs and verify HTTP method semantics.

```
Model our REST API endpoints and verify that all GET requests are idempotent
and that DELETE operations properly clean up resources.
```

## Repository Structure

```
alloy-agent-skill/
├── README.md                      # This file
├── LICENSE                        # MIT License
└── alloy-modeling/                # The Claude Code skill
    ├── SKILL.md                   # Main skill definition
    ├── README.md                  # Skill documentation
    ├── ALLOY_REFERENCE.md         # Detailed Alloy syntax guide
    ├── EXAMPLES.md                # Common modeling patterns
    ├── package.json               # Node.js dependencies
    ├── examples/                  # Example Alloy models
    │   └── simple_graph.als       # Simple graph example
    └── scripts/                   # Utility scripts
        ├── execute_alloy.js       # Execute Alloy models
        └── generate_tests.js      # Generate unit tests
```

## How It Works

The skill uses a three-phase approach:

1. **Understanding**: Claude reads your codebase or requirements to understand the domain
2. **Modeling**: Creates formal Alloy specifications with signatures, facts, predicates, and assertions
3. **Analysis**: Executes the model to find instances (examples) or counterexamples
4. **Application**: Interprets results and generates concrete unit tests in your target language

## Integration with MCP

This skill complements [mcp-server-alloy](https://github.com/awwaiid/mcp-server-alloy):

- **This skill**: Provides Claude with Alloy modeling expertise and patterns
- **MCP server**: Provides direct tool access for Alloy execution

Use both together for the most powerful Alloy integration!

## Requirements

- **Node.js** >= 16.0.0
- **npm** (included with Node.js)
- **Claude Code** (desktop or web)

The `alloy-lang` package is installed automatically via `npm install`.

## Examples

See the [alloy-modeling/examples/](alloy-modeling/examples/) directory for sample models:

- **simple_graph.als**: Basic directed graph with path finding
- More examples coming soon!

## Documentation

Full documentation is available in the skill directory:

- [Skill README](alloy-modeling/README.md) - Installation and usage
- [Alloy Reference](alloy-modeling/ALLOY_REFERENCE.md) - Complete language guide
- [Examples](alloy-modeling/EXAMPLES.md) - Common patterns and templates

## Contributing

Contributions are welcome! Areas for improvement:

- Additional example models
- More modeling patterns in EXAMPLES.md
- Enhanced test generation for additional languages/frameworks
- Better Alloy instance parsing
- Documentation improvements

## Resources

- [Alloy Official Website](https://alloytools.org/)
- [Alloy Documentation](https://alloytools.org/documentation.html)
- [Software Abstractions](https://mitpress.mit.edu/9780262528900/software-abstractions/) - The definitive Alloy book
- [Claude Code Skills Documentation](https://code.claude.com/docs/en/skills.md)
- [alloy-lang npm package](https://www.npmjs.com/package/alloy-lang)

## License

MIT License - see [LICENSE](LICENSE) for details.

## Author

**Brock Wilcox** ([@awwaiid](https://github.com/awwaiid))

## Acknowledgments

- The Alloy team at MIT for creating this powerful modeling language
- The Claude team at Anthropic for the extensible skills system
- The open source community for the alloy-lang npm package

---

**Ready to start formal modeling with Claude?** Install the skill and ask Claude to help you model your next system!
