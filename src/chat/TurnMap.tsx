import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react"
import { Bookmark } from "lucide-react"
import { replyText } from "./search"
import type { Turn } from "./sessions"
import "./turn-map.css"

type Props = {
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

export default function TurnMap({ turns, current, onJump, onBookmark }: Props) {
  const rail = useRef<HTMLDivElement>(null)
  const [preview, setPreview] = useState<{ index: number; top: number } | null>(null)

  useLayoutEffect(() => {
    const list = rail.current
    if (!list) return
    const reveal = () => {
      const mark = list.children[current] as HTMLElement | undefined
      if (!mark) return
      const bottom = mark.offsetTop + mark.offsetHeight
      if (mark.offsetTop < list.scrollTop) list.scrollTop = mark.offsetTop
      else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight
      updateEdges(list)
    }
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(list)
    return () => observer.disconnect()
  }, [current, turns.length])

  function show(mark: HTMLButtonElement) {
    const list = rail.current!
    const top = mark.offsetTop + mark.offsetHeight / 2 - list.scrollTop
    setPreview(top >= 0 && top <= list.clientHeight ? { index: Number(mark.dataset.index), top } : null)
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number
    switch (event.key) {
      case "ArrowUp": next = index - 1; break
      case "ArrowDown": next = index + 1; break
      case "Home": next = 0; break
      case "End": next = turns.length - 1; break
      default: return
    }
    event.preventDefault()
    const mark = rail.current?.children[next] as HTMLButtonElement | undefined
    mark?.focus()
  }

  if (turns.length < 2) return null
  const selected = preview && turns[preview.index]
  function jump(index: number) {
    setPreview(null)
    onJump(index)
  }
  return (
    <nav className="turn-map" aria-label="Conversation map"
      onPointerLeave={event => { if (event.pointerType === "mouse") setPreview(null) }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPreview(null) }}
      onKeyDown={event => { if (event.key === "Escape") setPreview(null) }}>
      <div className="turn-map-rail" ref={rail} onScroll={event => {
        updateEdges(event.currentTarget)
        const mark = event.currentTarget.querySelector<HTMLButtonElement>("button:hover")
          ?? event.currentTarget.querySelector<HTMLButtonElement>("button:focus-visible")
        if (mark) show(mark)
        else setPreview(null)
      }}>
        {turns.map((turn, index) => (
          <button key={index} type="button" data-index={index}
            tabIndex={index === current ? 0 : -1}
            data-distance={preview ? Math.abs(index - preview.index) : undefined}
            data-bookmarked={turn.bookmarked || undefined}
            aria-label={`Message ${index + 1} of ${turns.length}, ${label(turn)}`}
            aria-current={index === current ? "true" : undefined}
            onClick={() => jump(index)}
            onPointerEnter={event => show(event.currentTarget)}
            onFocus={event => show(event.currentTarget)}
            onKeyDown={event => navigate(event, index)}
          />
        ))}
      </div>
      {preview && selected && (
        <div className="turn-map-preview" style={{ top: preview.top }}>
          <button type="button" className="turn-preview-text" onClick={() => jump(preview.index)}>
            <strong dir="auto">{label(selected)}</strong>
            <span dir="auto">{replyText(selected.reply)}</span>
          </button>
          <button type="button" className="turn-bookmark" aria-pressed={!!selected.bookmarked}
            aria-label="Bookmark message" title={selected.bookmarked ? "Remove bookmark" : "Bookmark message"}
            onClick={() => onBookmark(preview.index)}>
            <Bookmark size={16} fill={selected.bookmarked ? "currentColor" : "none"} />
          </button>
        </div>
      )}
    </nav>
  )
}
