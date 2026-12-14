import { tr, tabLabel } from "./i18n"
import type { Studio } from "./useStudio"
import { SelectableText } from "./SelectionActions"
import type { CanvasTabs } from "./useCanvasTabs"
import { useEffect, useRef } from "react"
import { useSmoothScroll } from "./useSmoothScroll"
import type { Draft } from "./drafts"

const help = "help · ls · cat <file> · echo · pwd · clear"

function run(line: string, files: Draft[], location: string) {
  if (line === "help") return help
  if (line === "pwd") return location
  if (line === "ls") return files.map((f) => f.name).join("\n")
  if (line.startsWith("echo ")) return line.slice(5)
  if (line.startsWith("cat ")) {
    const name = line.slice(4).trim()
    return files.find((f) => f.name === name)?.text ?? { error: "File not found", code: 1 }
  }
  return { error: "Unknown command. Try help.", code: 127 }
}

export default function ScratchTerminal({
  studio: s,
  files,
  active,
  group,
  location,
}: {
  studio: Studio
  location: string
  files: Draft[]
  active: boolean
  group: CanvasTabs
}) {
  const { log = tr("Local demo ·")+" " + location + "\n" + help, commands } = group.active
  const cursor = useRef(commands.length)
  const input = useRef<HTMLInputElement>(null)
  const output = useSmoothScroll()
  const dialog = useRef<HTMLDialogElement>(null)
  const { terminalRequest: request, setTerminalRequest } = s
  function execute(line: string) {
    const next = [...commands, line].slice(-200)
    cursor.current = next.length
    const result = line === "clear" ? "" : run(line, files, location)
    group.update({
      exitCode: typeof result === "string" ? 0 : result.code,
      commands: next,
      log:
        line === "clear"
          ? ""
          : [log, "$ " + line, typeof result === "string" ? result : tr(result.error)]
              .filter(Boolean)
              .join("\n")
              .slice(-100000),
    })
  }
  useEffect(() => {
    if (!active || !request) return
    if (request.confirm) dialog.current?.showModal()
    else {
      const field = input.current!
      field.setRangeText(request.command, field.selectionStart ?? 0, field.selectionEnd ?? 0, "end")
      field.focus()
      setTerminalRequest(undefined)
    }
  }, [active, request, setTerminalRequest])
  useEffect(() => {
    if (active) input.current?.focus({ preventScroll: true })
  }, [active])
  useEffect(() => {
    const view = output.current!
    view.scrollTo({
      top: view.scrollHeight,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    })
  }, [log, output])
  return (
    <section
      className="scratch-terminal"
      aria-label={tr("Scratch terminal")}
      hidden={!active}
      onClick={(e) => {
        if (!(e.target as Element).closest("button, input, dialog") && !window.getSelection()?.toString())
          input.current?.focus()
      }}
    >
      <div ref={output} className="terminal-scroll">
        <SelectableText s={s} source={s.terminalSource}>
          <div role="log">{log}</div>
        </SelectableText>
        {!!group.active.exitCode && (
          <div className="actions terminal-error">
            <small>{tr("Exit")} {group.active.exitCode}</small>
            <button onClick={() => s.attach(s.terminalSource, tr("Explain this terminal error:")+" ",  "Ask")}>
              {tr("Explain error")}
            </button>
            <button onClick={() => s.attach(s.terminalSource, tr("Help me fix this command:")+" ", "Ask")}>
              {tr("Fix with AI")}
            </button>
          </div>
        )}
        <form
          onSubmit={(event) => {
            event.preventDefault()
            const line = input.current!.value.trim()
            if (!line) return
            input.current!.value = ""
            execute(line)
          }}
        >
          <span>$</span>
          <input
            aria-label={tr("Terminal command")}
            ref={input}
            autoComplete="off"
            spellCheck={false}
            onKeyDown={(event) => {
              if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return
              event.preventDefault()
              cursor.current = Math.max(
                0,
                Math.min(commands.length, cursor.current + (event.key === "ArrowUp" ? -1 : 1)),
              )
              event.currentTarget.value = commands[cursor.current] ?? ""
            }}
          />
        </form>
      </div>
      {request?.confirm && (
        <dialog
          className="checkpoint"
          ref={dialog}
          aria-label={tr("Preview command")}
          onClose={() => setTerminalRequest(undefined)}
        >
          <h3>{tr("Run in")} {tabLabel(group.active.name)}?</h3>
          <pre>{request.command}</pre>
          <p>{tr("Local simulation only. No system shell is used.")}</p>
          <div className="actions">
            <button autoFocus onClick={() => dialog.current?.close()}>
              {tr("Cancel")}
            </button>
            <button
              className="primary"
              onClick={() => {
                execute(request.command)
                dialog.current?.close()
              }}
            >
              {tr("Run command")}
            </button>
          </div>
        </dialog>
      )}
    </section>
  )
}
