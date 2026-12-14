import { tr, projectLabel } from "../i18n"
import { useId, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react"
import {
  Bell,
  Bookmark,
  Bot,
  Command,
  File,
  Folder,
  Keyboard,
  MessageSquare,
  Search,
  X,
  type LucideIcon,
} from "lucide-react"
import { normalize, searchSessions } from "./search"
import { binding, builtins, commands, type Profile } from "../commands"
import type { Studio } from "../useStudio"
import { agents } from "../agents"
import { icons } from "../toolIcons"
import { isFilePanel, tools, type Tool } from "../work"
import { read } from "../storage"
import type { useNotifications } from "../useNotifications"
import "./session-search.css"

type Result = { alias?: string; title: string; snippet?: string; hint?: string; Icon: LucideIcon; run: () => void }
export default function SessionSearch({
  s,
  ref,
  profile,
  run,
  onSelect,
  names,
  project,
  alerts,
  showFolder,
  showJob,
}: {
  s: Studio
  ref: Ref<(text: string) => void>
  profile: Profile
  run: (id: string) => void
  names: string[]
  project: (name: string) => void
  onSelect: (id: string, index?: number) => void
  alerts: ReturnType<typeof useNotifications>
  showFolder: (name: string) => void
  showJob: (i: number) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const id = useId()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState(0)
  function begin(value: string) {
    setCursor(0)
    setQuery(value)
    setOpen(true)
    input.current?.focus()
  }
  useImperativeHandle(ref, () => begin)
  const prefix = query && ">@#:!?*".includes(query[0]) ? query[0] : ""
  const term = normalize(query.slice(prefix.length))
  function results(): Result[] {
    if (!open) return []
    const commandsList: Result[] = commands.map((c) => ({
      title: tr(c.title),alias:c.title,
      hint: binding(c, profile),
      snippet: prefix === "?" ? tr(c.scope) : undefined,
      Icon: isFilePanel(c.id) ? icons[c.id] : tools.includes(c.id as Tool) ? icons[c.id as Tool] : prefix === "?" ? Keyboard : Command,
      run: () => run(c.id),
    }))
    const filter = (a: Result[]) =>
      a.filter((r) => normalize([r.title, r.snippet, r.hint,r.alias].join(" ")).includes(term))
    switch (prefix) {
      case ">":
        return filter(commandsList)
      case "?":
        return filter([
          ...commandsList,
          ...builtins.map(([title, hint]) => ({ title:tr(title), hint, Icon: Keyboard, run: () => run("keys") })),
        ])
      case "@":
        return filter([
          ...s.drafts.workspace.folders.map((title) => ({ title, Icon: Folder, run: () => showFolder(title) })),
          ...s.drafts.files.map((f) => ({
            title: f.name,
            Icon: File,
            run: () => {
              s.open("Files")
              s.drafts.open(f.name, 1)
            },
          })),
        ])
      case "#":
        return filter(names.map((title) => ({ title: projectLabel(title), alias: title, Icon: Folder, run: () => project(title) })))
      case ":":
        return filter(
          agents.map((a) => ({
            title: tr(a.name),
            Icon: Bot,
            snippet: tr("Add agent to prompt"),
            run: () => {
              s.configure({ ...s.options, agent: a.name })
              s.attach({ kind: "Agent", name: a.name, text: a.activity })
            },
          })),
        )
      case "!":
        return filter([
          ...s.inbox.map((j, i) => ({
            title: j.turn.prompt.text,
            Icon: Bot,
            snippet: tr(j.agent) + " · " + tr(j.work.phase),
            run: () => showJob(i),
          })),
          ...alerts.items.map((a) => ({
            title: tr(a.title),
            snippet: a.id==="review"||a.id==="plan"?tr(a.detail):a.detail,
            Icon: Bell,
            run: () => {
              alerts.markRead(a.id)
              run("notifications")
            },
          })),
        ])
      case "*":
        return filter(
          s.chats.sessions.flatMap((x) =>
            x.turns.flatMap((t, i) =>
              t.bookmarked
                ? [
                    {
                      title: t.prompt.text || t.prompt.attachment,
                      snippet: x.title,
                      Icon: Bookmark,
                      run: () => onSelect(x.id, i),
                    },
                  ]
                : [],
            ),
          ),
        )
    }
    const sessions = searchSessions(s.chats.sessions, term).map((r) => ({
      title: r.title,
      snippet: r.snippet,
      hint: r.index === undefined ? "" : "#" + (r.index + 1),
      Icon: MessageSquare,
      run: () => onSelect(r.id, r.index),
    }))
    if (term) return sessions
    const freq = read<Record<string, number>>("aster.frequent", {})
    const top = commands
      .map((c, i) => ({ item: commandsList[i], count: freq[c.id] ?? 0 }))
      .sort((a, b) => b.count - a.count)
    return [...sessions.slice(0, 4), ...top.slice(0, 5).map((x) => x.item)]
  }
  const rows = results()
  const selected = Math.min(cursor, rows.length - 1)
  useLayoutEffect(() => {
    list.current?.children[selected]?.scrollIntoView({ block: "nearest" })
  }, [selected, query, open])
  function choose(index: number) {
    if (!rows[index]) return
    input.current?.blur()
    setQuery("")
    setCursor(0)
    rows[index].run()
  }
  return (
    <div className="session-search">
      <Search size={14} />
      <input
        ref={input}
        role="combobox"
        aria-label={tr("Search Conversation")}
        placeholder={tr("Search or run a command")}
        autoComplete="off"
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={selected >= 0 ? id + selected : undefined}
        value={query}
        onChange={(e) => begin(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.keyCode === 229) return
          if (e.key === "Escape") {
            e.preventDefault()
            e.currentTarget.blur()
            setQuery("")
            setCursor(0)
          } else if (e.key === "Enter") {
            e.preventDefault()
            choose(selected)
          } else if (rows.length && ["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault()
            setCursor((selected + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length)
          }
        }}
      />
      {query ? (
        <button aria-label={tr("Clear search")} onMouseDown={(e) => e.preventDefault()} onClick={() => begin("")}>
          <X size={13} />
        </button>
      ) : (
        <button title={tr("Command Palette")} onMouseDown={(e) => e.preventDefault()} onClick={() => begin(">")}>
          <kbd>{binding(commands[0], profile) || ">"}</kbd>
        </button>
      )}
      {open && (
        <div className="session-results" onMouseDown={(e) => e.preventDefault()}>
          <div className="search-scopes">
            {[" > Commands", " @ Files", " # Projects", " : Agents", " ! Inbox", " * Bookmarks", " ? Keys"].map(
              (label) => (
                <button key={label} aria-pressed={prefix === label[1]} onClick={() => begin(label[1])}>
                  {label[1]} {tr(label.slice(3))}
                </button>
              ),
            )}
          </div>
          {!rows.length && <p>{tr("No results")}</p>}
          <div role="listbox" id={id} ref={list}>
            {rows.map(({ title, snippet, hint, Icon }, i) => (
              <div role="option" key={i} id={id + i} aria-selected={selected === i} onClick={() => choose(i)}>
                <Icon size={14} />
                <div>
                  <span>{title}</span>
                  {snippet && <small>{snippet}</small>}
                </div>
                {hint && <kbd>{hint}</kbd>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
