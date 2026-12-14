import { tr, projectLabel, tabLabel } from "./i18n"
import { useEffect, useRef, useState } from "react"
import type { Studio } from "./useStudio"
import { sourceMime } from "./workspaceLinks"
import { RegionOverlay } from "./RegionOverlay"
import type { Region } from "./work"
import {
  Scan,
  ArrowLeft,
  MessageSquarePlus,
  Monitor,
  Smartphone,
  Tablet,
  ArrowRight,
  ExternalLink,
  Globe,
  Pencil,
  Plus,
  RotateCw,
  SquareTerminal,
  X,
} from "lucide-react"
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
    <section className="canvas-tabs" aria-label={tr(browser ? "Browser tabs" : "Terminal tabs")}>
      <header>
        {tr(browser ? "Tabs" : "Terminals")}
        <button title={tr(title)} aria-label={tr(title)} onClick={group.add}>
          <Plus size={15} />
        </button>
      </header>
      <div ref={list} className="tab-scroll">
        {group.tabs.map((t) => {
          const url = t.history[t.index]
          const label = browser ? (url ? new URL(url).host : "New Tab") : t.name
          const selected = t.id === group.active.id
          return (
            <div className="canvas-tab" key={t.id} data-selected={selected}>
              <button
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = "copy"
                  e.dataTransfer.setData(sourceMime, (browser ? "Browser" : "Terminal") + ":" + t.id)
                }}
                ref={selected ? active : null}
                title={tr(browser && url ? url : label)}
                aria-current={selected}
                onClick={() => group.select(t.id)}
              >
                <Icon size={14} />
                <span>{browser && !url ? tr(label):tabLabel(label)}</span>
              </button>
              <button title={tr("Close tab")} aria-label={tr("Close " + label)} onClick={() => group.close(t.id)}>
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
    <form
      className="canvas-address"
      onSubmit={(event) => {
        event.preventDefault()
        try {
          const value = address.trim()
          if (!value) {
            group.navigate("")
            return
          }
          const target = new URL(/^https?:\/\//i.test(value) ? value : "https://" + value)
          if (
            target.origin === location.origin ||
            target.username ||
            target.password ||
            (/^[a-z][\w+.-]*:/i.test(value) && !/^https?:\/\//i.test(value) && !/^[\w.-]+:\d+/.test(value))
          )
            throw Error()
          group.navigate(target.href)
          setAddress(target.href)
          input.current?.blur()
        } catch {
          setError(true)
          input.current?.focus()
          input.current?.select()
        }
      }}
    >
      <button
        type="button"
        aria-label={tr("Back")}
        title={tr("Back")}
        disabled={!active.index}
        onClick={() => update({ index: active.index - 1 })}
      >
        <ArrowLeft size={15} />
      </button>
      <button
        type="button"
        aria-label={tr("Forward")}
        title={tr("Forward")}
        disabled={active.index === active.history.length - 1}
        onClick={() => update({ index: active.index + 1 })}
      >
        <ArrowRight size={15} />
      </button>
      <button type="button" aria-label={tr("Reload")} title={tr("Reload")} onClick={() => group.navigate(url)}>
        <RotateCw size={14} />
      </button>
      <input
        ref={input}
        aria-label={tr("Address")}
        value={address}
        placeholder={tr("Enter a URL")}
        spellCheck={false}
        autoComplete="off"
        aria-invalid={error}
        title={tr(error ? "Enter an HTTP or HTTPS URL outside Aster" : address)}
        onChange={(event) => {
          setAddress(event.target.value)
          setError(false)
        }}
        onFocus={(event) => event.target.select()}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation()
            setAddress(url)
            setError(false)
            input.current?.blur()
          }
        }}
      />
      {url && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          title={tr("Open externally")}
          aria-label={tr("Open externally")}
        >
          <ExternalLink size={14} />
        </a>
      )}
    </form>
  )
}

export function BrowserPages({ group, studio: s }: { group: CanvasTabs; studio: Studio }) {
  const [pick, setPick] = useState(false)
  const [element, choose] = useState("")
  const { active, url } = group
  const name = url || "Local preview"
  const [drawing, draw] = useState(false)
  const [area, mark] = useState<Region>()
  const [after, showAfter] = useState(true)
  const [replacement, replace] = useState("")
  const labels: Record<string, string> = {
    Title: s.chats.active?.title || tr("Your workspace"),
    Description: tr("Try a viewport size or select an element to leave feedback."),
    Action: tr("Inspect preview"),
    Project: projectLabel(s.project),
  }
  const original = active.preview
  function label(part: string) {
    if (replacement && element === part && after) return replacement
    if (original?.part === part) return after ? original.after : original.before
    return labels[part]
  }
  const visited =
    s.browserMark?.tabId === active.id && s.browserMark.url === url ? s.browserMark.region : undefined
  const reset = () => {
    setPick(false)
    choose("")
    draw(false)
    mark(undefined)
    replace("")
    s.setBrowserMark(undefined)
  }

  useEffect(() => {
    if (!drawing && !pick) return
    function cancel(e: KeyboardEvent) {
      if (e.key === "Escape") {
        draw(false)
        setPick(false)
        mark(undefined)
      }
    }
    document.addEventListener("keydown", cancel)
    return () => document.removeEventListener("keydown", cancel)
  }, [drawing, pick])
  return (
    <>
      <div className="preview-toolbar">
        {(
          [
            [Monitor, 0, "Fit"],
            [Tablet, 768, "Tablet"],
            [Smartphone, 390, "Phone"],
          ] as const
        ).map(([Icon, width, label]) => (
          <button
            className="mini"
            key={width}
            aria-pressed={active.viewport === width}
            title={tr(label)}
            aria-label={tr(label)}
            onClick={() => group.update({ viewport: width })}
          >
            <Icon size={14} />
          </button>
        ))}
        <small>{tr(active.viewport ? active.viewport + " px" : "Fit")}</small>
        {!url && (original || replacement) && (
          <div className="preview-diff">
            <button aria-pressed={!after} onClick={() => showAfter(false)}>
              {tr("Before")}
            </button>
            <button aria-pressed={after} onClick={() => showAfter(true)}>
              {tr("After")}
            </button>
          </div>
        )}
        <button
          className="mini"
          data-region="" title={tr("Select region")}
          aria-label={tr("Select region")}
          aria-pressed={drawing || !!area || !!visited}
          onClick={() => {
            reset()
            if (!area && !visited) draw(!drawing)
          }}
        >
          <Scan size={15} />
        </button>
        <button
          className="mini"
          data-comment=""
          title={tr("Comment on element")}
          aria-label={tr("Comment on element")}
          aria-pressed={pick}
          onClick={() => {
            reset()
            if (!pick && !element) {
              if (url) choose("Page")
              else setPick(true)
            }
          }}
        >
          <MessageSquarePlus size={15} />
        </button>
      </div>
      {drawing && (
        <small className="preview-hint">{tr("Drag over the preview to select a region. Esc to cancel.")}</small>
      )}
      {visited && (
        <div className="actions preview-comment">
          <small>{s.browserMark?.name}</small>
          <button onClick={reset}>{tr("Dismiss")}</button>
        </div>
      )}
      {pick && <small className="preview-hint">{tr("Select a preview element to comment.")}</small>}
      {!!element && (
        <form
          className="actions preview-comment"
          onSubmit={(e) => {
            e.preventDefault()
            const note = String(new FormData(e.currentTarget).get("note")).trim()
            if (!note) return
            const before = original?.part === element ? original.after : labels[element]
            const change = replacement.trim()
            if (change && before) {
              group.update({ preview: { part: element, before, after: change } })
              showAfter(true)
            }
            s.attach({
              kind: "Browser comment",
              name: element + " · " + note,
              tabId: active.id,
              url,
              viewport: active.viewport,
              region: area,
              text: [
                name,
                element,
                active.viewport || "Fit",
                note,
                change && before ? before + " → " + change : "",
              ]
                .filter(Boolean)
                .join(" · "),
            })
            reset()
          }}
        >
          <small>{tr(element === "Page" ? "External page · describe the element" : element)}</small>
          <input name="note" required autoFocus placeholder={tr("Add a comment…")} aria-label={tr("Element comment")} />
          {labels[element] && (
            <input
              aria-label={tr("Preview replacement")}
              placeholder={tr("Preview new text (optional)")}
              value={replacement}
              onChange={(e) => {
                replace(e.target.value)
                showAfter(true)
              }}
            />
          )}
          <button className="primary">{tr("Add to prompt")}</button>
          <button type="button" onClick={reset}>
            {tr("Cancel")}
          </button>
        </form>
      )}
      {group.tabs.map((t) => {
        const src = t.history[t.index]
        return (
          <div key={t.id} className="browser-page" hidden={t.id !== active.id}>
            <div className="preview-page" style={{ width: t.viewport || "100%", zoom: t.zoom / 100 }}>
              {t === active && (drawing || area || visited) && (
                <RegionOverlay
                  drawing={drawing}
                  region={area ?? visited}
                  onChange={mark}
                  cancel={reset}
                  onDone={(r) => {
                    draw(false)
                    mark(r)
                    choose("Region " + r.x + "%, " + r.y + "% · " + r.width + "×" + r.height + "%")
                  }}
                />
              )}
              {src ? (
                <iframe
                  key={t.revision}
                  onLoad={() => group.loaded(t.id, t.revision)}
                  title={src}
                  src={src}
                  sandbox="allow-forms allow-scripts"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div
                  className="local-preview"
                  key={t.revision}
                  data-picking={pick}
                  onClick={(e) => {
                    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-part]")
                    if (el && pick) {
                      choose(el.dataset.part!)
                      setPick(false)
                    }
                  }}
                >
                  <header data-part="Header">
                    <img alt="" width="18" src="/aster-symbol.svg" />
                    Aster <small>{tr("Local preview")}</small>
                  </header>
                  <section data-part="Hero">
                    <small data-part="Project">{label("Project")}</small>
                    <h2 data-part="Title">{label("Title")}</h2>
                    <p data-part="Description">{label("Description")}</p>
                    <button
                      data-part="Action"
                      onClick={() => {
                        if (!pick) setPick(true)
                      }}
                    >
                      {label("Action")}
                    </button>
                  </section>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </>
  )
}

export function TerminalName({ group }: { group: CanvasTabs }) {
  const [editing, setEditing] = useState(false)
  const name = group.active.name
  return (
    <div className="terminal-title">
      <SquareTerminal size={15} />
      {editing ? (
        <input
          aria-label={tr("Terminal name")}
          autoFocus
          defaultValue={name}
          maxLength={64}
          onFocus={(e) => e.currentTarget.select()}
          onBlur={(e) => {
            group.update({ name: e.target.value.trim() || name })
            setEditing(false)
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur()
            if (e.key === "Escape") {
              e.stopPropagation()
              e.currentTarget.value = name
              e.currentTarget.blur()
            }
          }}
        />
      ) : (
        <button title={tr("Rename terminal")} onClick={() => setEditing(true)}>
          <span>{tabLabel(name)}</span>
          <Pencil size={12} />
        </button>
      )}
    </div>
  )
}
