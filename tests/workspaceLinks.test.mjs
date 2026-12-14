import test from "node:test"
import assert from "node:assert/strict"
import { makeSession, moveProjectSessions, readSessions, saveSession } from "../src/chat/sessions.ts"
import { conversations, projectPrefix } from "../src/projectModel.ts"
import { advance, applyPatch, defaultOptions, startTurn, suggest } from "../src/work.ts"
import {
  alternatives,
  automaticSource,
  copyWorkspace,
  differences,
  mentionedFiles,
  mergeFiles,
  refreshSource,
  snapshot,
  sourceIdentity,
  workspaceProject,
} from "../src/workspaceLinks.ts"

const file = (name, text) => ({ name, text })
const files = [file("src/a.ts", "one\ntwo\nthree"), file("b.ts", "second")]
const tree = { active: "b.ts", files, folders: ["src"] }
const selection = {
  kind: "Selection",
  name: "src/a.ts:2-3",
  path: "src/a.ts",
  text: "old",
  line: 2,
  column: 2,
  endLine: 3,
  endColumn: 3,
  live: true,
  pinned: true,
}
const reply = { seed: 71, blocks: ["markdown", "chart", "code"] }
const prompt = {
  text: "Refactor",
  attachment: "",
  sources: [selection],
  options: { ...defaultOptions, mode: "Edit" },
}

function storage(limit = Infinity) {
  const map = new Map()
  return {
    get length() {
      return map.size
    },
    key: (i) => [...map.keys()][i],
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      if (map.size >= limit) throw Error("quota")
      map.set(k, v)
    },
    removeItem: (k) => map.delete(k),
  }
}

test("Capture a live range at send time and retain the last snapshot if the file disappears", () => {
  const current = refreshSource(selection, tree, [])
  assert.equal(current.text, "wo\nth")
  const frozen = snapshot(current)
  assert(!("live" in frozen || "pinned" in frozen || "missing" in frozen))
  const empty = { ...tree, files: [] }
  assert.equal(refreshSource(frozen, empty, []), frozen)
  assert.equal(refreshSource(current, empty, []).missing, true)
  assert.equal(selection.text, "old")
})

test("Live terminal references survive renames and separate browser annotations stay distinct", () => {
  const original = { kind: "Terminal", tabId: 2, name: "Terminal 2", text: "", live: true }
  const current = refreshSource(original, tree, [
    { ...original, tabId: 3 },
    { ...original, name: "Build", text: "done" },
  ])
  assert.equal(current.name, "Build")
  assert.equal(current.text, "done")
  const mark = { kind: "Browser comment", name: "one", tabId: 2 }
  assert.notEqual(sourceIdentity(mark), sourceIdentity({ ...mark, name: "two" }))
})

test("Link exact file paths, line ranges and columns without matching a basename in another folder", () => {
  const refs = mentionedFiles("src/a.ts#L2-L3, foo/b.ts", tree)
  assert.equal(refs.length, 1)
  assert.equal(refs[0].line, 2)
  assert.equal(refs[0].endLine, 3)
  assert.equal(mentionedFiles("b.ts:12:7", tree)[0].column, 7)
  assert.equal(mentionedFiles("src/a.ts:1-2", tree)[0].endLine, 2)
})

test("An inline proposal targets the selected line, preserves surrounding code and refuses stale edits", () => {
  const turn = suggest(startTurn(prompt, reply, tree), tree)
  const patch = turn.work.patches[0]
  assert.equal(patch.path, "src/a.ts")
  assert.equal(patch.line, 2)
  assert.equal(patch.after, "one\n// Refactor\ntwo\nthree")
  const result = applyPatch(tree, patch)
  assert.equal(result.files[0].text, patch.after)
  assert.equal(applyPatch(result, patch), null)
  assert.equal(tree.files[0].text, "one\ntwo\nthree")
})

test("Terminal feedback creates a suggestion without mutating terminal history", () => {
  const source = { kind: "Terminal", tabId: 1, name: "Build", text: "$ cat x\nFile not found" }
  const job = startTurn({ text: "Explain this", attachment: "", sources: [source] }, reply, tree)
  const [finished] = advance([job], Infinity)
  assert.equal(finished.work.command, "ls")
  assert.match(finished.work.answer, /relative path/)
  assert.equal(source.text, "$ cat x\nFile not found")
})

test("Chat branches survive reload and comparisons only offer workspaces in this project", () => {
  const db = storage()
  const child = makeSession("c", [{ prompt, reply }])
  child.workspaceId = crypto.randomUUID()
  saveSession(db, child)
  const { sessions } = readSessions(db)
  assert.equal(sessions[0].workspaceId, child.workspaceId)
  assert.equal(alternatives(sessions, "Conversations").size, 1)
  assert.equal(alternatives(sessions, "Other").size, 0)
  assert.deepEqual([...alternatives(sessions, "Conversations", child.workspaceId).keys()], [""])
})

test("Workspace copies isolate nested edits, tab state, checkpoints and low-quota failures", () => {
  const db = storage()
  const base = projectPrefix(conversations)
  db.setItem(base + "files", '{"active":"b.ts"}')
  db.setItem(base + "terminal.tabs", "[]")
  assert(copyWorkspace(db, conversations, conversations, "a", tree))
  const view = workspaceProject(conversations, "a")
  assert(!view.legacy)
  const key = projectPrefix(view)
  assert.equal(db.getItem(key + "files"), db.getItem(base + "files"))
  const next = { ...tree, files: [files[0]] }
  assert(copyWorkspace(db, conversations, view, "b", next, true))
  const nested = projectPrefix(workspaceProject(conversations, "b"))
  assert.deepEqual(JSON.parse(db.getItem(nested + "workspace")), next)
  assert.deepEqual(JSON.parse(db.getItem(key + "workspace")), tree)
  assert.equal(db.getItem(nested + "files"), null)
  assert.equal(db.getItem(nested + "terminal.tabs"), "[]")
  const low = storage(2)
  low.setItem(base + "files", "{}")
  assert.equal(copyWorkspace(low, conversations, conversations, "x", tree), false)
  assert.equal(low.length, 1)
})

test("Apply only checked file changes and reject folder collisions", () => {
  const other = { ...tree, files: [file("src/a.ts", "changed"), file("lib/new.ts", "added")] }
  assert.deepEqual(
    differences(tree, other).map((d) => d.name),
    ["b.ts", "lib/new.ts", "src/a.ts"],
  )
  const next = mergeFiles(tree, other, ["lib/new.ts", "b.ts"])
  assert.deepEqual(next.files, [files[0], other.files[1]])
  assert.deepEqual(next.folders, ["src", "lib"])
  assert.equal(next.active, "src/a.ts")
  assert.equal(mergeFiles(tree, { ...other, files: [file("src", "conflict")] }, ["src"]), null)
})

test("Renaming a project keeps isolated workspaces while removal returns sessions to Conversations", () => {
  const thread = makeSession("isolated", [{ prompt: { ...prompt, project: "Test" }, reply }])
  thread.workspaceId = crypto.randomUUID()
  const renamed = moveProjectSessions([thread], "Test", "Renamed")
  assert.equal(renamed[0].workspaceId, thread.workspaceId)
  const moved = moveProjectSessions(renamed, "Renamed", conversations.name)
  assert.equal(moved[0].workspaceId, undefined)
  assert.equal(moved[0].turns[0].prompt.project, conversations.name)
})

test("Automatic context caps file text and retains the most recent terminal output", () => {
  const text = "start" + "x".repeat(6000) + "end"
  const recent = automaticSource({ kind: "Terminal", name: "test", text })
  const first = automaticSource({ kind: "File", name: "test", text })
  assert.equal(recent.text.length, 6000)
  assert.equal(first.text.length, 6000)
  assert(recent.text.endsWith("end"))
  assert(first.text.startsWith("start"))
})
