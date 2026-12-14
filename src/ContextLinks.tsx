import { tr, projectLabel, tabLabel } from "./i18n"
import { useId, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import {
  ArrowUpRight,
  Bot,
  Camera,
  FileCode,
  GitFork,
  Globe,
  Link2,
  Pin,
  Radio,
  SquareTerminal,
  Unlink2,
  X,
} from "lucide-react"
import type { Studio } from "./useStudio"
import type { Source } from "./work"
import { Item, TitlebarMenu } from "./TitlebarMenu"
import { linkModes, mentionedFiles, sourcePath } from "./workspaceLinks"

const modes = { Independent: Unlink2, Linked: Link2, "Follow Agent": Bot }
export function LinkPicker({ s }: { s: Studio }) {
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const Icon = modes[s.linkMode]
  return (
    <>
      <button
        className="link-picker"
        ref={trigger}
        title={tr("Workspace · " + s.linkMode)}
        aria-label={tr("Workspace link · " + s.linkMode)}
        popoverTarget={id}
        aria-haspopup="menu"
        data-mode={s.linkMode}
      >
        <Icon size={15} />
      </button>
      <TitlebarMenu
        label="Workspace link"
        id={id}
        ref={ref}
        onOpenChange={(open) => {
          if (!open) return
          const el = ref.current!,
            rect = trigger.current!.getBoundingClientRect()
          el.style.right =
            Math.max(8, Math.min(innerWidth - el.offsetWidth - 8, innerWidth - rect.right)) + "px"
          el.style.top =
            (rect.bottom + el.offsetHeight + 6 < innerHeight
              ? rect.bottom + 4
              : Math.max(6, rect.top - el.offsetHeight - 4)) + "px"
        }}
      >
        <div>
          {linkModes.map((mode) => (
            <Item
              key={mode}
              icon={modes[mode]}
              label={mode}
              radio
              checked={s.linkMode === mode}
              action={() => s.setLinkMode(mode)}
            />
          ))}
        </div>
        <p>
          {tr(s.linkMode === "Independent"
            ? "Only items you attach are shared."
            : s.linkMode === "Linked"
              ? "Share the active file, selection or tab."
              : "Share context and follow draft changes in Files.")}
        </p>
      </TitlebarMenu>
    </>
  )
}

function displayName(src:Source){
  if (src.kind === "Project") return projectLabel(src.name)
  if(src.kind==="Browser"||src.kind==="Terminal")return tabLabel(src.name)
  if(src.kind==="Agent"||src.kind==="Artifact")return tr(src.name)
  return src.name
}

function HoverSource({ src, children }: { src: Source; children: ReactNode }) {
  const [pos, set] = useState<{ left: number; bottom: number }>()
  return (
    <span
      className="chip-hover"
      onMouseEnter={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        set({
          left: Math.max(8, Math.min(rect.left, window.innerWidth - 328)),
          bottom: window.innerHeight - rect.top + 6,
        })
      }}
      onMouseLeave={() => set(undefined)}
      onClick={() => set(undefined)}
    >
      {children}
      {pos &&
        createPortal(
          <aside className="context-preview" style={pos}>
            <strong>
              {tr(src.kind)} · {displayName(src)}
            </strong>
            <small>
              {tr(src.missing
                ? "Source missing · last snapshot"
                : src.live
                  ? "Live · captured on send"
                  : "Snapshot")}
              {src.pinned ? " "+tr("· Pinned") : ""}
            </small>
            <pre>{src.kind === "Terminal" ? src.text.slice(-400) : src.text.slice(0, 400)}</pre>
          </aside>,
          document.body,
        )}
    </span>
  )
}

export function Chip({ s, src, index }: { s: Studio; src: Source; index: number }) {
  const Icon = src.kind.startsWith("Browser") ? Globe : src.kind === "Terminal" ? SquareTerminal : FileCode
  const canLink =
    src.kind === "File" ||
    (src.kind === "Selection" && !!src.line) ||
    (["Terminal", "Browser"].includes(src.kind) && src.tabId !== undefined)
  const pin = src.pinned ? "Unpin" : "Pin across messages"
  const live = src.live ? "Freeze snapshot" : "Use live context"
  return (
    <div className="context-chip" data-excluded={s.state.excluded.includes("draft" + index)}>
      <HoverSource src={src}>
        <button
          className="chip-name"
          disabled={!s.canVisit(src)}
          onClick={() => s.visit(src)}
          aria-label={tr("Reveal " + src.name)}
        >
          <Icon size={13} />
          <span>{displayName(src)}</span>
        </button>
      </HoverSource>
      {canLink && (
        <button
          title={tr(live)}
          aria-label={tr(live)}
          aria-pressed={!!src.live}
          onClick={() => s.setSource(index, { ...src, live: !src.live, missing: false })}
        >
          {src.live ? <Radio size={13} /> : <Camera size={13} />}
        </button>
      )}
      <button
        title={tr(pin)}
        aria-label={tr(pin)}
        aria-pressed={!!src.pinned}
        onClick={() => s.setSource(index, { ...src, pinned: !src.pinned })}
      >
        <Pin size={12} />
      </button>
      <button title={tr("Remove context")} aria-label={tr("Remove " + src.name)} onClick={() => s.removeSource(index)}>
        <X size={12} />
      </button>
    </div>
  )
}

export function MessageLinks({ s, index }: { s: Studio; index: number }) {
  const { prompt } = s.turns[index]
  const sources = prompt.sources ?? []
  const references = mentionedFiles(prompt.text, s.drafts.workspace).filter(
    (ref) => !sources.some((x) => sourcePath(x) === ref.path && (!ref.line || ref.line === x.line)),
  )
  return [...sources, ...references].map((src, i) =>
    s.canVisit(src) ? (
      <button className="source-label" key={i} title={src.text.slice(0, 500)} onClick={() => s.visit(src)}>
        <ArrowUpRight size={12} />
        {displayName(src)}
      </button>
    ) : (
      <small key={i} className="source-label" title={src.text.slice(0, 500)}>
        {tr(src.kind)} · {displayName(src)}
      </small>
    ),
  )
}

export function BranchIndicator({ s }: { s: Studio }) {
  if (!s.workspaceId) return null
  return (
    <button
      className="link-picker"
      title={tr("Isolated workspace · Compare files")}
      aria-label={tr("Compare workspace files")}
      onClick={() => {
        s.open("Compare")
        s.setCompareFiles(true)
      }}
    >
      <GitFork size={14} />
    </button>
  )
}
