import assert from "node:assert/strict"
import test from "node:test"
import { createReplySampler } from "../src/chat/replies.ts"

const formats = [
  "markdown", "code", "table", "chart", "media", "diagram",
  "tool", "artifact", "interactive", "citation", "progress", "error",
]

test("the first seven replies cover all formats without starting with an error", () => {
  for (const value of [0, 0.24, 0.25, 0.5, 0.999999]) {
    const sample = createReplySampler(() => value)
    const replies = Array.from({ length: 7 }, () => sample())
    assert.ok(!replies[0].blocks.includes("error"))
    assert.deepEqual(new Set(replies.flatMap(reply => reply.blocks)), new Set(formats))
  }
})

test("new draws mix three or four distinct blocks and preserve earlier replies", () => {
  let seed = 12
  const sample = createReplySampler(() => (seed = seed * 16807 % 2147483647) / 2147483647)
  const first = sample()
  const snapshot = structuredClone(first)
  const sizes = new Set()
  let previous = first
  for (let i = 0; i < 100; i++) {
    const next = sample()
    const { blocks } = next
    sizes.add(blocks.length)
    assert.equal(blocks[0], "markdown")
    assert.equal(new Set(blocks).size, blocks.length)
    assert.ok(blocks.every(kind => formats.includes(kind)))
    assert.notDeepEqual(blocks, previous.blocks)
    previous = next
  }
  assert.deepEqual(sizes, new Set([3, 4]))
  assert.deepEqual(first, snapshot)
})
