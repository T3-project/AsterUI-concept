import { tr } from "../i18n"
import { useEffect, useRef, useState } from "react"
import { Check, ClipboardX, Copy, Quote } from "lucide-react"
import "./text-blocks.css"

function Markdown({ seed }: { seed: number }) {
  switch (seed % 4) {
    case 0:
      return (
        <div className="reply-prose">
          <h3>Lorem ipsum dolor</h3>
          <p>Sit amet, consectetur adipiscing elit. Sed do eiusmod tempor <em>incididunt ut labore</em> et dolore magna aliqua.</p>
        </div>
      )
    case 1:
      return (
        <div className="reply-prose">
          <p><strong>Lorem ipsum</strong> dolor sit amet, consectetur adipiscing elit.</p>
          <ul>
            <li>Ut enim ad minim veniam.</li>
            <li>Quis nostrud exercitation.</li>
          </ul>
        </div>
      )
    case 2:
      return <p className="reply-prose">Lorem ipsum dolor sit amet, <strong>consectetur adipiscing elit</strong>. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.</p>
    default:
      return <p className="reply-prose">Lorem ipsum dolor sit amet, <em>consectetur</em> adipiscing elit. Duis aute irure dolor in <code>reprehenderit</code> in voluptate velit esse.</p>
  }
}

function CodeSample({ seed }: { seed: number }) {
  const python = seed % 2 === 0
  const code = useRef<HTMLElement>(null)
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")
  useEffect(() => {
    if (status === "idle") return
    const timer = setTimeout(() => setStatus("idle"), 1600)
    return () => clearTimeout(timer)
  }, [status])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code.current!.textContent ?? "")
      setStatus("copied")
    } catch { setStatus("failed") }
  }

  const label = status === "idle" ? "Copy code" : status === "copied" ? "Copied" : "Copy failed"
  return (
    <div className="reply-code">
      <header>
        {tr(python ? "Python" : "JavaScript")}
        <button type="button" title={tr(label)} aria-label={tr(label)} onClick={copy}>
          {status === "idle" ? <Copy size={14} /> : status === "copied" ? <Check size={14} /> : <ClipboardX size={14} />}
        </button>
      </header>
      <pre tabIndex={0}><code ref={code}>{python ? (
        <><b>def</b> <span>lorem</span>(ipsum):{"\n"}    <b>return</b> ipsum.title(){"\n\n"}<span>print</span>(lorem(<i>"dolor sit amet"</i>))</>
      ) : (
        <><b>const</b> lorem = [<i>"ipsum"</i>, <i>"dolor"</i>]{"\n\n"}<b>for</b> (<b>const</b> word <b>of</b> lorem) {"{\n"}  console.<span>log</span>(word){"\n}"}</>
      )}</code></pre>
    </div>
  )
}

function TableSample({ seed }: { seed: number }) {
  const rows = ["Amet", "Elit", "Veniam"]
  return (
    <div className="reply-table">
      <table>
        <thead>
          <tr><th scope="col">Lorem</th><th scope="col">Ipsum</th><th scope="col">Dolor</th></tr>
        </thead>
        <tbody>
          {rows.map((name, i) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{(seed + i * 37) % 91 + 10}</td>
              <td>{(Math.floor(seed / 9) + i * 23) % 79 + 20}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Citation({ seed }: { seed: number }) {
  return (
    <figure className="reply-citation">
      <Quote size={16} aria-hidden="true" />
      <blockquote>{tr(seed % 2
        ? "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip."
        : "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt.")}</blockquote>
      <figcaption><cite>Lorem ipsum</cite> · § {seed % 9 + 1}.{seed % 7 + 1}</figcaption>
    </figure>
  )
}

export function TextBlock({ kind, seed }: {
  kind: "markdown" | "code" | "table" | "citation"
  seed: number
}) {
  switch (kind) {
    case "markdown": return <Markdown seed={seed} />
    case "code": return <CodeSample seed={seed} />
    case "table": return <TableSample seed={seed} />
    case "citation": return <Citation seed={seed} />
  }
}
