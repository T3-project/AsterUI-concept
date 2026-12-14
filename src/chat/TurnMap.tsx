import { tr } from "../i18n"
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react"
import type { Studio } from "../useStudio"
import { pending, busy } from "../work"
import { Bookmark, Filter } from "lucide-react"
import { replyText } from "./search"
import type { Turn } from "./sessions"
import "./turn-map.css"

type Props = {
  studio: Studio
  onFork: (index: number) => void
  turns: readonly Turn[]
  current: number
  onJump: (index: number) => void
  onBookmark: (index: number) => void
}

function label({ prompt }: Turn) {
  return prompt.text || prompt.attachment
}

function updateEdges(list: HTMLDivElement) {
  list.toggleAttribute("data-above", list.scrollTop > 1)
  list.toggleAttribute("data-below", list.scrollHeight - list.clientHeight - list.scrollTop > 1)
}

export default function TurnMap({ studio: s, onFork, turns, current, onJump, onBookmark }: Props) {
  const [preview, setPreview] = useState<{ index: number; top: number } | null>(null)
  const [filter, filterBy] = useState("All")
  const [popup, setPopup] = useState(false)
  useLayoutEffect(() => {
    if (!popup) return
    function outside(e: PointerEvent) {
      if (!(e.target as Element).closest(".turn-map-preview")) {
        setPopup(false)
        setPreview(null)
      }
    }
    document.addEventListener("pointerdown", outside)
    return () => document.removeEventListener("pointerdown", outside)
  }, [popup])
  const forkAt = s.chats.sessions.filter((x) => x.branch?.parentId === s.id).map((x) => x.branch!.at - 1)
  function landmark(t: Turn, i: number) {
    return pending(t)
      ? "Waiting"
      : t.reply.blocks.includes("error") && !t.errorResolved && !t.work?.answer && !busy(t)
        ? "Error"
        : t.bookmarked
          ? "Bookmark"
          : forkAt.includes(i)
            ? "Fork"
            : t.work?.snapshot
              ? "Checkpoint"
              : ""
  }
  const indices = turns
    .map((_, i) => i)
    .filter((i) => filter === "All" || (filter === "Bookmarks" ? turns[i].bookmarked : landmark(turns[i], i)))
  const markIndex = indices.indexOf(current)
  const rail = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const list = rail.current
    if (!list) return
    const reveal = () => {
      const mark = list.children[markIndex] as HTMLElement | undefined
      if (!mark) {
        updateEdges(list)
        return
      }
      const bottom = mark.offsetTop + mark.offsetHeight
      if (mark.offsetTop < list.scrollTop) list.scrollTop = mark.offsetTop
      else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight
      updateEdges(list)
    }
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(list)
    return () => observer.disconnect()
  }, [markIndex, indices.length, filter])

  function show(mark: HTMLButtonElement) {
    const list = rail.current!
    const top = mark.offsetTop + mark.offsetHeight / 2 - list.scrollTop
    setPreview(top >= 0 && top <= list.clientHeight ? { index: Number(mark.dataset.index), top } : null)
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    index = indices.indexOf(index)
    let next: number
    switch (event.key) {
      case "ArrowUp":
        next = index - 1
        break
      case "ArrowDown":
        next = index + 1
        break
      case "Home":
        next = 0
        break
      case "End":
        next = indices.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    const mark = rail.current?.children[next] as HTMLButtonElement | undefined
    mark?.focus()
  }

  if (turns.length < 2) return null
  const selected = preview && turns[preview.index]
  function jump(index: number) {
    setPreview(null)
    setPopup(false)
    onJump(index)
  }
  return (
    <nav
      className="turn-map"
      aria-label={tr("Conversation map")}
      onPointerLeave={(event) => {
        if (!popup && event.pointerType === "mouse") setPreview(null)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPopup(false)
          setPreview(null)
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault()
          setPopup(false)
          setPreview(null)
        }
      }}
    >
      <button
        className="map-filter"
        title={tr("Filter · " + filter)}
        aria-label={tr("Filter · " + filter)}
        aria-pressed={filter !== "All"}
        onClick={() => {
          filterBy(filter === "All" ? "Landmarks" : filter === "Landmarks" ? "Bookmarks" : "All")
          setPreview(null)
        }}
      >
        <Filter size={12} />
      </button>
      {filter !== "All" && (
        <span className="map-count">
          {tr(filter)} · {indices.length}
        </span>
      )}
      <div
        className="turn-map-rail"
        ref={rail}
        onScroll={(event) => {
          updateEdges(event.currentTarget)
          const mark =
            event.currentTarget.querySelector<HTMLButtonElement>("button:hover") ??
            event.currentTarget.querySelector<HTMLButtonElement>("button:focus-visible")
          if (mark) show(mark)
          else setPreview(null)
        }}
      >
        {indices.map((index) => {
          const turn = turns[index]
          return (
            <button
              key={index}
              data-kind={landmark(turn, index)} data-linked={s.highlight===index}
              onContextMenu={(e) => {
                e.preventDefault()
                e.currentTarget.focus()
                show(e.currentTarget)
                setPopup(true)
              }}
              type="button"
              data-index={index}
              tabIndex={index === (markIndex >= 0 ? current : indices[0]) ? 0 : -1}
              data-distance={preview ? Math.abs(index - preview.index) : undefined}
              data-bookmarked={turn.bookmarked || undefined}
              aria-label={`${tr("Message")} ${index + 1} ${tr("of")} ${turns.length}, ${landmark(turn, index) ? tr(landmark(turn, index)) + ", " : ""}${label(turn)}`}
              aria-current={index === current ? "true" : undefined}
              onClick={() => jump(index)}
              onPointerEnter={(event) => !popup && show(event.currentTarget)}
              onFocus={(event) => show(event.currentTarget)}
              onKeyDown={(event) => navigate(event, index)}
            />
          )
        })}
      </div>
      {preview && selected && (
        <div className="turn-map-preview" style={{ top: preview.top }}>
          <small>
            {tr(landmark(selected, preview.index) || "Message")} · {preview.index + 1}
          </small>
          <button type="button" className="turn-preview-text" onClick={() => jump(preview.index)}>
            <strong dir="auto">{label(selected)}</strong>
            <span dir="auto">{tr(selected.work?.answer) ?? replyText(selected.reply)}</span>
          </button>
          <button
            type="button"
            className="turn-bookmark"
            aria-pressed={!!selected.bookmarked}
            aria-label={tr("Bookmark message")}
            title={tr(selected.bookmarked ? "Remove bookmark" : "Bookmark message")}
            onClick={() => onBookmark(preview.index)}
          >
            <Bookmark size={16} fill={selected.bookmarked ? "currentColor" : "none"} />
          </button>
          <div
            className="actions"
            onClick={() => {
              setPopup(false)
              setPreview(null)
            }}
          >
            {selected.work?.patches?.map((p) => (
              <button key={p.path} onClick={() => s.open("Changes", preview.index)}>
                {p.path} {tr("· L")}{p.line}
              </button>
            ))}
            {popup && (
              <>
                <button onClick={() => navigator.clipboard.writeText(label(selected))}>{tr("Copy")}</button>
                <button onClick={() => onBookmark(preview.index)}>{tr("Bookmark")}</button>
                <button onClick={() => onFork(preview.index)}>{tr("Fork")}</button>
                <button onClick={() => s.composer.current?.edit(selected.prompt)}>{tr("Edit")}</button>
                {selected.work?.snapshot && <button onClick={() => s.setRestore(preview.index)}>{tr("Restore")}</button>}
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
