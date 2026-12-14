import assert from "node:assert/strict"
import test from "node:test"
import { addEntry, removeEntry, transfer } from "../src/fileTree.ts"
import {
  browserProject,
  closeTab,
  conversations,
  createFolder,
  directoryItems,
  emptyWorkspace,
  initialTabs,
  openTab,
  placeTabs,
  setReading,
  projectFor,
  projectNameError,
  projectPrefix,
  readProject,
  reconcileTabs,
} from "../src/projectModel.ts"

test("Conversations has a stable home and renamed projects retain their own workspace", () => {
  const app = browserProject("App")
  assert.equal(projectFor(undefined, [app]), conversations)
  assert.equal(projectFor("No Project", [app]), conversations)
  assert.equal(projectFor("Conversations", [app]).location, "~/Documents/Aster")
  assert.equal(projectFor("App", [app]), app)
  assert.notEqual(projectPrefix(app), projectPrefix(conversations))
  assert.equal(projectPrefix(app), projectPrefix({ ...app, name: "Renamed" }))
  assert.notEqual(projectPrefix(app), projectPrefix(browserProject("App")))
  for (const name of ["..", "a/b", "app", "Conversations", "."]) assert.ok(projectNameError(name, ["App"]))
  assert.equal(projectNameError("New Project", ["App"]), "")
})

test("Open Project imports nested text and empty folders, preserving paths and excluding generated trees", async () => {
  let reads = 0
  const file = (name, text) => ({
    kind: "file",
    name,
    async getFile() {
      reads++
      return new File([text], name)
    },
  })
  const dir = (name, ...children) => ({
    kind: "directory",
    name,
    async *values() {
      yield* children
    },
  })
  const root = dir(
    "project",
    dir("client", dir("src", file("a.ts", "export const a=2")), dir("empty")),
    dir("node_modules", file("ignore.js", "ignored")),
    file(".env", "sample"),
    file("README.md", "Test"),
    file("binary", "a\0b"),
    file("large", "a".repeat(1024 * 1024 + 1)),
  )
  const { workspace, skipped } = await readProject(directoryItems(root))
  assert.equal(reads, 4)
  assert.deepEqual(workspace.folders, ["client", "client/empty", "client/src"])
  assert.deepEqual(
    workspace.files.map((f) => f.name),
    ["client/src/a.ts", "README.md"],
  )
  assert.equal(workspace.active, "README.md")
  assert.equal(skipped, 4)
})

test("Directory input fallback reconstructs missing ancestors and rejects traversal", async () => {
  const file = new File(["export default {}"], "test.ts")
  const result = await readProject(
    ["a/b/test.ts", "../invalid.ts", "src/.git/test.ts"].map((path) => ({ path, file })),
  )
  assert.deepEqual(result.workspace.folders, ["a", "a/b"])
  assert.deepEqual(result.workspace.files, [{ name: "a/b/test.ts", text: "export default {}" }])
  assert.equal(result.skipped, 2)
})

test("Creating a project never reuses an existing directory or creates on access errors", async () => {
  const calls = []
  const parent = {
    async getDirectoryHandle(name, options) {
      if (options?.create) {
        calls.push(name)
        return { name }
      }
      if (name === "exists") return { name }
      throw new DOMException("unavailable", name === "locked" ? "NotAllowedError" : "NotFoundError")
    },
  }
  await assert.rejects(createFolder(parent, "exists"), /already exists/)
  await assert.rejects(createFolder(parent, "locked"), { name: "NotAllowedError" })
  assert.deepEqual(calls, [])
  assert.deepEqual(await createFolder(parent, "new"), { name: "new" })
  assert.deepEqual(calls, ["new"])
})

test("File tabs follow renames, keep ordering on reopen, and select a neighbor on close or deletion", () => {
  let tree = emptyWorkspace()
  let tabs = initialTabs("")
  for (const file of ["src/a.ts", "src/b.ts", "test.ts"]) {
    tree = addEntry(tree, file, false)
    tabs = reconcileTabs(tabs, tree)
  }
  tabs = openTab(tabs, "src/b.ts")
  assert.deepEqual(tabs.paths, ["src/a.ts", "src/b.ts", "test.ts"])
  tree = transfer({ ...tree, active: tabs.active }, "src", "lib")
  tabs = reconcileTabs(tabs, tree, { from: "src", to: "lib" })
  assert.deepEqual(tabs, { paths: ["lib/a.ts", "lib/b.ts", "test.ts"], active: "lib/b.ts" })
  tabs = reconcileTabs(tabs, removeEntry(tree, "lib/b.ts"))
  assert.deepEqual(tabs, { paths: ["lib/a.ts", "test.ts"], active: "test.ts" })
  tabs = closeTab(tabs, "test.ts")
  assert.equal(tabs.active, "lib/a.ts")
  assert.deepEqual(closeTab(tabs, "lib/a.ts"), initialTabs(""))
})

test("Dragging files inserts at the intended gap without duplicating existing tabs", () => {
  const tabs = placeTabs(initialTabs("a"), ["b", "c"])
  assert.deepEqual(placeTabs(tabs, ["a"], 3), { paths: ["b", "c", "a"], active: "a" })
  assert.deepEqual(placeTabs(tabs, ["c"], 0), { paths: ["c", "a", "b"], active: "c" })
  assert.deepEqual(placeTabs(tabs, ["d", "b", "d"], 1), { paths: ["a", "d", "b", "c"], active: "d" })
  assert.deepEqual(placeTabs(tabs, ["a"]), { paths: ["a", "b", "c"], active: "a" })
})

test("Reading preferences stay with the tab and the side view follows file moves and deletion", () => {
  const tree = addEntry(addEntry(emptyWorkspace(), "src/read.md", false), "src/code.ts", false)
  const reading = setReading(initialTabs("src/read.md"), "src/read.md", true)
  const tabs = { ...openTab(reading, "src/code.ts"), reference: "src/read.md" }
  const renamed = transfer(tree, "src", "lib")
  const next = reconcileTabs(tabs, renamed, { from: "src", to: "lib" })
  assert.deepEqual(next.readers, ["lib/read.md"])
  assert.equal(next.reference, "lib/read.md")
  assert.equal(next.active, "lib/code.ts")
  assert.deepEqual(reconcileTabs(next, removeEntry(renamed, "lib/read.md")), initialTabs("lib/code.ts"))
  assert.equal(closeTab(next, "lib/read.md").readers, undefined)
  assert.equal(closeTab(closeTab(next, "lib/read.md"), "lib/code.ts").reference, undefined)
})
