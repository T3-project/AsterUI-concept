import { tr } from "./i18n"
import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { GitFork, MessagesSquare, PanelsTopLeft } from "lucide-react"
import { projectPrefix } from "./projectModel"
import type { Workspace } from "./fileTree"
import { differences, mergeFiles, workspaceProject } from "./workspaceLinks"
import { read } from "./storage"
import type { Studio } from "./useStudio"

export function ForkDialog({ s, onDone }: { s: Studio; onDone: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [copy, setCopy] = useState(false)
  const [checkpoint, setCheckpoint] = useState(false)
  const [failed, fail] = useState(false)
  useLayoutEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      className="checkpoint fork-dialog"
      aria-label={tr("Fork conversation")}
      ref={ref}
      onClose={() => s.setForkRequest(undefined)}
    >
      <h3>
        <GitFork size={16} /> {tr("Fork at message #")}{s.forkRequest!.index + 1}
      </h3>
      <p>{tr("Keep the original conversation and continue in a new branch.")}</p>
      {(
        [
          ["Chat only", "Share files and tabs with this workspace.", MessagesSquare],
          ["Chat + Workspace", "Copy current files and tabs. Compare edits later.", PanelsTopLeft],
        ] as const
      ).map(([title, detail, Icon], i) => (
        <label key={title} data-selected={copy === !!i}>
          <Icon size={17} />
          <span>
            {tr(title)}
            <small>{tr(detail)}</small>
          </span>
          <input type="radio" checked={copy === !!i} name="fork" onChange={() => setCopy(!!i)} />
        </label>
      ))}
      {copy && s.turns[s.forkRequest!.index].work?.snapshot && (
        <label>
          <input type="checkbox" checked={checkpoint} onChange={(e) => setCheckpoint(e.target.checked)} />
          {tr("Start files from the checkpoint before this edit")}
        </label>
      )}
      {failed && <p role="alert">{tr("Not enough browser storage for a workspace copy.")}</p>}
      <div className="actions">
        <button onClick={() => ref.current?.close()}>{tr("Cancel")}</button>
        <button
          className="primary"
          onClick={() => {
            if (s.confirmFork(copy, checkpoint)) onDone()
            else fail(true)
          }}
        >
          {tr("Create branch")}
        </button>
      </div>
    </dialog>
  )
}

export function Compare({ s, children }: { s: Studio; children: ReactNode }) {
  return (
    <>
      <div className="actions compare-switch">
        <button aria-pressed={!s.compareFiles} onClick={() => s.setCompareFiles(false)}>
          {tr("Responses")}
        </button>
        <button aria-pressed={s.compareFiles} onClick={() => s.setCompareFiles(true)}>
          {tr("Workspaces")}
        </button>
      </div>
      {s.compareFiles ? (
        <WorkspaceCompare key={s.id + JSON.stringify([...s.choices.keys()].sort())} s={s} />
      ) : (
        children
      )}
    </>
  )
}

function WorkspaceCompare({ s }: { s: Studio }) {
  const [choice, select] = useState<string>()
  const target = choice !== undefined && s.choices.has(choice) ? choice : [...s.choices.keys()][0]
  const [picked, pick] = useState<string[]>([])
  const [confirm, ask] = useState(false)
  const [message, note] = useState("")
  const name = s.choices.get(target)
  if (!name) return <p>{tr("Choose Chat + Workspace when forking a conversation to compare files here.")}</p>
  const prefix = projectPrefix(workspaceProject(s.record, target))
  const incoming = read<Workspace | null>(prefix + "workspace", null)
  const current = s.drafts.workspace
  const changes = incoming ? differences(current, incoming) : []
  function apply() {
    if (!incoming) return
    const latest = read<Workspace | null>(prefix + "workspace", null)
    if (!latest || differences(incoming, latest).some((change) => picked.includes(change.name))) {
      note("The other workspace changed. Review the files again.")
      ask(false)
      pick([])
      return
    }
    const next = mergeFiles(current, incoming, picked)
    if (!next) {
      note("A file and a folder share the same path. Rename one first.")
      ask(false)
      return
    }
    s.drafts.replace(next, next.active)
    note("Applied " + picked.length + " file(s) to this workspace.")
    pick([])
    ask(false)
  }
  return (
    <section className="merge-view">
      <h3>{tr("Compare this workspace with")}</h3>
      <select
        aria-label={tr("Compare workspace")}
        value={target}
        onChange={(e) => {
          select(e.target.value)
          pick([])
          ask(false)
          note("")
        }}
      >
        {[...s.choices].map(([id, title]) => (
          <option key={id} value={id}>
            {tr(title)}
          </option>
        ))}
      </select>
      {!incoming ? (
        <p>{tr("Workspace copy unavailable.")}</p>
      ) : !changes.length ? (
        <p>{tr("Files match.")}</p>
      ) : (
        <div className="actions">
          {confirm ? (
            <>
              <span>{tr("Replace or delete")} {picked.length} {tr("selected file(s) here using the other workspace?")}</span>
              <button onClick={() => ask(false)}>{tr("Cancel")}</button>
              <button className="primary" onClick={apply}>
                {tr("Apply files")}
              </button>
            </>
          ) : (
            <button className="primary" disabled={!picked.length} onClick={() => ask(true)}>
              {tr("Review selection (")}{picked.length})
            </button>
          )}
        </div>
      )}
      {message && <p role="status">{tr(message)}</p>}
      {changes.map(({ name, before, after }) => (
        <div className="work-section" key={name}>
          <label>
            <input
              type="checkbox"
              disabled={confirm}
              checked={picked.includes(name)}
              onChange={(e) => pick(e.target.checked ? [...picked, name] : picked.filter((x) => x !== name))}
            />
            {name} · {tr(before === undefined ? "Add" : after === undefined ? "Delete" : "Replace")}
          </label>
          <details>
            <summary>{tr("Compare contents")}</summary>
            <div className="comparison">
              {[before, after].map((text, i) => (
                <div key={i}>
                  <small>{tr(i ? "Incoming" : "Current")}</small>
                  <pre>{text ?? tr("File absent")}</pre>
                </div>
              ))}
            </div>
          </details>
        </div>
      ))}
    </section>
  )
}
