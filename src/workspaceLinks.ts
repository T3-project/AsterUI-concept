import type { Workspace } from "./fileTree"
import { ancestors } from "./fileTree.ts"
import type { Session } from "./chat/sessions"
import type { Source } from "./work"
import { conversations, projectPrefix, type Project } from "./projectModel.ts"

export const linkModes = ["Independent", "Linked", "Follow Agent"] as const
export type LinkMode = (typeof linkModes)[number]

export function workspaceProject(project: Project, id?: string): Project {
  if (!id) return project
  return { ...project, id: project.id + ".branch." + id, legacy: undefined }
}

export function alternatives(sessions: Session[], project: string, current?: string) {
  const choices = new Map<string, string>()
  if (current) choices.set("", "Shared workspace")
  for (const session of sessions) {
    const id = session.workspaceId
    if (!id || id === current || choices.has(id)) continue
    if ((session.turns[0].prompt.project ?? conversations.name) === project)
      choices.set(id, session.title + " · " + id.slice(0, 6))
  }
  return choices
}

// The copy has its own files and UI state. Roll it back if browser storage fills up.
export function copyWorkspace(
  storage: Storage,
  base: Project,
  from: Project,
  id: string,
  workspace: Workspace,
  resetFiles = false,
) {
  const target = projectPrefix(workspaceProject(base, id))
  const created: string[] = []
  try {
    for (const part of [
      "workspace",
      "files",
      "expanded",
      "tools",
      "tool",
      "fileTool",
      "browser.tabs",
      "browser.current",
      "browser.counter",
      "terminal.tabs",
      "terminal.current",
      "terminal.counter",
      "linkMode",
    ]) {
      if (resetFiles && (part === "files" || part === "expanded")) continue
      const value =
        part === "workspace" ? JSON.stringify(workspace) : storage.getItem(projectPrefix(from) + part)
      if (value === null) continue
      storage.setItem(target + part, value)
      created.push(target + part)
    }
    return true
  } catch {
    for (const key of created) storage.removeItem(key)
    return false
  }
}

export function differences(current: Workspace, incoming: Workspace) {
  const before = new Map(current.files.map((f) => [f.name, f.text]))
  const after = new Map(incoming.files.map((f) => [f.name, f.text]))
  return [...new Set([...before.keys(), ...after.keys()])]
    .sort()
    .filter((name) => before.get(name) !== after.get(name))
    .map((name) => ({ name, before: before.get(name), after: after.get(name) }))
}

export function mergeFiles(current: Workspace, incoming: Workspace, selected: string[]) {
  const keep = current.files.filter((f) => !selected.includes(f.name))
  const files = [...keep, ...incoming.files.filter((f) => selected.includes(f.name))]
  const folders = new Set(current.folders)
  for (const f of files) for (const dir of ancestors(f.name)) folders.add(dir)
  if (files.some((f) => folders.has(f.name))) return null
  return {
    files,
    folders: [...folders],
    active: files.some((f) => f.name === current.active) ? current.active : (files[0]?.name ?? ""),
  }
}

export const sourceMime = "application/x-aster-context"
export const explorerMime = "application/x-aster-path"
export const snippetMime = "application/x-aster-snippet"

export function sourcePath(src: Source) {
  return src.path ?? (src.kind === "Selection" ? src.name.replace(/:\d+-\d+$/, "") : src.name)
}

export function sourceIdentity(src: Source) {
  return JSON.stringify([
    src.kind,
    src.tabId ?? src.name,
    src.kind === "Browser comment" ? src.name : undefined,
    src.id,
    src.index,
    src.line,
    src.column,
    src.endLine,
    src.endColumn,
  ])
}

export function refreshSource(src: Source, workspace: Workspace, tabs: Source[]): Source {
  if (!src.live) return src
  if (src.kind === "File" || src.kind === "Selection") {
    const file = workspace.files.find((f) => f.name === sourcePath(src))
    if (!file) return { ...src, missing: true }
    let text = file.text
    if (src.line) {
      const lines = text.split(/\r?\n/).slice(src.line - 1, src.endLine ?? src.line)
      if (!lines.length) return { ...src, missing: true }
      if (src.endColumn) lines[lines.length - 1] = lines.at(-1)!.slice(0, src.endColumn - 1)
      lines[0] = lines[0].slice((src.column ?? 1) - 1)
      text = lines.join("\n")
    }
    return { ...src, text, missing: false }
  }
  const tab = tabs.find((item) => sourceIdentity(item) === sourceIdentity(src))
  return tab ? { ...src, ...tab, missing: false } : { ...src, missing: true }
}

// Count the same excerpt in Context that will be stored in the message.
export function automaticSource(src: Source): Source {
  const text = src.kind === "Terminal" ? src.text.slice(-6000) : src.text.slice(0, 6000)
  return { ...src, text, live: true }
}

export function snapshot(src: Source): Source {
  const { live: _live, pinned: _pinned, missing: _missing, ...data } = src
  return data
}

export function mentionedFiles(text: string, workspace: Workspace): Source[] {
  const result: Source[] = []
  for (const file of workspace.files) {
    if (!text.includes(file.name)) continue
    const path = file.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const match = new RegExp(
      "(?:^|[^\\w./-])" + path + "(?:(?::|#L)(\\d+)(?:(?:-|–)L?(\\d+)|:(\\d+))?)?(?![\\w/-])",
      "u",
    ).exec(text)
    if (!match) continue
    const line = Number(match[1]) || undefined
    const endLine = Number(match[2]) || undefined
    result.push({
      kind: "File",
      path: file.name,
      name: file.name + (line ? ":" + line + (endLine ? "-" + endLine : "") : ""),
      line,
      endLine,
      column: Number(match[3]) || 1,
      text: file.text,
    })
  }
  return result
}
