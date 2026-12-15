export type Scope =
  | "Global"
  | "Chat"
  | "Prompt"
  | "Map"
  | "Explorer"
  | "Editor"
  | "Browser"
  | "Terminal"
  | "Review"
export type Profile = { preset: "Aster" | "VS Code"; desktop: boolean; overrides: Record<string, string> }
export const preset: Profile = { preset: "Aster", desktop: false, overrides: {} }
export type Binding = { id: string; title: string; web: string; desktop: string; scope: Scope }

function cmd(id: string, title: string, web = "", desktop = web, scope: Scope = "Global"): Binding {
  return { id, title, web, desktop, scope }
}
export const commands = [
  cmd("palette", "Command Palette", "Alt+K", "Ctrl+Shift+P"),
  cmd("search", "Search Conversation", "Alt+S", "Ctrl+K"),
  cmd("new", "New Conversation", "Alt+N", "Ctrl+N"),
  cmd("open", "Quick Open File", "Alt+P", "Ctrl+P"),
  cmd("settings", "Settings", "Ctrl+,"),
  cmd("keys", "Keyboard Shortcuts", "Ctrl+Shift+/"),
  cmd("sidebar", "Toggle Sidebar", "Alt+[", "Ctrl+B"),
  cmd("right", "Toggle Workspace", "Alt+]", "Ctrl+Alt+B"),
  cmd("expand", "Maximize / Restore Workspace", "Alt+M", "Ctrl+Shift+M"),
  cmd("prompt", "Focus Prompt", "Alt+I", "Ctrl+L"),
  cmd("terminal", "Toggle Terminal", "Ctrl+`"),
  cmd("pending", "Next Pending Action", "Alt+J"),
  cmd("openProject", "Open Project"),
  cmd("newProject", "New Project", "", "Ctrl+Shift+N"),
  cmd("prevSession", "Previous Conversation", "Alt+ArrowUp"),
  cmd("nextSession", "Next Conversation", "Alt+ArrowDown"),
  cmd("explorer", "Toggle Explorer", "", "Ctrl+Shift+E"),
  cmd("Files", "Focus Editor", "", "Ctrl+1"),
  cmd("Browser", "Open Browser", "", "Ctrl+2"),
  cmd("Terminal", "Open Terminal", "", "Ctrl+3"),
  cmd("nextTab", "Next Tool", "Ctrl+Shift+.", "Ctrl+Tab"),
  cmd("prevTab", "Previous Tool", "Ctrl+Shift+,", "Ctrl+Shift+Tab"),
  cmd("close", "Close Tool", "", "Ctrl+W"),
  cmd("add", "New Tool Tab", "", "Ctrl+T"),
  cmd("focus", "Chat Focus Mode", "", "Ctrl+Shift+Z"),
  cmd("reset", "Reset Layout", "", "Ctrl+Alt+0"),
  cmd("mode", "Cycle Ask / Plan / Edit", "Shift+Tab", undefined, "Prompt"),
  cmd("model", "Select Model"),
  cmd("permission", "Choose Permissions"),
  cmd("attach", "Attach File", "", "Ctrl+Shift+U", "Chat"),
  cmd("historyUp", "Previous Prompt", "Ctrl+ArrowUp", undefined, "Prompt"),
  cmd("historyDown", "Next Prompt", "Ctrl+ArrowDown", undefined, "Prompt"),
  cmd("edit", "Edit Last Prompt", "ArrowUp", undefined, "Prompt"),
  cmd("copy", "Copy Last Reply", "", "Ctrl+Shift+C", "Chat"),
  cmd("fork", "Fork at Message", "F", undefined, "Map"),
  cmd("bookmark", "Bookmark Message", "B", undefined, "Map"),
  cmd("back", "Previous Message", "[", undefined, "Chat"),
  cmd("forward", "Next Message", "]", undefined, "Chat"),
  cmd("bookmarks", "Search Bookmarks"),
  cmd("compact", "Compact Conversation"),
  cmd("save", "Save File", "Ctrl+S", undefined, "Editor"),
  cmd("gotoLine", "Go to Line or Column", "Ctrl+G", undefined, "Editor"),
  cmd("toggleWrap", "Toggle Word Wrap", "Alt+Z", undefined, "Editor"),
  cmd("toggleReader", "Toggle Reading Mode"),
  cmd("sideView", "Toggle Side View"),
  cmd("find", "Find in File", "Ctrl+F", undefined, "Editor"),
  cmd("projectSearch", "Search Project", "Ctrl+Shift+F"),
  cmd("file", "New File", "A", undefined, "Explorer"),
  cmd("folder", "New Folder", "Shift+A", undefined, "Explorer"),
  cmd("rename", "Rename File", "F2", undefined, "Explorer"),
  cmd("code", "Send Selection to Prompt", "Ctrl+Shift+L", undefined, "Editor"),
  cmd("Changes", "Changes · Diff", "Ctrl+Alt+D"),
  cmd("Reviews", "Reviews", "Ctrl+Alt+R"),
  cmd("Source Control", "Source Control", "", "Ctrl+Shift+G"),
  cmd("nextChange", "Next Change", "F7", undefined, "Review"),
  cmd("prevChange", "Previous Change", "Shift+F7", undefined, "Review"),
  cmd("submit", "Submit Review", "Ctrl+Enter", undefined, "Review"),
  cmd("reload", "Reload Preview", "", "Ctrl+R", "Browser"),
  cmd("address", "Focus Address", "", "Ctrl+L", "Browser"),
  cmd("comment", "Comment on Element", "", "Ctrl+Shift+D", "Browser"),
  cmd("clear", "Clear Terminal", "", "Ctrl+L", "Terminal"),
  cmd("interrupt", "Interrupt Terminal", "Ctrl+C", undefined, "Terminal"),
  cmd("output", "Send Output to Prompt"),
  cmd("resources", "AI Resources"),
  cmd("agents", "Agents", "Ctrl+Alt+A"),
  cmd("inbox", "Agent Inbox"),
  cmd("automations", "Automations", "", "Ctrl+Alt+T"),
  cmd("plugins", "Plugins", "Ctrl+Alt+P"),
  cmd("notifications", "Notifications", "Ctrl+Alt+N"),
  cmd("Overview", "Overview", "Ctrl+Alt+O"),
  cmd("Context", "Context Inspector", "Ctrl+Alt+C"),
  cmd("Tasks", "Tasks", "Ctrl+Alt+K"),
  cmd("Sources", "Sources"),
  cmd("Memory", "Project Memory"),
  cmd("Artifacts", "Artifact Library"),
  cmd("Compare", "Compare Responses"),
  cmd("rail", "Toggle Icon Sidebar"),
]
export const builtins = [
  ["Send prompt", "Enter"],
  ["New line", "Shift+Enter"],
  ["Close menu / Stop", "Escape"],
  ["Add context", "@"],
  ["Prompt actions", "/"],
  ["Navigate map", "↑ ↓ Home End"],
  ["Resize divider", "← →"],
  ["Browser zoom", "Ctrl + / − / 0"],
]
export function binding(c: Binding, p: Profile) {
  if (Object.hasOwn(p.overrides, c.id)) return p.overrides[c.id]
  if (p.preset === "VS Code") {
    const common: Record<string, string> = {
      palette: "F1",
      sidebar: "Ctrl+B",
      explorer: "Ctrl+Shift+E",
      right: "Ctrl+J",
      open: p.desktop ? "Ctrl+P" : "Alt+P",
    }
    if (common[c.id]) return common[c.id]
  }
  return p.desktop ? c.desktop : c.web
}
const punctuation: Record<string, string> = {
  Comma: ",",
  Period: ".",
  Slash: "/",
  BracketLeft: "[",
  BracketRight: "]",
  Backquote: "`",
  Minus: "-",
  Equal: "=",
}
export function combination(
  e: Pick<KeyboardEvent, "key" | "code" | "ctrlKey" | "shiftKey" | "altKey" | "metaKey">,
) {
  if (["Ctrl", "Control", "Shift", "Alt", "Meta", "AltGraph", "Dead", "Process", "Unidentified"].includes(e.key))
    return ""
  const key = punctuation[e.code] ?? (e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key)
  return [e.ctrlKey || e.metaKey ? "Ctrl" : "", e.altKey ? "Alt" : "", e.shiftKey ? "Shift" : "", key]
    .filter(Boolean)
    .join("+")
}
export function conflict(c: Binding, key: string, p: Profile) {
  if (!key) return ""
  if (
    !/^(Ctrl\+)?(Alt\+)?(Shift\+)?([A-Z0-9,./;=[\]\x60\x27\\-]|Arrow(Up|Down|Left|Right)|F([1-9]|1[0-9]|2[0-4])|Space|Tab|Backspace|Delete|Insert|PageUp|PageDown|Enter|Home|End|Escape)$/.test(
      key,
    )
  )
    return "Invalid key combination"
  if (
    [
      "Escape",
      "Enter",
      "Tab",
      "Shift+Enter",
      "Ctrl+0",
      "Ctrl+-",
      "Ctrl+=",
      "Ctrl+V",
      "Ctrl+X",
      "Ctrl+Z",
    ].includes(key)
  )
    return "Reserved for navigation or text editing"
  if (
    !p.desktop &&
    [
      "Ctrl+W",
      "Ctrl+N",
      "Ctrl+Shift+N",
      "Ctrl+T",
      "Ctrl+L",
      "Ctrl+R",
      "Ctrl+P",
      "Ctrl+Tab",
      "Ctrl+Shift+Tab",
      "Ctrl+Shift+U",
      "Ctrl+Alt+T",
    ].includes(key)
  )
    return "Reserved by browser or OS"
  if (c.scope === "Global" && !/(Ctrl|Alt)\+|^F\d+$/.test(key))
    return "Global commands need a modifier or function key"
  const other = commands.find(
    (o) =>
      o.id !== c.id &&
      binding(o, p) === key &&
      (o.scope === c.scope || o.scope === "Global" || c.scope === "Global") &&
      !(
        key === "Ctrl+L" &&
        [c.id, o.id].includes("prompt") &&
        [c.id, o.id].some((id) => ["address", "clear"].includes(id))
      ),
  )
  return other ? "In use by " + other.title : ""
}
export function parseProfile(text: string): Profile {
  const p = JSON.parse(text)
  if (
    !p ||
    !["Aster", "VS Code"].includes(p.preset) ||
    typeof p.desktop !== "boolean" ||
    !p.overrides ||
    typeof p.overrides !== "object" ||
    Array.isArray(p.overrides)
  )
    throw Error("Invalid shortcut profile")
  for (const [id, key] of Object.entries(p.overrides)) {
    const c = commands.find((x) => x.id === id)
    if (!c || typeof key !== "string" || key.length > 48) throw Error("Invalid shortcut")
    const reason = conflict(c, key, p)
    if (reason) throw Error(reason)
  }
  return p
}
