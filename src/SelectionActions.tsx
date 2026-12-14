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
          aria-label="Discuss selection"
          placeholder="Discuss in chat…"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation()
              close()
            }
          }}
        />
        <button>Send</button>
        <button type="button" title="Cancel" onClick={close}>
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
          title="Drag selection to chat"
          draggable
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = "copy"
            e.dataTransfer.setData(sourceMime, "Selection")
          }}
        >
          <GripVertical size={13} />
        </span>
      )}
      <button onClick={() => add()}>Ask</button>
      <button title="Explain" onClick={() => add("/explain ")}>
        <Search size={13} />
        <span>Explain</span>
      </button>
      <button
        title={code ? "Edit" : "Fix with AI"}
        onClick={() => add(code ? "Edit this selection: " : "Fix this issue: ", "Edit")}
      >
        <PencilLine size={13} />
        <span>{code ? "Edit" : "Fix"}</span>
      </button>
      {code && (
        <button title="Refactor" onClick={() => add("Refactor this selection: ", "Edit")}>
          <WandSparkles size={13} />
          <span>Refactor</span>
        </button>
      )}
      <button title="Discuss in chat" aria-label="Discuss in chat" onClick={() => setComment(true)}>
        <MessageSquarePlus size={13} />
      </button>
      <button title="Dismiss" onClick={close}>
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
