import { forgetFolder } from "./projectFolders"
import { useEffect, useRef, useState } from "react"
import { browserProject, conversations, projectFor, projectPrefix, type Project } from "./projectModel"
import { read, useStored, write } from "./storage"
import type { Workspace } from "./fileTree"

const projectKey = "aster.projects.v2"

function load() {
  const saved = read<Project[] | null>(projectKey, null)
  if (Array.isArray(saved))
    return saved.filter((p) => p && typeof p.name === "string" && typeof p.id === "string")
  const legacy = read<string[]>("aster.projects.v1", [])
  return Array.isArray(legacy)
    ? legacy
        .filter((name) => typeof name === "string" && name.trim())
        .map((name) => browserProject(name, true))
    : []
}

export function useProjects(activeProject?: string) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [start] = useState(load)
  const [items, setItems, memoryOnly] = useStored(projectKey, start)
  const names = items.map((p) => p.name)
  const [selected, setSelected] = useState(() => {
    const id = readActive()
    const draft = read<{ project?: string }>("aster.draft." + id, {})
    const saved = read("aster.selectedProject", "")
    return projectFor(draft.project ?? saved, items).name
  })
  // Opening an existing chat also sets the destination of the next blank session.
  useEffect(() => {
    if (activeProject && activeProject !== selected) select(activeProject)
  }, [activeProject, selected])
  const [mode, setMode] = useState<"new" | "open">("new")
  function show(mode: "new" | "open") {
    setMode(mode)
    dialog.current?.showModal()
  }
  function select(name: string) {
    setSelected(name)
    write("aster.selectedProject", name)
  }
  function change(name: string, next?: string) {
    const current = projectFor(name, items)
    if (current === conversations) return
    if (next) {
      setItems(
        items.map((p) =>
          p === current
            ? { ...p, name: next, location: p.kind === "browser" ? "Browser / " + next : p.location }
            : p,
        ),
      )
    } else {
      forgetFolder(current.id)
      setItems(items.filter((p) => p !== current))
      try {
        for (const key of Object.keys(localStorage))
          if (key.startsWith(projectPrefix(current))) localStorage.removeItem(key)
      } catch {
        /* browser storage unavailable */
      }
    }
    if (selected === name) select(next ?? conversations.name)
  }

  function create(project: Project, workspace: Workspace) {
    const scope = projectPrefix(project)
    const updated = [project, ...items]
    if (!write(scope + "workspace", workspace) || !write(projectKey, updated)) {
      write(scope + "workspace", undefined)
      throw Error("Cannot save the project in this browser. Check storage or choose a smaller folder.")
    }
    write(scope + "tool", "Files")
    write(scope + "tools", ["Files"])
    write(scope + "layout.view", "split")
    setItems(updated)
    select(project.name)
  }
  return { names, items, selected, select, create, change, dialog, mode, show, memoryOnly }
}

function readActive() {
  try {
    return localStorage.getItem("aster.chat.v1.active")
  } catch {
    return null
  }
}
export type Projects = ReturnType<typeof useProjects>
