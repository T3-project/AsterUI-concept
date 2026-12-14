import { tr, projectLabel } from "./i18n"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { KeyboardEvent } from "react"
import {
  ArrowDownAZ, Check, ChevronRight, Clipboard, Copy, CopyMinus, Ellipsis, FilePlus2,
  Files, Folder, FolderOpen, FolderPlus, FolderUp, Pencil, RotateCw, Scissors, Search,
  Trash2, Upload, X,
} from "lucide-react"
import { explorerMime } from "./workspaceLinks"
import { fileDragType } from "./useFileDrop"
import { ActionMenu, FileGlyph } from "./EditorTools"
import { atButton, compareEntries, type MenuAction, type MenuData } from "./explorerMenu"
import type { DraftController } from "./drafts"
import {
  addEntry, availableName, entries, inside, join, leaf, parent, removeEntry, transfer,
  type Entry, type Workspace,
} from "./fileTree"

type Operation = { kind: "file" | "folder" | "rename" | "delete"; path: string }
type ExplorerProps = {
  root:string
  drafts: DraftController
  search: boolean
  closeSearch: () => void
}

function matches(tree: Workspace, query: string) {
  const term = query.trim().toLowerCase()
  const hits: { path: string; line?: number; column?: number; preview?: string }[] = []
  for (const file of tree.files) {
    if (file.name.toLowerCase().includes(term)) hits.push({ path: file.name })
    if (!term) continue
    const lines = file.text.split("\n")
    for (let i = 0; i < lines.length; i++) {
      const column = lines[i].toLowerCase().indexOf(term)
      if (column !== -1) hits.push({ path: file.name, line: i + 1, column: column + 1, preview: lines[i].trim() })
    }
  }
  return hits
}

export function Explorer({ root,drafts, search, closeSearch }: ExplorerProps) {
  const { workspace, selected, select, expand, expanded, replace, open } = drafts
  const [operation, setOperation] = useState<Operation | null>(null)
  const [menu, setMenu] = useState<MenuData | null>(null)
  const [error, setError] = useState("")
  const [query, setQuery] = useState("")
  const [reverse, setReverse] = useState(false)
  const collapsed = !expanded.has("")
  function setCollapsed(value: boolean) {
    expand(old => {
      const next = new Set(old)
      if (value) next.delete("")
      else next.add("")
      return next
    })
  }
  if (search && operation) {
    setOperation(null)
    setError("")
  }
  const [clipboard, setClipboard] = useState<{ path: string; cut: boolean } | null>(null)
  const [refresh, setRefresh] = useState(0)
  const current = useRef<HTMLButtonElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const filter = useRef<HTMLInputElement>(null)
  const upload = useRef<HTMLInputElement>(null)
  const latest = useRef(workspace)
  const list = useRef<HTMLDivElement>(null)
  const tree = entries(workspace)
  const dir = workspace.folders.includes(selected) ? selected : parent(selected)
  const groups = new Map<string, Entry[]>()
  for (const entry of tree) {
    const path = parent(entry.path)
    if (!groups.has(path)) groups.set(path, [])
    groups.get(path)!.push(entry)
  }
  const visible: Entry[] = []
  function walk(path: string) {
    const items = groups.get(path) ?? []
    items.sort((a, b) => reverse && a.folder === b.folder ? compareEntries(b, a) : compareEntries(a, b))
    for (const item of items) {
      visible.push(item)
      if (item.folder && expanded.has(item.path)) walk(item.path)
    }
  }
  if (!collapsed) walk("")

  useLayoutEffect(() => { latest.current = workspace }, [workspace])
  useEffect(() => {
    if (search) filter.current?.focus()
  }, [search])
  useEffect(() => {
    if (operation) {
      field.current?.focus()
      if (operation.kind === "rename") field.current?.select()
    }
  }, [operation])
  useEffect(() => {
    const view = list.current
    const row = current.current
    if (!view || !row || !view.clientHeight) return
    // Reveal offscreen selections without resetting the user's horizontal position.
    const top = row.getBoundingClientRect().top - view.getBoundingClientRect().top
    const bottom = top + row.offsetHeight - view.clientHeight
    if (top < 0 || bottom > 0) view.scrollTop += top < 0 ? top : bottom
  }, [selected, collapsed, search, refresh])

  function attempt(action: () => void) {
    try { setError(""); action() }
    catch (e) { setError(e instanceof Error ? e.message : "Cannot complete action") }
  }

  function begin(kind: Operation["kind"], path: string) {
    closeSearch()
    setCollapsed(false)
    setError("")
    setOperation({ kind, path })
    if (kind === "folder" || kind === "file") {
      drafts.reveal(path)
      if (path) expand(old => new Set([...old, path]))
    }
  }

  function finish() {
    if (!operation) return
    const { kind, path } = operation
    attempt(() => {
      const name = field.current?.value.trim() ?? ""
      if (kind === "delete") {
        const next = removeEntry(workspace, path)
        replace(next, next.active)
        if (clipboard && inside(clipboard.path, path)) setClipboard(null)
      } else if (!name) {
        throw Error("Enter a name")
      } else if (kind === "rename") {
        const target = join(parent(path), name)
        if (target !== path) move(path, target)
      } else {
        const target = join(path, name)
        replace(addEntry(workspace, target, kind === "folder"), target)
        if (kind === "folder") expand(old => new Set([...old, target]))
      }
      setOperation(null)
    })
  }

  function move(path: string, to: string, copy = false) {
    const next = transfer(workspace, path, to, copy)
    if (copy && next.files.some(f => f.name === to)) next.active = to
    replace(next, to, copy ? undefined : { from: path, to })
    setCollapsed(false)
    expand(old => {
      const mapped = [...old].map(p => !copy && inside(p, path) ? to + p.slice(path.length) : p)
      return new Set([...mapped, ...next.folders.filter(p => inside(to, p))])
    })
    if (!copy && clipboard && inside(clipboard.path, path)) {
      setClipboard({ ...clipboard, path: to + clipboard.path.slice(path.length) })
    }
  }

  function paste(destination: string) {
    if (!clipboard) return
    const { path, cut } = clipboard
    const target = join(destination, leaf(path))
    if (!cut || path !== target) move(path, cut ? target : availableName(workspace, target), !cut)
    if (cut) setClipboard(null)
  }

  function choose(entry: Entry) {
    setError("")
    setOperation(null)
    if (!entry.folder) { open(entry.path); return }
    select(entry.path)
    expand(old => {
      const next = new Set(old)
      if (next.has(entry.path)) next.delete(entry.path)
      else next.add(entry.path)
      return next
    })
  }

  function importFiles(folder: boolean) {
    const picker = upload.current!
    picker.toggleAttribute("webkitdirectory", folder)
    picker.value = ""
    picker.click()
  }

  async function readFiles(files: File[], base: string) {
    if (!files.length) return
    try {
      const items: { name: string; text: string }[] = []
      let skipped = 0
      for (const file of files) {
        const name = file.webkitRelativePath || file.name
        if (name.split("/").some(p => [".git", "node_modules", "dist"].includes(p)) ||
            file.size > 1024 * 1024 || /^(image|audio|video)\//.test(file.type)) { skipped++; continue }
        const text = await file.text()
        if (text.includes("\0")) { skipped++; continue }
        items.push({ name: join(base, name), text })
      }
      if (!list.current) return
      if (!items.length) throw Error("No text files to import")
      let next = latest.current
      for (const item of items) {
        next = addEntry(next, availableName(next, item.name), false, item.text)
      }
      const active = next.files[latest.current.files.length].name
      replace({ ...next, active }, active)
      closeSearch()
      setOperation(null)
      setCollapsed(false)
      setError(skipped ? "Skipped " + skipped + " unsupported files" : "")
    } catch (e) { setError(e instanceof Error ? e.message : "Import failed") }
  }

  function actions(path: string): MenuAction[] {
    const destination = workspace.folders.includes(path) ? path : parent(path)
    const options: MenuAction[] = [
      { label: "New File", icon: FilePlus2, run: () => begin("file", destination) },
      { label: "New Folder", icon: FolderPlus, run: () => begin("folder", destination) },
    ]
    if (path && !workspace.folders.includes(path) && workspace.active) {
      options.push({ label: "Open to the Side", icon: Files, run: () => drafts.pin(path) })
    }
    if (path) options.push(
      { label: "Rename", icon: Pencil, run: () => begin("rename", path) },
      { label: "Cut", icon: Scissors, run: () => setClipboard({ path, cut: true }) },
      { label: "Copy", icon: Copy, run: () => setClipboard({ path, cut: false }) },
      { label: "Duplicate", icon: Files, run: () => attempt(() => move(path, availableName(workspace, path), true)) },
      { label: "Copy Relative Path", icon: Clipboard, run: async () => {
        try { await navigator.clipboard.writeText(path) } catch { setError("Clipboard unavailable") }
      } },
    )
    options.push(
      { label: "Paste", icon: Clipboard, disabled: !clipboard, run: () => attempt(() => paste(destination)) },
      { label: "Import Files…", icon: Upload, run: () => importFiles(false) },
      { label: "Import Folder…", icon: FolderUp, run: () => importFiles(true) },
      { label: reverse ? "Sort A–Z" : "Sort Z–A", icon: ArrowDownAZ, run: () => setReverse(!reverse) },
      { label: "Expand All", icon: FolderOpen, run: () => { setCollapsed(false); expand(new Set(["", ...workspace.folders])) } },
    )
    if (path && !workspace.folders.includes(path) && workspace.active) {
      options.push({ label: "Open to the Side", icon: Files, run: () => drafts.pin(path) })
    }
    if (path) options.push({ label: "Delete…", icon: Trash2, danger: true, run: () => begin("delete", path) })
    return options
  }

  function keys(event: KeyboardEvent<HTMLButtonElement>, entry: Entry) {
    const path = entry.path
    const mod = event.ctrlKey || event.metaKey
    const rows = [...list.current!.querySelectorAll<HTMLButtonElement>("button")]
    const i = rows.indexOf(event.currentTarget)
    if (event.key === "Delete") begin("delete", path)
    else if (mod && ["c", "x"].includes(event.key)) setClipboard({ path, cut: event.key === "x" })
    else if (mod && event.key === "v") attempt(() => paste(entry.folder ? path : parent(path)))
    else if (event.key === "ArrowDown") rows[i + 1]?.focus()
    else if (event.key === "ArrowUp") rows[i - 1]?.focus()
    else if (event.key === "ArrowRight" && entry.folder) {
      if (!expanded.has(path)) choose(entry)
      else rows[i + 1]?.focus()
    } else if (event.key === "ArrowLeft") {
      if (expanded.has(path)) choose(entry)
      else rows[visible.findIndex(e => e.path === parent(path))]?.focus()
    } else return
    event.preventDefault()
  }

  function drop(event: React.DragEvent, destination: string) {
    event.preventDefault()
    event.stopPropagation()
    const path = event.dataTransfer.getData(explorerMime) || event.dataTransfer.getData(fileDragType)
    const copy = event.ctrlKey || event.altKey
    if (path && (copy || parent(path) !== destination)) attempt(() => {
      const target = join(destination, leaf(path))
      move(path, copy ? availableName(workspace, target) : target, copy)
    })
    else if (event.dataTransfer.files.length) void readFiles([...event.dataTransfer.files], destination)
  }

  const tools = [
    [FilePlus2, "New File", () => begin("file", dir)],
    [FolderPlus, "New Folder", () => begin("folder", dir)],
    [RotateCw, "Refresh", () => {
      setError(""); setOperation(null); closeSearch(); setCollapsed(false)
      drafts.reveal(workspace.active)
      setRefresh(n => n + 1)
    }],
    [CopyMinus, "Collapse All", () => {
      closeSearch(); setOperation(null); expand(new Set()); select(""); setCollapsed(true)
    }],
  ] as const
  useEffect(()=>{
    const rename=()=>{if(selected)begin("rename",selected)}
    window.addEventListener("aster-rename",rename)
    return ()=>window.removeEventListener("aster-rename",rename)
  })
  const results = search ? matches(workspace, query) : []
  return (
    <>
      <div className="island-tools island-header">
        <button className="draft-caption" aria-expanded={!collapsed} aria-label={projectLabel(root)} title={tr(drafts.location)}
          onClick={() => { closeSearch(); select(""); setCollapsed(search ? false : !collapsed) }}>
          <ChevronRight size={13} /><span>{projectLabel(root)}</span>
        </button>
        {tools.map(([Icon, label, act]) => (
          <button key={label} data-action={label} type="button" title={tr(label)} aria-label={tr(label)} onClick={act}>
            <Icon key={label === "Refresh" ? refresh : 0} size={14} />
          </button>
        ))}
        <button type="button" title={tr("More Actions")} aria-label={tr("More Actions")} aria-haspopup="menu"
          onClick={event => setMenu(atButton(event.currentTarget, actions(selected)))}>
          <Ellipsis size={14} />
        </button>
      </div>
      <section className="draft-list" aria-label={tr("Explorer")} onDragOver={event => event.preventDefault()}
        onDrop={event => drop(event, "")} onContextMenu={event => {
          if (event.target instanceof HTMLInputElement) return
          event.preventDefault()
          select("")
          setMenu({ x: event.clientX, y: event.clientY, actions: actions("") })
        }}>
        <input hidden type="file" multiple ref={upload} onChange={e => void readFiles([...(e.target.files ?? [])], dir)} />
        {search && <div className="draft-search">
          <Search size={13} />
          <input ref={filter} aria-label={tr("Search files and text")} placeholder={tr("Search")} value={query}
            onChange={event => setQuery(event.target.value)}
            onKeyDown={event => {
              if (event.key === "Escape") { event.stopPropagation(); closeSearch() }
            }} />
          <button onClick={closeSearch} aria-label={tr("Close search")}><X size={13} /></button>
        </div>}
        {operation && (
          <div className="explorer-operation">
            <span title={tr(operation.path)}>{tr(operation.kind === "delete" ? "Delete " + operation.path + "?" :
              operation.kind === "rename" ? "Rename" : "New " + operation.kind + " in " + (operation.path || root))}</span>
            <form onSubmit={event => { event.preventDefault(); finish() }}
              onKeyDown={event => {
                if (event.key === "Escape") { event.stopPropagation(); setOperation(null); setError("") }
              }}>
              {operation.kind === "delete" ? <button type="submit" className="delete-entry">{tr("Delete")}</button> :
                <>
                  <input key={operation.kind + operation.path} ref={field}
                    aria-label={tr(operation.kind === "folder" || (operation.kind === "rename" && workspace.folders.includes(operation.path)) ? "Folder name" : "File name")}
                    defaultValue={operation.kind === "rename" ? leaf(operation.path) : ""}
                    placeholder={tr(operation.kind === "folder" ? "src" : "name.ts")}
                    onChange={() => setError("")} />
                  <button type="submit" aria-label={tr("Confirm")}><Check size={13} /></button>
                </>}
              <button type="button" aria-label={tr("Cancel")} onClick={() => { setOperation(null); setError("") }}><X size={13} /></button>
            </form>
          </div>
        )}
        {error && <small role="alert">{tr(error)}</small>}
        <div ref={list} className="draft-scroll">
          {!search && visible.map(entry => {
            const { path, folder } = entry
            const FolderIcon = expanded.has(path) ? FolderOpen : Folder
            return <button key={path} type="button" title={path} ref={path === selected ? current : null}
              className="explorer-row" draggable data-cut={clipboard?.cut && clipboard.path === path}
              style={{ paddingLeft: 4 + Math.min(4, path.split("/").length - 1) * 10 + (folder ? 0 : 16) }}
              aria-current={selected === path ? "true" : undefined}
              aria-expanded={folder ? expanded.has(path) : undefined}
              onClick={() => choose(entry)}
              onKeyDown={event => keys(event, entry)}
              onDragStart={event => {
                event.dataTransfer.effectAllowed = "copyMove"
                event.dataTransfer.setData(explorerMime, path)
                if (!folder) event.dataTransfer.setData(fileDragType, path)
              }}
              onDrop={event => drop(event, folder ? path : parent(path))}
              onContextMenu={event => {
                event.preventDefault(); event.stopPropagation()
                select(path)
                setMenu({ x: event.clientX, y: event.clientY, actions: actions(path) })
              }}>
              {folder ? <><ChevronRight size={12} /><FolderIcon size={14} /></> : <FileGlyph name={path} />}
              <span>{leaf(path)}</span>
            </button>
          })}
          {search && !results.length && <small>{tr("No matches")}</small>}
          {search && results.map(hit => (
            <button key={hit.path + ":" + hit.line} type="button" title={tr(hit.path)}
              className="search-hit" onClick={() => open(hit.path, hit.line, hit.column)}>
              <span>{hit.path}{hit.line ? ":" + hit.line : ""}</span>
              {hit.preview && <span>{hit.preview}</span>}
            </button>
          ))}
        </div>
      </section>
      {menu && <ActionMenu menu={menu} close={() => setMenu(null)} />}
    </>
  )
}
