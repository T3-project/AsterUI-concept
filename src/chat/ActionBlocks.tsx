import { tr } from "../i18n"
import { samples, paragraphs } from "./sampleData"
import { useEffect, useState } from "react"
import {
  Check, ChevronDown, CircleCheck, FileText, ListChecks, LoaderCircle,
  RotateCw, Search, TriangleAlert,
} from "lucide-react"
import { MOTION_MS } from "../motion"
import "./action-blocks.css"

type ActionKind = "tool" | "artifact" | "interactive" | "progress" | "error"

function SearchOutput({ index }: { index: number }) {
  const query = ["dolor", "ut", "in"][index]
  const results = paragraphs.flatMap((text, i) => {
    const pos = text.toLowerCase().indexOf(query)
    if (pos < 0) return []
    return (
      <li key={i}>
        <span>{i + 1}</span>
        <div>
          {pos > 12 && "…"}{text.slice(Math.max(0, pos - 12), pos)}
          <mark>{text.slice(pos, pos + query.length)}</mark>
          {text.slice(pos + query.length)}
        </div>
      </li>
    )
  })
  return (
    <details>
      <summary>
        <Search size={16} />
        <span>{tr("Search sample.md")}<small>{results.length} {tr("matches for “")}{query}”</small></span>
        <ChevronDown size={15} />
      </summary>
      <ul className="reply-results">{results}</ul>
    </details>
  )
}

function DocumentPreview({ index }: { index: number }) {
  const title = samples[index][0]
  const text = paragraphs[index]
  return (
    <details>
      <summary>
        <FileText size={18} />
        <span>{title}.md<small>Markdown · {text.split(" ").length} words</small></span>
        <ChevronDown size={15} />
      </summary>
      <article className="reply-paper">
        <strong>{title}</strong>
        <p>{text}</p>
      </article>
    </details>
  )
}

function Checklist({ index }: { index: number }) {
  const [done, setDone] = useState(() => samples[index].map((_, i) => i === index))
  return (
    <div className="reply-checklist">
      <div className="reply-action-heading">
        <ListChecks size={16} />
        <span>{tr("Checklist")}</span>
        <small>{done.filter(Boolean).length} / {done.length}</small>
      </div>
      {samples[index].map((task, i) => (
        <label key={task}>
          <input type="checkbox" checked={done[i]}
            onChange={() => setDone(items => items.map((v, j) => j === i ? !v : v))} />
          <span>{task}</span>
        </label>
      ))}
    </div>
  )
}

function PreviewStatus({ title, failed }: { title: string; failed: boolean }) {
  const [step, setStep] = useState(failed ? -1 : 0)
  const error = step < 0
  const ready = step === 3
  useEffect(() => {
    if (error || ready) return
    const timer = window.setTimeout(() => setStep(step + 1), MOTION_MS)
    return () => window.clearTimeout(timer)
  }, [step, error, ready])

  const action = error ? "Retry preview" : "Replay progress"
  const state = error ? "Demo timeout" : ready ? "Preview ready" : "Preparing…"
  return (
    <div className="reply-preview-status" data-error={error}>
      <div className="reply-action-heading">
        {error ? <TriangleAlert size={16} /> : ready ? <CircleCheck size={16} /> :
          <LoaderCircle className="reply-spin" size={16} />}
        <span>{tr(state)}<small>{title}.md</small></span>
        {error || ready ? (
          <button type="button" data-retry-preview={error?"":undefined} aria-label={tr(action)} title={tr(action)} onClick={() => setStep(0)}>
            <RotateCw size={13} />
            {error && <span>{tr("Retry")}</span>}
          </button>
        ) : <small>{Math.round(step * 100 / 3)}%</small>}
      </div>
      {!error && (
        <div className="reply-progress" role="progressbar" aria-label={tr(title + " preview")}
          aria-valuenow={step} aria-valuemax={3}>
          <div style={{ transform: `scaleX(${step / 3})` }} />
        </div>
      )}
      {failed && ready && <p><Check size={13} />{title} dolor sit amet.</p>}
    </div>
  )
}

export function ActionBlock({ kind, seed }: { kind: ActionKind; seed: number }) {
  const index = Math.abs(Math.trunc(seed)) % samples.length
  return (
    <div className="reply-action" key={kind + seed}>
      {kind === "tool" && <SearchOutput index={index} />}
      {kind === "artifact" && <DocumentPreview index={index} />}
      {kind === "interactive" && <Checklist index={index} />}
      {(kind === "progress" || kind === "error") &&
        <PreviewStatus title={tr(samples[index][0])} failed={kind === "error"} />}
    </div>
  )
}
