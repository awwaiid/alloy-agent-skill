# Alloy Modeling Examples

This document contains common modeling patterns and complete examples for typical software scenarios.

## Table of Contents

1. [Database Modeling](#database-modeling)
2. [Authentication and Authorization](#authentication-and-authorization)
3. [State Machines](#state-machines)
4. [File Systems](#file-systems)
5. [Network Protocols](#network-protocols)
6. [Concurrency](#concurrency)
7. [API Design](#api-design)

## Database Modeling

### Relational Schema with Foreign Keys

```alloy
// E-commerce database schema
sig Customer {
  id: one Int,
  email: one String
}

sig Product {
  id: one Int,
  price: one Int
}

sig Order {
  id: one Int,
  customer: one Customer,  // Foreign key
  items: set OrderItem
}

sig OrderItem {
  order: one Order,
  product: one Product,
  quantity: one Int
}

// Constraints
fact UniqueIDs {
  // Customer IDs are unique
  no disj c1, c2: Customer | c1.id = c2.id
  // Product IDs are unique
  no disj p1, p2: Product | p1.id = p2.id
  // Order IDs are unique
  no disj o1, o2: Order | o1.id = o2.id
}

fact ReferentialIntegrity {
  // Every OrderItem belongs to exactly one Order
  all oi: OrderItem | oi in oi.order.items
  // Orders reference valid Customers
  all o: Order | some c: Customer | o.customer = c
}

fact BusinessRules {
  // Positive quantities
  all oi: OrderItem | oi.quantity > 0
  // Positive prices
  all p: Product | p.price > 0
}

// Queries
pred customerOrders[c: Customer, orders: set Order] {
  orders = {o: Order | o.customer = c}
}

pred totalValue[o: Order, total: Int] {
  total = sum oi: o.items | oi.product.price.mul[oi.quantity]
}

// Test scenarios
run {
  some c: Customer |
    #customerOrders[c] > 1  // Customer with multiple orders
} for 5

assert NoEmptyOrders {
  all o: Order | some o.items
}
check NoEmptyOrders for 5
```

### Many-to-Many Relationship

```alloy
sig Student {
  enrolled: set Course
}

sig Course {
  students: set Student
}

fact Bidirectional {
  all s: Student, c: Course |
    c in s.enrolled iff s in c.students
}

pred popularCourse[c: Course] {
  #c.students > 10
}

run popularCourse for 15
```

## Authentication and Authorization

### Role-Based Access Control (RBAC)

```alloy
sig User {
  roles: set Role
}

sig Role {
  permissions: set Permission
}

sig Permission {}

sig Resource {}

sig Action {}

// Permission is an action on a resource
fact PermissionStructure {
  all p: Permission | one a: Action, r: Resource | p = a->r
}

// Users have permissions through roles
fun userPermissions[u: User]: set Permission {
  u.roles.permissions
}

pred canAccess[u: User, a: Action, r: Resource] {
  a->r in userPermissions[u]
}

// Define specific roles
one sig AdminRole, EditorRole, ViewerRole extends Role {}

fact RoleHierarchy {
  // Admin has all permissions
  // Editor can modify but not delete
  // Viewer can only read
  ViewerRole.permissions in EditorRole.permissions
  EditorRole.permissions in AdminRole.permissions
}

// Test: Admin can delete
assert AdminCanDelete {
  all u: User, r: Resource |
    AdminRole in u.roles implies
      canAccess[u, Delete, r]
}

// Test: Viewer cannot modify
assert ViewerCannotModify {
  all u: User, r: Resource |
    u.roles = ViewerRole implies
      not canAccess[u, Modify, r]
}

one sig Read, Modify, Delete extends Action {}

run {some u: User | AdminRole in u.roles} for 5
check AdminCanDelete for 5
check ViewerCannotModify for 5
```

### Session Management

```alloy
sig User {
  sessions: set Session
}

sig Session {
  user: one User,
  token: one Token,
  active: one Bool
}

sig Token {}
sig Bool {}
one sig True, False extends Bool {}

fact SessionInvariant {
  // Sessions belong to their user
  all s: Session | s in s.user.sessions
  // Tokens are unique
  no disj s1, s2: Session | s1.token = s2.token
}

pred login[u: User, s: Session] {
  s.user = u
  s.active = True
}

pred logout[s: Session, s': Session] {
  s'.user = s.user
  s'.token = s.token
  s'.active = False
}

assert NoSharedTokens {
  no disj u1, u2: User |
    some s1: u1.sessions, s2: u2.sessions |
      s1.token = s2.token
}

check NoSharedTokens for 5
```

## State Machines

### Order Processing State Machine

```alloy
open util/ordering[State]

abstract sig OrderStatus {}
one sig Pending, Confirmed, Shipped, Delivered, Cancelled extends OrderStatus {}

sig State {
  status: OrderStatus
}

pred init[s: State] {
  s.status = Pending
}

pred confirm[s, s': State] {
  s.status = Pending
  s'.status = Confirmed
}

pred ship[s, s': State] {
  s.status = Confirmed
  s'.status = Shipped
}

pred deliver[s, s': State] {
  s.status = Shipped
  s'.status = Delivered
}

pred cancel[s, s': State] {
  s.status in Pending + Confirmed
  s'.status = Cancelled
}

pred transition[s, s': State] {
  confirm[s, s'] or
  ship[s, s'] or
  deliver[s, s'] or
  cancel[s, s']
}

fact Traces {
  init[first]
  all s: State - last |
    transition[s, s.next]
}

assert CannotShipCancelled {
  no s: State | s.status = Cancelled and
    some s': s.^next | s'.status = Shipped
}

assert MustConfirmBeforeShip {
  all s: State | s.status = Shipped implies
    some s': s.^prev | s'.status = Confirmed
}

run {} for 8 State
check CannotShipCancelled for 10 State
check MustConfirmBeforeShip for 10 State
```

### Traffic Light

```alloy
open util/ordering[Time]

abstract sig Light {}
one sig Red, Yellow, Green extends Light {}

sig Time {
  light: one Light
}

pred next[t, t': Time] {
  (t.light = Red and t'.light = Green) or
  (t.light = Green and t'.light = Yellow) or
  (t.light = Yellow and t'.light = Red)
}

fact Evolution {
  all t: Time - last |
    next[t, t.next]
}

assert NoDirectGreenToRed {
  no t: Time | t.light = Green and t.next.light = Red
}

run {} for 6 Time
check NoDirectGreenToRed for 10 Time
```

## File Systems

### Directory Tree

```alloy
abstract sig Object {
  parent: lone Dir
}

sig File extends Object {}

sig Dir extends Object {
  contents: set Object
}

one sig Root extends Dir {}

fact TreeStructure {
  // Contents relation is inverse of parent
  all o: Object, d: Dir |
    o in d.contents iff o.parent = d

  // Root has no parent
  no Root.parent

  // All objects except Root have a parent
  all o: Object - Root | one o.parent

  // No cycles
  no d: Dir | d in d.^parent
}

pred ancestor[anc, desc: Object] {
  desc in anc.^contents
}

fun path[o: Object]: set Dir {
  o.^parent
}

assert RootIsAncestor {
  all o: Object - Root | ancestor[Root, o]
}

run {some f: File | #path[f] > 2} for 7
check RootIsAncestor for 8
```

### File Permissions

```alloy
sig User {}
sig Group {
  members: set User
}

sig File {
  owner: one User,
  group: one Group,
  ownerRead: one Bool,
  ownerWrite: one Bool,
  groupRead: one Bool,
  groupWrite: one Bool,
  otherRead: one Bool,
  otherWrite: one Bool
}

sig Bool {}
one sig True, False extends Bool {}

pred canRead[u: User, f: File] {
  (u = f.owner and f.ownerRead = True) or
  (u in f.group.members and f.groupRead = True) or
  (f.otherRead = True)
}

pred canWrite[u: User, f: File] {
  (u = f.owner and f.ownerWrite = True) or
  (u in f.group.members and f.groupWrite = True) or
  (f.otherWrite = True)
}

assert OwnerCanAlwaysRead {
  all f: File | canRead[f.owner, f] iff f.ownerRead = True
}

run {some u: User, f: File | canWrite[u, f] and u != f.owner} for 5
```

## Network Protocols

### TCP Connection

```alloy
open util/ordering[State]

abstract sig ConnectionStatus {}
one sig Closed, Listen, SynSent, SynReceived, Established, CloseWait, LastAck extends ConnectionStatus {}

sig State {
  client: one ConnectionStatus,
  server: one ConnectionStatus
}

pred init[s: State] {
  s.client = Closed
  s.server = Listen
}

pred clientSyn[s, s': State] {
  s.client = Closed
  s.server = Listen
  s'.client = SynSent
  s'.server = SynReceived
}

pred serverSynAck[s, s': State] {
  s.client = SynSent
  s.server = SynReceived
  s'.client = Established
  s'.server = Established
}

pred clientClose[s, s': State] {
  s.client = Established
  s.server = Established
  s'.client = CloseWait
  s'.server = CloseWait
}

fact Traces {
  init[first]
  all s: State - last |
    let s' = s.next |
      clientSyn[s, s'] or serverSynAck[s, s'] or clientClose[s, s']
}

assert MustHandshake {
  all s: State |
    s.client = Established implies
      some s': s.^prev | s'.client = SynSent
}

run {} for 5 State
check MustHandshake for 10 State
```

## Concurrency

### Bank Account with Locks

```alloy
sig Account {
  balance: Int
}

sig Transaction {
  from: one Account,
  to: one Account,
  amount: one Int
}

pred validTransfer[t: Transaction] {
  t.amount > 0
  t.from != t.to
  t.from.balance >= t.amount
}

// Without proper locking
pred transfer[t: Transaction, accounts: Account -> Int] {
  validTransfer[t]
  accounts = balance ++
    (t.from -> (t.from.balance - t.amount)) ++
    (t.to -> (t.to.balance + t.amount))
}

// Race condition: concurrent transfers
run {
  some disj t1, t2: Transaction |
    t1.from = t2.from and
    validTransfer[t1] and validTransfer[t2]
} for 3

fact NoNegativeBalance {
  all a: Account | a.balance >= 0
}

// This can fail with concurrent transfers
assert BalanceConserved {
  all t: Transaction |
    validTransfer[t] implies
      t.from.balance.plus[t.to.balance] =
        (t.from.balance.minus[t.amount]).plus[t.to.balance.plus[t.amount])
}
```

### Producer-Consumer

```alloy
open util/ordering[State]

sig State {
  buffer: set Item,
  produced: set Item,
  consumed: set Item
}

sig Item {}

fact BufferSize {
  all s: State | #s.buffer <= 5
}

pred produce[s, s': State, i: Item] {
  i not in s.produced
  #s.buffer < 5
  s'.buffer = s.buffer + i
  s'.produced = s.produced + i
  s'.consumed = s.consumed
}

pred consume[s, s': State, i: Item] {
  i in s.buffer
  s'.buffer = s.buffer - i
  s'.consumed = s.consumed + i
  s'.produced = s.produced
}

fact Traces {
  no first.buffer
  no first.produced
  no first.consumed

  all s: State - last |
    some i: Item |
      produce[s, s.next, i] or consume[s, s.next, i]
}

assert NoLostItems {
  all s: State, i: Item |
    i in s.produced implies
      (i in s.buffer or i in s.consumed)
}

run {} for 10 State, 8 Item
check NoLostItems for 10 State, 8 Item
```

## API Design

### REST API with HTTP Methods

```alloy
abstract sig HTTPMethod {}
one sig GET, POST, PUT, DELETE extends HTTPMethod {}

sig Endpoint {
  path: one String,
  methods: set HTTPMethod
}

sig Resource {
  id: one Int
}

sig Request {
  method: one HTTPMethod,
  endpoint: one Endpoint,
  resource: lone Resource
}

sig Response {
  request: one Request,
  statusCode: one Int
}

pred validRequest[req: Request] {
  req.method in req.endpoint.methods
}

pred success[resp: Response] {
  resp.statusCode >= 200 and resp.statusCode < 300
}

fact RESTSemantics {
  // GET is safe (read-only)
  // POST creates resources
  // PUT updates resources
  // DELETE removes resources

  all resp: Response |
    resp.request.method = GET implies
      (validRequest[resp.request] implies success[resp])
}

pred idempotent[m: HTTPMethod] {
  m in GET + PUT + DELETE
}

assert GETIsIdempotent {
  idempotent[GET]
}

run {some req: Request | req.method = POST and validRequest[req]} for 5
```

## Tips for Using These Examples

1. **Adapt to Your Domain**: Replace signatures and relations with your actual entities
2. **Start Simple**: Begin with basic structure, add constraints incrementally
3. **Test Early**: Run small scopes first to catch errors quickly
4. **Add Assertions**: Verify properties you expect to hold
5. **Generate Tests**: Use instances to create unit tests for your codebase

## Pattern Summary

| Pattern | Use When | Key Features |
|---------|----------|--------------|
| Database Schema | Modeling data structures | Foreign keys, referential integrity |
| RBAC | Modeling permissions | Roles, users, resources, actions |
| State Machine | Modeling workflows | States, transitions, ordering |
| File System | Modeling hierarchies | Tree structure, paths, ancestry |
| Protocol | Modeling communication | Handshakes, messages, states |
| Concurrency | Modeling parallel execution | Race conditions, locks, atomicity |
| API | Modeling interfaces | Endpoints, methods, requests, responses |
