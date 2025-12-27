# Alloy Language Reference

This document provides detailed syntax and semantics for the Alloy modeling language.

## Signatures

Signatures define types and their fields (relations).

### Basic Signatures
```alloy
sig Person {
  age: Int,
  spouse: lone Person,
  friends: set Person
}
```

### Signature Hierarchies
```alloy
abstract sig User {}
sig RegularUser extends User {}
sig AdminUser extends User {}
```

### Singleton Signatures
```alloy
one sig Database {
  tables: set Table
}
```

### Multiplicity Keywords
- `one` - exactly one
- `lone` - zero or one
- `some` - one or more
- `set` - zero or more (default)

## Expressions

### Set Operators
- `+` - union
- `&` - intersection
- `-` - difference
- `in` - subset
- `=` - equality
- `#` - cardinality

### Relational Operators
- `.` - join (navigation)
- `[]` - boxed join
- `->` - product (Cartesian product)
- `~` - transpose
- `^` - transitive closure
- `*` - reflexive transitive closure

### Logic Operators
- `not` - negation
- `and` - conjunction
- `or` - disjunction
- `implies` - implication
- `iff` - biconditional
- `=>` - alternative implication
- `<=>` - alternative biconditional

### Quantifiers
- `all x: S | F` - universal quantification
- `some x: S | F` - existential quantification
- `no x: S | F` - no elements satisfy F
- `lone x: S | F` - at most one element satisfies F
- `one x: S | F` - exactly one element satisfies F

### Comprehension
```alloy
{x: Person | x.age > 18}  -- Set of adults
{x: Person, y: Person | y in x.friends}  -- Friend relation
```

## Facts

Facts define invariants that always hold.

```alloy
fact NoSelfLoops {
  no p: Person | p in p.friends
}

fact AgeConstraint {
  all p: Person | p.age >= 0
}
```

## Predicates

Predicates are reusable formulas with parameters.

```alloy
pred married[p: Person] {
  some p.spouse
}

pred canVote[p: Person] {
  p.age >= 18
}

pred mutual[p1, p2: Person] {
  p2 in p1.friends and p1 in p2.friends
}
```

## Functions

Functions compute values.

```alloy
fun adults: set Person {
  {p: Person | p.age >= 18}
}

fun depth[n: Node]: Int {
  // Compute tree depth
  #(n.*children)
}
```

## Assertions

Assertions are properties to verify.

```alloy
assert MarriageSymmetric {
  all p: Person | p.spouse = q implies q.spouse = p
}

assert NoOrphans {
  all c: Child | some c.parent
}
```

## Commands

Commands execute the analyzer.

### Run (Find Instances)
```alloy
run {} for 5  -- Any instance with 5 objects
run married for 3  -- Instance where someone is married
run {some AdminUser} for 5  -- Instance with at least one admin
```

### Check (Find Counterexamples)
```alloy
check MarriageSymmetric for 10
check NoOrphans for 5
```

### Scopes
```alloy
run {} for 5 but 3 User, 10 Message
run {} for 5 but exactly 2 Admin
```

## Built-in Relations

### Integers
- `Int` - integer signature
- `plus`, `minus`, `mul`, `div`, `rem` - arithmetic
- `lt`, `lte`, `gt`, `gte` - comparison

```alloy
fact PositiveAge {
  all p: Person | p.age.gte[0]
}
```

### Ordering
```alloy
open util/ordering[State]

fact InitialState {
  first.balance = 0
}

fact Transitions {
  all s: State - last |
    let s' = s.next |
      s'.balance = s.balance.plus[1]
}
```

## Modules

### Importing Modules
```alloy
open util/boolean
open util/ordering[Time]
open util/relation as rel
```

### Standard Library Modules
- `util/boolean` - Boolean values
- `util/ordering[S]` - Total ordering on S
- `util/graph[N]` - Graph utilities
- `util/integer` - Integer utilities
- `util/relation` - Relation utilities
- `util/sequence[S]` - Sequences
- `util/ternary` - Three-valued logic

## Common Patterns

### Transitive Closure
```alloy
sig Node {
  edges: set Node
}

pred reachable[from, to: Node] {
  to in from.*edges  -- Reflexive transitive closure
}

pred path[from, to: Node] {
  to in from.^edges  -- Transitive closure (non-reflexive)
}
```

### Acyclic Graphs
```alloy
fact Acyclic {
  no n: Node | n in n.^edges
}
```

### Trees
```alloy
sig Node {
  parent: lone Node,
  children: set Node
}

fact TreeStructure {
  all n: Node | n.children = parent.n
  no n: Node | n in n.^parent
  lone n: Node | no n.parent  -- One root
}
```

### State Machines
```alloy
open util/ordering[State]

sig State {
  counter: Int
}

pred init[s: State] {
  s.counter = 0
}

pred increment[s, s': State] {
  s'.counter = s.counter.plus[1]
}

fact Traces {
  init[first]
  all s: State - last |
    let s' = s.next |
      increment[s, s']
}
```

### Relational Schemas
```alloy
sig Table {
  rows: set Row
}

sig Row {
  cells: Column -> lone Value
}

sig Column {}
sig Value {}

fact ForeignKey {
  all r: Orders.rows |
    r.cells[customerCol] in Customers.rows.cells[idCol]
}
```

## Performance Tips

1. **Keep Scopes Small**: Start with 3-5 objects
2. **Use Symmetry Breaking**: Add facts to eliminate symmetric instances
3. **Bound Integers**: Use `for 5 but 4 Int` to limit integer range
4. **Avoid Deep Nesting**: Factor complex formulas into predicates
5. **Use Partial Instances**: Constrain specific atoms to guide search

## Integer Handling

Alloy uses bounded integers (bit-vector semantics).

```alloy
// Default scope includes integers
run {} for 5  -- Includes some Int atoms

// Explicit integer range
run {} for 5 but 4 Int  -- -8 to 7 (4-bit integers)

// Arithmetic
sig Account {
  balance: Int
}

pred deposit[a, a': Account, amount: Int] {
  a'.balance = a.balance.plus[amount]
  amount.gt[0]
}
```

## Temporal Logic

Using ordering module for temporal reasoning:

```alloy
open util/ordering[Time]

sig Time {
  state: State
}

fact Evolution {
  all t: Time - last |
    let t' = t.next |
      evolve[t.state, t'.state]
}

run {} for 10 Time
```

## Advanced Features

### Let Expressions
```alloy
pred example[p: Person] {
  let children = parent.p |
    #children > 2
}
```

### Conditional Expressions
```alloy
fun status[p: Person]: Status {
  p.age >= 18 => Adult else Minor
}
```

### Sum Expressions
```alloy
fun totalAge: Int {
  sum p: Person | p.age
}
```

## Debugging Tips

1. **Visualize Instances**: Alloy Analyzer shows graphical views
2. **Check Satisfiability**: `run {} for 5` to see if any instance exists
3. **Incremental Constraints**: Add facts one at a time
4. **Use Assertions**: Check properties you expect to hold
5. **Examine Counterexamples**: Every counterexample is valuable

## Common Errors

### Unsatisfiable
```alloy
sig Person {
  parent: one Person  -- Impossible!
}
```
Solution: Change multiplicity or relax constraints

### Type Errors
```alloy
pred bad[p: Person] {
  p.friends > 5  -- friends is a set, not an Int!
}
```
Solution: Use `#p.friends > 5`

### Incomplete Scopes
```alloy
sig Person {email: Email}
sig Email {}

run {some Person} for 3 Person  -- May not have enough Email atoms!
```
Solution: `run {some Person} for 3 Person, 3 Email`

## Best Practices

1. **Name Clearly**: Use descriptive names for signatures and fields
2. **Document**: Add comments explaining constraints
3. **Modularize**: Break large models into modules
4. **Test Incrementally**: Check assertions as you add them
5. **Start Abstract**: Add detail only as needed
6. **Use Library**: Leverage util modules
7. **Check Both Ways**: Run positive scenarios and check negative assertions
