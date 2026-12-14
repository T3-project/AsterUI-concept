import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { addEntry, availableName } from "./fileTree"
import { readProject } from "./projectModel"
import type { DraftController } from "./drafts"

export const fileDragType = "application/x-aster-file"
export const tabDragType = "application/x-aster-tab"

export function isFileDrag(data: DataTransfer) {
  return data.types.includes(fileDragType) || data.types.includes("Files")
}

// Both drop targets mount with a project key. Never apply an async read to
// another project, or replace edits made while the browser was reading.
export function useFileDrop(drafts: DraftController) {
  const current = useRef<DraftController | null>(drafts)
  const [notice, show] = useState("")
  useLayoutEffect(() => {
    current.current = drafts
    return () => {
      current.current = null
    }
  }, [drafts])
  useEffect(() => {
    if (!notice) return
    const id = setTimeout(() => show(""), 3200)
    return () => clearTimeout(id)
  }, [notice])

  async function drop(data: DataTransfer, index?: number, side = false) {
    const path = data.getData(fileDragType)
    if (path) {
      if (!drafts.files.some((f) => f.name === path)) return
      if (side && drafts.file) drafts.pin(path)
      else drafts.place([path], index)
      return
    }
    try {
      const result = await readProject(Array.from(data.files, (file) => ({ path: file.name, file })))
      const controller = current.current
      if (!controller) return
      let tree = controller.workspace
      const names: string[] = []
      for (const file of result.workspace.files) {
        const name = availableName(tree, file.name)
        tree = addEntry(tree, name, false, file.text)
        names.push(name)
      }
      if (!names.length) return show("Drop text files up to 1 MB each")
      if (side && controller.file) {
        const active = controller.file.name
        controller.replace({ ...tree, active }, active)
        controller.pin(names[0])
      } else controller.place(names, index, tree)
      if (result.skipped) show("Skipped " + result.skipped + " unsupported items")
    } catch {
      show("Could not open these files")
    }
  }
  return { drop, notice }
}
