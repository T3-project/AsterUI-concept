import { useEffect, useRef, useState } from "react"
import { useSmoothScroll } from "./useSmoothScroll"
import type { Draft } from "./drafts"

const help = "help · ls · cat <file> · echo · pwd · clear"

function run(line: string, files: Draft[]) {
  if (line === "help") return help
  if (line === "pwd") return "/scratch"
  if (line === "ls") return files.map(f => f.name).join("\n")
  if (line.startsWith("echo ")) return line.slice(5)
  if (line.startsWith("cat ")) {
    const name = line.slice(4).trim()
    return files.find(f => f.name === name)?.text ?? { error: "File not found", code: 1 }
  }
  return { error: "Unknown command. Try help.", code: 127 }
}

export default function ScratchTerminal({ files, active, onExit }: { files: Draft[]; active: boolean; onExit: (code: number) => void }) {
  const [log, setLog] = useState("Scratch terminal\n" + help)
  const history = useRef<string[]>([])
  const cursor = useRef(0)
  const input = useRef<HTMLInputElement>(null)
  const output = useSmoothScroll()
  useEffect(() => {
    if (active) input.current?.focus({ preventScroll: true })
  }, [active])
  useEffect(() => {
    const view = output.current!
    view.scrollTo({ top: view.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
  }, [log, output])
  return (
    <section className="scratch-terminal" aria-label="Scratch terminal" hidden={!active}
      onClick={() => { if (!window.getSelection()?.toString()) input.current?.focus() }}>
      <div ref={output} className="terminal-scroll">
        <div role="log">{log}</div>
        <form onSubmit={event => {
          event.preventDefault()
          const line = input.current!.value.trim()
          if (!line) return
          input.current!.value = ""
          history.current.push(line)
          cursor.current = history.current.length
          const result = line === "clear" ? "" : run(line, files)
          onExit(typeof result === "string" ? 0 : result.code)
          if (line === "clear") setLog("")
          else setLog(old => [old, "$ " + line, typeof result === "string" ? result : result.error].filter(Boolean).join("\n").slice(-100000))
        }}>
          <span>$</span>
          <input aria-label="Terminal command" ref={input} autoComplete="off" spellCheck={false}
            onKeyDown={event => {
              if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return
              event.preventDefault()
              cursor.current = Math.max(0, Math.min(history.current.length, cursor.current + (event.key === "ArrowUp" ? -1 : 1)))
              event.currentTarget.value = history.current[cursor.current] ?? ""
            }} />
        </form>
      </div>
    </section>
  )
}
