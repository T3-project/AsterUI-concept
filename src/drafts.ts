import { useStored } from "./storage"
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
    if (Array.isArray(data?.files) &&
        data.files.every((f: Draft) => typeof f.name === "string" && typeof f.text === "string") &&
        (data.files.length === 0 || data.files.some((f: Draft) => f.name === data.active))) {
      return { ...data, folders: data.folders ?? [] }
    }
  } catch { /* Storage can be disabled in private browsing. */ }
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

export function useDrafts(project: string, session: string) {
  const [base] = useState(loadWorkspace)
  const [workspace, setWorkspace, memoryOnly] = useStored<Workspace>("aster.workspace."+project,
    project === "No Project" ? base : { files: [example], folders: [], active: example.name })
  const [last, selectFile] = useStored("aster.file."+session+"."+project, "")
  const { files } = workspace
  const active = files.some(f=>f.name===last) ? last : workspace.active
  const file = files.find(f => f.name === active)
  const [selected, select] = useState(active)
  const [expanded, expand] = useState(() => new Set(["", ...ancestors(active)]))
  const [jump, setJump] = useState<{ name: string; line: number; column: number } | null>(null)
  const [scope, setScope] = useState(session+project)
  if (scope !== session+project) {
    setScope(session+project)
    select(active)
    expand(new Set(["", ...ancestors(active)]))
    setJump(null)
  }

  const edit = useCallback((name: string, text: string) => {
    setWorkspace(old => ({
      ...old, files: old.files.map(f => f.name === name ? { name, text } : f),
    }))
  }, [setWorkspace])

  function reveal(path: string) {
    select(path)
    expand(old => new Set(["", ...old, ...ancestors(path)]))
  }

  function open(name: string, line?: number, column = 1) {
    selectFile(name)
    reveal(name)
    setJump(line ? { name, line, column } : null)
  }

  function replace(next: Workspace, path: string) {
    selectFile(next.active)
    setWorkspace(next)
    setJump(null)
    reveal(path)
  }

  return {
    workspace: { ...workspace, active }, file, files, edit, open, replace, memoryOnly, jump,
    selected, select, expanded, expand, reveal,
  }
}

export type DraftController = ReturnType<typeof useDrafts>
