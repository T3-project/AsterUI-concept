import assert from "node:assert/strict"
import test from "node:test"
import { sampleResult } from "../src/ai/pluginLab.ts"

test("A sample requires an installation and a matching project grant", () => {
  const grant = { installation: "first", access: "allow" }
  assert.equal(sampleResult("Runtime", false, undefined, grant), undefined)
  assert.equal(sampleResult("Runtime", false, "first", undefined), undefined)
  assert.equal(sampleResult("Runtime", false, "reinstalled", grant), undefined)
  assert.match(sampleResult("Runtime", false, "first", grant), /Average 34 s.*2\/5/)
})

test("One-time approval does not change the grant or override a block", () => {
  const grant = { installation: "demo", access: "ask" }
  assert.equal(sampleResult("MCP", false, "demo", grant), undefined)
  assert.match(sampleResult("MCP", false, "demo", grant, true), /#42/)
  assert.equal(sampleResult("MCP", false, "demo", grant), undefined)
  assert.equal(sampleResult("MCP", false, "demo", { ...grant, access: "deny" }, true), undefined)
})

test("The local sample actions return small localized snapshots", () => {
  const grant = { installation: "demo", access: "allow" }
  for (const kind of ["Runtime", "MCP", "Skill", "Editor"]) {
    const vi = sampleResult(kind, true, "demo", grant)
    const en = sampleResult(kind, false, "demo", grant)
    assert.notEqual(vi, en)
    for (const sample of [vi, en]) assert.ok(sample.length && sample.length <= 400)
  }
})
