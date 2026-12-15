import { tr } from "./i18n"
import { useId, useState } from "react"
import { Bot, CodeXml, GitPullRequest, ListChecks, Telescope, X } from "lucide-react"
import { agents } from "./agents"
import type { Studio } from "./useStudio"
import { busy, pending, type Activity } from "./work"
import "./sidebar-panel.css"

const icons = { coding: CodeXml, review: GitPullRequest, plan: ListChecks, research: Telescope }

export default function AgentPanel({ studio: s, showJob }: { studio: Studio; showJob: (i: number) => void }) {
  const id = useId()
  const [view, setView] = useState("Agents")
  const [agent, choose] = useState(agents[0])
  const [task, setTask] = useState("")
  function entry(j: Activity) {
    const { turn, agent, session, index, work } = j
    const active = work.phase === "running"
    const paused = work.phase === "paused"
    return (
      <section className="job-item" key={session.id + index}>
        <strong>
          {tr(agent)} · {tr(work.phase)}
        </strong>
        <small>
          {session.title} · #{index + 1}
        </small>
        {turn.prompt.text}
        <div className="actions">
          {pending(turn) ? (
            <button type="button" className="primary" onClick={() => showJob(s.inbox.indexOf(j))}>
              {tr("Review")}
            </button>
          ) : (
            <button
              type="button"
              popoverTarget={id}
              popoverTargetAction="hide"
              onClick={() => {
                s.chats.open(session.id)
                s.reveal(index)
              }}
            >
              {tr("Open")}
            </button>
          )}
          {(active || (paused && !work.route?.wait)) && (
            <button
              type="button"
              onClick={() =>
                s.patch(index, { phase: active ? "paused" : "running", due: Date.now() + 4000 }, session.id)
              }
            >
              {tr(active ? "Pause" : "Resume")}
            </button>
          )}
          {busy(turn) && (
            <button type="button" onClick={() => s.patch(index, { phase: "stopped" }, session.id)}>
              {tr("Stop")}
            </button>
          )}
          {work.automation && work.phase === "done" && !work.dismissed && (
            <button onClick={() => s.patch(index, { dismissed: true }, session.id)}>{tr("Dismiss")}</button>
          )}
        </div>
      </section>
    )
  }
  return (
    <>
      <button
        className="sidebar-item sidebar-panel-trigger agents-trigger"
        title={tr("Agents")}
        aria-label={tr("Agents")}
        popoverTarget={id}
        aria-haspopup="dialog"
      >
        <Bot />
        <span>{tr("Agents")}</span>
        {!!s.inbox.length && <span className="sidebar-badge">{s.inbox.length}</span>}
      </button>
      <section id={id} className="sidebar-panel agents-panel" popover="auto" role="dialog" aria-label={tr("Agents")}>
        <header>
          <strong>{tr("Agents")}</strong>
          <span>{s.jobs.filter((j) => busy(j.turn)).length} {tr("active")}</span>
          <button aria-label={tr("Close agents")} popoverTarget={id} popoverTargetAction="hide">
            <X size={15} />
          </button>
        </header>
        <div className="actions">
          <button onClick={() => s.ai.open("Sessions")}>{tr("Work session")}</button>
          {["Agents", "Activity", "Inbox"].map((name) => (
            <button
              key={name}
              data-inbox={name === "Inbox" ? "" : undefined}
              aria-pressed={view === name}
              onClick={() => setView(name)}
            >
              {tr(name)}
              {tr(name === "Inbox" ? " · " + s.inbox.length : "")}
            </button>
          ))}
        </div>
        {view === "Agents" ? (
          <ul>
            {agents.map((a) => {
              const Icon = icons[a.id]
              const jobs = s.jobs.filter((j) => j.agent === a.name)
              const job = jobs.find((j) => busy(j.turn)) ?? jobs.find((j) => pending(j.turn)) ?? jobs.at(-1)
              const status = job
                ? busy(job.turn)
                  ? job.work.phase
                  : pending(job.turn)
                    ? "waiting"
                    : job.work.phase
                : "idle"
              return (
                <li key={a.id}>
                  <button
                    className="summary-row"
                    onClick={() => {
                      choose(a)
                      setView("Assign")
                    }}
                  >
                    <span className="panel-icon">
                      <Icon size={16} />
                    </span>
                    <span>{tr(a.name)}</span>
                    <span className="agent-status" data-status={status}>
                      {tr(status)}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        ) : view === "Assign" ? (
          <form
            className="job-item"
            onSubmit={(e) => {
              e.preventDefault()
              if (!task.trim()) return
              s.send(
                {
                  text: task,
                  attachment: "",
                  options: {
                    ...s.options,
                    agent: agent.name,
                    mode: agent.id === "coding" ? "Edit" : agent.id === "plan" ? "Plan" : "Ask",
                  },
                },
                true,
              )
              setTask("")
              setView("Activity")
            }}
          >
            <strong>{tr(agent.name)}</strong>
            <small>{tr("Runs in this conversation ·")} {tr(s.ai.policy.enabled ? "Auto routing" : s.options.model)}</small>
            <textarea
              className="job-input"
              rows={3}
              autoFocus
              aria-label={tr("Agent task")}
              placeholder={tr("Describe a task…")}
              value={task}
              onChange={(e) => setTask(e.target.value)}
            />
            <div className="actions">
              <button className="primary" disabled={!task.trim()}>
                {tr("Run task")}
              </button>
            </div>
            {s.jobs.filter((j) => j.agent === agent.name).map(entry)}
          </form>
        ) : (view === "Inbox" ? s.inbox : s.jobs).length ? (
          (view === "Inbox" ? s.inbox : s.jobs).map(entry)
        ) : (
          <p className="studio-empty">
            {tr(view === "Inbox" ? "All caught up" : "Assign an agent to start a task.")}
          </p>
        )}
      </section>
    </>
  )
}
