import { tr, projectLabel } from "../i18n"
import { memo, useImperativeHandle, useEffect, useRef, useState } from "react"
import {
  ArrowDown,
  Check,
  ChevronRight,
  Folder,
  Pencil,
  Bookmark,
  Columns2,
  FilePenLine,
  History,
  LoaderCircle,
  ClipboardX,
  Copy,
  GitFork,
  Paperclip,
  RefreshCw,
} from "lucide-react"
import { WorkspaceBlock, CommandBlock } from "./WorkspaceBlock"
import { LinkPicker, MessageLinks, BranchIndicator } from "../ContextLinks"
import PixelSmokeBackground from "../PixelSmokeBackground"
import type { Projects } from "../useProjects"
import PromptComposer, { type Prompt } from "../PromptComposer"
import { ActionBlock } from "./ActionBlocks"
import { TextBlock } from "./TextBlocks"
import TurnMap from "./TurnMap"
import PromptMarkdown from "./PromptMarkdown"
import { useTurnNavigation } from "./useTurnNavigation"
import { VisualBlock } from "./VisualBlocks"
import type { Studio } from "../useStudio"
import { busy, pending, startTurn } from "../work"
import { type BlockKind } from "./replies"
import type { Turn } from "./sessions"
import "./chat.css"

export function ReplyBlock({ kind, seed }: { kind: BlockKind; seed: number }) {
  switch (kind) {
    case "markdown":
    case "code":
    case "table":
    case "citation":
      return <TextBlock kind={kind} seed={seed} />
    case "chart":
    case "media":
    case "diagram":
      return <VisualBlock kind={kind} seed={seed} />
    default:
      return <ActionBlock kind={kind} seed={seed} />
  }
}

const ChatTurn = memo(function ChatTurn({
  turn,
  index,
  onFork,
  regenerate,
  studio: s,
}: {
  studio: Studio
  turn: Turn
  index: number
  onFork: (index: number) => void
  regenerate?: () => void
}) {
  const { prompt, reply, work } = turn
  const working = busy(turn)
  const edit = () => s.composer.current?.edit(prompt)
  const bookmark = () => s.change(index, { ...turn, bookmarked: !turn.bookmarked })
  const blocks = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState("Copy response")
  useEffect(() => {
    if (status === "Copy response") return
    const timer = setTimeout(() => setStatus("Copy response"), 1600)
    return () => clearTimeout(timer)
  }, [status])

  async function copy() {
    const text =
      work?.answer ??
      Array.from(blocks.current!.children, (node) => {
        const block = node as HTMLElement
        if (block.dataset.block === "code") return block.querySelector("code")!.textContent
        if (block.dataset.block === "chart") {
          return Array.from(block.querySelectorAll("button:not(.block-link)"), (b) => b.getAttribute("aria-label")).join(", ")
        }
        return block.innerText.trim()
      }).join("\n\n")
    try {
      await navigator.clipboard.writeText(text)
      setStatus("Copied")
    } catch {
      setStatus("Copy failed")
    }
  }
  return (
    <article className="chat-turn" data-linked={s.highlight===index}>
      <div className="chat-message" dir="auto">
        <MessageLinks s={s} index={index}/>
        {prompt.attachment && (
          <div className="chat-attachment">
            <Paperclip size={14} />
            {prompt.attachment}
          </div>
        )}
        {prompt.text && <PromptMarkdown text={prompt.text} />}
      </div>
      <div className="chat-answer">
        <header className="chat-author">
          <img src="/aster-symbol.svg" alt="" width="17" height="17" />
          <span
            title={tr([prompt.options?.model, prompt.options?.effort, prompt.options?.environment]
              .filter(Boolean)
              .join(" · "))}
          >
            {tr(prompt.options?.agent ?? "Aster")}
          </span>
          {prompt.options && <small>{tr(prompt.options.mode)}</small>}
          {(work?.route || (s.ai.policy.enabled && work?.phase==="done")) &&
            <button type="button" className="route-summary" title={tr("Work session")}
              onClick={() => s.ai.open("Sessions", index)}>
              {work?.route?.attempts.length ? prompt.options?.model : tr("Work session")}
            </button>}
          {regenerate && (
            <button
              type="button"
              className="chat-retry"
              aria-label={tr("Regenerate response")}
              title={tr("Regenerate response")}
              onClick={regenerate}
            >
              <RefreshCw size={13} />
            </button>
          )}
        </header>
        <div
          className="chat-blocks"
          key={reply.seed}
          ref={blocks}
          onClick={(e) => {
            if ((e.target as Element).closest('[data-retry-preview]'))
              s.change(index, { ...turn, errorResolved: true })
          }}
        >
          {work?.steering?.map((text, i) => (
            <small key={i}>{tr("Steered ·")} {text}</small>
          ))}
          {!working && work?.phase==="done" && work.command && <CommandBlock s={s} command={work.command}/>}
          {working ? (
            <div className="actions" role="status">
              {work?.route?.wait ? (
                <button className="primary" onClick={()=>s.ai.open("Sessions",index)}>
                  {tr(work.route.wait==="approval" ? "Review destination" : "Check resources")}
                </button>
              ) : <>{work?.phase==="running" && <LoaderCircle size={15} />}{tr(work!.phase)}</>}
              <button onClick={() => s.patch(index, { phase: "stopped" })}>{tr("Stop")}</button>
            </div>
          ) : work?.phase === "stopped" ? (
            <small>{tr("Stopped")}</small>
          ) : work?.answer ? (
            <div>
              {tr(work.answer)}
              {work.phase === "plan" && (
                <ol>
                  {work.steps.map((step, i) => (
                    <li key={i}>{tr(step.name)}</li>
                  ))}
                </ol>
              )}
              <div className="actions">
                {(work.phase === "plan" || work.phase === "permission") && (
                  <>
                    <button className="primary" onClick={() => s.approve(index)}>
                      {tr(work.phase === "plan" ? "Approve plan" : "Allow once")}
                    </button>
                    <button onClick={() => s.patch(index, { phase: "stopped" })}>{tr("Decline")}</button>
                  </>
                )}
                {work.patches?.map(p=><button key={p.path} disabled={!s.drafts.files.some(f=>f.name===p.path)}
                  onClick={()=>{s.open("Files",index);s.drafts.open(p.path,p.line)}}>{p.path} {tr("· L")}{p.line}</button>)}
                {work.patches && <button onClick={() => s.open("Changes", index)}>{tr("View changes")}</button>}
                <button onClick={() => s.open("Tasks", index)}>{tr("Tasks")}</button>
              </div>
            </div>
          ) : (
            reply.blocks.map((kind) => (
              <WorkspaceBlock key={kind} s={s} index={index} kind={kind}>
                <ReplyBlock kind={kind === "error" && turn.errorResolved ? "progress" : kind} seed={reply.seed} />
              </WorkspaceBlock>
            ))
          )}
        </div>
        {!working && (
          <footer className="response-actions">
            <button title={tr("Edit prompt")} aria-label={tr("Edit prompt")} onClick={edit}>
              <Pencil size={14} />
            </button>
            <button title={tr("Bookmark")} aria-label={tr("Bookmark")} aria-pressed={!!turn.bookmarked} onClick={bookmark}>
              <Bookmark size={14} fill={turn.bookmarked ? "currentColor" : "none"} />
            </button>
            {!pending(turn) && !work?.patches && work?.phase !== "stopped" && (
              <button title={tr("Compare responses")} aria-label={tr("Compare responses")} onClick={() => s.compare(index)}>
                <Columns2 size={14} />
              </button>
            )}
            <button title={tr("Open artifact")} aria-label={tr("Open artifact")} onClick={() => s.open("Artifacts", index)}>
              <FilePenLine size={14} />
            </button>
            {work?.snapshot && (
              <button
                title={tr("Restore checkpoint")}
                aria-label={tr("Restore checkpoint")}
                onClick={() => s.setRestore(index)}
              >
                <History size={14} />
              </button>
            )}
            <button type="button" data-copy-response="" title={tr(status)} aria-label={tr(status)} onClick={copy}>
              {status === "Copied" ? (
                <Check size={14} />
              ) : status === "Copy failed" ? (
                <ClipboardX size={14} />
              ) : (
                <Copy size={14} />
              )}
            </button>
            <button
              type="button"
              title={tr("Fork conversation")}
              aria-label={tr("Fork conversation")}
              onClick={() => onFork(index)}
            >
              <GitFork size={14} />
            </button>
          </footer>
        )}
      </div>
    </article>
  )
})

type OpenSession = (id: string, index?: number) => void

function ChatContext({ studio: s, onOpen }: { studio: Studio; onOpen: OpenSession }) {
  const session = s.chats.active
  // Before the first message the composer already shows the project picker.
  if (!session) return null
  const { branch, title } = session
  const parent = branch && s.chats.sessions.find((item) => item.id === branch.parentId)
  const turn = branch && parent?.turns[branch.at - 1] ? branch.at : undefined
  const source = parent && tr("Forked from")+" "+parent.title+(turn ? " "+tr("· Message #")+turn : "")

  return (
    <header className="chat-context" aria-label={tr("Conversation details")}>
      <div className="chat-breadcrumb">
        <Folder size={14} />
        <span className="chat-project" title={projectLabel(s.project) + " · " + s.location} dir="auto">
          {projectLabel(s.project)}
        </span>
        <ChevronRight size={12} />
        <span className="chat-title" title={title} dir="auto">
          {title}
        </span>
      </div>
      {parent && (
        <button
          type="button"
          className="chat-origin"
          title={source}
          aria-label={source}
          onClick={() => onOpen(parent.id, turn ? turn - 1 : undefined)}
        >
          <GitFork size={14} />
          <span className="origin-label">{tr("Forked from")}</span>
          <span className="origin-title" dir="auto">
            {parent.title}
          </span>
          {turn && <span className="origin-turn">#{turn}</span>}
        </button>
      )}
      <BranchIndicator s={s}/>
      <LinkPicker s={s}/>
    </header>
  )
}

export default function ChatCanvas({
  onFirst,
  studio: s,
  projects,
  ref,
  smoke,
  showMap,
  onOpenSession,
  turns,
  onUpdate,
  onFork,
}: {
  studio: Studio
  onFirst?: (project: string) => void
  projects: Projects
  ref: React.Ref<(index?: number) => void>
  smoke: boolean
  showMap: boolean
  onOpenSession: OpenSession
  turns: Turn[]
  onUpdate: (turns: Turn[]) => void
  onFork: (index: number) => void
}) {
  const { history, current, showLatest, jump } = useTurnNavigation(turns.length, s.id)
  useImperativeHandle(ref, () => jump, [jump])
  const latest = turns.at(-1)

  function send(prompt: Prompt) {
    s.send(prompt)
    if (!turns.length) onFirst?.(s.project)
  }

  function regenerate() {
    if (!latest) return
    const prompt = latest.work?.route && !s.ai.policy.enabled
      ? { ...latest.prompt, options: { ...s.options, ...latest.prompt.options, model: s.options.model } }
      : latest.prompt
    const retry = s.ai.prepare(startTurn(prompt, s.sample(), s.drafts.workspace, turns.some(busy)))
    onUpdate([...(latest.work?.route ? turns : turns.slice(0, -1)), retry])
  }

  return (
    <>
      <PixelSmokeBackground visible={smoke} />
      <div className="chat-feed">
        <ChatContext studio={s} onOpen={onOpenSession} />
        <div
          className="chat-history"
          ref={history}
          role="log"
          aria-label={tr("Conversation")}
          aria-relevant="additions"
          tabIndex={latest ? 0 : -1}
        >
          {turns.map((turn, index) => (
            <ChatTurn
              studio={s}
              key={index}
              turn={turn}
              index={index}
              onFork={onFork}
              regenerate={turn === latest && !busy(turn) && !turn.work?.snapshot ? regenerate : undefined}
            />
          ))}
        </div>
        {showMap && (
          <TurnMap
            studio={s}
            onFork={onFork}
            turns={turns}
            current={current}
            onJump={jump}
            onBookmark={(index) =>
              onUpdate(turns.map((turn, i) => (i === index ? { ...turn, bookmarked: !turn.bookmarked } : turn)))
            }
          />
        )}
        {showLatest && (
          <button
            type="button"
            className="chat-latest"
            aria-label={tr("Jump to latest message")}
            title={tr("Jump to latest message")}
            onClick={() => jump()}
          >
            <ArrowDown size={16} />
          </button>
        )}
      </div>
      <PromptComposer studio={s} projects={projects} onSend={send} />
    </>
  )
}
