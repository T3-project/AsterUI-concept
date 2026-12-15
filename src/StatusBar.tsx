import { tr, projectLabel, tabLabel, locale } from "./i18n"
import { useId, useRef } from "react"
import {
  Bell, Bot, Cpu, CheckCheck, CircleAlert, CircleX, CodeXml, Folder, Globe, Minus,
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
    <button onClick={()=>s.open("Context")} title={tr("Inspect context · 128k demo limit")}>
      <i className="context-ring" style={{ background: `conic-gradient(#3481dc ${percent}%, #d4d8df 0)` }} />
      {percent > 0 && percent < 1 ? "<1" : Math.round(percent)}%<span className="status-extra"> {tr("context")}</span>
    </button>
    <span title={tr("Estimated from prompt and response text · about 4 characters per token")}>≈{tokens.toLocaleString(locale())} {tr("tokens")}</span>
    <span className="status-secondary" title={tr("Local demo · no API charges")}>$0.00</span>
  </>
}

function BrowserStats({ browser }: { browser: CanvasTabs }) {
  const { active, url, update } = browser
  const state = !url ? "New Tab" : active.loaded === active.revision ? "Loaded" : "Loading…"
  return <>
    <span title={tr(url || "Empty browser tab")}><Globe />{tr(state)}</span>
    <div className="status-zoom">
      <button title={tr("Zoom out")} disabled={active.zoom <= 50} onClick={() => update({ zoom: active.zoom - 10 })}><Minus /></button>
      <button title={tr("Reset zoom")} onClick={() => update({ zoom: 100 })}>{active.zoom}%</button>
      <button title={tr("Zoom in")} disabled={active.zoom >= 200} onClick={() => update({ zoom: active.zoom + 10 })}><Plus /></button>
    </div>
  </>
}

export default function StatusBar({ command,studio:s, mode, project, editor, browser, terminal, notifications, warning }: Props) {
  const exit = terminal.active.exitCode
  return (
    <footer className="statusbar" aria-label={tr("Thanh trạng thái")}>
      <div className="status-left">
        <button onClick={()=>s.open("Tasks")} title={tr("Local AI demo · no live connection")}><i className="status-dot" />{tr(s.running>=0?"Working…":"AI Demo")}</button>
        <button onClick={()=>s.ai.open()} title={tr("AI Resources")} aria-label={tr("AI Resources")}>
          <Cpu /><span className="status-extra">{tr(s.ai.policy.enabled ? "Auto routing" : "AI Resources")}</span>
        </button>
        {!!s.inbox.length && <button onClick={()=>s.panel("inbox")}>{s.inbox.length} {tr("pending")}</button>}
        <button className="status-extra" onClick={()=>command("permission")}>{tr(s.options.permission)}</button>
        <span className="status-project" title={tr(s.location)}><Folder /><span>{projectLabel(project ?? "")}</span></span>
        {editor && <span className="status-secondary" title={tr("Editor errors and warnings")}>
          <CircleX className={editor.errors ? "status-error" : ""} />{editor.errors}
          <TriangleAlert className={editor.warnings ? "status-warning" : ""} />{editor.warnings}
        </span>}
        {warning && <span role="status" className="status-warning" title={tr(warning)}><CircleAlert />{tr("Unsaved")}</span>}
      </div>
      <div key={mode} className="status-context">
        {mode==="Chat" && <ChatStats s={s}/>}
        {!["Chat","Browser","Files","Terminal"].includes(mode) && <span>{tr(mode)}</span>}
        {mode === "Files" && (s.drafts.article ?
          <button title={tr("Return to editing")} onClick={()=>s.drafts.setReader(false)}>{tr("Reading ·")} {tr(s.drafts.file?.name.endsWith(".txt") ? "Text" : "Markdown")}</button>
          : editor ? <>
          <button title={tr("Go to line or column")} onClick={()=>command("gotoLine")}>{tr("Ln")} {editor.lineNumber}{tr(", Col")} {editor.column}</button>
          <span className="status-secondary" title={tr("Text encoding")}>UTF-8</span>
          <span title={tr("File language")}><CodeXml />{tr(editor.language)}</span>
        </> : <span>{tr("No file open")}</span>)}
        {mode === "Browser" && <BrowserStats browser={browser} />}
        {mode === "Terminal" && <>
          <span title={tabLabel(terminal.active.name)}><SquareTerminal /><span className="status-terminal">{tabLabel(terminal.active.name)}</span></span>
          <span className="status-secondary status-path" title={tr(s.location)}>{tr(s.location)}</span>
          <span title={tr("Last command status")} className={exit ? "status-error" : ""}>
            {tr(exit === null ? "Ready" : exit === 0 ? "Done · 0" : `Exit ${exit}`)}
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
      title={tr("Notifications")} aria-label={tr("Notifications,")+" "+unread+" "+tr("unread")}>
      <Bell />{unread || null}
    </button>
    <section id={id} className="notification-panel" aria-label={tr("Notifications")} popover="auto"
      onBeforeToggle={event => {
        if (event.newState !== "open") return
        const rect = bell.current!.getBoundingClientRect()
        event.currentTarget.style.right = Math.max(8, innerWidth - rect.right) + "px"
        event.currentTarget.style.bottom = innerHeight - rect.top + 7 + "px"
      }}>
      <header>
        <strong>{tr("Notifications")}</strong>
        <button type="button" disabled={!unread} onClick={() => markRead()}>
          <CheckCheck />{tr(unread ? "Mark all as read" : "All read")}
        </button>
      </header>
      <ul>
        {items.map(item => (
          <li key={item.id}>
            <button type="button" className="notification-item" data-unread={!item.read}
              title={tr(item.read ? "Read" : "Mark as read")} disabled={item.read}
              onClick={() => markRead(item.id)}>
              <Bot />
              <span><strong>{tr(item.title)}</strong><small>{item.id==="review"||item.id==="plan"?tr(item.detail):item.detail}</small></span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  </>
}
