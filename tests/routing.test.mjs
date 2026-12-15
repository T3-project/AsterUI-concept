import assert from "node:assert/strict"
import test from "node:test"
import {
  choices,
  defaultPolicy,
  dispatch,
  estimatedTokens,
  managed,
  packet,
  poolKey,
  reconcile,
  sampleFleet,
  scopeKey,
  spent,
} from "../src/ai/routing.ts"
import { advance, defaultOptions, startTurn } from "../src/work.ts"

const workspace = { files: [{ name: "private.ts", text: "unselected" }], folders: [], active: "private.ts" }
const job = (options = {}, queued = false) =>
  startTurn(
    { text: "Test", attachment: "", options: { ...defaultOptions, ...options } },
    { blocks: ["markdown"], seed: 1 },
    workspace,
    queued,
  )
const routed = (fleet, policy = {}, turn = job()) =>
  managed(turn, "project", { ...defaultPolicy, enabled: true, ...policy }, fleet)
const resource = (fleet, id) => fleet.resources.find((r) => r.id === id)
const pool = (fleet, id) => fleet.pools[poolKey(resource(fleet, id))]
const tokens = (turn) => estimatedTokens(packet(turn))

test("Routing is opt-in and skips ordinary turns without replacing their model or spending quota", () => {
  const fleet = sampleFleet()
  const original = job({ model: "Manual" })
  assert.equal(defaultPolicy.enabled, false)
  assert.equal(managed(original, "project", defaultPolicy, fleet), original)
  const sessions = [{ id: "a", turns: [original] }]
  const result = reconcile(sessions, fleet, 1)
  assert.equal(result.sessions, sessions)
  assert.equal(result.fleet, fleet)
  assert.equal(original.prompt.options.model, "Manual")
})

test("Dispatch previews only prompt, attachment, selected context and steering, never workspace snapshots", () => {
  const turn = job({ mode: "Edit" })
  turn.prompt.attachment = "notes"
  turn.prompt.sources = [{ name: "Brief", text: "selected", kind: "Snapshot", path: "private.ts" }]
  turn.work.steering = ["review"]
  assert.equal(turn.work.snapshot, workspace)
  assert.deepEqual(
    packet(turn).map((p) => p.text),
    ["Test", "notes", "selected", "review"],
  )
  assert.equal(tokens(turn), 160 + 1 + 2 + 2 + 2)
})

test("Skill, priority and cost favor the allowed account even over cheaper or better matches elsewhere", () => {
  const fleet = sampleFleet()
  const select = (sort, options) => {
    const turn = routed(fleet, { sort, order: ["q1", "g2", "g1"] }, job(options))
    return choices(fleet, turn.work.route, tokens(turn)).best.resource.id
  }
  assert.equal(select("skill", { mode: "Edit" }), "g1")
  assert.equal(select("skill", { mode: "Plan" }), "g1")
  assert.equal(select("skill", {}), "g2")
  assert.equal(select("priority", { mode: "Edit" }), "g2")
  assert.equal(select("cost", { mode: "Edit" }), "g2")
  resource(fleet, "g1").enabled = false
  assert.equal(select("skill", { mode: "Edit" }), "g2")
})

test("An outage switches connections within scope once, even after reloading a running job", () => {
  const fleet = sampleFleet()
  const turn = routed(fleet)
  const first = dispatch(turn, fleet, 5)
  assert.equal(first.turn.work.route.active, "g2")
  assert.equal(pool(first.fleet, "g2").remaining, pool(fleet, "g2").remaining - tokens(turn))
  resource(first.fleet, "g2").online = false
  const next = dispatch(first.turn, first.fleet, 10)
  assert.equal(next.turn.work.route.active, "g1")
  assert.deepEqual(
    next.turn.work.route.attempts.map((a) => a.reason),
    ["initial", "fallback"],
  )
  assert.equal(next.turn.prompt.options.model, resource(fleet, "g1").model)
  const restored = JSON.parse(JSON.stringify(next.turn))
  const replay = dispatch(restored, next.fleet, 15)
  assert.equal(replay.turn, restored)
  assert.equal(replay.fleet, next.fleet)
})

test("A different account and a different provider each need exact, current approval", () => {
  const fleet = sampleFleet()
  resource(fleet, "g1").enabled = false
  resource(fleet, "g2").online = false
  const turn = routed(fleet, { sort: "priority", order: ["g3", "a1"] })
  const request = dispatch(turn, fleet, 1)
  assert.equal(request.turn.work.phase, "paused")
  assert.equal(request.turn.work.route.wait, "approval")
  assert.equal(request.fleet, fleet)
  assert.equal(dispatch(request.turn, fleet, 2, "a1").turn, request.turn)
  resource(fleet, "g3").online = false
  const stale = dispatch(request.turn, fleet, 3, "g3")
  assert.equal(stale.fleet, fleet)
  assert.equal(stale.turn.work.phase, "paused")
  const approved = dispatch(stale.turn, fleet, 4, "a1")
  assert.equal(approved.turn.work.phase, "running")
  assert.equal(approved.turn.work.route.scope, scopeKey(resource(fleet, "a1")))
  assert.equal(approved.turn.work.route.attempts[0].reason, "approved")
  assert.equal(approved.turn.work.route.wait, undefined)
  resource(approved.fleet, "a1").online = false
  const another = dispatch(approved.turn, approved.fleet, 5)
  assert.equal(another.turn.work.route.wait, "approval")
  assert.equal(another.fleet, approved.fleet)
})

test("Unknown or insufficient quota with fallback off holds work until its own pool recovers", () => {
  const fleet = sampleFleet()
  const turn = routed(fleet, { fallback: false })
  const home = pool(fleet, defaultPolicy.home)
  home.remaining = null
  const hold = dispatch(turn, fleet, 3)
  assert.equal(hold.turn.work.route.wait, "blocked")
  assert.equal(hold.fleet, fleet)
  home.remaining = tokens(turn) - 1
  assert.equal(dispatch(hold.turn, fleet, 4).turn, hold.turn)
  home.remaining++
  const resumed = dispatch(hold.turn, fleet, 5)
  assert.equal(resumed.turn.work.phase, "running")
  assert.equal(pool(resumed.fleet, defaultPolicy.home).remaining, 0)
})

test("Concurrent conversations spend from a shared quota pool atomically", () => {
  const fleet = sampleFleet()
  resource(fleet, "g2").pool = resource(fleet, "g1").pool
  const a = routed(fleet)
  const b = routed(fleet, {}, job({ mode: "Edit" }))
  pool(fleet, "g1").remaining = tokens(a)
  const sessions = [
    { id: "a", turns: [a] },
    { id: "b", turns: [b] },
  ]
  const first = reconcile(sessions, fleet, 1)
  assert.equal(first.sessions[0].turns[0].work.route.active, "g2")
  assert.equal(first.sessions[1].turns[0].work.route.wait, "approval")
  assert.equal(pool(first.fleet, "g1").remaining, 0)
  const replay = reconcile(first.sessions, first.fleet, 2)
  assert.equal(replay.sessions, first.sessions)
  assert.equal(replay.fleet, first.fleet)
})

test("Explicit quota loss interrupts a running attempt and recovery stays within scope", () => {
  const fleet = sampleFleet()
  const turn = routed(fleet)
  const first = dispatch(turn, fleet, 1)
  const sessions = [{ id: "a", turns: [first.turn] }]
  pool(first.fleet, "g2").remaining = 0
  resource(first.fleet, "g1").online = false
  const held = reconcile(sessions, first.fleet, 2, new Set(["g2"]))
  const paused = held.sessions[0].turns[0]
  assert.equal(paused.work.route.wait, "approval")
  assert.equal(paused.work.route.active, undefined)
  assert.equal(held.fleet, first.fleet)
  const waiting = [paused, routed(fleet, {}, job({}, true))]
  assert.equal(advance(waiting, Infinity), waiting)
  resource(held.fleet, "g1").online = true
  const recovered = reconcile(held.sessions, held.fleet, 3)
  const resumed = recovered.sessions[0].turns[0]
  assert.equal(resumed.work.phase, "running")
  assert.equal(resumed.work.route.active, "g1")
  assert.equal(resumed.work.route.wait, undefined)
  assert.equal(resumed.work.route.attempts.length, 2)
})

test("Prior attempts count against the task budget even after a connection outage", () => {
  const fleet = sampleFleet()
  resource(fleet, "q1").enabled = false
  const turn = routed(fleet, { budget: 0.35 })
  const first = dispatch(turn, fleet, 1)
  const billed = spent(first.turn.work.route)
  assert.ok(billed > 0)
  resource(first.fleet, "g2").online = false
  const retry = dispatch(first.turn, first.fleet, 2)
  assert.equal(retry.turn.work.route.wait, "blocked")
  assert.equal(spent(retry.turn.work.route), billed)
  assert.equal(retry.fleet, first.fleet)
})

test("Queued tasks wait for promotion, using priority then FIFO without moving the chat turns", () => {
  const fleet = sampleFleet()
  const turns = [0, 1, 1].map((priority) => {
    const turn = routed(fleet, {}, job({}, true))
    turn.work.route.priority = priority
    return turn
  })
  assert.equal(reconcile([{ id: "a", turns }], fleet, 1).fleet, fleet)
  const promoted = advance(turns, 2)
  assert.deepEqual(
    promoted.map((t) => t.work.phase),
    ["queued", "running", "queued"],
  )
  assert.deepEqual(
    promoted.map((t) => t.work.id),
    turns.map((t) => t.work.id),
  )
  const result = reconcile([{ id: "a", turns: promoted }], fleet, 3)
  assert.deepEqual(
    result.sessions[0].turns.map((t) => t.work.route.attempts.length),
    [0, 1, 0],
  )
})

test("Expiration cannot complete an unassigned task and a manual pause survives quota loss", () => {
  const fleet = sampleFleet()
  const turn = routed(fleet)
  assert.equal(advance([turn], Infinity)[0], turn)
  const active = dispatch(turn, fleet, 1)
  const paused = { ...active.turn, work: { ...active.turn.work, phase: "paused" } }
  pool(active.fleet, "g2").remaining = 0
  const held = reconcile([{ id: "a", turns: [paused] }], active.fleet, 2, new Set(["g2"]))
  const current = held.sessions[0].turns[0]
  assert.equal(current.work.phase, "paused")
  assert.equal(current.work.route.active, undefined)
  assert.equal(held.fleet, active.fleet)
  const resumed = dispatch({ ...current, work: { ...current.work, phase: "running" } }, held.fleet, 3)
  assert.equal(resumed.turn.work.route.active, "g1")
})

test("Handing off preserves lineage but a one-task approval never becomes project permission", () => {
  const fleet = sampleFleet()
  resource(fleet, "g1").online = false
  resource(fleet, "g2").online = false
  const first = routed(fleet)
  const held = dispatch(first, fleet, 1)
  const approved = dispatch(held.turn, fleet, 2, "q1")
  const parent = approved.turn.work.route
  assert.equal(parent.active, "q1")
  const next = managed(job(), "project", first.work.route.policy, approved.fleet, 0, parent)
  assert.equal(next.work.route.from, 0)
  assert.equal(next.work.route.chain, parent.chain)
  assert.equal(next.work.route.scope, first.work.route.scope)
  assert.equal(dispatch(next, approved.fleet, 3).turn.work.route.wait, "approval")
})

test("A fork keeps a copy of the trace without starting the parent's pending job", async () => {
  const { forkSession, makeSession, moveProjectSessions } = await import("../src/chat/sessions.ts")
  const fleet = sampleFleet()
  const { turn } = dispatch(routed(fleet), fleet, 1)
  turn.prompt.project = "Dev"
  const root = makeSession("parent", [turn])
  const copy = forkSession(root, 0, 1)
  assert.equal(copy.turns[0].work.phase, "stopped")
  assert.equal(copy.turns[0].work.route.active, undefined)
  assert.equal(copy.turns[0].work.route.attempts.length, 1)
  assert.equal(root.turns[0].work.phase, "running")
  assert.equal(moveProjectSessions([root], "Dev")[0].turns[0].work.phase, "stopped")
  assert.equal(moveProjectSessions([root], "Dev", "Lab")[0].turns[0].work.phase, "running")
})

test("A missing home never silently authorizes the first available account", () => {
  const fleet = sampleFleet()
  const task = routed(fleet, { home: "missing" })
  const paused = dispatch(task, fleet, 1)
  assert.equal(paused.turn.work.route.wait, "approval")
  assert.equal(paused.fleet, fleet)
  const strict = routed(fleet, { home: "missing", fallback: false })
  assert.equal(dispatch(strict, fleet, 2).turn.work.route.wait, "blocked")
})
