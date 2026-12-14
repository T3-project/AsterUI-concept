import { tr } from "../i18n"
import { projectNameError } from "../projectModel"
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react"
import { ChevronRight, Ellipsis, Pencil, Trash2, Pin, Archive, NotebookPen } from "lucide-react"
import { useSmoothScroll } from "../useSmoothScroll"
import {busy,pending} from "../work"
import type { Session } from "./sessions"
import "./conversation-list.css"

type Props = {
  label?: string
  sessions: readonly Session[]
  activeId: string
  onOpen: (id: string) => void
  onRename: (id: string, title: string) => void
  patch:(id:string, data:Partial<Session>)=>void
  onDelete: (id: string) => void
}

export function SidebarItemMenu({ title, rename, remove, projectNames,session,patch,memory }: {
  session?:Session;patch?:Props["patch"];memory?:()=>void
  projectNames?: string[]
  title: string
  rename: (name: string) => void
  remove: () => void
}) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<"menu" | "rename" | "delete">("menu")

  function position() {
    const menu = panel.current!
    const rect = trigger.current!.getBoundingClientRect()
    menu.style.left = Math.max(8, Math.min(rect.left, innerWidth - menu.offsetWidth - 8)) + "px"
    menu.style.top = (rect.bottom + menu.offsetHeight + 12 < innerHeight
      ? rect.bottom + 4 : Math.max(8, rect.top - menu.offsetHeight - 4)) + "px"
  }

  useLayoutEffect(() => {
    if (mode === "menu") return
    position()
    panel.current?.querySelector("input")?.select()
    if (mode === "delete") panel.current?.querySelector("button")?.focus()
  }, [mode])

  return <>
    <button ref={trigger} type="button" className="conversation-more" aria-label={tr(`Options for ${title}`)}
      popoverTarget={id} title={tr("More options")}><Ellipsis size={15} /></button>
    <div id={id} ref={panel} popover="auto" className="sidebar-menu conversation-menu"
      onToggle={event => {
        if (event.newState === "closed") setMode("menu")
        else {
          position()
          panel.current?.querySelector("button")?.focus()
        }
      }}>
      {mode === "menu" ? <>
        {session&&patch&&<>
          <button className="sidebar-menu-item" onClick={()=>{panel.current?.hidePopover();patch(session.id,{pinned:!session.pinned})}}><Pin/>{tr(session.pinned?"Unpin":"Pin")}</button>
          <button className="sidebar-menu-item" onClick={()=>{panel.current?.hidePopover();patch(session.id,{archived:!session.archived})}}><Archive/>{tr(session.archived?"Restore":"Archive")}</button>
        </>}
        {memory&&<button className="sidebar-menu-item" onClick={()=>{panel.current?.hidePopover();memory()}}><NotebookPen/>{tr("Project memory")}</button>}
        <button className="sidebar-menu-item" onClick={() => setMode("rename")}><Pencil />{tr("Rename")}</button>
        <button className="sidebar-menu-item danger" onClick={() => setMode("delete")}><Trash2 />{tr("Delete")}</button>
      </> : (
        <form onSubmit={event => {
          event.preventDefault()
          const name = String(new FormData(event.currentTarget).get("title") ?? "").trim()
          if (mode === "rename" && !name) return
          panel.current?.hidePopover()
          if (mode === "rename") rename(name)
          else remove()
        }}>
          {mode === "rename" ? <input name="title" aria-label={tr(projectNames ? "Project name" : "Conversation name")} required
            maxLength={projectNames ? 80 : undefined}
            onChange={event => {
              const input = event.currentTarget
              const name = input.value.trim().toLowerCase()
              input.setCustomValidity(projectNames ? projectNameError(name, projectNames.filter(n => n !== title)) : "")
            }}
            pattern=".*\S.*" defaultValue={title} /> : <>
              <strong>{tr("Delete “")}{title}”?</strong>
              {projectNames && <p>{tr("Chats move to Conversations. The browser copy and project instructions will be removed. Files on disk stay intact.")}</p>}
            </>}
          <div>
            <button type="button" onClick={() => panel.current?.hidePopover()}>{tr("Cancel")}</button>
            <button className={mode === "delete" ? "danger" : ""} type="submit">
              {tr(mode === "rename" ? "Save" : "Delete")}
            </button>
          </div>
        </form>
      )}
    </div>
  </>
}

// Insert ancestors before their newest descendant so recently active trees rise together.
function groupSessions(sessions: readonly Session[]) {
  const byId = new Map(sessions.map(s => [s.id, s]))
  const children = new Map<string | undefined, Session[]>()
  const seen = new Set<string>()
  function add(session: Session) {
    if (seen.has(session.id)) return
    seen.add(session.id)
    const parent = session.branch && byId.get(session.branch.parentId)
    if (parent) add(parent)
    const group = children.get(parent?.id) ?? []
    group.push(session)
    children.set(parent?.id, group)
  }
  sessions.forEach(add)
  return children
}

export default function ConversationList({ label = "Conversations", sessions, activeId, onOpen, onRename, onDelete, patch }: Props) {
  const list = useSmoothScroll()
  const current = useRef<HTMLButtonElement>(null)
  const [collapsed, setCollapsed] = useState<string[]>([])
  const groups = useMemo(() => groupSessions(sessions), [sessions])
  const firstId = sessions[0]?.id

  useLayoutEffect(() => {
    current.current?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [activeId, firstId])

  function row(session: Session, depth: number) {
    const {id,title,branch}=session
    const state=session.turns.some(busy)?"Working":session.turns.some(pending)?"Needs review":""
    const children = groups.get(id)
    // A new fork becomes the first child and reveals its branch automatically.
    const toggleKey = children?.[0].id ?? ""
    const open = !collapsed.includes(toggleKey)
    return (
      <div key={id}>
        <div className="conversation-row" style={{ paddingLeft: Math.min(depth, 4) * 12 }}>
          {children && (
            <button type="button" className="conversation-toggle" aria-expanded={open}
              aria-label={tr(open?"Collapse":"Expand")+" "+tr("forks of")+" "+title}
              onClick={() => setCollapsed(open ? [...collapsed, toggleKey] : collapsed.filter(key => key !== toggleKey))}>
              <ChevronRight size={13} />
            </button>
          )}
          <button ref={id === activeId ? current : null} type="button" className="sidebar-item"
            aria-current={id === activeId ? "true" : undefined}
            title={branch ? title+" "+tr("(message")+" "+branch.at+")":title}
            onClick={() => onOpen(id)}>
            {session.pinned&&<Pin size={11}/>}
            <span dir="auto">{title}</span>
            {state&&<i className="session-state" data-state={state} title={tr(state)}/>}
          </button>
          <SidebarItemMenu session={session} patch={patch} title={title} rename={name => onRename(id, name)} remove={() => onDelete(id)} />
        </div>
        {children && open && (
          <div role="group" aria-label={tr(`Forks of ${title}`)} className="conversation-children"
            style={{ "--guide": Math.min(depth, 4) * 12 + 9 + "px" } as React.CSSProperties}>
            {children.map(child => row(child, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div ref={list} className="conversation-list" role="group" aria-label={tr(label)}>
      {groups.get(undefined)?.map(session => row(session, 0))}
    </div>
  )
}
