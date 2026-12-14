import { Compare } from "./BranchTools"
import { conversations } from "./projectModel"
import { useLayoutEffect, useRef, useState } from "react"
import { ArrowUpRight, Bot, CircleHelp, X, History, MessageSquarePlus } from "lucide-react"
import { months, series } from "./chat/sampleData"
import { VisualBlock } from "./chat/VisualBlocks"
import { ReplyBlock } from "./chat/ChatCanvas"
import { replyText } from "./chat/search"
import PromptMarkdown from "./chat/PromptMarkdown"
import type { Studio } from "./useStudio"
import {
  addedLine,
  busy,
  pending,
  models,
  startTurn,
  type Destination,
  type FilePanel,
  type Patch,
} from "./work"
import { agents } from "./agents"
import { downloadFile } from "./drafts"

import { icons } from "./toolIcons"
import { FileGlyph } from "./EditorTools"
import { leaf } from "./fileTree"
import "./file-panel.css"
type Props = { s: Studio }
function Overview({ s }: Props) {
  const changes = s.turns.flatMap((t) => t.work?.patches ?? [])
  const counts: Partial<Record<Destination, string | number>> = {
    Changes: changes.filter((p) => p.state === "pending").length + " pending",
    Tasks: s.turns.filter(busy).length + " active",
    Files: s.drafts.files.length,
    Reviews: changes.flatMap((p) => p.notes.filter((n) => !n.resolved)).length + " open",
    Artifacts: s.turns.filter((t) => !busy(t)).length,
    Sources: s.turns.flatMap((t) => t.prompt.sources ?? []).length,
    Context: s.context.tokens.toLocaleString() + " tokens",
    Memory: s.project,
  }
  return (
    <>
      <h2>{s.chats.active?.title ?? "New session"}</h2>
      <small>
        {s.project} · {s.turns.length} messages · Local demo
      </small>
      <h3>Outputs</h3>
      {Object.entries(counts).map(([key, value]) => {
        const name = key as Destination
        const Icon = icons[name]
        return (
          <button key={key} className="summary-row" onClick={() => s.open(name)}>
            <Icon size={15} />
            {name}
            <small>{value}</small>
            <ArrowUpRight size={14} />
          </button>
        )
      })}
      <h3>Agents</h3>
      <button className="summary-row" onClick={() => s.panel("inbox")}>
        <Bot size={15} />
        Activity & inbox<small>{s.inbox.length} pending</small>
        <ArrowUpRight size={14} />
      </button>
      {s.jobs
        .filter((j) => j.session.id === s.id)
        .reverse()
        .slice(0, 4)
        .map((j) => (
          <button className="summary-row" key={j.index} onClick={() => s.reveal(j.index)}>
            #{j.index + 1} · {j.agent}
            <small>{j.work.phase}</small>
          </button>
        ))}
    </>
  )
}

export function FilePanelView({ s, panel }: Props & { panel: FilePanel }) {
  const Icon = icons[panel]
  const scroll = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const view = scroll.current!
    const row = panel === "Reviews" && view.querySelector<HTMLElement>('[data-origin="' + s.index + '"]')
    view.scrollTop =
      row && row !== view.querySelector("[data-origin]")
        ? row.getBoundingClientRect().top - view.getBoundingClientRect().top + view.scrollTop - 6
        : 0
  }, [panel, s.index])
  return (
    <section className="file-panel" aria-label={panel} data-panel={panel}>
      <header>
        <Icon size={14} />
        {panel}
      </header>
      <div className="file-panel-scroll" ref={scroll}>
        <Changes s={s} panel={panel} />
      </div>
    </section>
  )
}

function Changes({ s, panel }: Props & { panel?: FilePanel }) {
  const [editing, edit] = useState("")
  const [message, setMessage] = useState("")
  const records = s.turns
    .flatMap((t, i) => (t.work?.patches?.length ? [{ t, i, patches: t.work.patches }] : []))
    .reverse()
  const total = records
    .flatMap((r) => r.patches)
    .flatMap((p) => p.notes)
    .filter((n) => !n.sent).length
  const accepted = records.flatMap((r) => r.patches).filter((p) => p.state === "accepted").length
  function batch(commit?: string) {
    s.chats.update(
      s.turns.map((t) =>
        !t.work?.patches
          ? t
          : {
              ...t,
              work: {
                ...t.work,
                patches: t.work.patches.map((p) =>
                  commit
                    ? p.state === "accepted"
                      ? { ...p, state: "committed", commit }
                      : p
                    : { ...p, notes: p.notes.map((n) => ({ ...n, sent: true })) },
                ),
              },
            },
      ),
    )
    if (commit) setMessage("")
  }
  if (panel === "Source Control") {
    const changes = records.flatMap(({ i, patches }) => patches.map((p) => ({ i, p })))
    const groups = [
      ["accepted", "Ready to commit"],
      ["pending", "Pending review"],
      ["committed", "Committed"],
    ] as const
    if (!changes.some(({ p }) => p.state !== "rejected"))
      return <p className="panel-empty">No changes in this session.</p>
    return (
      <>
        {accepted > 0 && (
          <form
            className="actions commit-form"
            onSubmit={(e) => {
              e.preventDefault()
              if (message.trim()) batch(message.trim())
            }}
          >
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-label="Commit message"
              placeholder="Commit message"
            />
            <button className="primary" disabled={!message.trim()}>
              Commit {accepted} · demo
            </button>
          </form>
        )}
        {groups.map(([state, title]) => {
          const rows = changes.filter(({ p }) => p.state === state)
          if (!rows.length) return null
          return (
            <section key={state} className="change-group">
              <h4>
                {title}
                <span>{rows.length}</span>
              </h4>
              {rows.map(({ i, p }) => (
                <button
                  key={i + ":" + p.path}
                  className="change-path"
                  data-origin={i}
                  title={state === "pending" ? "Review " + p.path : p.path}
                  disabled={state !== "pending" && !s.drafts.files.some((f) => f.name === p.path)}
                  onClick={() => (state === "pending" ? s.open("Reviews", i) : s.drafts.open(p.path, p.line))}
                >
                  <FileGlyph name={p.path} />
                  <span>
                    {leaf(p.path)}
                    {p.commit && <small>{p.commit}</small>}
                  </span>
                  <small>{p.before === undefined ? "A" : "M"}</small>
                </button>
              ))}
            </section>
          )
        })}
      </>
    )
  }
  if (!records.length)
    return panel ? (
      <p className="panel-empty">No edits to review in this session.</p>
    ) : (
      <Empty text="Send an Edit request to prepare a diff. Approve the draft before it reaches your files." />
    )
  return (
    <>
      <div className="actions">
        <button data-command="submit" disabled={!total} onClick={() => batch()}>
          Submit review ({total})
        </button>
        {!panel && (
          <>
            <button onClick={() => s.open("Reviews", s.index)}>Reviews</button>
            <button onClick={() => s.open("Source Control", s.index)}>Source Control</button>
          </>
        )}
      </div>
      {s.problem && <p role="alert">{s.problem}</p>}
      {records.map(({ t, i, patches }) => {
        const update = (p:Patch,data:Partial<Patch>) => s.updatePatch(i,p,data,!!panel)
        return (
          <section key={i} data-origin={i} className="work-section">
            <button className="origin" onClick={() => s.reveal(i)}>
              ↖ #{i + 1} · {t.work?.author ?? t.prompt.options?.agent} ·{" "}
              {t.prompt.text || t.prompt.attachment}
            </button>
            {patches.map((p) => (
              <div key={p.path} className="diff" data-change={i}
                onMouseEnter={()=>s.setHighlight(i)} onMouseLeave={()=>s.setHighlight(undefined)}>
                <div className="actions">
                  <button
                    onClick={() => {
                      s.drafts.open(p.path, p.line)
                      if (!panel) s.open("Files")
                    }}
                    disabled={!s.drafts.files.some((f) => f.name === p.path)}
                  >
                    {p.path} · L{p.line}
                  </button>
                  <small>
                    {p.state} {p.commit}
                  </small>
                  <button onClick={()=>s.attach({kind:"Diff",name:p.path+" · L"+p.line,path:p.path,line:p.line,text:addedLine(p)},"Revise this change: ","Edit")}>Revise</button>
                  <button title="Restore checkpoint" onClick={() => s.setRestore(i)}>
                    <History size={14} />
                  </button>
                </div>
                {p.after
                  .trimEnd()
                  .split("\n")
                  .map((line, l) => {
                    if (panel && l + 1 !== p.line && !p.notes.some((note) => note.line === l + 1)) return null
                    const key = i + p.path + ":" + l
                    return (
                      <div key={l}>
                        <button
                          className="diff-line"
                          data-added={l + 1 === p.line}
                          title={"Comment on line " + (l + 1)}
                          onClick={() => edit(editing === key ? "" : key)}
                        >
                          <span>{l + 1}</span>
                          <code>
                            {l + 1 === p.line ? "+ " : "  "}
                            {line}
                          </code>
                          <MessageSquarePlus size={13} />
                        </button>
                        {p.notes.map(
                          (note, j) =>
                            note.line === l + 1 && (
                              <div key={j} className="review-note">
                                <button onClick={()=>s.attach({kind:"Diff",path:p.path,line:l+1,name:p.path+":"+(l+1),text:line},note.text)}>Discuss</button>
                                <small>
                                  {note.resolved ? "Resolved" : note.sent ? "Submitted" : "Draft"}
                                </small>{" "}
                                {note.text}
                                <button
                                  onClick={() =>
                                    update(p, {
                                      notes: note.sent
                                        ? p.notes.map((n) =>
                                            n === note ? { ...n, resolved: !n.resolved } : n,
                                          )
                                        : p.notes.filter((n) => n !== note),
                                    })
                                  }
                                >
                                  {note.sent ? (note.resolved ? "Reopen" : "Resolve") : "Delete"}
                                </button>
                              </div>
                            ),
                        )}
                        {editing === key && (
                          <form
                            className="actions"
                            onSubmit={(e) => {
                              e.preventDefault()
                              const text = String(new FormData(e.currentTarget).get("note")).trim()
                              if (!text) return
                              update(p, { notes: [...p.notes, { line: l + 1, text }] })
                              edit("")
                            }}
                          >
                            <input
                              autoFocus
                              name="note"
                              aria-label="Inline comment"
                              placeholder="Leave a comment…"
                            />
                            <button>Add comment</button>
                            <button type="button" onClick={()=>s.attach({kind:"Diff",path:p.path,line:l+1,name:p.path+":"+(l+1),text:line},"Revise this line: ","Edit")}>Ask for revision</button>
                          </form>
                        )}
                      </div>
                    )
                  })}
                {p.state === "pending" && (
                  <div className="actions">
                    <button className="primary" onClick={() => update(p, { state: "accepted" })}>
                      Accept
                    </button>
                    <button onClick={() => update(p, { state: "rejected" })}>Reject</button>
                  </div>
                )}
              </div>
            ))}
          </section>
        )
      })}
    </>
  )
}
function Empty({ text }: { text: string }) {
  return (
    <div className="studio-empty">
      <CircleHelp size={20} />
      {text}
    </div>
  )
}
function Tasks({ s }: Props) {
  const jobs = s.jobs.filter((j) => j.session.id === s.id).reverse()
  if (!jobs.length) return <Empty text="Send a prompt in Plan mode to start a task list." />
  return jobs.map(({ work, index, turn, agent }) => (
    <section className="work-section" key={index} data-origin={index}>
      <button className="origin" onClick={() => s.reveal(index)}>
        ↖ #{index + 1} · {turn.prompt.text}
      </button>
      <small>
        {agent} · {work.phase} · {work.steps.filter((t) => t.done).length}/{work.steps.length}
      </small>
      {work.steps.map((step, i) => (
        <label key={i}>
          <input
            type="checkbox"
            checked={step.done}
            onChange={() =>
              s.patch(index, { steps: work.steps.map((x) => (x === step ? { ...x, done: !x.done } : x)) })
            }
          />
          {step.name}
        </label>
      ))}
      <div className="actions">
        {["plan", "permission"].includes(work.phase) && (
          <>
            <button className="primary" onClick={() => s.approve(index)}>
              Approve
            </button>
            <button onClick={() => s.patch(index, { phase: "stopped" })}>Decline</button>
          </>
        )}
        {work.patches && <button onClick={() => s.open("Changes", index)}>Changes</button>}
        {busy(turn) && <button onClick={() => s.patch(index, { phase: "stopped" })}>Stop</button>}
      </div>
    </section>
  ))
}
function Artifacts({ s }: Props) {
  const [preview, toggle] = useState(true)
  const items = s.turns.flatMap((t, i) => (busy(t) || t.work?.phase === "stopped" ? [] : [{ t, i }]))
  const selected = items.find((x) => x.i === s.index) ?? items.at(-1)
  if (!selected) return <Empty text="Finished responses appear here as editable documents." />
  const { t, i } = selected
  const work = t.work ?? { ...startTurn(t.prompt, t.reply, s.drafts.workspace).work!, phase: "done" as const }
  const block=t.reply.blocks.find(kind=>kind===s.block)
  if(block && !work.answer)return <>
    <div className="actions">
      <button onClick={()=>s.reveal(i)}>↖ Message #{i+1}</button>
      <button onClick={()=>s.open("Artifacts",i)}>Full response</button>
      <button onClick={()=>s.attach({kind:"Artifact",name:block+" #"+(i+1),index:i,text:replyText({...t.reply,blocks:[block]})})}>Add to prompt</button>
    </div>
    <div className="chat-blocks"><ReplyBlock kind={block} seed={t.reply.seed}/></div>
  </>
  const hasChart = t.reply.blocks.includes("chart") && !work.answer
  const values = work.chart ?? series[t.reply.seed % 3]
  const value = work.artifact ?? work.answer ?? replyText(t.reply)
  const exported = hasChart
    ? value + "\n\n" + months.map((m, k) => m + " " + values[k] + "%").join(" · ")
    : value
  return (
    <>
      <select aria-label="Artifact library" value={i} onChange={(e) => s.select(Number(e.target.value))}>
        {items.map(({ t, i }) => (
          <option key={i} value={i}>
            #{i + 1} · {t.prompt.text}
          </option>
        ))}
      </select>
      <div className="actions">
        <button onClick={() => toggle(!preview)}>{preview ? "Edit Markdown" : "Preview"}</button>
        <button onClick={() => s.reveal(i)}>Original</button>
        <button onClick={() => downloadFile({ name: "artifact-" + (i + 1) + ".md", text: exported })}>
          Export
        </button>
        <button onClick={() => s.attach({ kind: "Artifact", index:i, name: "Artifact #" + (i + 1), text: exported })}>
          Add to prompt
        </button>
      </div>
      {hasChart && (
        <>
          <VisualBlock kind="chart" seed={t.reply.seed} values={values} />
          <details>
            <summary>Edit chart</summary>
            <div className="chart-editor">
              {months.map((m, k) => (
                <label key={m}>
                  {m}
                  <input
                    type="number"
                    aria-label={m + " percent"}
                    min={0}
                    max={100}
                    value={values[k]}
                    onChange={(e) => {
                      const value = Math.min(100, Math.max(0, Number(e.target.value)))
                      s.change(i, {
                        ...t,
                        work: { ...work, chart: values.map((v, j) => (j === k ? value : v)) },
                      })
                    }}
                  />
                </label>
              ))}
              <button onClick={() => s.change(i, { ...t, work: { ...work, chart: undefined } })}>
                Reset chart
              </button>
            </div>
          </details>
        </>
      )}
      {!preview ? (
        <textarea
          aria-label="Artifact text"
          rows={16}
          value={value}
          onChange={(e) => s.change(i, { ...t, work: { ...work, artifact: e.target.value } })}
        />
      ) : work.artifact !== undefined || work.answer ? (
        <PromptMarkdown text={value} />
      ) : (
        <div className="chat-blocks">
          {t.reply.blocks
            .filter((kind) => kind !== "chart")
            .map((kind) => (
              <ReplyBlock key={kind} kind={kind} seed={t.reply.seed} />
            ))}
        </div>
      )}
    </>
  )
}
function CompareResponses({ s }: Props) {
  const [model, setModel] = useState(s.turns[s.index]?.work?.alternatives?.[1].model ?? models[2])
  const [agent, setAgent] = useState("Review Agent")
  const t = s.turns[s.index]
  if (!t || busy(t) || pending(t) || t.work?.patches)
    return <Empty text="Use Compare responses under a completed Ask response." />
  return (
    <>
      <button className="origin" onClick={() => s.reveal(s.index)}>
        ↖ {t.prompt.text}
      </button>
      <div className="actions">
        <select aria-label="Second model" value={model} onChange={(e) => setModel(e.target.value)}>
          {models.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <select aria-label="Second agent" value={agent} onChange={(e) => setAgent(e.target.value)}>
          {agents.map((a) => (
            <option key={a.id}>{a.name}</option>
          ))}
        </select>
        <button onClick={() => s.compare(s.index, model, agent)}>Compare</button>
      </div>
      <div className="comparison">
        {t.work?.alternatives?.map((alt, i) => {
          const result = {
            ...t,
            prompt: {
              ...t.prompt,
              options: { ...(t.prompt.options ?? s.options), agent: alt.agent, model: alt.model },
            },
            work: { ...t.work!, selection: i, answer: alt.answer },
            reply: alt.reply,
          }
          return (
            <section key={i} className="work-section">
              <strong>{alt.model}</strong>
              <small>{alt.agent}</small>
              <div className="actions">
                <button className="primary" onClick={() => s.change(s.index, result)}>
                  {t.work?.selection === i ? "Selected" : "Choose"}
                </button>
                <button onClick={() => s.requestFork(s.index, result)}>Fork</button>
              </div>
              {result.work.answer ??
                alt.reply.blocks.map((kind) => <ReplyBlock key={kind} kind={kind} seed={alt.reply.seed} />)}
            </section>
          )
        })}
      </div>
    </>
  )
}
function Contents({ s }: Props) {
  switch (s.tool) {
    case "Overview":
      return <Overview s={s} />
    case "Changes":
      return <Changes s={s} />
    case "Tasks":
      return <Tasks s={s} />
    case "Artifacts":
      return <Artifacts s={s} />
    case "Compare":
      return <Compare s={s}><CompareResponses s={s}/></Compare>
    case "Memory":
      return (
        <>
          <small>{s.project} · Shared by sessions in this project. Saved locally.</small>
          <h3>Instructions</h3>
          <textarea
            aria-label="Instructions"
            rows={6}
            value={s.memory.instructions}
            placeholder="How should agents work in this project?"
            onChange={(e) => s.remember({ ...s.memory, instructions: e.target.value })}
          />
          <h3>Conventions</h3>
          <textarea
            aria-label="Conventions"
            rows={5}
            value={s.memory.conventions}
            placeholder="Language, naming, tests…"
            onChange={(e) => s.remember({ ...s.memory, conventions: e.target.value })}
          />
          <h3>History</h3>
          {s.chats.sessions
            .filter((x) => (x.turns[0].prompt.project ?? conversations.name) === s.project)
            .map((x) => (
              <button
                key={x.id}
                className="summary-row"
                onClick={() => {
                  s.chats.open(x.id)
                  s.reveal()
                }}
              >
                {x.title}
                <small>{x.turns.length}</small>
              </button>
            ))}
        </>
      )
    case "Context":
      return (
        <>
          <small>≈ {s.context.tokens.toLocaleString()} / 128,000 tokens · local estimate</small>
          <progress max={128000} value={s.context.tokens} />
          <div className="actions">
            <button onClick={s.compact} disabled={!s.turns.length}>
              Compact history
            </button>
            <button onClick={() => s.setContext({ excluded: [] })}>Reset context</button>
            <button onClick={() => s.open("Memory")}>Project memory</button>
          </div>
          {s.context.parts.map((p) => (
            <div key={p.id} className="context-part">
              <input
                type="checkbox"
                aria-label={"Include " + p.name}
                checked={p.included}
                disabled={p.id === "system"}
                onChange={() =>
                  s.setContext({
                    ...s.state,
                    excluded: p.included
                      ? [...s.state.excluded, p.id]
                      : s.state.excluded.filter((x) => x !== p.id),
                  })
                }
              />
              <details>
                <summary>
                  {p.name} · {p.tokens}
                </summary>
                <pre>{p.text}</pre>
              </details>
              {p.id.startsWith("draft") && (
                <button
                  title="Remove context"
                  onClick={() => s.removeSource(Number(p.id.slice(5)))}
                >
                  <X size={13} />
                </button>
              )}
            </div>
          ))}
        </>
      )
    case "Sources": {
      const sources = s.turns.flatMap((t, i) => (t.prompt.sources ?? []).map((src) => ({ src, i })))
      return sources.length ? (
        sources.map(({ src, i }, j) => (
          <details key={j} className="work-section">
            <summary>
              {src.kind} · {src.name}
            </summary>
            <pre>{src.text}</pre>
            <div className="actions">
              <button onClick={() => s.reveal(i)}>Message #{i + 1}</button>
              {s.canVisit(src)&&<button onClick={()=>s.visit(src)}>Open source</button>}
              <button onClick={() => s.attach(src)}>Reuse</button>
            </div>
          </details>
        ))
      ) : (
        <Empty text="Use @ to attach a file, selection, browser tab or conversation." />
      )
    }
  }
}

export function Workbench({ s }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const view = ref.current
    const target = view?.querySelector<HTMLElement>('[data-origin="' + s.index + '"]')
    if (view && target && target !== view.querySelector("[data-origin]"))
      view.scrollTop =
        target.getBoundingClientRect().top - view.getBoundingClientRect().top + view.scrollTop - 8
  }, [s.tool, s.index])
  return (
    <div ref={ref} className="workbench" key={s.id + s.tool}>
      <Contents s={s} />
    </div>
  )
}
export function Checkpoint({ s }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [choice, choose] = useState("files")
  useLayoutEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} className="checkpoint" onClose={() => s.setRestore(undefined)}>
      <h3>Restore before message #{s.restore! + 1}?</h3>
      <p>
        Restoring files replaces the current workspace’s local files, including later edits. Restoring chat opens a
        separate session and keeps the original history.
      </p>
      {["files", "chat", "both"].map((x) => (
        <label key={x}>
          <input type="radio" name="scope" checked={choice === x} onChange={() => choose(x)} />
          {x === "files" ? "Files only" : x === "chat" ? "Chat only" : "Files and chat"}
        </label>
      ))}
      <div className="actions">
        <button onClick={() => ref.current?.close()}>Cancel</button>
        <button className="primary" onClick={() => s.restoreCheckpoint(choice)}>
          Restore
        </button>
      </div>
    </dialog>
  )
}
