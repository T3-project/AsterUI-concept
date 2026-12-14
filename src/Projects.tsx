import { tr } from "./i18n"
import { useRef, useState } from "react"
import { FolderOpen, FolderPlus, X } from "lucide-react"
import {
  browserProject,
  createFolder,
  directoryItems,
  emptyWorkspace,
  projectNameError,
  readProject,
} from "./projectModel"
import { directoryPicker, rememberFolder } from "./projectFolders"
import type { Projects } from "./useProjects"

type Import = Awaited<ReturnType<typeof readProject>>
type Folder = { name: string; handle?: FileSystemDirectoryHandle; data?: Import }

export function ProjectDialog({ projects, onCreated }: { projects: Projects; onCreated: () => void }) {
  const [draft, setDraft] = useState("")
  const [folder, setFolder] = useState<Folder>()
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const opening = projects.mode === "open"
  const title = opening ? "Open Project" : "New Project"
  const name = draft.trim()
  const invalid = projectNameError(name, projects.names)
  const disabled = !!invalid || busy || (opening && !folder?.data)
  const path = folder ? "…/" + folder.name + (opening ? "" : "/" + name) : "Browser storage"
  const close = () => projects.dialog.current?.close()

  function select(next?: Folder) {
    setFolder(next)
    if (opening) setDraft(next?.name ?? "")
    setError("")
  }

  async function pick() {
    if (!directoryPicker) return input.current?.click()
    setBusy(true)
    setError("")
    try {
      const handle = await directoryPicker({ mode: opening ? "read" : "readwrite", startIn: "documents" })
      const data = opening ? await readProject(directoryItems(handle)) : undefined
      select({ name: handle.name, handle, data })
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError"))
        setError("Could not access this folder. Check permissions or choose a different folder.")
    } finally {
      setBusy(false)
    }
  }

  async function importFiles(files: File[]) {
    if (!files.length) return
    setBusy(true)
    try {
      const data = await readProject(
        files.map((file) => ({
          file,
          path: file.webkitRelativePath.split("/").slice(1).join("/"),
        })),
      )
      select({ name: files[0].webkitRelativePath.split("/")[0], data })
    } catch {
      setError("Could not read this folder.")
    } finally {
      setBusy(false)
    }
  }

  async function submit() {
    if (disabled) return
    setBusy(true)
    setError("")
    try {
      const project = browserProject(name)
      let root: FileSystemDirectoryHandle | undefined
      if (folder) {
        root = !opening && folder.handle ? await createFolder(folder.handle, name) : folder.handle
        project.location = path
        project.kind = root ? "folder" : "snapshot"
        project.skipped = folder.data?.skipped
      }
      projects.create(project, folder?.data?.workspace ?? emptyWorkspace())
      if (root) rememberFolder(project.id, root)
      onCreated()
      close()
    } catch (err) {
      setError(
        err instanceof Error && !(err instanceof DOMException)
          ? err.message
          : "Cannot create this folder. Check write access.",
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      className="project-dialog"
      ref={projects.dialog}
      aria-label={tr(title)}
      onCancel={(event) => {
        if (busy) event.preventDefault()
      }}
      onClose={() => {
        select()
        setDraft("")
      }}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
      >
        <h2>
          {opening ? <FolderOpen size={18} /> : <FolderPlus size={18} />} {tr(title)}
        </h2>
        <label>
          {tr("Project name")}
          <input
            autoFocus
            required
            maxLength={80}
            placeholder={tr(opening ? "Choose a folder first" : "Project name")}
            value={draft}
            disabled={busy || (opening && !folder)}
            onChange={(e) => {
              setDraft(e.target.value)
              setError("")
            }}
          />
        </label>
        {name && invalid && <small role="alert">{tr(invalid)}</small>}
        <div className="folder-picker">
          <span>{tr(opening ? "Project folder" : "Save location")}</span>
          <div>
            <button
              type="button"
              onClick={pick}
              disabled={busy || (!directoryPicker && !opening)}
              title={folder ? path : undefined}
            >
              <FolderOpen size={15} />
              <span>
                {tr(folder ? path : opening ? "Choose folder…" : directoryPicker ? "Choose location…" : path)}
              </span>
            </button>
            {folder && (
              <button type="button" disabled={busy} title={tr("Clear folder")} onClick={() => select()}>
                <X size={14} />
              </button>
            )}
          </div>
        </div>
        {opening && (
          <input
            type="file"
            multiple
            hidden
            ref={(el) => {
              input.current = el
              el?.setAttribute("webkitdirectory", "")
            }}
            onChange={(e) => {
              void importFiles(Array.from(e.target.files ?? []))
              e.target.value = ""
            }}
          />
        )}
        <p role="status">
          {tr(busy
            ? "Working…"
            : opening
              ? folder?.data
                ? folder.data.workspace.files.length +
                  " text files · " +
                  folder.data.skipped +
                  " items skipped. Edits stay in this browser until you save a file."
                : "Open a local copy of text files up to 1 MB each. Generated folders and binary files are skipped."
              : folder
                ? "Create a new folder here. Edits stay in this browser until you save a file."
                : directoryPicker
                  ? "Choose a parent folder to create a project on disk, or leave it blank to work in this browser."
                  : "This browser only supports creating projects in browser storage.")}
        </p>
        {opening && directoryPicker && error && (
          <button type="button" onClick={() => input.current?.click()}>
            {tr("Import folder instead…")}
          </button>
        )}
        {error && <small role="alert">{tr(error)}</small>}
        <footer>
          <button type="button" disabled={busy} onClick={close}>
            {tr("Cancel")}
          </button>
          <button type="submit" disabled={disabled}>
            {tr(opening ? "Open" : "Create")}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
