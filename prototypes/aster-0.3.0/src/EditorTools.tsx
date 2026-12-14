import { tr } from "./i18n"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import {
  FileType2,
  Palette,
  Terminal,
  Columns2,
  Clipboard,
  FolderSearch,
  Atom,
  Braces,
  Check,
  ChevronRight,
  ClipboardX,
  Copy,
  Ellipsis,
  FileCode2,
  FileText,
  Folder,
  FolderOpen,
  Hash,
  ListTree,
  Box,
  X,
} from "lucide-react"
import { fileDragType, isFileDrag, tabDragType, useFileDrop } from "./useFileDrop"
import { atButton, compareEntries, type MenuAction, type MenuData } from "./explorerMenu"
import type { DraftController } from "./drafts"
import { ancestors, entries, leaf, parent } from "./fileTree"

export function FileGlyph({ name }: { name: string }) {
  const ext = name.split(".").pop()?.toLowerCase()
  if (ext === "tsx" || ext === "jsx") return <Atom color="#4179d9" size={15} />
  if (ext === "ts" || ext === "mts") return <FileType2 size={14} color="#337bd2" />
  if (ext === "js" || ext === "mjs") return <Braces size={14} color="#bc8d12" />
  if (ext === "css" || ext === "scss") return <Palette size={14} color="#9662d0" />
  if (ext === "sh" || ext === "bash") return <Terminal size={14} color="#24956e" />
  if (ext === "json") return <Braces size={14} color="#ad750e" />
  if (ext === "md" || ext === "txt") return <FileText size={14} color="#777e89" />
  return <FileCode2 size={14} color="#3473bd" />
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
    <div
      className="sidebar-menu explorer-menu"
      ref={ref}
      role="menu"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation()
          close()
          return
        }
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
        event.preventDefault()
        const items = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled")]
        const i = items.indexOf(event.target as HTMLButtonElement)
        const next =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? items.length - 1
              : (i + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length
        items[next]?.focus()
      }}
    >
      {menu.actions.map(({ label, icon: Icon, filename, literal, run, disabled, checked, danger }, i) => (
        <button
          key={i}
          type="button"
          role="menuitem"
          disabled={disabled}
          className="sidebar-menu-item"
          data-danger={danger}
          title={literal ? label : tr(label)}
          onClick={() => {
            close()
            run()
          }}
        >
          {Icon ? <Icon size={14} /> : filename && <FileGlyph name={filename} />}
          <span>{literal ? label : tr(label)}</span>
          {checked && <Check size={14} />}
        </button>
      ))}
    </div>,
    document.body,
  )
}

export function FileBar({ drafts, showExplorer }: { drafts: DraftController; showExplorer: () => void }) {
  const { file, memoryOnly, tabs, open, close } = drafts
  const active = useRef<HTMLDivElement>(null)
  const [menu, setMenu] = useState<MenuData | null>(null)
  const [gap, setGap] = useState<number>()
  const { drop, notice } = useFileDrop(drafts)
  const [copyStatus, setCopyStatus] = useState("")
  useEffect(() => {
    if (!copyStatus) return
    const id = setTimeout(() => setCopyStatus(""), 1600)
    return () => clearTimeout(id)
  }, [copyStatus])
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopyStatus("Copied")
    } catch {
      setCopyStatus("Clipboard unavailable")
    }
  }
  function actions(path: string, i: number): MenuAction[] {
    return [
      { label: "Open to the Side", icon: Columns2, run: () => drafts.pin(path) },
      {
        label: "Reveal in Explorer",
        icon: FolderSearch,
        run: () => {
          showExplorer()
          drafts.reveal(path)
        },
      },
      { label: "Copy Relative Path", icon: Clipboard, run: () => copy(path) },
      {
        label: "Copy File Contents",
        icon: Copy,
        run: () => copy(drafts.files.find((f) => f.name === path)!.text),
      },
      { label: "Close", icon: X, run: () => close(path) },
      { label: "Close Others", disabled: tabs.paths.length < 2, run: () => drafts.keep([path], path) },
      {
        label: "Close to the Right",
        disabled: i === tabs.paths.length - 1,
        run: () => {
          const left = tabs.paths.slice(0, i + 1)
          drafts.keep(left, left.includes(tabs.active) ? tabs.active : path)
        },
      },
      { label: "Close All", run: () => drafts.keep([], "") },
    ]
  }
  function insertion(strip: HTMLElement, x: number) {
    const index = Array.from(strip.children).findIndex((el) => {
      const rect = el.getBoundingClientRect()
      return x < rect.left + rect.width / 2
    })
    return index < 0 ? tabs.paths.length : index
  }
  useLayoutEffect(() => {
    const tab = active.current
    if (!tab) return
    const resize = new ResizeObserver(() => tab.scrollIntoView({ block: "nearest", inline: "nearest" }))
    resize.observe(tab.parentElement!)
    return () => resize.disconnect()
  }, [tabs.active, tabs.paths])
  return (
    <>
      <div
        className="file-tabs"
        role="tablist"
        aria-label={tr("Open files")}
        data-empty={!file}
        data-insert={gap !== undefined}
        onWheel={(e) => {
          e.currentTarget.scrollLeft += e.deltaY
        }}
        onDragOver={(e) => {
          if (!isFileDrag(e.dataTransfer)) return
          e.preventDefault()
          e.dataTransfer.dropEffect = e.dataTransfer.types.includes(tabDragType) ? "move" : "copy"
          const strip = e.currentTarget
          const rect = strip.getBoundingClientRect()
          if (e.clientX < rect.left + 24) strip.scrollLeft -= 16
          else if (e.clientX > rect.right - 24) strip.scrollLeft += 16
          setGap(insertion(strip, e.clientX))
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setGap(undefined)
        }}
        onDragEnd={() => setGap(undefined)}
        onDrop={(e) => {
          e.preventDefault()
          setGap(undefined)
          if (isFileDrag(e.dataTransfer)) void drop(e.dataTransfer, insertion(e.currentTarget, e.clientX))
        }}
      >
        {!file && <span>{tr("No files open")}</span>}
        {tabs.paths.map((path, i) => (
          <div
            key={path}
            ref={file?.name === path ? active : null}
            data-active={file?.name === path}
            draggable
            data-edge={
              i === gap
                ? "before"
                : i === tabs.paths.length - 1 && gap === tabs.paths.length
                  ? "after"
                  : undefined
            }
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "copyMove"
              e.dataTransfer.setData(fileDragType, path)
              e.dataTransfer.setData(tabDragType, path)
            }}
            onContextMenu={(e) => {
              e.preventDefault()
              setMenu({ x: e.clientX, y: e.clientY, actions: actions(path, i) })
            }}
            onMouseDown={(e) => {
              if (e.button === 1) {
                e.preventDefault()
                close(path)
              }
            }}
          >
            <button
              role="tab"
              aria-selected={file?.name === path}
              title={path}
              onClick={() => open(path)}
              onKeyDown={(e) => {
                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return
                e.preventDefault()
                const n = tabs.paths.length
                const i =
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? n - 1
                      : (tabs.paths.indexOf(path) + (e.key === "ArrowRight" ? 1 : -1) + n) % n
                open(tabs.paths[i])
                e.currentTarget
                  .closest('[role="tablist"]')
                  ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
                  [i]?.focus()
              }}
            >
              <FileGlyph name={path} />
              <span>{leaf(path)}</span>
            </button>
            <button title={tr("Close " + path)} aria-label={tr("Close " + path)} onClick={() => close(path)}>
              <X size={13} />
            </button>
          </div>
        ))}
      </div>
      {memoryOnly && <small title={tr("Storage unavailable")}>{tr("In memory only")}</small>}
      {menu && <ActionMenu menu={menu} close={() => setMenu(null)} />}
      {(notice || copyStatus) && (
        <span className="file-note" role="status">
          {notice || copyStatus}
        </span>
      )}
    </>
  )
}

export function CopyPath({ path }: { path: string }) {
  const [result, setResult] = useState<"ok" | "error" | null>(null)
  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(null), 1500)
    return () => clearTimeout(timer)
  }, [result])
  const copyLabel = result === "error" ? "Copy failed" : result ? "Copied" : "Copy relative path"

  return (
    <button
      type="button"
      className="copy-path"
      title={tr(copyLabel + " · " + path)}
      aria-label={tr(copyLabel)}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(path)
          setResult("ok")
        } catch {
          setResult("error")
        }
      }}
    >
      {result === "ok" ? (
        <Check size={14} />
      ) : result === "error" ? (
        <ClipboardX size={14} />
      ) : (
        <Copy size={14} />
      )}
    </button>
  )
}

// Approximate the enclosing declaration without starting a language server.
function symbolAt(text: string, line: number) {
  const rows = text.split("\n", line)
  let depth = 0
  for (let i = rows.length - 1; i >= 0; --i) {
    const row = rows[i]
    depth += (row.match(/}/g)?.length ?? 0) - (row.match(/{/g)?.length ?? 0)
    const match = row.match(
      /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:(?:function|class|interface|enum)\s+([\w$]+)|const\s+([\w$]+)\s*=.*=>)/,
    )
    if (match && (depth < 0 || i === rows.length - 1)) return match[1] || match[2]
  }
}

export function FileBreadcrumbs({ drafts, line = 1 }: { drafts: DraftController; line?: number }) {
  const { file, workspace, open } = drafts
  const [menu, setMenu] = useState<MenuData | null>(null)
  const symbol = useMemo(
    () => (file && /\.[cm]?[jt]sx?$/i.test(file.name) ? symbolAt(file.text, line) : undefined),
    [file, line],
  )
  const nav = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = nav.current
    if (!el) return
    const resize = new ResizeObserver(() => {
      el.scrollLeft = el.scrollWidth
    })
    resize.observe(el)
    return () => resize.disconnect()
  }, [file?.name, symbol])
  if (!file) return null
  function children(dir: string, point: { x: number; y: number }): MenuAction[] {
    const actions: MenuAction[] = []
    if (dir)
      actions.push({
        label: "..",
        icon: FolderOpen,
        run: () => setMenu({ ...point, actions: children(parent(dir), point) }),
      })
    for (const e of entries(workspace)
      .filter((e) => parent(e.path) === dir)
      .sort(compareEntries)) {
      actions.push({
        label: leaf(e.path),
        literal: true,
        icon: e.folder ? Folder : undefined,
        filename: e.folder ? undefined : e.path,
        checked: e.path === file?.name,
        run: () => (e.folder ? setMenu({ ...point, actions: children(e.path, point) }) : open(e.path)),
      })
    }
    return actions
  }

  function symbols(): MenuAction[] {
    const actions: MenuAction[] = [
      { label: "Go to top", icon: ListTree, run: () => open(workspace.active, 1) },
    ]
    file?.text.split("\n").forEach((line, i) => {
      const match = line.match(
        /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function|class|interface|type|enum|const|let|def|var)\s+([\w$]+)/,
      )
      const name =
        match?.[1] ??
        line.match(
          /^\s*(?:(?:static|public|private|protected|inline|const)\s+)*(?:int|float|void|char|double|bool|long|string|auto)\s+[*&]*([\w$]+)\s*\(/,
        )?.[1]
      if (name) actions.push({ label: name, literal: true, icon: Hash, run: () => open(workspace.active, i + 1) })
    })
    return actions
  }

  return (
    <>
      <div className="file-address">
        <nav className="draft-title" aria-label={tr("Breadcrumbs")} ref={nav}>
          {[...ancestors(file.name), file.name].map((path) => (
            <span className="crumb" key={path}>
              <button
                title={path}
                onClick={(event) => {
                  const point = atButton(event.currentTarget, [])
                  setMenu({ ...point, actions: children(path === file.name ? parent(path) : path, point) })
                }}
              >
                {path === file.name && <FileGlyph name={path} />}
                <span>{leaf(path)}</span>
              </button>
              <ChevronRight size={13} />
            </span>
          ))}
          <button
            aria-label={tr("Go to symbol")}
            title={tr("Go to symbol")}
            onClick={(event) => setMenu(atButton(event.currentTarget, symbols()))}
          >
            {symbol ? (
              <>
                <Box size={13} color="#8557be" />
                <span>{symbol}</span>
              </>
            ) : (
              <Ellipsis size={15} />
            )}
          </button>
        </nav>
        {drafts.reading && (
          <button className="exit-reader" title={tr("Return to editing")} onClick={() => drafts.setReader(false)}>
            {tr("Read only")}
          </button>
        )}
        <CopyPath key={file.name} path={file.name} />
      </div>
      {menu && <ActionMenu menu={menu} close={() => setMenu(null)} />}
    </>
  )
}
