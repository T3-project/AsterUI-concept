import assert from "node:assert/strict"
import test from "node:test"
import { moveProjectSessions, sessionsByProject, withoutSession, forkSession, makeSession, readSessions, saveSession } from "../src/chat/sessions.ts"

function memoryStorage() {
  const data = new Map()
  return {
    get length() { return data.size },
    key: index => [...data.keys()][index],
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  }
}

function turn(text, attachment = "") {
  return { prompt: { text, attachment }, reply: { seed: 123, blocks: ["markdown", "chart", "citation"] } }
}

test("saved sessions retain prompts, attachments, replies and the most recent activity", () => {
  const storage = memoryStorage()
  const first = makeSession("a", [turn("Hôm nay\n  có gì?")], 1)
  const second = makeSession("b", [turn("", "code.ts")], 2)
  saveSession(storage, first)
  saveSession(storage, second)
  assert.deepEqual(readSessions(storage), { activeId: "b", sessions: [second, first] })
  assert.equal(first.title, "Hôm nay có gì?")
  assert.equal(second.title, "code.ts")

  const continued = makeSession("a", [...first.turns, turn("Thêm chi tiết")], 3)
  saveSession(storage, continued)
  assert.deepEqual(readSessions(storage), { activeId: "a", sessions: [continued, second] })
  assert.equal(continued.title, first.title)
})

test("regenerating a reply replaces its original block data without duplicating the chat", () => {
  const storage = memoryStorage()
  const original = turn("Xin chào")
  saveSession(storage, makeSession("a", [original]))
  const changed = { ...original, reply: { seed: 5678, blocks: ["markdown", "code", "tool"] } }
  saveSession(storage, makeSession("a", [changed]))
  const { sessions } = readSessions(storage)
  assert.equal(sessions.length, 1)
  assert.deepEqual(sessions[0].turns, [changed])
})

test("unreadable records and unrelated data don't hide valid history", () => {
  const storage = memoryStorage()
  const valid = makeSession("a", [turn("Xin chào")])
  saveSession(storage, valid)
  storage.setItem("aster.chat.v1.session.b", "{")
  storage.setItem("aster.chat.v1.session.c", JSON.stringify({
    updatedAt: 10,
    turns: [{ ...turn("bad"), reply: { seed: 1, blocks: ["unknown"] } }],
  }))
  storage.setItem("aster.editor.v1", JSON.stringify(valid))
  assert.deepEqual(readSessions(storage).sessions, [valid])
})

test("fork titles use the selected prompt and only migrate old generated names", () => {
  const storage = memoryStorage()
  const parent = makeSession("a", [turn("one"), turn("two\nlines"), turn("", "code.ts")])
  const child = forkSession(parent, 1, 1)
  assert.equal(child.title, "two lines")
  assert.equal(forkSession(parent, 2, 2).title, "code.ts")
  saveSession(storage, { ...child, title: "Fork 1 · two lines" })
  assert.deepEqual(readSessions(storage).sessions, [child])
  const renamed = { ...child, title: "Fork 1 · Custom name" }
  saveSession(storage, renamed)
  assert.deepEqual(readSessions(storage).sessions, [renamed])
})

test("nested forks restore the selected history independently of their source", () => {
  const storage = memoryStorage()
  const parent = makeSession("a", [turn("one"), turn("two"), turn("three")])
  const child = forkSession(parent, 1, 1)
  assert.deepEqual(child.turns, parent.turns.slice(0, 2))
  assert.notEqual(child.id, parent.id)
  const continued = makeSession(child.id, [...child.turns, turn("alternate")], 42, child.branch)
  const nested = forkSession(continued, 0, 1)
  for (const session of [parent, continued, nested]) saveSession(storage, session)
  const { sessions, activeId } = readSessions(storage)
  assert.equal(activeId, nested.id)
  assert.equal(sessions.length, 3)
  assert.equal(sessions.find(s => s.id === child.id).branch.parentId, parent.id)
  assert.equal(sessions.find(s => s.id === nested.id).branch.parentId, child.id)
  assert.deepEqual(sessions.find(s => s.id === nested.id).turns, [turn("one")])
  assert.equal(parent.turns[2].prompt.text, "three")
})

test("rename preserves selection and deletion promotes children without losing their turns", () => {
  const storage = memoryStorage()
  const root = makeSession("root", [turn("one")])
  const child = forkSession(root, 0, 1)
  const leaf = forkSession(child, 0, 1)
  for (const session of [root, child, leaf]) saveSession(storage, session)
  saveSession(storage, { ...root, title: "Renamed" }, false)
  const { activeId, sessions } = readSessions(storage)
  assert.equal(activeId, leaf.id)
  assert.equal(sessions.find(s => s.id === root.id).title, "Renamed")
  const remaining = withoutSession(sessions, child.id)
  assert.equal(remaining.length, 2)
  assert.equal(remaining.find(s => s.id === leaf.id).branch.parentId, root.id)
  const [last] = withoutSession(remaining, root.id)
  assert.equal(last.branch, undefined)
  assert.deepEqual(last.turns, leaf.turns)
})

test("project chats and nested forks stay out of Conversations after reload", () => {
  const storage = memoryStorage()
  const first = turn("Project topic")
  first.prompt.project = "Rocket"
  const parent = makeSession("rocket", [first, turn("more")])
  const child = forkSession(parent, 1, 1)
  const leaf = forkSession(child, 0, 1)
  const plain = makeSession("plain", [turn("General")])
  for (const session of [plain, parent, child, leaf]) saveSession(storage, session)
  const { groups, conversations } = sessionsByProject(readSessions(storage).sessions, ["Rocket", "Other"])
  assert.deepEqual(conversations, [plain])
  assert.deepEqual(groups.get("Other"), [])
  assert.deepEqual(new Set(groups.get("Rocket").map(s => s.id)), new Set([parent.id, child.id, leaf.id]))
})

test("renaming and removing a project preserves chat history and fork relationships", () => {
  const first = turn("Hello")
  first.prompt.project = "Old"
  const parent = makeSession("root", [first])
  const child = forkSession(parent, 0, 1)
  const ordinary = makeSession("other", [turn("Independent")])
  const renamed = moveProjectSessions([parent, child, ordinary], "Old", "New")
  assert.equal(sessionsByProject(renamed, ["New"]).groups.get("New").length, 2)
  assert.equal(renamed[2], ordinary)
  const storage = memoryStorage()
  for (const chat of moveProjectSessions(renamed, "New")) saveSession(storage, chat)
  const chats = readSessions(storage).sessions
  assert.equal(sessionsByProject(chats, ["New"]).conversations.length, 3)
  assert.equal(chats.find(c => c.id === child.id).branch.parentId, parent.id)
  assert.equal(chats.find(c => c.id === parent.id).turns[0].prompt.text, "Hello")
})
