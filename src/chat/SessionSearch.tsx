import { useId, useLayoutEffect, useMemo, useRef, useState } from "react"
import { MessageSquare, Search, X } from "lucide-react"
import type { Session } from "./sessions"
import { searchSessions } from "./search"
import "./session-search.css"

export default function SessionSearch({ sessions, onSelect }: {
  sessions: Session[]
  onSelect: (id: string, index?: number) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const id = useId()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState(0)
  const results = useMemo(() => open ? searchSessions(sessions, query) : [], [sessions, query, open])
  const selected = Math.min(cursor, results.length - 1)

  useLayoutEffect(() => {
    list.current?.children[selected]?.scrollIntoView({ block: "nearest" })
  }, [selected, results])

  function choose(index: number) {
    const result = results[index]
    if (!result) return
    input.current?.blur()
    setQuery("")
    setCursor(0)
    onSelect(result.id, result.index)
  }

  return (
    <div className="session-search">
      <Search size={14} />
      <input ref={input} role="combobox" aria-label="Search Session" placeholder="Search Session"
        aria-expanded={open} aria-controls={id} autoComplete="off"
        aria-activedescendant={selected >= 0 ? id + selected : undefined}
        value={query} onChange={e => { setQuery(e.target.value); setCursor(0); setOpen(true) }}
        onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing) return
          if (e.key === "Escape") {
            e.preventDefault()
            e.currentTarget.blur()
            setQuery("")
            setCursor(0)
          } else if (e.key === "Enter") choose(selected)
          else if (results.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault()
            setCursor((selected + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length)
          }
        }} />
      {query && <button type="button" aria-label="Clear search" onMouseDown={e => e.preventDefault()}
        onClick={() => { setQuery(""); setCursor(0); input.current?.focus() }}><X size={13} /></button>}
      {open && (
        <div id={id} className="session-results" role="listbox" ref={list}
          onMouseDown={e => e.preventDefault()}>
          {!results.length && <p>{query.trim() ? "No matching sessions" : "No conversations yet"}</p>}
          {results.map(({ id: sessionId, title, index, snippet }, i) => (
            <div key={sessionId + ":" + index} role="option" id={id + i}
              aria-selected={selected === i} onClick={() => choose(i)}>
              <MessageSquare size={14} />
              <div><span>{title}</span>{snippet && <small>{snippet}</small>}</div>
              {index !== undefined && <small>#{index + 1}</small>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
