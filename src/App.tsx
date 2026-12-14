import {
  Check, ChevronDown, ChevronRight, EllipsisVertical, Files,
  Folder, FolderPlus, GitBranch, Globe, Maximize, MessageSquareCheck, Minimize, PanelRight, Plus,
  Search, SlidersHorizontal, SquareTerminal,
} from "lucide-react"
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal, flushSync } from "react-dom"
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react"
import { useNotifications } from "./useNotifications"
import AgentPanel from "./AgentPanel"
import Automations from "./Automations"
import Plugins from "./Plugins"
import Settings from "./Settings"
import { usePreferences } from "./preferences"
import StatusBar, { type EditorStatus } from "./StatusBar"
import SessionSearch from "./chat/SessionSearch"
import { ProjectDialog } from "./Projects"
import { useProjects } from "./useProjects"
import ChatCanvas from "./chat/ChatCanvas"
import ConversationList, { SidebarItemMenu } from "./chat/ConversationList"
import { sessionsByProject, useChatSessions } from "./chat/sessions"
import { FileBar } from "./EditorTools"
import { Explorer } from "./Explorer"
import { AddressBar, BrowserPages, TabList, TerminalName } from "./CanvasTabs"
import { useCanvasTabs, type CanvasMode } from "./useCanvasTabs"
import ScratchTerminal from "./ScratchTerminal"
import { useDrafts } from "./drafts"
import "./App.css"
import "./editor.css"

const CodeEditor = lazy(() => import("./CodeEditor"))

const SIDEBAR_DEFAULT = 160
const EXPLORER_DEFAULT = 192
const SIDEBAR_MIN = 140
const SIDEBAR_MAX = 340

// Giới hạn cho bảng canvas bên phải (cột thứ ba)
const RIGHT_PANEL_MIN = 240
const MAIN_CANVAS_MIN = 240

type SortOption = "created" | "first-modified" | "last-modified"

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "created", label: "Created" },
  { value: "first-modified", label: "First modified" },
  { value: "last-modified", label: "Last modified" },
]

function PanelRightIcon({ open }: { open: boolean }) {
  return (
    <PanelRight size={19}>
      {open && <rect x="15" y="4" width="6" height="16" fill="currentColor" stroke="none" />}
    </PanelRight>
  )
}

export default function App() {
  const preferences = usePreferences()
  const { settings } = preferences
  const settingsDialog = useRef<HTMLDialogElement>(null)
  const [desktopSidebar, setDesktopSidebar] = useState(settings.sidebar)
  const [preferredSidebar, setSidebarWidth] = useState(SIDEBAR_DEFAULT)

  const [inTools, setInTools] = useState(false)
  const [editorStatus, setEditorStatus] = useState<EditorStatus>()
  const [rightView, setRightView] = useState<"closed" | "split" | "expanded">(settings.rightCanvas ? "split" : "closed")
  const [bodyWidth, setBodyWidth] = useState(() => window.innerWidth)
  const compact = bodyWidth < 680
  const [mobilePanel, setMobilePanel] = useState<"chat" | "sidebar" | "tools">("chat")
  const isSidebarOpen = compact ? mobilePanel === "sidebar" : desktopSidebar
  const rightOpen = compact ? mobilePanel === "tools" : rightView !== "closed"
  const expanded = compact ? rightOpen : rightView === "expanded"
  const sidebarMax = Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, bodyWidth - MAIN_CANVAS_MIN - RIGHT_PANEL_MIN - 32))
  const sidebarWidth = compact ? Math.min(268, bodyWidth - 40) : Math.min(preferredSidebar, sidebarMax)

  function showChat() {
    if (compact) setMobilePanel("chat")
    else if (expanded) setRightView("split")
    setInTools(false)
  }

  function showTools() {
    if (compact) setMobilePanel("tools")
    else if (!rightOpen) setRightView("split")
    setInTools(true)
  }

  const expandLabel = expanded ? "Khôi phục bố cục" : "Phóng to canvas bên phải"
  const sidebarVisible = isSidebarOpen && !expanded

  useEffect(() => {
    if (!expanded && !(compact && isSidebarOpen)) return
    const restore = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector("dialog[open], :popover-open")) return
      if (compact) setMobilePanel("chat")
      else setRightView("split")
    }
    window.addEventListener("keydown", restore)
    return () => window.removeEventListener("keydown", restore)
  }, [expanded, compact, isSidebarOpen])
  const [preferredWidth, setPreferredWidth] = useState<number | null>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const body = bodyRef.current!
    const observer = new ResizeObserver(() => setBodyWidth(body.clientWidth))
    observer.observe(body)
    setBodyWidth(body.clientWidth)
    return () => observer.disconnect()
  }, [])

  // Chừa khe 8px giữa hai canvas và lề phải 8px.
  const available = Math.max(0, bodyWidth - (isSidebarOpen ? sidebarWidth + 16 : 8) - 16)
  const rightMax = Math.max(0, available - MAIN_CANVAS_MIN)
  const rightMin = Math.min(RIGHT_PANEL_MIN, rightMax)
  const rightWidth = Math.min(rightMax, Math.max(rightMin, preferredWidth ?? available / 2))
  const rightLabel = rightOpen ? "Ẩn canvas bên phải" : "Hiện canvas bên phải"

  const notifications = useNotifications()
  const [isConversationsOpen, setIsConversationsOpen] = useState(true)
  const chats = useChatSessions()
  const projects = useProjects()
  const projectList = useRef<HTMLDivElement>(null)
  const currentProject = chats.turns.length ? chats.turns[0].prompt.project : projects.selected
  const { groups, conversations } = useMemo(
    () => sessionsByProject(chats.sessions, projects.names), [chats.sessions, projects.names])
  const [collapsedProjects, setCollapsedProjects] = useState<string[]>([])
  function changeProject(name: string, next?: string) {
    if (name === next) return
    projects.change(name, next)
    chats.changeProject(name, next)
    setCollapsedProjects(old => old.flatMap(item => item !== name ? [item] : next ? [next] : []))
    if (!next && groups.get(name)?.length) setIsConversationsOpen(true)
  }
  function revealGroup(name?: string) {
    if (name && groups.has(name)) {
      setIsProjectsOpen(true)
      setCollapsedProjects(old => old.filter(item => item !== name))
    } else setIsConversationsOpen(true)
  }
  const listProps = { activeId: chats.activeId, onOpen: (id: string) => { showChat(); chats.open(id) }, onRename: chats.rename, onDelete: chats.remove }
  const chatJump = useRef<(index?: number) => void>(null)
  function newSession() {
    showChat()
    projects.select("No Project")
    chats.start()
    setIsConversationsOpen(true)
  }

  const [isProjectsOpen, setIsProjectsOpen] = useState(true)
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false)
  const [sortBy, setSortBy] = useState<SortOption>("created")
  const sortMenuRef = useRef<HTMLDivElement>(null)
  const sortMenuPanelRef = useRef<HTMLDivElement>(null)
  const [sortMenuPosition, setSortMenuPosition] = useState<{
    top: number
    left: number
  } | null>(null)
  const [isProjectMenuOpen, setIsProjectMenuOpen] = useState(false)
  const projectMenuRef = useRef<HTMLDivElement>(null)
  const projectMenuPanelRef = useRef<HTMLDivElement>(null)
  const [projectMenuPosition, setProjectMenuPosition] = useState<{
    top: number
    left: number
  } | null>(null)
  const [sshTipPosition, setSshTipPosition] = useState<{
    top: number
    left: number
  } | null>(null)

  useEffect(() => {
    if (!isSortMenuOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (
        !sortMenuRef.current?.contains(target) &&
        !sortMenuPanelRef.current?.contains(target)
      ) {
        setIsSortMenuOpen(false)
        setSortMenuPosition(null)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsSortMenuOpen(false)
        setSortMenuPosition(null)
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isSortMenuOpen])

  useEffect(() => {
    if (!isProjectMenuOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (
        !projectMenuRef.current?.contains(target) &&
        !projectMenuPanelRef.current?.contains(target)
      ) {
        setIsProjectMenuOpen(false)
        setProjectMenuPosition(null)
        setSshTipPosition(null)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProjectMenuOpen(false)
        setProjectMenuPosition(null)
        setSshTipPosition(null)
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isProjectMenuOpen])
  const drafts = useDrafts()
  const [canvasMode, setCanvasMode] = useState<CanvasMode>(settings.tool)
  const browser = useCanvasTabs()
  const terminal = useCanvasTabs()
  const [fileTool, setFileTool] = useState<"files" | "search">("files")
  // Keep the user's wide layout when switching between a narrow and a wide tool canvas.
  const toolWidth = expanded ? bodyWidth - 16 : rightWidth
  const wideIsland = useState(true)
  const narrowIsland = useState(false)
  const [islandRequested, setIslandOpen] = toolWidth < 420 ? narrowIsland : wideIsland
  const [islandSize, setIslandSize] = useState(EXPLORER_DEFAULT)
  const islandMax = Math.max(0, toolWidth - 8 - 64)
  const islandMin = 126
  const islandOpen = islandRequested && islandMax >= islandMin
  const islandLabel = islandOpen ? "Ẩn đảo bên phải" : "Hiện đảo bên phải"
  const resizeIsland = (width: number) => {
    if (width < islandMin) {
      setIslandOpen(false)
      setIslandSize(EXPLORER_DEFAULT)
      return
    }
    setIslandOpen(true)
    setIslandSize(clampIsland(width))
  }
  const clampIsland = (width: number) => Math.min(islandMax, Math.max(islandMin, Math.round(width)))
  const islandWidth = clampIsland(islandSize)
  type ResizeTarget = "sidebar" | "right" | "island"
  const [resizeTarget, setResizeTarget] = useState<ResizeTarget | null>(null)
  const resizeStart = useRef<{ x: number; width: number; target: ResizeTarget } | null>(null)

  const clampWidth = (width: number) =>
    Math.min(sidebarMax, Math.max(SIDEBAR_MIN, Math.round(width)))

  const startResize = (event: ReactPointerEvent<HTMLDivElement>, target: ResizeTarget = "sidebar") => {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const widths = { sidebar: sidebarWidth, right: rightWidth, island: islandOpen ? islandWidth : 0 }
    resizeStart.current = { x: event.clientX, width: widths[target], target }
    setResizeTarget(target)
    document.body.style.cursor = "col-resize"
    document.body.style.userSelect = "none"
  }

  const moveResize = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!resizeStart.current) return
    const { x, width, target } = resizeStart.current
    if (target === "island") {
      const next = width + x - event.clientX
      resizeIsland(next)
      return
    }
    if (target === "right") {
      setPreferredWidth(Math.min(rightMax, Math.max(rightMin, Math.round(width + x - event.clientX))))
      return
    }
    setSidebarWidth(clampWidth(width + event.clientX - x))
  }

  const endResize = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!resizeStart.current) return
    resizeStart.current = null
    setResizeTarget(null)
    document.body.style.cursor = ""
    document.body.style.userSelect = ""
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const nudgeWidth = (delta: number) =>
    setSidebarWidth(clampWidth(sidebarWidth + delta))

  return (
    <>
      <section className="window" aria-label="Aster">
        <header className="titlebar">
          <button
            type="button"
            className="logo-button"
            aria-label={
              sidebarVisible ? "Ẩn thanh bên" : "Hiện thanh bên"
            }
            aria-pressed={sidebarVisible}
            title={sidebarVisible ? "Ẩn thanh bên" : "Hiện thanh bên"}
            onClick={() => {
              if (compact) setMobilePanel(sidebarVisible ? "chat" : "sidebar")
              else {
                if (expanded) setRightView("split")
                setDesktopSidebar(!sidebarVisible)
              }
            }}
          >
            <img
              className="titlebar-logo"
              src="/aster-symbol.svg"
              alt=""
              width="20"
              height="20"
            />
          </button>
          <SessionSearch sessions={chats.sessions} onSelect={(id, index) => {
            flushSync(() => {
              showChat()
              revealGroup(chats.sessions.find(s => s.id === id)?.turns[0].prompt.project)
              chats.open(id)
            })
            chatJump.current?.(index)
          }} />
          <button
            type="button"
            className="canvas-more"
            popoverTarget="canvas-options"
            aria-label="Tùy chọn khác"
            title="Tùy chọn khác"
          >
            <EllipsisVertical size={16} />
          </button>
          <div id="canvas-options" className="sidebar-menu" popover="auto" aria-label="Tùy chọn khác">
            {([
              [Files, "Files"],
              [Globe, "Browser"],
              [SquareTerminal, "Terminal"],
            ] as const).map(([Icon, label]) => (
              <button
                key={label}
                className="sidebar-menu-item"
                type="button"
                popoverTarget="canvas-options"
                popoverTargetAction="hide"
                onClick={() => {
                  showTools()
                  setCanvasMode(label)
                  if (toolWidth >= 420) setIslandOpen(true)
                  if (label === "Files") setFileTool("files")
                }}
              >
                <Icon size={14} />
                {label}
                {canvasMode === label && <Check size={14} style={{ marginLeft: "auto" }} />}
              </button>
            ))}
          </div>
          {rightOpen && !compact && (
            <button
              type="button"
              className="canvas-expand"
              aria-label={expandLabel}
              title={expandLabel}
              onClick={() => setRightView(expanded ? "split" : "expanded")}
            >
              {expanded ? (
                <Minimize size={16} />
              ) : (
                <Maximize size={16} />
              )}
            </button>
          )}
          <button
            type="button"
            className="logo-button right-toggle"
            aria-label={rightLabel}
            title={rightLabel}
            aria-expanded={rightOpen}
            aria-controls="right-canvas"
            onClick={() => {
              if (!rightOpen) showTools()
              else if (compact) showChat()
              else { setInTools(false); setRightView("closed") }
            }}
          >
            <PanelRightIcon open={rightOpen} />
          </button>
        </header>

        <div
          ref={bodyRef}
          data-expanded={expanded}
          data-compact={compact}
          className={`window-body${resizeTarget ? " is-resizing" : ""}`}
          style={{ "--sidebar-width": `${sidebarWidth}px` } as CSSProperties}
        >
          <div
            inert={expanded || !isSidebarOpen}
            className={`sidebar-slot${isSidebarOpen ? "" : " is-collapsed"}`}
          >
            <aside
              className="sidebar" data-compact={settings.compact}
              aria-label="Thanh bên"
              aria-hidden={!isSidebarOpen}
              inert={!isSidebarOpen}
            >
              <button type="button" className="sidebar-item" onClick={newSession}>
                <Plus />
                <span>New Session</span>
              </button>
              <AgentPanel notifications={notifications} />
              <Automations />
              <Plugins />
              <div className="sidebar-section">
                <button
                  type="button"
                  className="sidebar-section-toggle"
                  aria-expanded={isConversationsOpen}
                  onClick={() => setIsConversationsOpen((open) => !open)}
                >
                  <span>Conversations</span>
                  <ChevronDown className={`sidebar-chevron${isConversationsOpen ? "" : " is-collapsed"}`} />
                </button>
                <button
                  type="button"
                  className="sidebar-add-button"
                  aria-label="New Session"
                  data-tooltip="New Session"
                  onClick={newSession}
                >
                  <Plus />
                </button>
              </div>
              {isConversationsOpen && (
                <ConversationList sessions={conversations} {...listProps} />
              )}
              <div className="sidebar-section">
                <button
                  type="button"
                  className="sidebar-section-toggle"
                  aria-expanded={isProjectsOpen}
                  onClick={() => setIsProjectsOpen((open) => !open)}
                >
                  <span>Projects</span>
                  <ChevronDown className={`sidebar-chevron${isProjectsOpen ? "" : " is-collapsed"}`} />
                </button>
                <div className="sidebar-section-actions" ref={projectMenuRef}>
                  <button
                    type="button"
                    className="sidebar-icon-button sidebar-icon-button-reveal"
                    aria-label="Create New Project"
                    data-tooltip="Create New Project"
                    aria-haspopup="menu"
                    aria-expanded={isProjectMenuOpen}
                    onClick={(event) => {
                      setIsSortMenuOpen(false)
                      setSortMenuPosition(null)
                      if (isProjectMenuOpen) {
                        setIsProjectMenuOpen(false)
                        setProjectMenuPosition(null)
                        setSshTipPosition(null)
                        return
                      }
                      const rect = event.currentTarget.getBoundingClientRect()
                      setProjectMenuPosition({
                        top: rect.bottom + 6,
                        left: Math.max(
                          8,
                          Math.min(rect.left - 6, window.innerWidth - 156),
                        ),
                      })
                      setIsProjectMenuOpen(true)
                    }}
                  >
                    <FolderPlus />
                  </button>
                  <div className="sidebar-sort" ref={sortMenuRef}>
                    <button
                      type="button"
                      className="sidebar-icon-button"
                      aria-label="Sort by"
                      data-tooltip="Sort by"
                      aria-haspopup="menu"
                      aria-expanded={isSortMenuOpen}
                      onClick={(event) => {
                        setIsProjectMenuOpen(false)
                        setProjectMenuPosition(null)
                        setSshTipPosition(null)
                        if (isSortMenuOpen) {
                          setIsSortMenuOpen(false)
                          setSortMenuPosition(null)
                          return
                        }
                        const rect = event.currentTarget.getBoundingClientRect()
                        setSortMenuPosition({
                          top: rect.bottom + 6,
                          left: Math.max(
                            8,
                            Math.min(rect.left - 6, window.innerWidth - 156),
                          ),
                        })
                        setIsSortMenuOpen(true)
                      }}
                    >
                      <SlidersHorizontal />
                    </button>
                  </div>
                </div>
              </div>
              {isProjectsOpen && projects.names.length > 0 && (
                <div className="conversation-list project-list" ref={projectList} role="group" aria-label="Projects">
                  {projects.names.map(name => {
                    const sessions = groups.get(name)!
                    const open = !collapsedProjects.includes(name)
                    return (
                      <div key={name}>
                        <div className="conversation-row">
                          {sessions.length > 0 && (
                            <button type="button" className="conversation-toggle" aria-expanded={open}
                              aria-label={`${open ? "Collapse" : "Expand"} ${name}`}
                              onClick={() => setCollapsedProjects(old => open ? [...old, name] : old.filter(n => n !== name))}>
                              <ChevronRight size={13} />
                            </button>
                          )}
                          <button type="button" title={name} className="sidebar-item"
                            aria-current={!chats.turns.length && name === currentProject ? "true" : undefined}
                            onClick={() => {
                              if (chats.turns.length) chats.start()
                              showChat()
                              projects.select(name)
                              revealGroup(name)
                            }}>
                            <Folder /><span>{name}</span>
                          </button>
                          <SidebarItemMenu title={name} projectNames={projects.names}
                            rename={next => changeProject(name, next)} remove={() => changeProject(name)} />
                        </div>
                        {open && sessions.length > 0 && (
                          <ConversationList label={name} sessions={sessions} {...listProps} />
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
              <button
                type="button"
                className="sidebar-item sidebar-item-bottom" onClick={() => settingsDialog.current?.showModal()}
              >
                <SlidersHorizontal />
                <span>Settings</span>
              </button>

            </aside>
            <div className="sidebar-grip" aria-hidden="true">
              <EllipsisVertical size={16} />
            </div>
            <div
              className="sidebar-resizer"
              role="separator"
              aria-orientation="vertical"
              aria-label="Kéo để đổi chiều rộng thanh bên"
              aria-valuemin={SIDEBAR_MIN}
              aria-valuemax={sidebarMax}
              aria-valuenow={sidebarWidth}
              title="Kéo để đổi chiều rộng"
              tabIndex={0}
              onPointerDown={startResize}
              onPointerMove={moveResize}
              onPointerUp={endResize}
              onPointerCancel={endResize}
              onDoubleClick={() => setSidebarWidth(SIDEBAR_DEFAULT)}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft") {
                  event.preventDefault()
                  nudgeWidth(-8)
                } else if (event.key === "ArrowRight") {
                  event.preventDefault()
                  nudgeWidth(8)
                }
              }}
            />
          </div>
          {compact && isSidebarOpen && (
            <button type="button" className="sidebar-backdrop" aria-label="Đóng thanh bên" onClick={showChat} />
          )}
          <div className="window-content chat-canvas" inert={expanded || (compact && isSidebarOpen)}
            style={{ "--chat-font": settings.chatSize + "px" } as CSSProperties}
            onFocusCapture={() => setInTools(false)} onPointerDownCapture={() => setInTools(false)}>
            <ChatCanvas projects={projects} ref={chatJump} key={chats.activeId} smoke={settings.smoke && !isSidebarOpen && !rightOpen} showMap={settings.turnMap}
              turns={chats.turns} onUpdate={turns => {
                if (!chats.turns.length) revealGroup(turns[0].prompt.project)
                chats.update(turns)
              }} onFork={index => {
                chats.fork(index)
                revealGroup(currentProject)
                if (!compact) setDesktopSidebar(true)
              }} />
          </div>
          <div
            id="right-canvas"
            onFocusCapture={() => setInTools(true)} onPointerDownCapture={() => setInTools(true)}
            className="right-slot"
            inert={!rightOpen}
            style={{ "--split-width": `${rightOpen ? rightWidth + 8 : 0}px` } as CSSProperties}
          >
            <div className="sidebar-grip" aria-hidden="true">
              <EllipsisVertical size={16} />
            </div>
            <div
              className="sidebar-resizer"
              role="separator"
              aria-label="Đổi chiều rộng canvas bên phải"
              aria-orientation="vertical"
              aria-valuemin={rightMin}
              aria-valuemax={rightMax}
              aria-valuenow={rightWidth}
              tabIndex={0}
              onPointerDown={(event) => startResize(event, "right")}
              onPointerMove={moveResize}
              onPointerUp={endResize}
              onPointerCancel={endResize}
              onLostPointerCapture={endResize}
              onDoubleClick={() => setPreferredWidth(null)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
                event.preventDefault()
                const delta = event.key === "ArrowLeft" ? 8 : -8
                setPreferredWidth(Math.min(rightMax, Math.max(rightMin, rightWidth + delta)))
              }}
            />
            <div className="window-content canvas-toolbar">
              {canvasMode === "Files" && <FileBar key={drafts.file?.name} drafts={drafts} />}
              {canvasMode === "Browser" && (
                <AddressBar group={browser} key={browser.active.id + ":" + browser.active.index} />
              )}
              {canvasMode === "Terminal" && <TerminalName group={terminal} key={terminal.active.id} />}
              <button
                type="button"
                className="logo-button right-toggle"
                aria-label={islandLabel}
                title={islandLabel}
                disabled={islandMax < islandMin}
                aria-expanded={islandOpen}
                aria-controls="right-island"
                onClick={() => setIslandOpen(open => !open)}
              >
                <PanelRightIcon open={islandOpen} />
              </button>
            </div>
            <div className="canvas-columns">
              <div className="window-content">
                <div className="mode-page" hidden={canvasMode !== "Files"}>
                  <Suspense fallback={<span className="editor-loading">Loading editor…</span>}>
                    {drafts.file ? (
                      <CodeEditor preferences={settings} onStatus={setEditorStatus} file={drafts.file} files={drafts.files} jump={drafts.jump} onEdit={drafts.edit} />
                    ) : <span className="editor-loading">No file open</span>}
                  </Suspense>
                </div>
                <div className="mode-page" hidden={canvasMode !== "Browser"}>
                  <BrowserPages group={browser} />
                </div>
                {terminal.tabs.map(t => (
                  <ScratchTerminal onExit={exitCode => terminal.update({ exitCode })} key={t.id} files={drafts.files}
                    active={canvasMode === "Terminal" && terminal.active.id === t.id && rightOpen} />
                ))}
              </div>
              <div
                id="right-island"
                className="island-slot"
                style={{ flexBasis: islandOpen ? islandWidth + 8 : 8 }}
              >
                <div
                  className="sidebar-resizer island-resizer"
                  role="separator"
                  aria-label="Đổi chiều rộng đảo bên phải"
                  aria-orientation="vertical"
                  aria-valuemin={0}
                  aria-valuemax={islandMax}
                  aria-valuenow={islandOpen ? islandWidth : 0}
                  tabIndex={0}
                  onPointerDown={event => startResize(event, "island")}
                  onPointerMove={moveResize}
                  onPointerUp={endResize}
                  onPointerCancel={endResize}
                  onLostPointerCapture={endResize}
                  onDoubleClick={() => resizeIsland(EXPLORER_DEFAULT)}
                  onKeyDown={event => {
                    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
                    event.preventDefault()
                    if (islandOpen) resizeIsland(islandWidth + (event.key === "ArrowLeft" ? 8 : -8))
                    else if (event.key === "ArrowLeft") resizeIsland(islandWidth)
                  }}
                >
                  <div className="sidebar-grip" aria-hidden="true">
                    <EllipsisVertical size={16} />
                  </div>
                </div>
                <div className="window-content" inert={!islandOpen}>
                  <div className="mode-page" hidden={canvasMode !== "Files"}>
                    <Explorer drafts={drafts} search={fileTool === "search"} closeSearch={() => setFileTool("files")} />
                    <div className="island-tools">
                      {([
                        [Files, "Files"],
                        [Search, "Search"],
                        [GitBranch, "Source Control"],
                        [MessageSquareCheck, "Reviews"],
                      ] as const).map(([Icon, label]) => (
                        <button key={label} type="button" title={label} aria-label={label}
                          disabled={label !== "Files" && label !== "Search"}
                          aria-pressed={label === "Search" ? fileTool === "search" : label === "Files" && fileTool !== "search"}
                          onClick={() => setFileTool(label === "Search" ? "search" : "files")}>
                          <Icon size={16} />
                        </button>
                      ))}
                    </div>
                  </div>
                  {canvasMode !== "Files" && (
                    <TabList browser={canvasMode === "Browser"}
                      group={canvasMode === "Browser" ? browser : terminal} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <StatusBar mode={rightOpen && !compact && (expanded || inTools) ? canvasMode : "Chat"}
          project={currentProject} editor={drafts.file ? editorStatus : undefined}
          browser={browser} terminal={terminal} turns={chats.turns} notifications={notifications}
          warning={[projects.memoryOnly && "Projects", chats.memoryOnly && "Chat history",
            drafts.memoryOnly && "Files"].filter(Boolean).join(", ")} />
      </section>

      <Settings dialog={settingsDialog} {...preferences} />
      <ProjectDialog projects={projects} onCreated={() => {
        setIsProjectsOpen(true)
        if (projectList.current) projectList.current.scrollTop = 0
      }} />
      {isProjectMenuOpen &&
        projectMenuPosition &&
        createPortal(
          <div
            ref={projectMenuPanelRef}
            className="sidebar-menu"
            role="menu"
            aria-label="Create New Project"
            style={{ top: projectMenuPosition.top, left: projectMenuPosition.left }}
          >
            <button
              type="button"
              role="menuitem"
              className="sidebar-menu-item"
              onClick={() => {
                setIsProjectMenuOpen(false)
                setProjectMenuPosition(null)
                setSshTipPosition(null)
                projects.dialog.current?.showModal()
              }}
            >
              <FolderPlus />
              <span className="sidebar-menu-label">New Project</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="sidebar-menu-item"
              aria-describedby="ssh-host-tip"
              onMouseEnter={(event) => {
                const rect = event.currentTarget.getBoundingClientRect()
                setSshTipPosition({
                  top: rect.top + rect.height / 2,
                  left: rect.right + 8,
                })
              }}
              onMouseLeave={() => setSshTipPosition(null)}
              onFocus={(event) => {
                const rect = event.currentTarget.getBoundingClientRect()
                setSshTipPosition({
                  top: rect.top + rect.height / 2,
                  left: rect.right + 8,
                })
              }}
              onBlur={() => setSshTipPosition(null)}
              onClick={() => {
                setIsProjectMenuOpen(false)
                setProjectMenuPosition(null)
                setSshTipPosition(null)
              }}
            >
              <SquareTerminal />
              <span className="sidebar-menu-label">SSH Host…</span>
            </button>
          </div>,
          document.body,
        )}

      {isSortMenuOpen &&
        sortMenuPosition &&
        createPortal(
          <div
            ref={sortMenuPanelRef}
            className="sidebar-menu"
            role="menu"
            aria-label="Sort by"
            style={{ top: sortMenuPosition.top, left: sortMenuPosition.left }}
          >
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={sortBy === option.value}
                className="sidebar-menu-item"
                onClick={() => {
                  setSortBy(option.value)
                  setIsSortMenuOpen(false)
                  setSortMenuPosition(null)
                }}
              >
                <span className="sidebar-menu-label">{option.label}</span>
                {sortBy === option.value && <Check />}
              </button>
            ))}
          </div>,
          document.body,
        )}

      {sshTipPosition &&
        createPortal(
          <div
            id="ssh-host-tip"
            className="float-tooltip"
            role="tooltip"
            style={{ top: sshTipPosition.top, left: sshTipPosition.left }}
          >
            Create a project on a machine you reach over SSH. It opens in that
            host's own window.
          </div>,
          document.body,
        )}
    </>
  )
}
