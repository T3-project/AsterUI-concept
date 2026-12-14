import { memo, useImperativeHandle, useEffect, useRef, useState } from "react"
import { ArrowDown, Check, ClipboardX, Copy, GitFork, Paperclip, RefreshCw } from "lucide-react"
import PixelSmokeBackground from "../PixelSmokeBackground"
import type { Projects } from "../useProjects"
import PromptComposer, { type Prompt } from "../PromptComposer"
import { ActionBlock } from "./ActionBlocks"
import { TextBlock } from "./TextBlocks"
import TurnMap from "./TurnMap"
import PromptMarkdown from "./PromptMarkdown"
import { useTurnNavigation } from "./useTurnNavigation"
import { VisualBlock } from "./VisualBlocks"
import { createReplySampler, type BlockKind } from "./replies"
import type { Turn } from "./sessions"
import "./chat.css"

function ReplyBlock({ kind, seed }: { kind: BlockKind; seed: number }) {
  switch (kind) {
    case "markdown": case "code": case "table": case "citation":
      return <TextBlock kind={kind} seed={seed} />
    case "chart": case "media": case "diagram":
      return <VisualBlock kind={kind} seed={seed} />
    default:
      return <ActionBlock kind={kind} seed={seed} />
  }
}

const ChatTurn = memo(function ChatTurn({ turn, index, onFork, regenerate }: {
  turn: Turn
  index: number
  onFork: (index: number) => void
  regenerate?: () => void
}) {
  const { prompt, reply } = turn
  const blocks = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState("Copy response")
  useEffect(() => {
    if (status === "Copy response") return
    const timer = setTimeout(() => setStatus("Copy response"), 1600)
    return () => clearTimeout(timer)
  }, [status])

  async function copy() {
    const text = Array.from(blocks.current!.children, node => {
      const block = node as HTMLElement
      if (block.dataset.block === "code") return block.querySelector("code")!.textContent
      if (block.dataset.block === "chart") {
        return Array.from(block.querySelectorAll("button"), b => b.getAttribute("aria-label")).join(", ")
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
    <article className="chat-turn">
      <div className="chat-message" dir="auto">
        {prompt.attachment && (
          <div className="chat-attachment">
            <Paperclip size={14} />{prompt.attachment}
          </div>
        )}
        {prompt.text && <PromptMarkdown text={prompt.text} />}
      </div>
      <div className="chat-answer">
        <header className="chat-author">
          <img src="/aster-symbol.svg" alt="" width="17" height="17" />
          Aster
          {regenerate && (
            <button type="button" className="chat-retry" aria-label="Regenerate response"
              title="Regenerate response" onClick={regenerate}>
              <RefreshCw size={13} />
            </button>
          )}
        </header>
        <div className="chat-blocks" key={reply.seed} ref={blocks}>
          {reply.blocks.map(kind => (
            <div key={kind} data-block={kind}>
              <ReplyBlock kind={kind} seed={reply.seed} />
            </div>
          ))}
        </div>
        <footer className="response-actions">
          <button type="button" title={status} aria-label={status} onClick={copy}>
            {status === "Copied" ? <Check size={14} /> : status === "Copy failed" ? <ClipboardX size={14} /> : <Copy size={14} />}
          </button>
          <button type="button" title="Fork conversation" aria-label="Fork conversation" onClick={() => onFork(index)}>
            <GitFork size={14} />
          </button>
        </footer>
      </div>
    </article>
  )
})

export default function ChatCanvas({ projects, ref, smoke, showMap, turns, onUpdate, onFork }: {
  projects: Projects
  ref: React.Ref<(index?: number) => void>
  smoke: boolean
  showMap: boolean
  turns: Turn[]
  onUpdate: (turns: Turn[]) => void
  onFork: (index: number) => void
}) {
  const [sample] = useState(createReplySampler)
  const { history, current, showLatest, jump } = useTurnNavigation(turns.length)
  useImperativeHandle(ref, () => jump, [jump])
  const latest = turns.at(-1)

  function send(prompt: Prompt) {
    onUpdate([...turns, { prompt, reply: sample() }])
  }

  function regenerate() {
    if (!latest) return
    onUpdate([...turns.slice(0, -1), { ...latest, reply: sample() }])
  }

  return (
    <>
      <PixelSmokeBackground visible={smoke} />
      <div className="chat-feed">
        <div className="chat-history" ref={history} role="log" aria-label="Conversation"
          aria-relevant="additions" tabIndex={latest ? 0 : -1}>
          {turns.map((turn, index) => (
            <ChatTurn key={index} turn={turn} index={index} onFork={onFork}
              regenerate={turn === latest ? regenerate : undefined} />
          ))}
        </div>
        {showMap && <TurnMap turns={turns} current={current} onJump={jump}
          onBookmark={index => onUpdate(turns.map((turn, i) =>
            i === index ? { ...turn, bookmarked: !turn.bookmarked } : turn))} />}
        {showLatest && (
          <button type="button" className="chat-latest" aria-label="Jump to latest message"
            title="Jump to latest message" onClick={() => jump()}>
            <ArrowDown size={16} />
          </button>
        )}
      </div>
      <PromptComposer projects={projects} onSend={send} isNewSession={!latest} />
    </>
  )
}
