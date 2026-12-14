import type { CanvasTabs } from "./useCanvasTabs"
import { useEffect, useRef } from "react"
import { useSmoothScroll } from "./useSmoothScroll"
import type { Draft } from "./drafts"

const help = "help · ls · cat <file> · echo · pwd · clear"

function run(line: string, files: Draft[], location: string) {
  if (line === "help") return help
  if (line === "pwd") return location
  if (line === "ls") return files.map(f => f.name).join("\n")
  if (line.startsWith("echo ")) return line.slice(5)
  if (line.startsWith("cat ")) {
    const name = line.slice(4).trim()
    return files.find(f => f.name === name)?.text ?? { error: "File not found", code: 1 }
  }
  return { error: "Unknown command. Try help.", code: 127 }
}

export default function ScratchTerminal({ files, active, group, location }: { location: string; files: Draft[]; active: boolean; group: CanvasTabs }) {
  const {log = "Local demo · " + location + "\n" + help, commands} = group.active
  const cursor = useRef(commands.length)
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
          const next = [...commands,line].slice(-200)
          cursor.current = next.length
          const result = line === "clear" ? "" : run(line, files, location)
          group.update({exitCode: typeof result === "string" ? 0 : result.code, commands: next,
            log: line === "clear" ? "" : [log, "$ " + line, typeof result === "string" ? result : result.error].filter(Boolean).join("\n").slice(-100000) })
        }}>
          <span>$</span>
          <input aria-label="Terminal command" ref={input} autoComplete="off" spellCheck={false}
            onKeyDown={event => {
              if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return
              event.preventDefault()
              cursor.current = Math.max(0, Math.min(commands.length, cursor.current + (event.key === "ArrowUp" ? -1 : 1)))
              event.currentTarget.value = commands[cursor.current] ?? ""
            }} />
        </form>
      </div>
    </section>
  )
}
