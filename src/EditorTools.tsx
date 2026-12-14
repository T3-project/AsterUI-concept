import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import {
  Atom, Braces, Check, ChevronRight, ClipboardX, Copy, Ellipsis, FileCode2,
  FileText, Folder, FolderOpen, Hash, ListTree,
} from "lucide-react"
import { atButton, compareEntries, type MenuAction, type MenuData } from "./explorerMenu"
import type { DraftController } from "./drafts"
import { ancestors, entries, leaf, parent } from "./fileTree"

export function FileGlyph({ name }: { name: string }) {
  const ext = name.split(".").pop()?.toLowerCase()
  if (ext === "tsx" || ext === "jsx") return <Atom color="#4179d9" size={15} />
  if (ext === "json") return <Braces size={14} color="#ad750e" />
  if (ext === "md" || ext === "txt") return <FileText size={14} color="#777e89" />
  return <FileCode2 size={14} color={ext === "css" ? "#8054bd" : "#3473bd"} />
}

export function ActionMenu({ menu, close }: { menu: MenuData; close: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const panel = ref.current!
    panel.style.left = Math.max(6, Math.min(menu.x, window.innerWidth - panel.offsetWidth - 6)) + "px"
    panel.style.top = Math.max(6, Math.min(menu.y, window.innerHeight - panel.offsetHeight - 6)) + "px"
    panel.querySelector<HTMLButtonElement>("button:enabled")?.focus({ preventScroll: true })
  }, [menu])
  useEffect(() => {
    function outside(event: Event) {
      if (!ref.current?.contains(event.target as Node)) close()
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("focusin", outside)
    window.addEventListener("resize", close)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("focusin", outside)
      window.removeEventListener("resize", close)
    }
  }, [close])
  return createPortal(
    <div className="sidebar-menu explorer-menu" ref={ref} role="menu" onKeyDown={event => {
      if (event.key === "Escape") { event.stopPropagation(); close(); return }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
      event.preventDefault()
      const items = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled")]
      const i = items.indexOf(event.target as HTMLButtonElement)
      const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1
        : (i + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length
      items[next]?.focus()
    }}>
      {menu.actions.map(({ label, icon: Icon, filename, run, disabled, checked, danger }, i) => (
        <button key={i} type="button" role="menuitem" disabled={disabled}
          className="sidebar-menu-item" data-danger={danger} title={label}
          onClick={() => { close(); run() }}>
          {Icon ? <Icon size={14} /> : filename && <FileGlyph name={filename} />}
          <span>{label}</span>
          {checked && <Check size={14} />}
        </button>
      ))}
    </div>, document.body,
  )
}

export function FileBar({ drafts }: { drafts: DraftController }) {
  const { file, memoryOnly, workspace, open } = drafts
  const [menu, setMenu] = useState<MenuData | null>(null)
  const [result, setResult] = useState<"ok" | "error" | null>(null)
  const nav = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = nav.current
    if (!el) return
    const resize = new ResizeObserver(() => { el.scrollLeft = el.scrollWidth })
    resize.observe(el)
    return () => resize.disconnect()
  }, [file?.name])
  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(null), 1500)
    return () => clearTimeout(timer)
  }, [result])
  if (!file) return <div className="draft-title">Scratch</div>
  const copyLabel = result === "error" ? "Copy failed" : result ? "Copied" : "Copy file contents"

  function children(dir: string, point: { x: number; y: number }): MenuAction[] {
    const actions: MenuAction[] = []
    if (dir) actions.push({
      label: "..", icon: FolderOpen,
      run: () => setMenu({ ...point, actions: children(parent(dir), point) }),
    })
    for (const e of entries(workspace).filter(e => parent(e.path) === dir).sort(compareEntries)) {
      actions.push({
        label: leaf(e.path), icon: e.folder ? Folder : undefined,
        filename: e.folder ? undefined : e.path, checked: e.path === file?.name,
        run: () => e.folder ? setMenu({ ...point, actions: children(e.path, point) }) : open(e.path),
      })
    }
    return actions
  }

  function symbols(): MenuAction[] {
    const actions: MenuAction[] = [{ label: "Go to top", icon: ListTree, run: () => open(workspace.active, 1) }]
    file?.text.split("\n").forEach((line, i) => {
      const match = line.match(/^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function|class|interface|type|enum|const|let|def|var)\s+([\w$]+)/)
      const name = match?.[1] ?? line.match(/^\s*(?:(?:static|public|private|protected|inline|const)\s+)*(?:int|float|void|char|double|bool|long|string|auto)\s+[*&]*([\w$]+)\s*\(/)?.[1]
      if (name) actions.push({ label: name, icon: Hash, run: () => open(workspace.active, i + 1) })
    })
    return actions
  }

  return (
    <>
      <nav className="draft-title" aria-label="Breadcrumbs" ref={nav}>
        {[...ancestors(file.name), file.name].map(path => (
          <span className="crumb" key={path}>
            <button title={path} onClick={event => {
              const point = atButton(event.currentTarget, [])
              setMenu({ ...point, actions: children(path === file.name ? parent(path) : path, point) })
            }}>
              {path === file.name && <FileGlyph name={path} />}
              <span>{leaf(path)}</span>
            </button>
            <ChevronRight size={13} />
          </span>
        ))}
        <button aria-label="Go to symbol" title="Go to symbol" onClick={event => setMenu(atButton(event.currentTarget, symbols()))}>
          <Ellipsis size={15} />
        </button>
      </nav>
      {menu && <ActionMenu menu={menu} close={() => setMenu(null)} />}
      {memoryOnly && <small title="Storage unavailable">In memory only</small>}
      <button type="button" className="logo-button canvas-copy" title={copyLabel}
        aria-label={copyLabel} disabled={!file.text} onClick={async () => {
          try {
            await navigator.clipboard.writeText(file.text)
            setResult("ok")
          } catch { setResult("error") }
        }}>
        {result === "ok" ? <Check size={17} /> : result === "error" ? <ClipboardX size={17} /> : <Copy size={17} />}
      </button>
    </>
  )
}
