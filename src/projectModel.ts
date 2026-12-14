import { ancestors, type Workspace } from "./fileTree.ts"

export type Project = {
  id: string
  name: string
  location: string
  kind: "default" | "browser" | "folder" | "snapshot"
  legacy?: string
  skipped?: number
}

export const conversations = {
  id: "default",
  name: "Conversations",
  location: "~/Documents/Aster",
  kind: "default",
  legacy: "No Project",
} satisfies Project

export function browserProject(name: string, legacy = false): Project {
  return {
    id: crypto.randomUUID(),
    name,
    location: "Browser / " + name,
    kind: "browser",
    ...(legacy ? { legacy: name } : {}),
  }
}

export function projectFor(name: string | undefined, projects: readonly Project[]) {
  return projects.find((project) => project.name === name) ?? conversations
}

export function projectPrefix(project: Project) {
  return "aster.project." + project.id + "."
}

export async function createFolder(parent: FileSystemDirectoryHandle, name: string) {
  try {
    await parent.getDirectoryHandle(name)
  } catch (err) {
    if (err instanceof DOMException && err.name === "NotFoundError")
      return parent.getDirectoryHandle(name, { create: true })
    throw err
  }
  throw Error("This folder already exists. Use Open Project instead.")
}

export function projectNameError(name: string, names: string[]) {
  if (!name || name === "." || name === ".." || /[\\/:*?"<>|]/.test(name)) return "Enter a valid folder name."
  if (
    [conversations.name, conversations.legacy, ...names].some(
      (item) => item.toLowerCase() === name.toLowerCase(),
    )
  )
    return "This name is already in use."
  return ""
}

export const emptyWorkspace = (): Workspace => ({ files: [], folders: [], active: "" })

// The editor only handles text. Skip generated trees and local secret files
// before requesting any file contents from the browser.
const ignored = new Set([".git", ".svn", ".hg", "node_modules", ".venv", "dist", "target", ".next"])
const skip = (name: string) => ignored.has(name) || /^\.env($|\.)|\.(pem|p12|key)$/i.test(name)
type FolderItem = { path: string; file?: File; skipped?: boolean }

export async function* directoryItems(
  directory: FileSystemDirectoryHandle,
  base = "",
): AsyncGenerator<FolderItem> {
  for await (const entry of directory.values()) {
    const path = base + entry.name
    if (skip(entry.name)) yield { path, skipped: true }
    else if (entry.kind === "directory") {
      yield { path }
      yield* directoryItems(entry, path + "/")
    } else {
      try {
        yield { path, file: await entry.getFile() }
      } catch {
        yield { path, skipped: true }
      }
    }
  }
}

export async function readProject(items: AsyncIterable<FolderItem> | Iterable<FolderItem>) {
  const workspace = emptyWorkspace()
  const folders = new Set<string>()
  let skipped = 0
  for await (const { path, file, skipped: omit } of items) {
    if (omit || path.split("/").some((part) => !part || part === ".." || part === "." || skip(part))) {
      skipped++
      continue
    }
    if (file) {
      if (file.size > 1024 * 1024 || /^(image|audio|video|font)\//.test(file.type)) {
        skipped++
        continue
      }
      try {
        const text = await file.text()
        if (text.includes("\0")) {
          skipped++
          continue
        }
        workspace.files.push({ name: path, text })
      } catch {
        skipped++
        continue
      }
    } else folders.add(path)
    for (const dir of ancestors(path)) folders.add(dir)
  }
  workspace.files.sort((a, b) => a.name.localeCompare(b.name))
  workspace.folders = [...folders].sort()
  workspace.active =
    workspace.files.find((f) => /^readme(\.md)?$/i.test(f.name))?.name ?? workspace.files[0]?.name ?? ""
  return { workspace, skipped }
}

export type FileTabs = {
  paths: string[]
  active: string
  readers?: string[]
  reference?: string
}

export function initialTabs(active: string): FileTabs {
  return { paths: active ? [active] : [], active }
}

export function openTab(tabs: FileTabs, path: string): FileTabs {
  return { ...tabs, paths: tabs.paths.includes(path) ? tabs.paths : [...tabs.paths, path], active: path }
}

export function setReading(tabs: FileTabs, path: string, on: boolean) {
  const readers = (tabs.readers ?? []).filter((p) => p !== path)
  if (on) readers.push(path)
  return { ...tabs, readers }
}

export function keepTabs(tabs: FileTabs, paths: string[], active: string): FileTabs {
  const result: FileTabs = { paths, active }
  const readers = tabs.readers?.filter((path) => paths.includes(path))
  if (readers?.length) result.readers = readers
  if (active && tabs.reference) result.reference = tabs.reference
  return result
}

export function closeTab(tabs: FileTabs, path: string): FileTabs {
  const paths = tabs.paths.filter((p) => p !== path)
  const i = tabs.paths.indexOf(path)
  return keepTabs(tabs, paths, tabs.active === path ? (paths[i] ?? paths[i - 1] ?? "") : tabs.active)
}

// Index refers to a gap in the original tab strip, before removing a dragged tab.
export function placeTabs(tabs: FileTabs, incoming: string[], index?: number): FileTabs {
  const added = [...new Set(incoming)]
  if (!added.length) return tabs
  if (index === undefined)
    return { ...tabs, paths: [...new Set([...tabs.paths, ...added])], active: added[0] }
  const other = (p: string) => !added.includes(p)
  const paths = [
    ...tabs.paths.slice(0, index).filter(other),
    ...added,
    ...tabs.paths.slice(index).filter(other),
  ]
  return { ...tabs, paths, active: added[0] }
}

// Keep open descendants in place on rename and choose an adjacent tab on delete.
export function reconcileTabs(
  tabs: FileTabs,
  next: Workspace,
  move?: { from: string; to: string },
): FileTabs {
  const names = new Set(next.files.map((f) => f.name))
  const map = (p: string) =>
    move && (p === move.from || p.startsWith(move.from + "/")) ? move.to + p.slice(move.from.length) : p
  let result = keepTabs({ ...tabs, readers: tabs.readers?.map(map) }, tabs.paths.map(map), map(tabs.active))
  if (tabs.reference) {
    const ref = map(tabs.reference)
    if (names.has(ref)) result.reference = ref
    else delete result.reference
  }
  const removedActive = result.active && !names.has(result.active)
  for (const path of result.paths) if (!names.has(path)) result = closeTab(result, path)
  if (!removedActive && next.active && names.has(next.active)) return openTab(result, next.active)
  return result
}
