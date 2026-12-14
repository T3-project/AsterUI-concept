import { conversations, emptyWorkspace, projectFor, projectPrefix, type Project } from "./projectModel"
import { useEffect, useMemo, useRef, useState } from "react"
import { createReplySampler } from "./chat/replies"
import { makeSession, type Turn, type useChatSessions } from "./chat/sessions"
import type { Prompt, Composer } from "./PromptComposer"
import type { DraftController } from "./drafts"
import type { CanvasTabs } from "./useCanvasTabs"
import { read, useStored } from "./storage"
import {
  activity,
  advance,
  busy,
  closeToolTabs,
  defaultOptions,
  inspect,
  isFilePanel,
  restoreToolTabs,
  type Destination,
  type FilePanel,
  models,
  pending,
  startTurn,
  suggest,
  type ContextState,
  type Memory,
  type Source,
  type Tool,
  type Work,
} from "./work"

export function useStudio(
  chats: ReturnType<typeof useChatSessions>,
  record: Project,
  projects: Project[],
  drafts: DraftController,
  browser: CanvasTabs,
  terminal: CanvasTabs,
  defaultTool: Tool,
  showChat: () => void,
  showTools: () => void,
  jump: React.RefObject<((index?: number) => void) | null>,
  revealSidebar: () => void,
  showFilePanel: (panel: FilePanel) => void,
) {
  const { activeId: id, turns, sessions } = chats
  const project = record.name
  const scope = projectPrefix(record)
  const [sample] = useState(createReplySampler)
  const [savedTabs, setTabs] = useStored<Destination[]>(scope+"tools", [defaultTool], record.legacy && "aster.tools."+id)
  const [savedTool, setTool] = useStored<Destination>(scope+"tool", defaultTool, record.legacy && "aster.tool."+id)
  const [closed, setClosed] = useStored<Tool[]>(scope+"closedTools", [])
  const tool = isFilePanel(savedTool) ? "Files" : savedTool
  const tabs = useMemo(() => restoreToolTabs(savedTabs, savedTool), [savedTabs, savedTool])
  if (savedTabs.some(isFilePanel) || isFilePanel(savedTool)) setTabs(tabs)
  if (isFilePanel(savedTool)) {
    setTool("Files")
    showFilePanel(savedTool)
  }
  const [index, select] = useStored("aster.target." + id, 0)
  const [options, configure] = useStored("aster.options." + id, defaultOptions)
  const [memory, remember] = useStored<Memory>(scope+"memory", { instructions: "", conventions: "" }, record.legacy && "aster.memory."+record.legacy)
  const [state, setContext] = useStored<ContextState>("aster.context." + id, { excluded: [] })
  const [sources, setSources] = useStored<Source[]>("aster.sources." + id, [])
  const [restore, setRestore] = useState<number>()
  const [problem, warn] = useState("")
  const [selection, setSelection] = useState<Source>()
  const [selectedPath, setSelectedPath] = useState("")
  const currentPath = scope + (drafts.file?.name ?? "")
  if (selectedPath !== currentPath) {
    setSelectedPath(currentPath)
    setSelection(undefined)
  }
  const composer = useRef<Composer>(null)
  const jobs = activity(sessions)
  const inbox = jobs.filter((j) => pending(j.turn))
  const running = turns.findIndex((t) => t.work?.phase === "running")
  const context = inspect(turns, memory, state, sources)
  const { workspace } = drafts

  // One timer drives every session, including background agents. A paused job
  // retains its queue. No interval or remote request is needed.
  useEffect(() => {
    const due = Math.min(...jobs.filter((j) => j.work.phase === "running").map((j) => j.work.due))
    if (!Number.isFinite(due)) return
    const handle = setTimeout(
      () => {
        const now = Date.now()
        chats.replaceAll(
          sessions.map((s) => {
            const updated = advance(s.turns, now)
            return updated === s.turns ? s : { ...s, turns: updated }
          }),
        )
      },
      Math.max(0, due - Date.now()),
    )
    return () => clearTimeout(handle)
  }, [sessions, id, chats, jobs])

  function open(name: Destination, target?: number) {
    showTools()
    const workspace = isFilePanel(name) ? "Files" : name
    if (isFilePanel(name)) showFilePanel(name)
    if (target !== undefined) select(target)
    else if (name === "Artifacts" || name === "Compare")
      select(
        Math.max(
          0,
          turns.findLastIndex((t) => !busy(t) && !pending(t)),
        ),
      )
    else if (name === "Changes" || isFilePanel(name)) {
      const last = turns.findLastIndex((t) => t.work?.patches?.length)
      if (last >= 0) select(last)
    }
    setTabs((old) => (old.includes(workspace) ? old : [...old, workspace]))
    if (closed.includes(workspace)) setClosed(old => old.filter(name => name !== workspace))
    setTool(workspace)
    warn("")
  }
  function close(names: Tool[]) {
    const next = closeToolTabs(tabs, tool, names, closed)
    setTabs(next.remaining)
    setTool(next.active ?? defaultTool)
    setClosed(next.history)
    return next.remaining.length
  }
  function reveal(i?: number) {
    showChat()
    requestAnimationFrame(() => jump.current?.(i))
  }
  function panel(name: "agents" | "automations" | "inbox") {
    revealSidebar()
    const button = document.querySelector<HTMLButtonElement>(
      "." + (name === "inbox" ? "agents" : name) + "-trigger",
    )
    button?.click()
    if (name === "inbox") document.querySelector<HTMLButtonElement>("[data-inbox]")?.click()
  }
  function attach(source: Source) {
    setSources((old) => [...old.filter((s) => s.name !== source.name || s.kind !== source.kind), source])
    showChat()
    requestAnimationFrame(() => composer.current?.focus())
  }
  function send(prompt: Prompt, parallel = false) {
    if (!parallel) {
      prompt = { ...prompt, sources: sources.filter((_, i) => !state.excluded.includes("draft" + i)) }
      setContext({ ...state, excluded: state.excluded.filter((x) => !x.startsWith("draft")) })
    }
    const opts = prompt.options ?? options
    const agent =
      opts.agent !== "Aster"
        ? opts.agent
        : opts.mode === "Edit"
          ? "Coding Agent"
          : opts.mode === "Plan"
            ? "Planning Agent"
            : "Aster"
    const job = startTurn(
      { ...prompt, project, options: { ...opts, agent } },
      sample(),
      workspace,
      !parallel && turns.some(busy),
    )
    chats.update([...turns, job])
    if (!parallel) {
      setSources([])
      if (options.agent !== "Aster") configure({ ...options, agent: "Aster" })
    }
  }
  function runAutomation(name: string, text: string, target?: string) {
    const dest = sessions.find((s) => s.id === target)
    const targetProject = dest ? projectFor(dest.turns[0].prompt.project, projects) : conversations
    const projectName = targetProject.name
    const snapshot = targetProject.id === record.id ? workspace
      : read(projectPrefix(targetProject)+"workspace", targetProject.legacy
        ? read("aster.workspace."+targetProject.legacy, emptyWorkspace()) : emptyWorkspace())
    const prompt = {
      text,
      attachment: "",
      project: projectName,
      options: { ...defaultOptions, agent: "Research Agent" },
    }
    const turn = startTurn(prompt, sample(), snapshot, false, name)
    if (dest) chats.patch(dest.id, { turns: [...dest.turns, turn], updatedAt: Date.now() })
    else chats.replaceAll([{ ...makeSession(crypto.randomUUID(), [turn]), title: name }, ...sessions])
  }
  function patch(i: number, data: Partial<Work>, session = id) {
    const dest = sessions.find((s) => s.id === session)
    if (!dest) return
    const next = dest.turns.map((t, j) => (j === i ? { ...t, work: { ...t.work!, ...data } } : t))
    chats.patch(session, { turns: advance(next, Date.now()) })
  }
  function change(i: number, turn: Turn) {
    chats.update(turns.map((t, j) => (i === j ? turn : t)))
  }
  function approve(i: number) {
    const turn = turns[i]
    if (turn.prompt.options?.permission === "Read only") {
      patch(i, { phase: "done", answer: "Read only · plan retained without editing." })
      return
    }
    change(i, suggest(turn, turn.work?.snapshot ?? workspace))
    open("Changes", i)
  }
  function restoreCheckpoint(choice: string) {
    if (restore === undefined) return
    const snapshot = turns[restore].work?.snapshot
    if (!snapshot) return
    if (choice !== "chat") drafts.replace(snapshot, snapshot.active)
    if (choice !== "files") {
      // Keep the original history intact, even when restoring the first turn.
      if (restore === 0) chats.start()
      else chats.fork(restore - 1)
      showChat()
    } else {
      patch(restore, { phase: "done", answer: "Files restored to the checkpoint.", patches: undefined })
      open("Files")
    }
    setRestore(undefined)
  }
  function compact() {
    const summary = turns
      .map((t, i) =>
        state.excluded.includes("turn" + i)
          ? ""
          : (t.prompt.text + " → " + (t.work?.answer ?? t.reply.blocks.join(", "))).slice(0, 128),
      )
      .filter(Boolean)
      .join("\n")
      .slice(-2400)
    setContext({ ...state, summary, through: turns.length })
    open("Context")
  }
  function compare(i: number, model = "Anthropic · Claude", agent = "Review Agent") {
    const t = turns[i]
    if (!t || busy(t) || pending(t) || t.work?.patches) return
    const first = t.work?.alternatives?.[0] ?? {
      model: t.prompt.options?.model ?? defaultOptions.model,
      agent: t.prompt.options?.agent ?? "Aster",
      reply: t.reply,
      answer: t.work?.answer,
    }
    if (first.model === model && first.agent === agent) model = models.find((m) => m !== model)!
    const work = t.work ?? startTurn(t.prompt, t.reply, workspace).work!
    change(i, {
      ...t,
      work: {
        ...work,
        phase: t.work?.phase ?? "done",
        alternatives: [first, { agent, model, reply: sample() }],
        selection: undefined,
      },
    })
    open("Compare", i)
  }
  const terminalSource = {
    kind: "Terminal",
    name: terminal.active.name,
    text: terminal.active.log ?? "Scratch terminal",
  }
  const available: Source[] = [
    ...(selection ? [selection] : []),
    ...drafts.files.map((f) => ({ kind: "File", name: f.name, text: f.text })),
    ...workspace.folders.map((name) => ({
      kind: "Folder",
      name,
      text: drafts.files
        .filter((f) => f.name.startsWith(name + "/"))
        .map((f) => f.name)
        .join("\n"),
    })),
    ...browser.tabs.map((t) => ({
      kind: "Browser",
      name: t.history[t.index] || "Preview " + t.id,
      text: t.history[t.index] || "Local preview",
    })),
    terminalSource,
    ...sessions.flatMap((s) => [
      {
        kind: "Session",
        name: s.title,
        id: s.id,
        text: s.turns
          .map((t) => t.prompt.text)
          .join("\n")
          .slice(-3000),
      },
      ...s.turns.flatMap((t, i) =>
        t.bookmarked ? [{ kind: "Bookmark", name: t.prompt.text, id: s.id, index: i, text: t.prompt.text }] : [],
      ),
    ]),
  ]
  return {
    id,
    panel,
    chats,
    project,
    location: record.location,
    drafts,
    sample,
    jobs,
    inbox,
    running,
    open,
    close,
    lastClosed: closed.find(name => !tabs.includes(name)),
    tabs,
    tool,
    select,
    index,
    turns,
    context,
    state,
    setContext,
    memory,
    remember,
    options,
    configure,
    sources,
    setSources,
    available,
    attach,
    send,
    runAutomation,
    patch,
    change,
    approve,
    compare,
    reveal,
    compact,
    restore,
    setRestore,
    restoreCheckpoint,
    selection,
    setSelection,
    composer,
    terminalSource,
    problem,
    warn,
  }
}
export type Studio = ReturnType<typeof useStudio>
