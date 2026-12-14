import assert from "node:assert/strict"
import test from "node:test"
import { addEntry, availableName, removeEntry, transfer } from "../src/fileTree.ts"

const empty = { files: [], folders: [], active: "" }
const tree = addEntry(addEntry(empty, "src/components/UI.tsx", false, "hello"), "src/empty", true)

test("nested files and empty folders survive a move", () => {
  const moved = transfer(tree, "src", "other/app")
  assert.equal(moved.active, "other/app/components/UI.tsx")
  assert.ok(moved.folders.includes("other/app/empty"))
  assert.ok(moved.folders.includes("other"))
  assert.equal(moved.files[0].text, "hello")
  assert.equal(tree.active, "src/components/UI.tsx")
})

test("duplicate, delete and recreate without reusing old contents", () => {
  const both = transfer(tree, "src", availableName(tree, "src"), true)
  assert.equal(both.files.length, 2)
  const rest = removeEntry(both, "src")
  assert.equal(rest.active, "src copy/components/UI.tsx")
  assert.ok(rest.folders.includes("src copy/empty"))
  const cleared = removeEntry(rest, "src copy")
  assert.deepEqual(cleared, empty)
  assert.equal(addEntry(cleared, tree.active, false).files[0].text, "")
})

test("invalid destinations and collisions never overwrite files", () => {
  assert.throws(() => addEntry(tree, "src/components", false))
  assert.throws(() => transfer(tree, "src", "src/nested"))
  assert.throws(() => transfer(tree, "src/empty", tree.active))
  assert.throws(() => addEntry(tree, tree.active + "/child", true))
  assert.throws(() => addEntry(tree, "../outside", false))
  assert.equal(availableName(tree, tree.active), "src/components/UI copy.tsx")
})
