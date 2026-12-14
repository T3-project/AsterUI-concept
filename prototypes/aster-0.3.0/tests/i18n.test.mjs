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
  assert.equal(tr("New Session"), "Hội thoại mới")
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
  assert.equal(tr("New Session"), "New Conversation")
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

test("Conversation terminology is consistent across display labels", () => {
  const labels = [
    ["Runs in this session ·","Runs in this conversation ·","Lượt chạy trong hội thoại này ·"],
    ["New Session ·","New Conversation ·","Hội thoại mới ·"],
    ["New Session","New Conversation","Hội thoại mới"],
    ["New session","New conversation","Hội thoại mới"],
    ["No changes in this session.","No changes in this conversation.","Hội thoại này chưa có thay đổi."],
    ["No edits to review in this session.","No edits to review in this conversation.","Hội thoại này chưa có chỉnh sửa cần đánh giá."],
    ["· Shared by sessions in this project. Saved locally.","· Shared by conversations in this project. Saved locally.","· Dùng chung giữa các hội thoại trong dự án này. Lưu cục bộ."],
    ["Search Session","Search Conversation","Tìm hội thoại"],
    ["Previous Session","Previous Conversation","Hội thoại trước"],
    ["Next Session","Next Conversation","Hội thoại tiếp theo"],
    ["Session","Conversation","Hội thoại"],
    ["Restoring files replaces the current workspace’s local files, including later edits. Restoring chat opens a separate session and keeps the original history.","Restoring files replaces the current workspace’s local files, including later edits. Restoring chat opens a separate conversation and keeps the original history.","Khôi phục tệp sẽ thay thế các tệp cục bộ, kể cả những thay đổi về sau. Khôi phục hội thoại sẽ mở hội thoại mới và giữ lại lịch sử gốc."],
  ]
  for (const [language, column] of [["Tiếng Việt", 2], ["English", 1]]) {
    setLanguage(language)
    for (const label of labels) assert.equal(tr(label[0]), label[column], label[0])
    assert.equal(tr("New Session · Alt+N"), labels[2][column] + " · Alt+N")
  }
  assert(matchesLabel("conversation", "New Session"))
  assert(matchesLabel("session", "New Session"))
  setLanguage("Tiếng Việt")
  assert(matchesLabel("hoi thoai", "New Session"))
})
