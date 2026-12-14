import { useState } from "react"
import { FolderPlus } from "lucide-react"
import type { Projects } from "./useProjects"

export function ProjectDialog({ projects, onCreated }: { projects: Projects; onCreated: () => void }) {
  const [draft, setDraft] = useState("")
  const name = draft.trim()
  const duplicate = ["No Project", ...projects.names].some(item => item.toLowerCase() === name.toLowerCase())
  return (
    <dialog className="project-dialog" ref={projects.dialog} aria-label="New Project" onClose={() => setDraft("")}>
      <form onSubmit={event => {
        event.preventDefault()
        if (!name || duplicate) return
        projects.create(name)
        onCreated()
        projects.dialog.current?.close()
      }}>
        <h2><FolderPlus size={18} /> New Project</h2>
        <label>Project name
          <input autoFocus required maxLength={80} value={draft} onChange={e => setDraft(e.target.value)} />
        </label>
        {duplicate && <small role="alert">This name is already in use.</small>}
        <footer>
          <button type="button" onClick={() => projects.dialog.current?.close()}>Cancel</button>
          <button type="submit" disabled={!name || duplicate}>Create</button>
        </footer>
      </form>
    </dialog>
  )
}
