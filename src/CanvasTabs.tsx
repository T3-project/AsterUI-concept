import { useEffect, useRef, useState } from "react"
import type { Studio } from "./useStudio"
import { ArrowLeft, MessageSquarePlus, Monitor, Smartphone, Tablet, ArrowRight, ExternalLink, Globe, Pencil, Plus, RotateCw, SquareTerminal, X } from "lucide-react"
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
      <button type="button" aria-label="Reload" title="Reload" onClick={() => group.navigate(url)}><RotateCw size={14} /></button>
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

export function BrowserPages({ group,studio:s }: { group:CanvasTabs;studio:Studio }) {
  const [pick,setPick]=useState(false)
  const [element,choose]=useState("")
  const {active,url}=group
  const name=url||"Local preview"
  const reset=()=>{setPick(false);choose("")}
  return <>
    <div className="preview-toolbar">
      {([[Monitor,0,"Fit"],[Tablet,768,"Tablet"],[Smartphone,390,"Phone"]] as const).map(([Icon,width,label])=>
        <button className="mini" key={width} aria-pressed={active.viewport===width} title={label} aria-label={label} onClick={()=>group.update({viewport:width})}><Icon size={14}/></button>)}
      <small>{active.viewport?active.viewport+" px":"Fit"}</small>
      <button className="mini" data-comment="" title="Comment on element" aria-label="Comment on element" aria-pressed={pick}
        onClick={()=>{if(pick||element)reset();else if(url)choose("Page");else setPick(true)}}><MessageSquarePlus size={15}/></button>
    </div>
    {pick&&<small className="preview-hint">Select a preview element to comment.</small>}
    {!!element && <form className="actions preview-comment" onSubmit={e=>{
      e.preventDefault()
      const note=String(new FormData(e.currentTarget).get("note")).trim()
      if(!note)return
      s.attach({kind:"Browser comment",name:element+" · "+note,text:[name,element,active.viewport||"Fit",note].join(" · ")})
      reset()
    }}>
      <small>{element==="Page"?"External page · describe the element":element}</small>
      <input name="note" required autoFocus placeholder="Add a comment…" aria-label="Element comment"/>
      <button className="primary">Add to prompt</button><button type="button" onClick={reset}>Cancel</button>
    </form>}
    {group.tabs.map(t=>{
      const src=t.history[t.index]
      return <div key={t.id} className="browser-page" hidden={t.id!==active.id}>
        <div className="preview-page" style={{width:t.viewport||"100%",zoom:t.zoom/100}}>
          {src?<iframe key={t.revision} onLoad={()=>group.loaded(t.id,t.revision)} title={src} src={src} sandbox="allow-forms allow-scripts" referrerPolicy="no-referrer"/>:
            <div className="local-preview" key={t.revision} data-picking={pick} onClick={e=>{
              const el=(e.target as HTMLElement).closest<HTMLElement>("[data-part]")
              if(el && pick){choose(el.dataset.part!);setPick(false)}
            }}>
              <header data-part="Header"><img alt="" width="18" src="/aster-symbol.svg"/>Aster <small>Local preview</small></header>
              <section data-part="Hero">
                <small data-part="Project">{s.project}</small>
                <h2 data-part="Title">{s.chats.active?.title || "Your workspace"}</h2>
                <p data-part="Description">Try a viewport size or select an element to leave feedback.</p>
                <button data-part="Action" onClick={()=>{if(!pick)setPick(true)}}>Inspect preview</button>
              </section>
            </div>}
        </div>
      </div>
    })}
  </>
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
