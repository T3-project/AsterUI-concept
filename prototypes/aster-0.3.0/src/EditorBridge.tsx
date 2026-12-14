import { tr, locale } from "./i18n"
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react"
import { createPortal } from "react-dom"
import type { editor } from "monaco-editor/editor"
import type { Studio } from "./useStudio"
import { SelectionActions } from "./SelectionActions"
import { sourcePath } from "./workspaceLinks"
import { addedLine, type Patch } from "./work"

type EditorRef = RefObject<editor.IStandaloneCodeEditor | null>

function InlineDraft({ instance, s, p, index }: { instance: EditorRef; s: Studio; p: Patch; index: number }) {
  const [node] = useState(() => document.createElement("div"))
  useEffect(() => {
    const code = instance.current
    if (!code) return
    const model = code.getModel()!
    let zone: string
    code.changeViewZones((accessor) => {
      zone = accessor.addZone({
        afterLineNumber: Math.min(p.line - 1, code.getModel()!.getLineCount()),
        heightInPx: 78,
        domNode: node,
        suppressMouseDown: true,
      })
    })
    return () => {
      if (!model.isDisposed() && code.getModel() === model) code.changeViewZones((a) => a.removeZone(zone))
    }
  }, [instance, node, p.line])
  const stale = p.before !== s.drafts.file?.text
  const addition = addedLine(p)
  return createPortal(
    <div
      className="inline-draft"
      onMouseEnter={() => s.setHighlight(index)}
      onMouseLeave={() => s.setHighlight(undefined)}
    >
      <pre title={addition}>{stale ? tr("File changed · request a fresh edit") : "+ " + addition}</pre>
      <div>
        <button title={tr("Reveal in chat")} onClick={() => s.reveal(index)}>
          ↖ #{index + 1}
        </button>
        <button disabled={stale} onClick={() => s.updatePatch(index, p, { state: "accepted" })}>
          {tr("Accept")}
        </button>
        <button onClick={() => s.updatePatch(index, p, { state: "rejected" })}>{tr("Reject")}</button>
        <button onClick={() => s.open("Changes", index)}>{tr("Diff")}</button>
      </div>
    </div>,
    node,
  )
}

export function EditorBridge({ s, instance }: { s: Studio; instance: EditorRef }) {
  const [point, position] = useState<{ x: number; y: number }>()
  const [dismissed, dismiss] = useState<typeof s.selection>()
  const file = s.drafts.file!
  const src = s.selection
  const language=locale()
  const latest = useRef(s)
  useLayoutEffect(() => {
    latest.current = s
  })
  useEffect(() => {
    const code = instance.current!
    if (!src) return
    function place() {
      const caret = code.getPosition()
      const point = caret && code.getScrolledVisiblePosition(caret)
      if (!point || point.top < 0 || point.top > code.getLayoutInfo().height) position(undefined)
      else position({ x: point.left, y: point.top < 47 ? point.top + point.height + 6 : point.top - 40 })
    }
    place()
    const scroll = code.onDidScrollChange(place)
    const layout = code.onDidLayoutChange(place)
    const escape = code.onKeyDown((e) => {
      if (e.browserEvent.key === "Escape") dismiss(src)
    })
    return () => {
      scroll.dispose()
      layout.dispose()
      escape.dispose()
    }
  }, [instance, src])

  useEffect(() => {
    const code = instance.current!
    const origins = new Map<number, number>()
    const model = code.getModel()
    if (!model) return
    s.turns.forEach((t, i) => {
      for (const source of t.prompt.sources ?? []) {
        if (sourcePath(source) === file.name && source.line) origins.set(source.line, i)
      }
      for (const patch of t.work?.patches ?? []) {
        if (patch.path === file.name && ["accepted", "committed"].includes(patch.state))
          origins.set(patch.line, i)
      }
    })
    const markers = code.createDecorationsCollection(
      [...origins]
        .filter(([line]) => line <= model.getLineCount())
        .map(([line, i]) => ({
          range: { startLineNumber: line, startColumn: 1, endLineNumber: line, endColumn: 1 },
          options: {
            linesDecorationsClassName: "aster-message-mark",
            linesDecorationsTooltip: tr("Reveal message #") + (i + 1),
            isWholeLine: true,
          },
        })),
    )
    const hover = code.onMouseMove((e) => {
      if (e.target.element?.closest(".aster-message-mark")) {
        latest.current.setHighlight(origins.get(e.target.position?.lineNumber ?? 0))
      } else if (latest.current.highlight !== undefined && !e.target.element?.closest(".inline-draft")) {
        latest.current.setHighlight(undefined)
      }
    })
    const leave = code.onMouseLeave(() => latest.current.setHighlight(undefined))
    const click = code.onMouseDown((e) => {
      if (!e.target.element?.closest(".aster-message-mark")) return
      const i = origins.get(e.target.position?.lineNumber ?? 0)
      if (i !== undefined) latest.current.reveal(i)
    })
    return () => {
      hover.dispose()
      leave.dispose()
      click.dispose()
      if (!model.isDisposed()) markers.clear()
    }
  }, [instance, s.turns, file.name,language])
  const proposals = s.turns.flatMap((t, index) =>
    (t.work?.patches ?? [])
      .filter((p) => p.path === file.name && p.state === "pending")
      .map((p) => ({ p, index })),
  )
  return (
    <>
      {proposals.map(({ p, index }) => (
        <InlineDraft
          key={s.id + ":" + file.name + ":" + index}
          s={s}
          p={p}
          index={index}
          instance={instance}
        />
      ))}
      {src && src !== dismissed && point && (
        <div
          className="editor-assist"
          style={{ top: point.y, left: "clamp(4px, " + point.x + "px, 100% - var(--assist-width))" }}
        >
          <SelectionActions s={s} src={src} close={() => dismiss(src)} />
        </div>
      )}
    </>
  )
}
