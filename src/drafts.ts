import { saveAs } from "./projectFolders"
import {
  closeTab,
  keepTabs,
  setReading,
  placeTabs,
  emptyWorkspace,
  initialTabs,
  openTab,
  projectPrefix,
  reconcileTabs,
  type FileTabs,
  type Project,
} from "./projectModel"
import { read, useStored } from "./storage"
import { useCallback, useState } from "react"

import { ancestors, type Workspace, type Draft } from "./fileTree"
export type { Draft } from "./fileTree"

const key = "aster.editor.v1"
const example: Draft = {
  name: "scratch.ts",
  text: `// Motion demo
const duration = 256

function ease(t: number) {
  return 1 - (1 - t) ** 3
}

function progress(
  elapsed: number
) {
  const t = elapsed / duration
  return ease(Math.min(t, 1))
}

const frames = [
  0, 64, 128, 192, 256
]

for (const ms of frames) {
  console.log(progress(ms))
}
`,
}

function loadWorkspace(): Workspace {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) ?? "null")
    if (
      Array.isArray(data?.files) &&
      data.files.every((f: Draft) => typeof f.name === "string" && typeof f.text === "string") &&
      (data.files.length === 0 || data.files.some((f: Draft) => f.name === data.active))
    ) {
      return { ...data, folders: data.folders ?? [] }
    }
  } catch {
    /* Storage can be disabled in private browsing. */
  }
  return { files: [example], folders: [], active: example.name }
}

export function downloadFile(file: Draft) {
  const url = URL.createObjectURL(new Blob([file.text], { type: "text/plain;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function useDrafts(project: Project, session: string) {
  const [base] = useState(loadWorkspace)
  const prefix = projectPrefix(project)
  const [workspace, setWorkspace, memoryOnly] = useStored<Workspace>(
    prefix + "workspace",
    project.kind === "default" ? base : emptyWorkspace(),
    project.legacy && "aster.workspace." + project.legacy,
  )
  const { files } = workspace
  const last = project.legacy ? read("aster.file." + session + "." + project.legacy, "") : ""
  const [tabs, setTabs] = useStored<FileTabs>(
    prefix + "files",
    initialTabs(files.some((f) => f.name === last) ? last : workspace.active),
  )
  const { active } = tabs
  const file = files.find((f) => f.name === active)
  const reading = !!tabs.readers?.includes(active)
  const reference = files.find((f) => f.name === tabs.reference)
  function setReader(on: boolean) {
    setTabs((old) => setReading(old, old.active, on))
  }
  function pin(path?: string) {
    setTabs((old) => ({ ...old, reference: path }))
  }
  const [selected, select] = useState(active)
  const [folders, setFolders] = useStored(prefix + "expanded", ["", ...ancestors(active)])
  const expanded = new Set(folders)
  function expand(next: Set<string> | ((old: Set<string>) => Set<string>)) {
    setFolders((old) => [...(typeof next === "function" ? next(new Set(old)) : next)])
  }
  const [jump, setJump] = useState<{ name: string; line: number; column: number; endLine?: number; endColumn?: number } | null>(null)
  const [scope, setScope] = useState(project.id)
  if (scope !== project.id) {
    setScope(project.id)
    select(active)
    setJump(null)
  }

  const edit = useCallback(
    (name: string, text: string) => {
      setWorkspace((old) => ({
        ...old,
        files: old.files.map((f) => (f.name === name ? { name, text } : f)),
      }))
    },
    [setWorkspace],
  )

  function reveal(path: string) {
    select(path)
    expand((old) => new Set(["", ...old, ...ancestors(path)]))
  }

  function open(name: string, line?: number, column = 1,endLine?:number,endColumn?:number) {
    if (!files.some((f) => f.name === name)) return
    setTabs(openTab(line ? setReading(tabs, name, false) : tabs, name))
    reveal(name)
    setJump(line ? { name, line, column,endLine,endColumn } : null)
  }

  function close(path: string) {
    const next = closeTab(tabs, path)
    setTabs(next)
    if (active === path) {
      setJump(null)
      reveal(next.active)
    }
  }

  function keep(paths: string[], path: string) {
    setTabs(keepTabs(tabs, paths, path))
    setJump(null)
    reveal(path)
  }

  function place(paths: string[], index?: number, next = workspace) {
    if (!paths.length || !paths.every((path) => next.files.some((item) => item.name === path))) return
    if (next !== workspace) setWorkspace(next)
    setTabs(placeTabs(tabs, paths, index))
    reveal(paths[0])
    setJump(null)
  }

  function replace(next: Workspace, path: string, move?: { from: string; to: string }) {
    const updated = reconcileTabs(tabs, next, move)
    setTabs(updated)
    setWorkspace({ ...next, active: updated.active })
    setJump(null)
    reveal(path === next.active ? updated.active : path)
  }

  return {
    workspace: { ...workspace, active },
    file,
    files,
    edit,
    open,
    close,
    tabs,
    replace,
    memoryOnly,
    jump,
    selected,
    select,
    expanded,
    expand,
    reveal,
    reading,
    setReader,
    reference,
    pin,
    place,
    keep,
    article: reading && /\.(md|markdown|txt)$/i.test(active),
    location: project.location,
    save: () => file && saveAs(project.id, file, downloadFile),
  }
}

export type DraftController = ReturnType<typeof useDrafts>
