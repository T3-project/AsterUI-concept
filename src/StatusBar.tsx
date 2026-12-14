import { useId, useRef } from "react"
import {
  Bell, Bot, CheckCheck, CircleAlert, CircleX, CodeXml, Folder, Globe, Minus,
  Plus, SquareTerminal, TriangleAlert,
} from "lucide-react"
import type { Studio } from "./useStudio"
import type { Tool } from "./work"
import type { CanvasTabs } from "./useCanvasTabs"
import type { Turn } from "./chat/sessions"
import type { useNotifications } from "./useNotifications"
import "./status.css"

export type EditorStatus = {
  lineNumber: number
  column: number
  language: string
  errors: number
  warnings: number
}

type Props = {
  command:(id:string)=>void
  studio: Studio
  mode: Tool | "Chat"
  project?: string
  editor?: EditorStatus
  browser: CanvasTabs
  terminal: CanvasTabs
  turns: Turn[]
  notifications: ReturnType<typeof useNotifications>
  warning: string
}

function ChatStats({s}:{s:Studio}) {
  const tokens=s.context.tokens
  const percent = Math.min(100, tokens / 1280)
  return <>
    <button onClick={()=>s.open("Context")} title="Inspect context · 128k demo limit">
      <i className="context-ring" style={{ background: `conic-gradient(#3481dc ${percent}%, #d4d8df 0)` }} />
      {percent > 0 && percent < 1 ? "<1" : Math.round(percent)}%<span className="status-extra"> context</span>
    </button>
    <span title="Estimated from prompt and response text · about 4 characters per token">≈{tokens.toLocaleString("en-US")} tokens</span>
    <span className="status-secondary" title="Local demo · no API charges">$0.00</span>
  </>
}

function BrowserStats({ browser }: { browser: CanvasTabs }) {
  const { active, url, update } = browser
  const state = !url ? "New Tab" : active.loaded === active.revision ? "Loaded" : "Loading…"
  return <>
    <span title={url || "Empty browser tab"}><Globe />{state}</span>
    <div className="status-zoom">
      <button title="Zoom out" disabled={active.zoom <= 50} onClick={() => update({ zoom: active.zoom - 10 })}><Minus /></button>
      <button title="Reset zoom" onClick={() => update({ zoom: 100 })}>{active.zoom}%</button>
      <button title="Zoom in" disabled={active.zoom >= 200} onClick={() => update({ zoom: active.zoom + 10 })}><Plus /></button>
    </div>
  </>
}

export default function StatusBar({ command,studio:s, mode, project, editor, browser, terminal, notifications, warning }: Props) {
  const exit = terminal.active.exitCode
  return (
    <footer className="statusbar" aria-label="Thanh trạng thái">
      <div className="status-left">
        <button onClick={()=>s.open("Tasks")} title="Local AI demo · no live connection"><i className="status-dot" />{s.running>=0?"Working…":"AI Demo"}</button>
        {!!s.inbox.length && <button onClick={()=>s.panel("inbox")}>{s.inbox.length} pending</button>}
        <button className="status-extra" onClick={()=>command("permission")}>{s.options.permission}</button>
        <span className="status-project" title={s.location}><Folder /><span>{project}</span></span>
        {editor && <span className="status-secondary" title="Editor errors and warnings">
          <CircleX className={editor.errors ? "status-error" : ""} />{editor.errors}
          <TriangleAlert className={editor.warnings ? "status-warning" : ""} />{editor.warnings}
        </span>}
        {warning && <span role="status" className="status-warning" title={warning}><CircleAlert />Unsaved</span>}
      </div>
      <div key={mode} className="status-context">
        {mode==="Chat" && <ChatStats s={s}/>}
        {!["Chat","Browser","Files","Terminal"].includes(mode) && <span>{mode}</span>}
        {mode === "Files" && (s.drafts.article ?
          <button title="Return to editing" onClick={()=>s.drafts.setReader(false)}>Reading · {s.drafts.file?.name.endsWith(".txt") ? "Text" : "Markdown"}</button>
          : editor ? <>
          <button title="Go to line or column" onClick={()=>command("gotoLine")}>Ln {editor.lineNumber}, Col {editor.column}</button>
          <span className="status-secondary" title="Text encoding">UTF-8</span>
          <span title="File language"><CodeXml />{editor.language}</span>
        </> : <span>No file open</span>)}
        {mode === "Browser" && <BrowserStats browser={browser} />}
        {mode === "Terminal" && <>
          <span title={terminal.active.name}><SquareTerminal /><span className="status-terminal">{terminal.active.name}</span></span>
          <span className="status-secondary status-path" title={s.location}>{s.location}</span>
          <span title="Last command status" className={exit ? "status-error" : ""}>
            {exit === null ? "Ready" : exit === 0 ? "Done · 0" : `Exit ${exit}`}
          </span>
        </>}
      </div>
      <NotificationBell {...notifications} />
    </footer>
  )
}

function NotificationBell({ items, unread, markRead }: Props["notifications"]) {
  const id = useId()
  const bell = useRef<HTMLButtonElement>(null)
  return <>
    <button type="button" ref={bell} className="status-alerts" popoverTarget={id}
      title="Notifications" aria-label={`Notifications, ${unread} unread`}>
      <Bell />{unread || null}
    </button>
    <section id={id} className="notification-panel" aria-label="Notifications" popover="auto"
      onBeforeToggle={event => {
        if (event.newState !== "open") return
        const rect = bell.current!.getBoundingClientRect()
        event.currentTarget.style.right = Math.max(8, innerWidth - rect.right) + "px"
        event.currentTarget.style.bottom = innerHeight - rect.top + 7 + "px"
      }}>
      <header>
        <strong>Notifications</strong>
        <button type="button" disabled={!unread} onClick={() => markRead()}>
          <CheckCheck />{unread ? "Mark all as read" : "All read"}
        </button>
      </header>
      <ul>
        {items.map(item => (
          <li key={item.id}>
            <button type="button" className="notification-item" data-unread={!item.read}
              title={item.read ? "Read" : "Mark as read"} disabled={item.read}
              onClick={() => markRead(item.id)}>
              <Bot />
              <span><strong>{item.title}</strong><small>{item.detail}</small></span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  </>
}
