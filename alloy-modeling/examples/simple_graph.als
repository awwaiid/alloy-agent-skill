// Simple directed graph example
// This is a basic Alloy model to test the skill

sig Node {
  edges: set Node
}

// Fact: No self-loops
fact NoSelfLoops {
  no n: Node | n in n.edges
}

// Predicate: A path exists from source to target
pred path[from, to: Node] {
  to in from.*edges
}

// Predicate: The graph is acyclic
pred acyclic {
  no n: Node | n in n.^edges
}

// Assertion: If acyclic, then no node reaches itself
assert AcyclicMeansNoSelfReach {
  acyclic implies (no n: Node | n in n.^edges)
}

// Run: Find a graph with 3 nodes where node0 reaches node2
run {
  some n1, n2: Node | path[n1, n2] and n1 != n2
} for 3

// Check: Verify the acyclic assertion
check AcyclicMeansNoSelfReach for 5
