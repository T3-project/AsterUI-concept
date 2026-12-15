import { resolveFrame } from "./frameModel"
import { WindowControls } from "./WindowDecoration"
import { tr, projectLabel } from "./i18n"
import {
  Archive, Check, ChevronDown, ChevronRight, EllipsisVertical, Files,
  Folder, FolderPlus, FolderOpen, FilePlus2, GitFork, Maximize, MessageSquareCheck, Minimize, PanelRight, Plus,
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
import { EditorView } from "./EditorView"
import { EditorDeck } from "./EditorDeck"
import { Explorer } from "./Explorer"
import { AddressBar, BrowserPages, TabList, TerminalName } from "./CanvasTabs"
import { useCanvasTabs } from "./useCanvasTabs"
import ScratchTerminal from "./ScratchTerminal"
import { useDrafts } from "./drafts"
import "./App.css"
import "./editor.css"
import { useStored, read, write } from "./storage"
import { useCommands } from "./useCommands"
import { useStudio } from "./useStudio"
import { isFilePanel, type Tool, type FilePanel } from "./work"
import { workspaceProject } from "./workspaceLinks"
import { ForkDialog } from "./BranchTools"
import "./links.css"
import { AsterLogo } from "./AsterLogo"
import { WorkspaceTabs } from "./WorkspaceTabs"
import { Checkpoint, Workbench, FilePanelView } from "./Workbench"
import { icons } from "./toolIcons"
import "./studio.css"
import "./workspace.css"
import { conversations as defaultProject, projectFor, projectPrefix } from "./projectModel"

import "./editor-view.css"
import "./window-decoration.css"

const AIManager = lazy(() => import("./ai/AIManager"))

// Delay the first editor/preview mount. Keep the mounted view when switching
// tools so an editor's undo stack and a preview's page state survive.
function OnFirstShow({ visible, children }: { visible: boolean; children: React.ReactNode }) {
  const [seen, setSeen] = useState(visible)
  if (visible && !seen) setSeen(true)
  return seen || visible ? children : null
}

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
  const chats = useChatSessions()
  const activeProject = chats.active && (chats.turns[0].prompt.project ?? defaultProject.name)
  const projects = useProjects(activeProject)
  const baseProject = projectFor(activeProject ?? projects.selected, projects.items)
  const project = workspaceProject(baseProject, chats.active?.workspaceId)
  const currentProject = project.name
  const scope = projectPrefix(project)
  const prefix = scope+"layout."
  const legacy = project.legacy && "aster.layout."+chats.activeId+"."
  const preferences = usePreferences()
  const { settings } = preferences
  const frame = resolveFrame(settings.decoration)
  const settingsDialog = useRef<HTMLDialogElement>(null)
  const [desktopSidebar, setDesktopSidebar] = useStored(prefix+"sidebar",settings.sidebar,legacy && legacy+"sidebar")
  const [preferredSidebar, setSidebarWidth] = useStored(prefix+"sideWidth",SIDEBAR_DEFAULT,legacy && legacy+"sideWidth")

  const [inTools, setInTools] = useState(false)
  const [editorStatus, setEditorStatus] = useState<EditorStatus>()
  const [rightView, setRightView] = useStored<"closed" | "split" | "expanded">(prefix+"view",settings.rightCanvas ? "split" : "closed",legacy && legacy+"view")
  const [bodyWidth, setBodyWidth] = useState(() => window.innerWidth)
  const compact = bodyWidth < 680
  const [mobilePanel, setMobilePanel] = useState<"chat" | "sidebar" | "tools">("chat")
  const isSidebarOpen = compact ? mobilePanel === "sidebar" : desktopSidebar
  const rightOpen = compact ? mobilePanel === "tools" : rightView !== "closed"
  const expanded = compact ? rightOpen : rightView === "expanded"
  const sidebarMax = Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, bodyWidth - MAIN_CANVAS_MIN - RIGHT_PANEL_MIN - 32))
  const floating = !compact && settings.sidebarMode === "Floating"
  const rail = !compact && settings.sidebarMode !== "Default"
  const sidebarWidth = rail?46:compact ? Math.min(268, bodyWidth - 40) : Math.min(preferredSidebar, sidebarMax)

  function showChat() {
    if (compact) setMobilePanel("chat")
    else setRightView(view=>view==="expanded"?"split":view)
    setInTools(false)
  }

  function showTools() {
    if (compact) setMobilePanel("tools")
    else setRightView(view=>view==="closed"?"split":view)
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
  }, [expanded, compact, isSidebarOpen,setRightView])
  const [preferredWidth, setPreferredWidth] = useStored<number | null>(prefix+"width",null,legacy && legacy+"width")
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

  const [isConversationsOpen, setIsConversationsOpen] = useState(true)
  const [archive,toggleArchive]=useState(false)
  const archived=chats.sessions.filter(x=>x.archived)
  const unsent=useMemo(()=>{
    const rows:{id:string;title:string;project?:string}[]=[]
    try{
      for(const key of Object.keys(localStorage)){
        if(!key.startsWith("aster.draft."))continue
        const id=key.slice("aster.draft.".length)
        const data=read(key,{text:"",project:defaultProject.name,attachment:""})
        if(id!==chats.activeId&&!chats.sessions.some(s=>s.id===id))rows.push({id,title:data.text||data.attachment||"Context",project:data.project})
      }
    }catch { /* private browsing */ }
    return rows
  },[chats.sessions,chats.activeId])
  const projectList = useRef<HTMLDivElement>(null)
  const { groups, conversations } = useMemo(
    () => sessionsByProject(chats.sessions.filter(x=>!x.archived).sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)), projects.names), [chats.sessions, projects.names])
  const [collapsedProjects, setCollapsedProjects] = useState<string[]>([])
  function changeProject(name: string, next?: string) {
    if (name === next) return
    const destination = next ?? defaultProject.name
    try {
      for (const key of Object.keys(localStorage)) {
        if (!key.startsWith("aster.draft.")) continue
        const draft = read<{project?: string}>(key, {})
        if (draft.project === name) write(key, {...draft, project: destination})
      }
    } catch { /* private browsing */ }
    projects.change(name, next)
    chats.changeProject(name, destination)
    setCollapsedProjects(old => old.flatMap(item => item !== name ? [item] : next ? [next] : []))
    if (!next && groups.get(name)?.length) setIsConversationsOpen(true)
  }
  function revealGroup(name?: string) {
    if (name && groups.has(name)) {
      setIsProjectsOpen(true)
      setCollapsedProjects(old => old.filter(item => item !== name))
    } else setIsConversationsOpen(true)
  }
  const listProps = {patch:chats.patch, activeId: chats.activeId, onOpen: (id: string) => { showChat(); chats.open(id) }, onRename: chats.rename, onDelete: chats.remove }
  const chatJump = useRef<(index?: number) => void>(null)
  function openSessionAt(id: string, index?: number) {
    flushSync(() => {
      showChat()
      revealGroup(chats.sessions.find(s => s.id === id)?.turns[0].prompt.project)
      chats.open(id)
    })
    if (index !== undefined) chatJump.current?.(index)
  }
  function newSession(name = currentProject) {
    showChat()
    projects.select(name)
    chats.start()
    revealGroup(name)
  }
  function draftRows(name: string) {
    const rows = unsent.filter(x => projectFor(x.project,projects.items).name === name)
    if (!rows.length) return null
    return <div className="conversation-list">
      {rows.map(x=><button key={x.id} className="sidebar-item" onClick={()=>{
        projects.select(name)
        showChat()
        chats.open(x.id)
      }}><span>{tr("Draft ·")} {x.title}</span></button>)}
    </div>
  }

  const [isProjectsOpen, setIsProjectsOpen] = useState(true)
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false)
  const [sortBy, setSortBy] = useStored<SortOption>("aster.sort","created")
  const sortedProjects=[...projects.names]
  if(sortBy!=="created"){
    const time=(name:string)=>{
      const items=groups.get(name)??[]
      if(!items.length)return 0
      const times=items.map(x=>x.updatedAt)
      return sortBy==="first-modified"?Math.min(...times):Math.max(...times)
    }
    sortedProjects.sort((a,b)=>time(b)-time(a))
  }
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
  const drafts = useDrafts(project,chats.activeId)
  const browser = useCanvasTabs(scope+"browser",project.legacy && "browser."+chats.activeId)
  const terminal = useCanvasTabs(scope+"terminal",project.legacy && "terminal."+chats.activeId)
  function revealSidebar(){
    flushSync(()=>{if(compact)setMobilePanel("sidebar");else{setDesktopSidebar(true);if(expanded)setRightView("split")}})
  }
  const [fileTool, setFileTool] = useStored<"files" | "search" | FilePanel>(scope+"fileTool","files")
  // Keep the user's wide layout when switching between a narrow and a wide tool canvas.
  const toolWidth = compact || expanded ? bodyWidth - 16 : rightWidth
  const wideIsland = useStored(prefix+"island",true,legacy && legacy+"island")
  const narrowIsland = useStored(prefix+"smallIsland",false,legacy && legacy+"smallIsland")
  const [islandRequested, setIslandOpen] = toolWidth < 420 ? narrowIsland : wideIsland
  function showFilePanel(panel: FilePanel | "files") {
    setFileTool(panel)
    setIslandOpen(true)
  }
  const studio = useStudio(chats,baseProject,projects.items,drafts,browser,terminal,settings.tool,showChat,showTools,chatJump,revealSidebar,showFilePanel,rightOpen)
  const notifications=useNotifications(studio.jobs)
  const canvasMode = studio.tool
  const ToolIcon = icons[canvasMode]
  const fileOrigin=chats.turns.findLastIndex(t=>t.work?.patches?.some(p=>p.path===drafts.file?.name&&["committed","accepted"].includes(p.state)))
  const standard = canvasMode==="Files" || canvasMode==="Browser" || canvasMode==="Terminal"
  function closeTool(...names:Tool[]){
    if(!studio.close(names)) {showChat();setRightView("closed")}
  }
  const [islandSize, setIslandSize] = useStored(prefix+"explorer",EXPLORER_DEFAULT,legacy && legacy+"explorer")
  const islandMax = Math.max(0, toolWidth - 8 - 64)
  const islandMin = 126
  const islandOpen = standard && islandRequested && islandMax >= islandMin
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

  function showExplorer() {studio.open("Files");setIslandOpen(true);setFileTool("files")}
  function openProject(name:string){
    if(chats.turns.length || name !== currentProject)chats.start()
    showChat()
    projects.select(name)
    revealGroup(name)
  }
  const [focusLayout,setFocusLayout]=useStored<{side:boolean;view:typeof rightView}|null>(prefix+"focus",null,legacy && legacy+"focus")
  const keys=useCommands(studio,browser,terminal,{
    revealSidebar,
    resources:()=>studio.ai.open(),
    settings:()=>settingsDialog.current?.showModal(),
    new:()=>newSession(), newProject:()=>projects.show("new"), openProject:()=>projects.show("open"),
    expand:()=>{if(!studio.tabs.length)studio.open(canvasMode);if(compact)setMobilePanel(rightOpen?"chat":"tools");else setRightView(expanded?"split":"expanded")},
    prompt:()=>{showChat();requestAnimationFrame(()=>studio.composer.current?.focus())},
    explorer:()=>{if(canvasMode==="Files"&&rightOpen&&fileTool==="files")setIslandOpen(!islandOpen);else showExplorer()},
    showExplorer, projectSearch:()=>{showExplorer();setFileTool("search")},
    toggleWrap:()=>preferences.change({wrap:!settings.wrap}),
    toggleReader:()=>{
      studio.open("Files")
      if(drafts.file) drafts.setReader(!drafts.reading)
    },
    sideView:()=>{
      studio.open("Files")
      drafts.pin(drafts.reference ? undefined : drafts.file?.name)
    },
    rail:()=>preferences.change({sidebarMode: settings.sidebarMode === "Icons Only" ? "Default" : "Icons Only"}),
    close:()=>{if(rightOpen)closeTool(canvasMode)},
    terminal:()=>{if(canvasMode==="Terminal"&&rightOpen){showChat();setRightView("closed")}else studio.open("Terminal")},
    focus:()=>{
      if(focusLayout){setDesktopSidebar(focusLayout.side);setRightView(focusLayout.view);setFocusLayout(null)}
      else {setFocusLayout({side:desktopSidebar,view:rightView});showChat();setDesktopSidebar(false);setRightView("closed")}
    },
    reset:()=>{
      if(!compact && !studio.tabs.length)studio.open(canvasMode)
      setSidebarWidth(SIDEBAR_DEFAULT);setPreferredWidth(null);setIslandSize(EXPLORER_DEFAULT)
      wideIsland[1](true);narrowIsland[1](false);setDesktopSidebar(true);setRightView("split")
      setFocusLayout(null);preferences.change({sidebarMode:"Default"});setMobilePanel("chat")
    },
    model:()=>{showChat();requestAnimationFrame(()=>document.querySelector<HTMLButtonElement>(".picker-star")?.click())},
    permission:()=>{showChat();requestAnimationFrame(()=>document.querySelector<HTMLButtonElement>(".picker-shield")?.click())},
  })
  const nudgeWidth = (delta: number) =>
    setSidebarWidth(clampWidth(sidebarWidth + delta))

  return (
    <>
      <section className="window" aria-label="Aster">
        <header className="titlebar" data-tools={rightOpen} data-frame={frame}>
          <WindowControls key={frame} frame={frame} />
          <AsterLogo sidebarVisible={sidebarVisible} mode={settings.sidebarMode}
            shortcut={keys.hint("sidebar")}
            onModeChange={sidebarMode => {
              preferences.change({sidebarMode})
              if (!sidebarVisible) revealSidebar()
            }}
            onClick={() => {
              if (compact) setMobilePanel(sidebarVisible ? "chat" : "sidebar")
              else {
                if (expanded) setRightView("split")
                setDesktopSidebar(!sidebarVisible)
              }
            }}
          />
          <SessionSearch s={studio} ref={keys.palette} profile={keys.profile} run={keys.run} showJob={keys.showJob}
            alerts={notifications} names={[defaultProject.name,...projects.names]} project={openProject}
            showFolder={path=>{showExplorer();drafts.reveal(path);drafts.expand(old=>new Set([...old,path]))}}
            onSelect={openSessionAt} />
          <WorkspaceTabs s={studio} visible={rightOpen} compact={compact} expanded={expanded} focused={!!focusLayout}
            close={closeTool} run={keys.run} hint={keys.hint} />
          {rightOpen && !compact && (
            <button
              type="button"
              className="canvas-expand"
              aria-label={tr(expandLabel)}
              title={tr(expandLabel+" · "+keys.hint("expand"))}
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
            aria-label={tr(rightLabel)}
            title={tr(rightLabel+" · "+keys.hint("right"))}
            aria-expanded={rightOpen}
            aria-controls="right-canvas"
            onClick={() => {
              if (!rightOpen) studio.open(studio.tool)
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
          style={{
            "--sidebar-width": `${sidebarWidth}px`,
            "--floating-width": `${Math.max(224, Math.min(preferredSidebar, SIDEBAR_MAX))}px`,
          } as CSSProperties}
        >
          <div
            data-floating={floating}
            inert={expanded || !isSidebarOpen}
            className={`sidebar-slot${isSidebarOpen ? "" : " is-collapsed"}`}
          >
            <aside
              className="sidebar" data-rail={rail && !floating} data-compact={settings.compact}
              data-menu-open={isProjectMenuOpen || isSortMenuOpen}
              aria-label={tr("Thanh bên")}
              aria-hidden={!isSidebarOpen}
              inert={!isSidebarOpen}
            >
              <button type="button" className="sidebar-item new-conversation" title={tr("New Conversation") + " · " + keys.hint("new")} aria-label={tr("New Conversation")} onClick={()=>newSession()}>
                <Plus />
                <span>{tr("New Conversation")}</span>
              </button>
              <AgentPanel studio={studio} showJob={keys.showJob} />
              <Automations studio={studio} />
              <Plugins studio={studio}/>
              <div className="sidebar-section">
                <button
                  type="button"
                  className="sidebar-section-toggle"
                  title={defaultProject.location}
                  aria-expanded={isConversationsOpen}
                  onClick={() => setIsConversationsOpen((open) => !open)}
                >
                  <span>{tr("Conversations")}</span>
                  <ChevronDown className={`sidebar-chevron${isConversationsOpen ? "" : " is-collapsed"}`} />
                </button>
                <button
                  type="button"
                  className="sidebar-add-button"
                  aria-label={tr("New Conversation")}
                  data-tooltip={tr("New Conversation")}
                  onClick={()=>newSession(defaultProject.name)}
                >
                  <Plus />
                </button>
              </div>
              {isConversationsOpen && draftRows(defaultProject.name)}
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
                  <span>{tr("Projects")}</span>
                  <ChevronDown className={`sidebar-chevron${isProjectsOpen ? "" : " is-collapsed"}`} />
                </button>
                <div className="sidebar-section-actions" ref={projectMenuRef}>
                  <button
                    type="button"
                    className="sidebar-icon-button"
                    aria-label={tr("New or Open Project")}
                    data-tooltip="New or Open Project"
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
                      aria-label={tr("Sort by")}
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
                <div className="conversation-list project-list" ref={projectList} role="group" aria-label={tr("Projects")}>
                  {sortedProjects.map(name => {
                    const sessions = groups.get(name)!
                    const open = !collapsedProjects.includes(name)
                    const draftsInProject = draftRows(name)
                    return (
                      <div key={name}>
                        <div className="conversation-row">
                          {(sessions.length > 0 || draftsInProject) && (
                            <button type="button" className="conversation-toggle" aria-expanded={open}
                              aria-label={tr(`${open ? "Collapse" : "Expand"} ${name}`)}
                              onClick={() => setCollapsedProjects(old => open ? [...old, name] : old.filter(n => n !== name))}>
                              <ChevronRight size={13} />
                            </button>
                          )}
                          <button type="button" title={tr(projectFor(name,projects.items).location)} className="sidebar-item"
                            aria-current={name === currentProject ? "true" : undefined}
                            onClick={() => openProject(name)}>
                            <Folder /><span>{name}</span>
                          </button>
                          <SidebarItemMenu title={name} projectNames={projects.names}
                            memory={()=>{flushSync(()=>openProject(name));studio.open("Memory")}}
                            rename={next => changeProject(name, next)} remove={() => changeProject(name)} />
                        </div>
                        {open && draftsInProject}
                        {open && sessions.length > 0 && (
                          <ConversationList label={name} sessions={sessions} {...listProps} />
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
              {archived.length>0&&<>
                <button className="sidebar-item archived-button" aria-expanded={archive} onClick={()=>toggleArchive(!archive)}><Archive/><span>{tr("Archived ·")} {archived.length}</span></button>
                {archive&&<ConversationList sessions={archived} {...listProps} label="Archived"/>}
              </>}
              <button
                type="button"
                className="sidebar-item sidebar-item-bottom" title={tr("Settings · "+keys.hint("settings"))} aria-label={tr("Settings")} onClick={() => settingsDialog.current?.showModal()}
              >
                <SlidersHorizontal />
                <span>{tr("Settings")}</span>
              </button>

            </aside>
            <div className="sidebar-grip" aria-hidden="true">
              <EllipsisVertical size={16} />
            </div>
            <div
              className="sidebar-resizer"
              role="separator"
              aria-orientation="vertical"
              aria-label={tr("Kéo để đổi chiều rộng thanh bên")}
              aria-valuemin={SIDEBAR_MIN}
              aria-valuemax={sidebarMax}
              aria-valuenow={sidebarWidth}
              title={tr("Kéo để đổi chiều rộng")}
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
            <button type="button" className="sidebar-backdrop" aria-label={tr("Đóng thanh bên")} onClick={showChat} />
          )}
          <div className="window-content chat-canvas" inert={expanded || (compact && isSidebarOpen)}
            style={{ "--chat-font": settings.chatSize + "px" } as CSSProperties}
            onFocusCapture={() => setInTools(false)} onPointerDownCapture={() => setInTools(false)}>
            <ChatCanvas onFirst={revealGroup} studio={studio} projects={projects} ref={chatJump} key={chats.activeId} smoke={settings.smoke && !isSidebarOpen && !rightOpen} showMap={settings.turnMap}
              onOpenSession={openSessionAt} turns={chats.turns} onUpdate={turns => {
                if (!chats.turns.length) revealGroup(turns[0].prompt.project)
                chats.update(turns)
              }} onFork={studio.requestFork} />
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
              aria-label={tr("Đổi chiều rộng canvas bên phải")}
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
              {!standard&&<div className="tool-title"><ToolIcon size={15}/>{tr(canvasMode)}</div>}
              {canvasMode==="Terminal"&&<button className="mini" onClick={()=>studio.attach(studio.terminalSource)}>{tr("Send output")}</button>}
              {canvasMode==="Files"&&fileOrigin>=0&&!studio.selection&&<button className="mini" title={tr("Jump to request")} onClick={()=>studio.reveal(fileOrigin)}>↖ #{fileOrigin+1}</button>}

              {canvasMode === "Files" && <>
                <FileBar key={project.id} drafts={drafts} showExplorer={showExplorer}/>
                <EditorView drafts={drafts} preferences={preferences}/>
              </>}
              {canvasMode === "Browser" && (
                <AddressBar group={browser} key={project.id + ":" + browser.active.id + ":" + browser.active.index} />
              )}
              {canvasMode === "Terminal" && <TerminalName group={terminal} key={project.id+":"+terminal.active.id} />}
              <button
                type="button"
                className="logo-button right-toggle"
                aria-label={tr(islandLabel)}
                title={tr(islandLabel)}
                style={{display:standard?undefined:"none"}} disabled={islandMax < islandMin}
                aria-expanded={islandOpen}
                aria-controls="right-island"
                onClick={() => setIslandOpen(open => !open)}
              >
                <PanelRightIcon open={islandOpen} />
              </button>
            </div>
            <div className="canvas-columns" data-standard={standard}>
              <div className="window-content">
                {!standard && <Workbench s={studio}/>}
                <div className="mode-page" hidden={canvasMode !== "Files"}>
                  <OnFirstShow key={project.id} visible={rightOpen && canvasMode==="Files"}>
                    <EditorDeck studio={studio} drafts={drafts} settings={settings} line={editorStatus?.lineNumber}
                      onStatus={setEditorStatus} onSelection={studio.setSelection}>
                        <div className="empty-editor">
                          <FolderOpen size={25} strokeWidth={1.4}/>
                          <strong>{projectLabel(currentProject)}</strong>
                          <span title={tr(project.location)}>{tr(project.location)}</span>
                          <button type="button" onClick={() => keys.run(drafts.files.length ? "open" : "file")}>
                            {drafts.files.length ? <Search size={14}/> : <FilePlus2 size={14}/>}
                            {tr(drafts.files.length ? "Open file" : "Create file")}
                          </button>
                        </div>
                    </EditorDeck>
                  </OnFirstShow>
                </div>
                <div className="mode-page" hidden={canvasMode !== "Browser"}>
                  {studio.tabs.includes("Browser") && <OnFirstShow key={project.id} visible={rightOpen && canvasMode==="Browser"}>
                    <BrowserPages key={project.id+":"+browser.active.id+":"+browser.active.revision} group={browser} studio={studio} />
                  </OnFirstShow>}
                </div>
                <ScratchTerminal studio={studio} location={project.location} group={terminal} key={project.id+":"+terminal.active.id} files={drafts.files}
                  active={canvasMode === "Terminal" && rightOpen} />
              </div>
              <div
                id="right-island"
                className="island-slot"
                style={{ flexBasis: islandOpen ? islandWidth + 8 : 8 }}
              >
                <div
                  className="sidebar-resizer island-resizer"
                  role="separator"
                  aria-label={tr("Đổi chiều rộng đảo bên phải")}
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
                    <div className="mode-page" hidden={isFilePanel(fileTool)}>
                      <Explorer root={currentProject} key={project.id} drafts={drafts} search={fileTool === "search"} closeSearch={() => setFileTool("files")} />
                    </div>
                    {canvasMode === "Files" && isFilePanel(fileTool) && (
                      <FilePanelView key={studio.id} s={studio} panel={fileTool} />
                    )}
                    <div className="island-tools">
                      {([
                        [Files, "Files", "files"],
                        [Search, "Search", "search"],
                        [GitFork, "Source Control", "Source Control"],
                        [MessageSquareCheck, "Reviews", "Reviews"],
                      ] as const).map(([Icon, label, value]) => (
                        <button key={label} type="button" title={tr(label)} aria-label={tr(label)}
                          aria-pressed={fileTool === value}
                          onClick={() => isFilePanel(value) ? studio.open(value) : setFileTool(value)}>
                          <Icon size={16} />
                        </button>
                      ))}
                    </div>
                  </div>
                  {standard && canvasMode !== "Files" && (
                    <TabList key={project.id+canvasMode} browser={canvasMode === "Browser"}
                      group={canvasMode === "Browser" ? browser : terminal} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <StatusBar command={keys.run} studio={studio} mode={rightOpen && (expanded || inTools) ? canvasMode : "Chat"}
          project={currentProject} editor={drafts.file ? editorStatus : undefined}
          browser={browser} terminal={terminal} turns={chats.turns} notifications={notifications}
          warning={[projects.memoryOnly && "Projects", chats.memoryOnly && "Chat history",
            drafts.memoryOnly && "Files"].filter(Boolean).join(", ")} />
      </section>

      {studio.ai.view && <Suspense fallback={null}><AIManager s={studio}/></Suspense>}
      {studio.forkRequest && <ForkDialog s={studio} onDone={() => {
        revealGroup(currentProject)
        if (!compact) setDesktopSidebar(true)
        showChat()
      }} />}
      {studio.restore!==undefined&&<Checkpoint s={studio}/>}
      <Settings profile={keys.profile} save={keys.save} dialog={settingsDialog} {...preferences} />
      <ProjectDialog projects={projects} onCreated={() => {
        chats.start()
        if(compact) setMobilePanel("tools")
        setInTools(true)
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
            aria-label={tr("New or Open Project")}
            style={{ top: Math.min(projectMenuPosition.top, window.innerHeight - 122), left: projectMenuPosition.left }}
          >
            <button
              type="button"
              role="menuitem"
              className="sidebar-menu-item"
              onClick={() => {
                setIsProjectMenuOpen(false)
                setProjectMenuPosition(null)
                setSshTipPosition(null)
                projects.show("new")
              }}
            >
              <FolderPlus />
              <span className="sidebar-menu-label">{tr("New Project")}</span>
            </button>
            <button type="button" role="menuitem" className="sidebar-menu-item" onClick={() => {
              setIsProjectMenuOpen(false)
              setProjectMenuPosition(null)
              setSshTipPosition(null)
              projects.show("open")
            }}>
              <FolderOpen />
              <span className="sidebar-menu-label">{tr("Open Project…")}</span>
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
              <span className="sidebar-menu-label">{tr("SSH Host…")}</span>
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
            aria-label={tr("Sort by")}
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
                <span className="sidebar-menu-label">{tr(option.label)}</span>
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
            {tr("Create a project on a machine you reach over SSH. It opens in that host's own window.")}
          </div>,
          document.body,
        )}
    </>
  )
}
