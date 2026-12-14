import test from "node:test"
import assert from "node:assert/strict"
import { searchSessions } from "../src/chat/search.ts"

const sessions = [{ id: "1", title: "Đề án Aster", turns: [
  { prompt: { text: "Kế hoạch", attachment: "" }, reply: { seed: 1, blocks: ["markdown", "code"] } },
  { prompt: { text: "Nội dung triển khai", attachment: "sample.csv" }, reply: { seed: 0, blocks: ["code"] } },
] }]

test("session search matches renamed titles, prompts, attachments and actual reply variants", () => {
  assert.equal(searchSessions(sessions, "DE AN")[0].id, "1")
  for (const query of ["noi dung", "SAMPLE.csv", "python"]) {
    assert.deepEqual(searchSessions(sessions, query).map(r => r.index), [1])
  }
  assert.equal(searchSessions(sessions, "javascript")[0].index, 0)
  assert.deepEqual(searchSessions(sessions, "no match"), [])
  assert.equal(searchSessions(sessions, "").length, 1)
})
