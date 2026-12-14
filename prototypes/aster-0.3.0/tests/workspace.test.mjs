import test from "node:test"
import assert from "node:assert/strict"
import {
  activity,
  advance,
  applyPatch,
  busy,
  closeToolTabs,
  defaultOptions,
  finish,
  inspect,
  isFilePanel,
  pending,
  permissions,
  restoreToolTabs,
  startTurn,
  suggest,
  tools,
} from "../src/work.ts"
import { binding, commands, combination, conflict, parseProfile, preset } from "../src/commands.ts"
import { makeSession, readSessions, saveSession } from "../src/chat/sessions.ts"

const tree = {
  files: [
    { name: "src/main.ts", text: "const value = 42\n" },
    { name: "src/test.ts", text: "// verify" },
  ],
  folders: ["src"],
  active: "src/main.ts",
}
const reply = { blocks: ["markdown", "chart"], seed: 71 }
const job = (mode = "Ask", permission = permissions[0], sources = []) =>
  startTurn(
    { text: "Test workflow", attachment: "", options: { ...defaultOptions, mode, permission }, sources },
    reply,
    tree,
  )
const command = (id) => commands.find((c) => c.id === id)

test("Closing workspace tabs preserves selection and prioritizes the active tool for reopening", () => {
  const tabs = ["Files", "Browser", "Terminal"]
  assert.deepEqual(closeToolTabs(tabs, "Browser", ["Browser"], []), {
    active: "Files", remaining: ["Files", "Terminal"], history: ["Browser"],
  })
  assert.deepEqual(closeToolTabs(tabs, "Browser", ["Files", "Terminal"], ["Changes"]), {
    active: "Browser", remaining: ["Browser"], history: ["Files", "Terminal", "Changes"],
  })
  assert.deepEqual(closeToolTabs(tabs, "Browser", tabs, ["Changes"]), {
    active: undefined, remaining: [], history: ["Browser", "Files", "Terminal", "Changes"],
  })
})

test("Files panels remain commands and migrate old workspace tabs without duplicating Files", () => {
  for (const name of ["Reviews", "Source Control"]) {
    assert.ok(command(name))
    assert.ok(isFilePanel(name))
    assert.ok(!tools.includes(name))
  }
  assert.deepEqual(restoreToolTabs(["Files", "Reviews", "Browser", "Source Control"], "Reviews"), [
    "Files",
    "Browser",
  ])
  assert.deepEqual(restoreToolTabs(["Browser", "Source Control"], "Source Control"), ["Browser", "Files"])
  assert.deepEqual(restoreToolTabs(["Browser", "Reviews"], "Browser"), ["Browser"])
  assert.deepEqual(restoreToolTabs([], "Files"), [])
})

test("Plan waits for approval, tracks proposed files and refuses stale or repeated edits", () => {
  const plan = finish(job("Plan", permissions[0], [{ kind: "Folder", name: "src", text: "" }]))
  assert.equal(plan.work.phase, "plan")
  assert.equal(pending(plan), true)
  assert.equal(plan.work.patches, undefined)
  const draft = suggest(plan, tree)
  assert.equal(draft.work.patches.length, 2)
  const [patch] = draft.work.patches
  assert.equal(patch.line, 2)
  assert.equal(patch.path, tree.active)
  assert.equal(patch.state, "pending")
  const updated = applyPatch(tree, patch)
  assert.match(updated.files[0].text, /Test workflow/)
  assert.equal(updated.files[1], tree.files[1])
  assert.equal(applyPatch(updated, patch), null)
  assert.equal(applyPatch(tree, { ...patch, state: "rejected" }), null)
  assert.equal(draft.work.snapshot.files[0].text, "const value = 42\n")
})

test("Edit observes each permission level", () => {
  const read = finish(job("Edit", "Read only"))
  assert.equal(read.work.patches, undefined)
  assert.equal(pending(read), false)
  const guarded = finish(job("Edit"))
  assert.equal(guarded.work.phase, "permission")
  assert.equal(guarded.work.patches, undefined)
  const draft = finish(job("Edit", permissions[2]))
  assert.equal(draft.work.phase, "review")
  assert.ok(draft.work.patches[0].after.includes("Test workflow"))
  assert.equal(draft.work.snapshot, tree)
})

test("Pausing holds the queue, steering changes the patch and stopping releases the next job", () => {
  const first = job("Edit", permissions[2])
  first.work.steering = ["Include tabs"]
  first.work.phase = "paused"
  const next = job()
  next.work.phase = "queued"
  const turns = [first, next]
  assert.equal(advance(turns, Infinity), turns)
  const stopped = advance([{ ...first, work: { ...first.work, phase: "stopped" } }, next], 20)
  assert.equal(stopped[1].work.phase, "running")
  assert.equal(busy(stopped[0]), false)
  assert.equal(busy(stopped[1]), true)
  first.work.phase = "running"
  const ready = advance(turns, first.work.due)
  assert.match(ready[0].work.patches[0].after, /Include tabs/)
  assert.equal(ready[1].work.phase, "running")
})

test("Concurrent agents in different chats retain their origin and automation inbox state", () => {
  const a = job(),
    b = job()
  b.work.automation = "Summary"
  const inbox = activity([makeSession("a", [finish(a)]), makeSession("b", [finish(b)])]).filter((j) =>
    pending(j.turn),
  )
  assert.equal(inbox.length, 1)
  assert.equal(inbox[0].session.id, "b")
  assert.equal(inbox[0].index, 0)
  assert.equal(pending({ ...b, work: { ...finish(b).work, dismissed: true } }), false)
})

test("Context excludes chosen parts, retains history and uses the compact summary", () => {
  const memory = { instructions: "Test this", conventions: "TS" }
  const turns = [finish(job())]
  const src = [{ kind: "Terminal", name: "Terminal 1", text: "0123456789" }]
  const full = inspect(turns, memory, { excluded: [] }, src)
  const filtered = inspect(turns, memory, { excluded: ["draft0"] }, src)
  assert.equal(filtered.tokens, full.tokens - 3)
  const compact = inspect(turns, memory, { excluded: [], summary: "summary", through: 1 }, [])
  assert.deepEqual(
    compact.parts.map((p) => p.id),
    ["system", "memory", "summary"],
  )
  assert.equal(turns.length, 1)
})

test("Session reload preserves reviews, pinned and archived flags", () => {
  const map = new Map()
  const store = {
    get length() {
      return map.size
    },
    key: (i) => [...map.keys()][i],
    getItem: (k) => map.get(k),
    setItem: (k, v) => map.set(k, v),
  }
  const session = { ...makeSession("s", [finish(job("Edit", permissions[2]))]), pinned: true, archived: true }
  saveSession(store, session)
  const restored = readSessions(store)
  assert.equal(restored.activeId, "s")
  assert.equal(restored.sessions[0].pinned, true)
  assert.equal(restored.sessions[0].archived, true)
  assert.equal(restored.sessions[0].turns[0].work.patches[0].path, tree.active)
})

test("Keymaps are unambiguous in every scope, including VS Code and desktop", () => {
  for (const name of ["Aster", "VS Code"])
    for (const desktop of [true, false]) {
      const profile = { ...preset, preset: name, desktop }
      for (const c of commands) assert.equal(conflict(c, binding(c, profile), profile), "", name + " " + c.id)
    }
  assert.equal(combination({ key: "?", code: "Slash", ctrlKey: true, shiftKey: true }), "Ctrl+Shift+/")
  assert.equal(binding(command("palette"), preset), "Alt+K")
  assert.equal(binding(command("palette"), { ...preset, desktop: true }), "Ctrl+Shift+P")
})

test("Reject duplicate, reserved and invalid shortcut imports", () => {
  const parse = (overrides) => parseProfile(JSON.stringify({ ...preset, overrides }))
  assert.throws(() => parse({ new: "Alt+K" }), /Command Palette/)
  assert.throws(() => parse({ new: "Ctrl+W" }), /Reserved/)
  assert.throws(() => parse({ fake: "Alt+U" }), /Invalid/)
  assert.equal(binding(command("new"), parse({ new: "Alt+U" })), "Alt+U")
  assert.equal(binding(command("new"), parse({ new: "" })), "")
})
