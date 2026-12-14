import test from "node:test"
import assert from "node:assert/strict"
import { commands, builtins } from "../src/commands.ts"
import { tools, modes, permissions, efforts } from "../src/work.ts"
import { tr, locale, matchesLabel, setLanguage, projectLabel, tabLabel } from "../src/i18n.ts"

test("All shortcuts, tools, modes and permissions have Vietnamese display labels", () => {
  setLanguage("Tiếng Việt")
  for (const label of [
    ...commands.flatMap((command) => [command.title, command.scope]),
    ...builtins.map(([name]) => name),
    ...tools,
    ...modes,
    ...permissions,
    ...efforts,
  ]) {
    assert.notEqual(tr(label), label, label)
  }
  assert.equal(locale(), "vi-VN")
  assert.equal(tr("New Session"), "Phiên mới")
  assert.equal(tr("Ẩn thanh bên"), "Ẩn thanh bên")
  assert.equal(globalThis._VSCODE_NLS_MESSAGES[1026], "Tìm")
})

test("Language switching keeps internal names and user defined titles intact", () => {
  setLanguage("Tiếng Việt")
  assert.equal(projectLabel("Conversations"), "Hội thoại")
  assert.equal(projectLabel("Files"), "Files")
  assert.equal(tabLabel("Review"), "Review")
  assert.equal(tabLabel("Terminal 1"), "Dòng lệnh 1")
  assert.equal(tr("Allow a proposed edit to src/file.ts?"), "Cho phép đề xuất chỉnh sửa src/file.ts?")
  assert.equal(
    tr("Draft ready for review · 2 file(s). Nothing has been applied yet."),
    "Bản nháp chờ duyệt · 2 tệp. Chưa áp dụng thay đổi nào.",
  )
  setLanguage("English")
  assert.equal(locale(), "en-US")
  assert.equal(tr("New Session"), "New Session")
  assert.equal(tr("Ẩn thanh bên"), "Hide sidebar")
  assert.equal(globalThis._VSCODE_NLS_MESSAGES, undefined)
  setLanguage("Tiếng Việt")
})

test("Localized search supports Vietnamese with and without accents and original English labels", () => {
  setLanguage("Tiếng Việt")
  assert(matchesLabel("phím tắt", "Keyboard Shortcuts"))
  assert(matchesLabel("PHIM TAT", "Keyboard Shortcuts"))
  assert(matchesLabel("DONG LENH", "Terminal"))
  assert(matchesLabel("keyboard", "Keyboard Shortcuts"))
})
