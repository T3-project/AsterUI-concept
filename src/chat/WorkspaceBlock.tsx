import { tr } from "../i18n"
import { ExternalLink, GripVertical, Play, SquareTerminal } from "lucide-react"
import type { ReactNode } from "react"
import { addEntry, availableName } from "../fileTree"
import { snippetMime } from "../workspaceLinks"
import type { Studio } from "../useStudio"
import type { BlockKind } from "./replies"

export function WorkspaceBlock({
  s,
  index,
  kind,
  children,
}: {
  s: Studio
  index: number
  kind: BlockKind
  children: ReactNode
}) {
  const code = kind === "code"
  const label = code ? "Open code in Files" : tr("Open")+" "+tr(kind)+" "+tr("in workspace")
  function open(node: HTMLElement) {
    if (!code) {
      s.showBlock(index, kind)
      return
    }
    const text = node.querySelector("pre code")?.textContent
    if (!text) return
    const workspace = s.drafts.workspace
    const path = availableName(
      workspace,
      "snippet-" + (index + 1) + (s.turns[index].reply.seed % 2 ? ".js" : ".py"),
    )
    s.drafts.place([path], undefined, addEntry(workspace, path, false, text + "\n"))
    s.open("Files", index)
  }
  return (
    <div
      className="workspace-block"
      data-block={kind}
      draggable={code}
      onDragStart={(e) => {
        if (!code) return
        const text = e.currentTarget.querySelector("pre code")?.textContent
        if (!text) return
        e.dataTransfer.effectAllowed = "copy"
        e.dataTransfer.setData(snippetMime, text)
        e.dataTransfer.setData("text/plain", text)
      }}
    >
      {children}
      <div className="block-tools">
        {code && <GripVertical size={14} aria-label={tr("Drag code into editor")} />}
        <button
          className="block-link"
          title={tr(label)}
          aria-label={tr(label)}
          onClick={(e) => open(e.currentTarget.parentElement!.parentElement!)}
        >
          <ExternalLink size={13} />
        </button>
      </div>
    </div>
  )
}

export function CommandBlock({ s, command }: { s: Studio; command: string }) {
  return (
    <div className="command-block">
      <SquareTerminal size={14} />
      <code>{command}</code>
      <button className="source-action" onClick={() => s.stageCommand(command, false)}>
        {tr("Insert")}
      </button>
      <button className="source-action" title={tr("Preview command")} onClick={() => s.stageCommand(command, true)}>
        <Play size={12} />
        {tr("Run")}
      </button>
    </div>
  )
}
