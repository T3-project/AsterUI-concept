import type { Route } from "./ai/routing"
import type { Turn, Session } from "./chat/sessions"
import type { Prompt } from "./PromptComposer"
import type { Workspace } from "./fileTree"
import type { Reply } from "./chat/replies"
import { replyText } from "./chat/search.ts"

export const modes = ["Ask", "Plan", "Edit"]
export const models = ["Gemini 4 Hydrogen", "OpenAI · GPT", "Anthropic · Claude", "Local · Qwen"]
export const permissions = ["Ask before edits", "Read only", "Allow draft edits"]
export const efforts = ["Medium", "Low", "High"]
export const toolGroups = [
  ["Files", "Browser", "Terminal"],
  ["Overview", "Tasks", "Changes", "Artifacts", "Compare"],
  ["Sources", "Context", "Memory"],
] as const
export const tools = toolGroups.flat()
export type Tool = (typeof tools)[number]
export type FilePanel = "Reviews" | "Source Control"
export type Destination = Tool | FilePanel
export function isFilePanel(name: string): name is FilePanel {
  return name === "Reviews" || name === "Source Control"
}

// Older projects could store side panels as top-level tabs. Keep the Files
// position if it already exists, and only reopen Files for an active panel.
export function restoreToolTabs(saved: Destination[], active: Destination) {
  const tabs = saved.filter((name): name is Tool => !isFilePanel(name))
  if (isFilePanel(active) && !tabs.includes("Files")) tabs.push("Files")
  return tabs
}

export function closeToolTabs(tabs: Tool[], active: Tool, closing: Tool[], history: Tool[]) {
  const remaining = tabs.filter(name => !closing.includes(name))
  const removed = tabs.filter(name => closing.includes(name))
  // Reopen the previously active tab first after closing a group.
  const recent = removed.includes(active) ? [active, ...removed.filter(name => name !== active)] : removed
  return {
    remaining,
    active: remaining.includes(active) ? active : remaining[Math.max(0, tabs.indexOf(active) - 1)],
    history: [...new Set([...recent, ...history])],
  }
}

export type Region={x:number;y:number;width:number;height:number}
export type Source = {
  region?:Region;url?:string;viewport?:number
  kind: string; name: string; text: string; id?: string; index?: number
  path?: string; line?: number; column?: number; endLine?: number; endColumn?: number
  tabId?: number; live?: boolean; pinned?: boolean; missing?:boolean
}
export type Options = {
  mode: string
  model: string
  permission: string
  effort: string
  agent: string
  environment: string
}
export const defaultOptions: Options = {
  mode: modes[0],
  model: models[0],
  permission: permissions[0],
  effort: efforts[0],
  agent: "Aster",
  environment: "This Computer",
}
export type Note = { line: number; text: string; sent?: boolean; resolved?: boolean }
export type Patch = {
  path: string
  line: number
  before?: string
  after: string
  notes: Note[]
  state: "pending" | "accepted" | "rejected" | "committed"
  commit?: string
}
export function addedLine(p:Patch){
  return p.after.split("\n",p.line)[p.line-1]??""
}
export type Work = {
  route?: Route
  id: string
  phase: "running" | "queued" | "paused" | "plan" | "permission" | "review" | "stopped" | "done"
  due: number
  steps: { name: string; done: boolean }[]
  snapshot?: Workspace
  patches?: Patch[]
  automation?: string
  dismissed?: boolean
  chart?: number[]
  author?: string
  answer?: string
  command?: string
  artifact?: string
  steering?: string[]
  selection?: number
  alternatives?: { model: string; agent: string; reply: Reply; answer?: string }[]
}
export const busy = (t: Turn) => ["running", "paused", "queued"].includes(t.work?.phase ?? "")
export const pending = (t: Turn) =>
  (t.work?.phase === "paused" && !!t.work.route?.wait) ||
  ["plan", "permission", "review"].includes(t.work?.phase ?? "") ||
  !!t.work?.patches?.some((p) => p.notes.some((n) => n.sent && !n.resolved)) ||
  (t.work?.phase === "done" && !!t.work.automation && !t.work.dismissed)

export function startTurn(
  prompt: Prompt,
  reply: Reply,
  workspace: Workspace,
  queue = false,
  automation?: string,
): Turn {
  const { mode, effort } = prompt.options ?? defaultOptions
  const edit = mode === "Edit" || mode === "Plan"
  const work: Work = {
    id: crypto.randomUUID(),
    author: prompt.options?.agent,
    command: mode==="Ask" && (prompt.sources?.some(s=>s.kind==="Terminal") || /\b(terminal|shell|command|cli)\b|lệnh/iu.test(prompt.text))
      ? /\bpwd\b|directory|thư mục hiện/iu.test(prompt.text) ? "pwd" : "ls" : undefined,
    phase: queue ? "queued" : "running",
    due: Date.now() + (effort === "High" ? 6500 : effort === "Low" ? 2000 : 4000),
    steps: [
      `Inspect ${workspace.active || "project context"}`,
      edit ? "Prepare a draft" : "Summarize findings",
      edit ? "Review the changes" : "Return response",
    ].map((name) => ({ name, done: false })),
    snapshot: edit ? workspace : undefined,
    automation,
  }
  return { prompt, reply, work }
}

// Propose a patch against immutable local text. Accept is the only path to
// the editor. Never execute generated text or overwrite a changed buffer.
export function suggest(turn: Turn, workspace: Workspace): Turn {
  const work = turn.work!
  const reason = [turn.prompt.text || turn.prompt.attachment, ...(work.steering ?? [])]
    .join(" · ")
    .replace(/\s+/g, " ")
    .slice(0, 220)
  const targets =
    turn.prompt.sources?.flatMap((s) =>
      s.kind === "File" || s.kind === "Selection" || s.kind === "Diff"
        ? [s.path ?? s.name]
        : s.kind === "Folder"
          ? workspace.files.filter((f) => f.name.startsWith(s.name + "/")).map((f) => f.name)
          : [],
    ) ?? []
  const files = workspace.files.filter((f) =>
    targets.length ? targets.includes(f.name) : f.name === workspace.active,
  )
  const patches: Patch[] = (files.length ? files : [{ name: "notes.md", text: undefined }]).map(
    ({ name, text }) => {
      const prefix = /\.(py|sh|yaml|yml|toml)$/.test(name) ? "#" : /\.md$/.test(name) ? "-" : "//"
      const addition = /\.css$/.test(name)
        ? "/* " + reason.replaceAll("*/", "") + " */"
        : /\.html?$/.test(name)
          ? "<!-- " + reason.replaceAll("--", "") + " -->"
          : prefix + " " + reason
      const selected = turn.prompt.sources?.find(src=>src.path===name && src.line)
      const lines=text?.split("\n")??[]
      const at=selected?.line && selected.line<=lines.length ? selected.line-1 : undefined
      const start = at!==undefined ? lines.slice(0,at).map(line=>line+"\n").join("") : text ? text.replace(/\n?$/, "\n") : ""
      return {
        path: name,
        before: text,
        after: start + addition + "\n" + (at!==undefined ? lines.slice(at).join("\n") : ""),
        line: start.split("\n").length,
        notes: [],
        state: "pending",
      }
    },
  )
  return {
    ...turn,
    work: {
      ...work,
      snapshot: workspace,
      phase: "review",
      patches,
      answer: `Draft ready for review · ${patches.length} file(s). Nothing has been applied yet.`,
      steps: work.steps.map((s, i) => ({ ...s, done: i < 2 })),
    },
  }
}

export function finish(turn: Turn): Turn {
  const work = turn.work!
  const { mode, permission } = turn.prompt.options ?? defaultOptions
  if (mode === "Edit" && permission === permissions[2]) return suggest(turn, work.snapshot!)
  const phase = mode === "Plan" ? "plan" : mode === "Edit" && permission !== "Read only" ? "permission" : "done"
  const source=turn.prompt.sources?.find(src=>["Diff","File","Selection"].includes(src.kind))
  const target = source?.path || source?.name || work.snapshot?.active || "notes.md"
  const terminal=turn.prompt.sources?.find(src=>src.kind==="Terminal")?.text.trimEnd()
  const answer =
    phase === "plan"
      ? "Plan ready. Approve the steps to prepare a local draft."
      : phase === "permission"
        ? "Allow a proposed edit to " + target + "?"
        : mode === "Edit"
          ? "Read only. Choose another permission level to prepare edits."
          : work.automation
            ? "Automation finished · " + turn.prompt.text
            : (terminal?.endsWith("File not found") || terminal?.endsWith("Không tìm thấy tệp"))
              ? "The scratch terminal could not find that file. List the workspace and use its exact relative path with cat."
            : (terminal?.endsWith("Unknown command. Try help.") || terminal?.endsWith("Lệnh không xác định. Thử help."))
              ? "This demo terminal only supports help, ls, cat, echo, pwd and clear. Use ls to check the workspace."
            : turn.prompt.text.startsWith("/review")
              ? "Review complete. Check the changed lines and outstanding comments in Reviews."
              : turn.prompt.text.startsWith("/explain")
                ? "Explanation · " +
                  (turn.prompt.sources?.map((s) => s.name).join(", ") || "Current conversation")
                : undefined
  return {
    ...turn,
    work: {
      ...work,
      answer,
      phase,
      steps: work.steps.map((s, i) => ({ ...s, done: phase === "done" || i === 0 })),
    },
  }
}

export function advance(turns: Turn[], now: number) {
  let next = turns.map((t) => (t.work?.phase === "running" && (!t.work.route || t.work.route.active) && t.work.due <= now ? finish(t) : t))
  if (!next.some((t) => ["running", "paused"].includes(t.work?.phase ?? ""))) {
    // Select the highest waiting priority without reordering conversation history.
    const i = next.reduce((first,t,i) => {
      if(t.work?.phase !== "queued") return first
      return first < 0 || (t.work.route?.priority ?? 0) > (next[first].work?.route?.priority ?? 0) ? i : first
    }, -1)
    if (i >= 0)
      next = next.map((t, j) => (j === i ? { ...t, work: { ...t.work!, phase: "running", due: now + 4000 } } : t))
  }
  return next.some((t, i) => t !== turns[i]) ? next : turns
}

export function applyPatch(workspace: Workspace, patch: Patch): Workspace | null {
  const file = workspace.files.find((f) => f.name === patch.path)
  if (file?.text !== patch.before || patch.state !== "pending" || workspace.folders.includes(patch.path))
    return null
  const edited = { name: patch.path, text: patch.after }
  return {
    ...workspace,
    active: patch.path,
    files: file ? workspace.files.map((f) => (f === file ? edited : f)) : [...workspace.files, edited],
  }
}

export function activity(sessions: Session[]) {
  return sessions.flatMap((session) =>
    session.turns.flatMap((turn, index) =>
      turn.work
        ? [
            {
              session,
              turn,
              index,
              work: turn.work,
              agent: turn.work.author ?? turn.prompt.options?.agent ?? "Aster",
            },
          ]
        : [],
    ),
  )
}
export type Activity = ReturnType<typeof activity>[number]
export type Memory = { instructions: string; conventions: string }
export type ContextState = { excluded: string[]; summary?: string; through?: number }
export function inspect(turns: Turn[], memory: Memory, state: ContextState, sources: Source[]) {
  const parts = [
    { id: "system", name: "System", text: "Aster · local prototype. Never run commands or call a provider." },
    {
      id: "memory",
      name: "Project instructions",
      text: [memory.instructions, memory.conventions].join("\n").trim(),
    },
    { id: "summary", name: "Summary", text: state.summary ?? "" },
    ...turns.flatMap((t, i) =>
      i < (state.through ?? 0)
        ? []
        : [
            {
              id: "turn" + i,
              name: "Message " + (i + 1),
              text:
                t.prompt.text +
                " " +
                t.prompt.attachment +
                " " +
                (busy(t) ? "" : (t.work?.answer ?? replyText(t.reply))),
            },
            ...(t.prompt.sources ?? []).map((s, j) => ({
              id: i + "." + j,
              name: s.kind + " · " + s.name,
              text: s.text,
            })),
            ...(t.work?.patches ?? []).map((p) => ({
              id: i + "." + p.path,
              name: "Result · " + p.path,
              text: p.after,
            })),
          ],
    ),
    ...sources.map((s, i) => ({ id: "draft" + i, name: s.kind + " · " + s.name, text: s.text })),
  ]
    .filter((p) => p.text)
    .map((p) => ({ ...p, included: !state.excluded.includes(p.id), tokens: Math.ceil(p.text.length / 4) }))
  return { parts, tokens: parts.reduce((n, p) => n + (p.included ? p.tokens : 0), 0) }
}
