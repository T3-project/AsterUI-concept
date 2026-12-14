import { tr } from "./i18n"
import { lazy, Suspense, useRef, useState, type CSSProperties, type DragEvent, type ReactNode } from "react"
import { Columns2, FileInput, LockKeyhole, X } from "lucide-react"
import type { DraftController } from "./drafts"
import type { Studio } from "./useStudio"
import { SelectableText } from "./SelectionActions"
import type { Source } from "./work"
import type { EditorStatus } from "./StatusBar"
import type { Preferences } from "./preferences"
import { CopyPath, FileBreadcrumbs, FileGlyph } from "./EditorTools"
import { leaf, parent } from "./fileTree"
import { isFileDrag, useFileDrop } from "./useFileDrop"
import PromptMarkdown from "./chat/PromptMarkdown"

const CodeEditor = lazy(() => import("./CodeEditor"))

function Article({ drafts, size }: { drafts: DraftController; size: string }) {
  const file = drafts.file!
  return (
    <article
      className="editor-article"
      tabIndex={0}
      aria-label={tr("Read " + file.name)}
      style={{ fontSize: size + "px" }}
      onClick={(event) => {
        const link = (event.target as Element).closest("a")
        if (!link) return
        event.preventDefault()
        const href = link.getAttribute("href")
        if (!href) return
        if (/^https?:\/\//i.test(href)) {
          window.open(href, "_blank", "noopener,noreferrer")
          return
        }
        try {
          const base = new URL("https://project.invalid/")
          base.pathname = parent(file.name) + "/"
          const url = new URL(href, base)
          if (base.origin === url.origin && !href.startsWith("#"))
            drafts.open(decodeURIComponent(url.pathname.slice(1)))
        } catch {
          /* An invalid link should not navigate away from the workspace. */
        }
      }}
    >
      {/\.txt$/i.test(file.name) ? (
        <div className="plain-article">{file.text}</div>
      ) : (
        <PromptMarkdown text={file.text} />
      )}
    </article>
  )
}

export function EditorDeck({
  drafts,
  settings,studio,
  line,
  onStatus,
  onSelection,
  children,
}: {
  drafts: DraftController
  studio:Studio
  settings: Preferences
  line?: number
  onStatus: (status: EditorStatus) => void
  onSelection: (source?: Source) => void
  children: ReactNode
}) {
  const { file, reference, reading } = drafts
  const [target, setTarget] = useState<"open" | "side">()
  const [ratio, setRatio] = useState(50)
  const panes = useRef<HTMLDivElement>(null)
  const { drop, notice } = useFileDrop(drafts)
  const clamp = (n: number) => Math.max(25, Math.min(75, n))
  function side(e: DragEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const stacked = rect.width < 520
    const fraction = stacked ? (e.clientY - rect.top) / rect.height : (e.clientX - rect.left) / rect.width
    return !!file && fraction > (reference ? ratio / 100 : 0.72)
  }
  const article = drafts.article
  return (
    <div
      className="editor-deck"
      onDragOverCapture={(e) => {
        if (!isFileDrag(e.dataTransfer)) return
        e.stopPropagation()
        e.preventDefault()
        e.dataTransfer.dropEffect = "copy"
        setTarget(side(e) ? "side" : "open")
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setTarget(undefined)
      }}
      onDropCapture={(e) => {
        if (!isFileDrag(e.dataTransfer)) return
        e.preventDefault()
        e.stopPropagation()
        setTarget(undefined)
        void drop(e.dataTransfer, undefined, side(e))
      }}
    >
      <div className="editor-panes" ref={panes} style={{ "--split": ratio + "%" } as CSSProperties}>
        <div className="editor-main" data-article={article}>
          {file && <FileBreadcrumbs key={file.name} drafts={drafts} line={line} />}
          {article && <SelectableText key={file?.name} s={studio} source={{kind:"Selection",path:file!.name,name:file!.name,text:""}}><Article drafts={drafts} size={settings.codeSize} /></SelectableText>}
          <Suspense fallback={<span className="editor-loading">{tr("Loading editor…")}</span>}>
            {file ? (
              <CodeEditor
                studio={studio}
                reading={reading}
                onSelection={onSelection}
                preferences={settings}
                onStatus={onStatus}
                file={file}
                files={drafts.files}
                jump={drafts.jump}
                onEdit={drafts.edit}
              />
            ) : (
              children
            )}
          </Suspense>
        </div>
        {reference && (
          <>
            <div
              role="separator"
              className="editor-divider"
              tabIndex={0}
              aria-label={tr("Resize side view")}
              aria-valuemin={25}
              aria-valuemax={75}
              aria-valuenow={Math.round(ratio)}
              onDoubleClick={() => setRatio(50)}
              onPointerDown={(e) => {
                e.preventDefault()
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerMove={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
                const rect = panes.current!.getBoundingClientRect()
                setRatio(
                  clamp(
                    100 *
                      (rect.width < 520
                        ? (e.clientY - rect.top) / rect.height
                        : (e.clientX - rect.left) / rect.width),
                  ),
                )
              }}
              onKeyDown={(e) => {
                if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return
                e.preventDefault()
                setRatio(clamp(ratio + (["ArrowLeft", "ArrowUp"].includes(e.key) ? -4 : 4)))
              }}
            />
            <div className="reference-pane">
              <div className="file-address">
                <LockKeyhole size={12} aria-label={tr("Read only")} />
                <button
                  className="reference-title"
                  title={tr("Edit " + reference.name)}
                  onClick={() => {
                    drafts.open(reference.name)
                    drafts.pin(file?.name !== reference.name ? file?.name : undefined)
                  }}
                >
                  <FileGlyph name={reference.name} />
                  <span>{leaf(reference.name)}</span>
                </button>
                <CopyPath key={reference.name} path={reference.name} />
                <button title={tr("Close side view")} aria-label={tr("Close side view")} onClick={() => drafts.pin()}>
                  <X size={14} />
                </button>
              </div>
              <Suspense fallback={<span className="editor-loading">{tr("Loading…")}</span>}>
                <CodeEditor
                  reference
                  reading
                  preferences={settings}
                  file={reference}
                  files={drafts.files}
                  jump={null}
                />
              </Suspense>
            </div>
          </>
        )}
      </div>
      {target && (
        <div
          className="file-drop-zones"
          data-target={target}
          style={{ "--side-size": reference ? 100 - ratio + "%" : "28%" } as CSSProperties}
        >
          <div>
            <FileInput size={18} />
            {tr("Open here")}
          </div>
          {file && (
            <div>
              <Columns2 size={18} />
              {tr("Open to the side")}
            </div>
          )}
        </div>
      )}
      {notice && (
        <span className="file-note" role="status">
          {tr(notice)}
        </span>
      )}
    </div>
  )
}
