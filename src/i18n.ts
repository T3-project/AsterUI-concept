import editorMessages from "./monaco.vi.json" with { type: "json" }
import english from "./en.json" with { type: "json" }
import vietnamese from "./vi.json" with { type: "json" }

export const languages = ["Tiếng Việt", "English"] as const
export type Language = (typeof languages)[number]
export const settingsKey = "aster.settings.v1"
function initialLanguage(): Language {
  try {
    if (
      typeof window !== "undefined" &&
      JSON.parse(localStorage.getItem(settingsKey) ?? "{}").language === "English"
    )
      return "English"
  } catch {
    /* Use Vietnamese when browser storage is unavailable. */
  }
  return "Tiếng Việt"
}

let current = initialLanguage()
export function locale() {
  return current === "English" ? "en-US" : "vi-VN"
}

export function setLanguage(language: Language) {
  current = language
  const code = locale().slice(0, 2)
  if (typeof document !== "undefined") document.documentElement.lang = code
  // Monaco 0.58 looks up numeric message IDs when its lazy modules load.
  // Missing entries fall back to the editor's built-in English strings.
  const host = globalThis as typeof globalThis & {
    _VSCODE_NLS_MESSAGES?: Record<number, string>
    _VSCODE_NLS_LANGUAGE?: string
  }
  host._VSCODE_NLS_LANGUAGE = code
  host._VSCODE_NLS_MESSAGES = code === "vi" ? editorMessages : undefined
}

function lookup(dict: Record<string, string>, value: string) {
  return Object.hasOwn(dict, value) ? dict[value] : undefined
}

// Translate display labels only. Commands, persisted IDs and option values stay stable.
export function tr(value: string): string
export function tr(value: string | undefined): string | undefined
export function tr(value: string | undefined) {
  if (!value) return value
  const dict = current === "English" ? english : vietnamese
  const exact = lookup(dict, value)
  if (exact) return exact
  if (current !== "English") {
    if (/^Applied \d+ file/.test(value))
      return value
        .replace("Applied", "Đã áp dụng")
        .replace("file(s) to this workspace.", "tệp vào không gian làm việc này.")
    if (/^\d+ text files/.test(value))
      return value
        .replace("text files ·", vietnamese["text files ·"])
        .replace(
          "items skipped. Edits stay in this browser until you save a file.",
          vietnamese["items skipped. Edits stay in this browser until you save a file."],
        )
    if (value.endsWith(" open")) return value.replace(" open", " chưa xử lý")
    if (value.endsWith(" tokens")) return value.replace(" tokens", " token")
    if (value.endsWith(" active")) return value.replace(" active", " đang chạy")
    if (value.startsWith("Allow a proposed edit to "))
      return "Cho phép đề xuất chỉnh sửa " + value.slice("Allow a proposed edit to ".length)
    if (value.startsWith("Draft ready for review · "))
      return value
        .replace("Draft ready for review ·", vietnamese["Draft ready for review ·"])
        .replace(
          "file(s). Nothing has been applied yet.",
          vietnamese["file(s). Nothing has been applied yet."],
        )
    if (value.startsWith("Review complete · "))
      return value
        .replace("Review complete ·", vietnamese["Review complete ·"])
        .replace("accepted.", vietnamese["accepted."])
    if (value.startsWith("Automation finished · "))
      return value.replace("Automation finished ·", vietnamese["Automation finished ·"])
    if (value.startsWith("Explanation · "))
      return value
        .replace("Explanation ·", vietnamese["Explanation ·"])
        .replace("Current conversation", vietnamese["Current conversation"])
    if (value.endsWith(" pending")) return value.replace(" pending", " đang chờ")
    if (value.endsWith(" unsupported files"))
      return value.replace("Skipped", "Đã bỏ qua").replace("unsupported files", "tệp không được hỗ trợ")
    if (value.endsWith(" unsupported items"))
      return value.replace("Skipped", "Đã bỏ qua").replace("unsupported items", "mục không được hỗ trợ")
  }
  const parts = value.split(" · ")
  if (parts.length > 1) return parts.map((x) => lookup(dict, x) ?? x).join(" · ")
  if (current === "English") return value
  for (const prefix of [
    "Reopen",
    "Close",
    "Open",
    "Remove",
    "Reveal",
    "Read",
    "Edit",
    "Record",
    "Clear",
    "Reset",
    "Include",
    "Install",
    "Every",
    "Exit",
    "Inspect",
    "Terminal",
    "Message",
    "Result",
    "Preview",
    "Region",
    "In use by",
    "Review",
    "Comment on line",
    "Reveal message #",
    "Options for",
    "Forks of",
    "Expand",
    "Collapse",
    "Browser /",
    "Shared workspace",
  ]) {
    if (value.startsWith(prefix + " ") || (prefix.endsWith("#") && value.startsWith(prefix))) {
      const tail = value.slice(prefix.length).trimStart()
      return (lookup(dict, prefix) ?? prefix) + " " + (lookup(dict, tail) ?? tail)
    }
  }
  return value
}

export const projectLabel = (name: string) => (name === "Conversations" ? tr(name) : name)
export const tabLabel = (name: string) => (/^(Terminal|Preview) \d+$/.test(name) ? tr(name) : name)

export function matchesLabel(query: string, ...labels: string[]) {
  const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("đ", "d")
  return fold(labels.flatMap((label) => [label, tr(label)]).join(" ")).includes(fold(query.trim()))
}
