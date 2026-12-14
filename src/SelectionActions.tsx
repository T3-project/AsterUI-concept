import { tr } from "./i18n"
import { useState, type ReactNode } from "react"
import { GripVertical, MessageSquarePlus, PencilLine, Search, WandSparkles, X } from "lucide-react"
import type { Studio } from "./useStudio"
import { sourceMime } from "./workspaceLinks"
import type { Source } from "./work"

export function SelectionActions({ s, src, close }: { s: Studio; src: Source; close: () => void }) {
  const [comment, setComment] = useState(false)
  const code = src.kind === "Selection"
  function add(prompt?: string, mode = "Ask") {
    s.attach(src, prompt, mode)
    close()
  }
  if (comment)
    return (
      <form
        className="line-discussion"
        onSubmit={(e) => {
          e.preventDefault()
          const text = String(new FormData(e.currentTarget).get("note") ?? "").trim()
          if (!text) return
          s.send({ text, attachment: "", sources: [src], options: { ...s.options, mode: "Ask" } }, true)
          close()
          s.reveal()
        }}
      >
        <input
          name="note"
          autoFocus
          required
          aria-label={tr("Discuss selection")}
          placeholder={tr("Discuss in chat…")}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation()
              close()
            }
          }}
        />
        <button>{tr("Send")}</button>
        <button type="button" title={tr("Cancel")} onClick={close}>
          <X size={13} />
        </button>
      </form>
    )
  return (
    <div
      className="selection-actions"
      onMouseDown={(e) => {
        if (!(e.target as Element).closest("[draggable]")) e.preventDefault()
      }}
    >
      {src === s.selection && (
        <span
          title={tr("Drag selection to chat")}
          draggable
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = "copy"
            e.dataTransfer.setData(sourceMime, "Selection")
          }}
        >
          <GripVertical size={13} />
        </span>
      )}
      <button onClick={() => add()}>{tr("Ask")}</button>
      <button title={tr("Explain")} onClick={() => add("/explain ")}>
        <Search size={13} />
        <span>{tr("Explain")}</span>
      </button>
      <button
        title={tr(code ? "Edit" : "Fix with AI")}
        onClick={() => add(tr(code ? "Edit this selection:" : "Fix this issue:")+" ",  "Edit")}
      >
        <PencilLine size={13} />
        <span>{tr(code ? "Edit" : "Fix")}</span>
      </button>
      {code && (
        <button title={tr("Refactor")} onClick={() => add(tr("Refactor this selection:")+" ", "Edit")}>
          <WandSparkles size={13} />
          <span>{tr("Refactor")}</span>
        </button>
      )}
      <button title={tr("Discuss in chat")} aria-label={tr("Discuss in chat")} onClick={() => setComment(true)}>
        <MessageSquarePlus size={13} />
      </button>
      <button title={tr("Dismiss")} onClick={close}>
        <X size={13} />
      </button>
    </div>
  )
}

export function SelectableText({ source, s, children }: { source: Source; s: Studio; children: ReactNode }) {
  const [text, select] = useState("")
  return (
    <div
      className="selectable-text"
      onMouseUp={(e) => {
        if ((e.target as Element).closest("button,input")) return
        const range = window.getSelection()
        select(
          range && e.currentTarget.contains(range.anchorNode) && e.currentTarget.contains(range.focusNode)
            ? range.toString().trim()
            : "",
        )
      }}
    >
      {text && <SelectionActions s={s} src={{ ...source, text }} close={() => select("")} />}
      {children}
    </div>
  )
}
