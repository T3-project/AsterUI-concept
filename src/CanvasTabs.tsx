import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, ExternalLink, Globe, Pencil, Plus, RotateCw, SquareTerminal, X } from "lucide-react"
import type { CanvasTabs } from "./useCanvasTabs"
import { useSmoothScroll } from "./useSmoothScroll"
import "./canvas-tabs.css"

export function TabList({ group, browser }: { group: CanvasTabs; browser: boolean }) {
  const Icon = browser ? Globe : SquareTerminal
  const title = browser ? "New browser tab" : "New terminal"
  const list = useSmoothScroll()
  const active = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    active.current?.scrollIntoView({ block: "nearest" })
  }, [group.active.id, browser])
  return (
    <section className="canvas-tabs" aria-label={browser ? "Browser tabs" : "Terminal tabs"}>
      <header>{browser ? "Tabs" : "Terminals"}
        <button title={title} aria-label={title} onClick={group.add}><Plus size={15} /></button>
      </header>
      <div ref={list} className="tab-scroll">
        {group.tabs.map(t => {
          const url = t.history[t.index]
          const label = browser ? (url ? new URL(url).host : "New Tab") : t.name
          const selected = t.id === group.active.id
          return (
            <div className="canvas-tab" key={t.id} data-selected={selected}>
              <button ref={selected ? active : null} title={browser && url ? url : label}
                aria-current={selected} onClick={() => group.select(t.id)}>
                <Icon size={14} /><span>{label}</span>
              </button>
              <button title="Close tab" aria-label={"Close " + label} onClick={() => group.close(t.id)}>
                <X size={13} />
              </button>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function AddressBar({ group }: { group: CanvasTabs }) {
  const { active, url, update } = group
  const [address, setAddress] = useState(url)
  const [error, setError] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { if (!url) input.current?.focus() }, [url])
  return (
    <form className="canvas-address" onSubmit={event => {
      event.preventDefault()
      try {
        const value = address.trim()
        if (!value) { group.navigate(""); return }
        const target = new URL(/^https?:\/\//i.test(value) ? value : "https://" + value)
        if (target.origin === location.origin || target.username || target.password ||
          (/^[a-z][\w+.-]*:/i.test(value) && !/^https?:\/\//i.test(value) && !/^[\w.-]+:\d+/.test(value))) throw Error()
        group.navigate(target.href)
        setAddress(target.href)
        input.current?.blur()
      } catch {
        setError(true)
        input.current?.focus()
        input.current?.select()
      }
    }}>
      <button type="button" aria-label="Back" title="Back" disabled={!active.index}
        onClick={() => update({ index: active.index - 1 })}><ArrowLeft size={15} /></button>
      <button type="button" aria-label="Forward" title="Forward" disabled={active.index === active.history.length - 1}
        onClick={() => update({ index: active.index + 1 })}><ArrowRight size={15} /></button>
      <button type="button" aria-label="Reload" title="Reload" disabled={!url}
        onClick={() => group.navigate(url)}><RotateCw size={14} /></button>
      <input ref={input} aria-label="Address" value={address} placeholder="Enter a URL" spellCheck={false}
        autoComplete="off" aria-invalid={error} title={error ? "Enter an HTTP or HTTPS URL outside Aster" : address}
        onChange={event => { setAddress(event.target.value); setError(false) }}
        onFocus={event => event.target.select()}
        onKeyDown={event => {
          if (event.key === "Escape") {
            event.stopPropagation()
            setAddress(url)
            setError(false)
            input.current?.blur()
          }
        }} />
      {url && <a href={url} target="_blank" rel="noopener noreferrer" title="Open externally" aria-label="Open externally">
        <ExternalLink size={14} />
      </a>}
    </form>
  )
}

export function BrowserPages({ group }: { group: CanvasTabs }) {
  return group.tabs.map(t => {
    const url = t.history[t.index]
    return (
      <div key={t.id} className="browser-page" hidden={t.id !== group.active.id}>
        {url ? (
          <iframe key={t.revision} onLoad={() => group.loaded(t.id, t.revision)}
            style={{ zoom: t.zoom / 100 }} title={url} src={url} sandbox="allow-forms allow-scripts" referrerPolicy="no-referrer" />
        ) : (
          <div className="browser-empty">
            <Globe size={26} strokeWidth={1.5} />
            <strong>New Tab</strong>
            <span>Enter a URL in the address bar.</span>
          </div>
        )}
      </div>
    )
  })
}

export function TerminalName({ group }: { group: CanvasTabs }) {
  const [editing, setEditing] = useState(false)
  const name = group.active.name
  return (
    <div className="terminal-title">
      <SquareTerminal size={15} />
      {editing ? (
        <input aria-label="Terminal name" autoFocus defaultValue={name} maxLength={64}
          onFocus={e => e.currentTarget.select()}
          onBlur={e => { group.update({ name: e.target.value.trim() || name }); setEditing(false) }}
          onKeyDown={e => {
            if (e.key === "Enter") e.currentTarget.blur()
            if (e.key === "Escape") { e.stopPropagation(); e.currentTarget.value = name; e.currentTarget.blur() }
          }} />
      ) : (
        <button title="Rename terminal" onClick={() => setEditing(true)}>
          <span>{name}</span><Pencil size={12} />
        </button>
      )}
    </div>
  )
}
