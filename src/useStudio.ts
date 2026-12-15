import { useResources } from "./ai/useResources"
import { conversations, emptyWorkspace, projectFor, projectPrefix, type Project } from "./projectModel"
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react"
import { createReplySampler } from "./chat/replies"
import { makeSession, type Turn, type useChatSessions } from "./chat/sessions"
import type { Prompt, Composer } from "./PromptComposer"
import type { DraftController } from "./drafts"
import type { CanvasTabs } from "./useCanvasTabs"
import {
  alternatives,
  automaticSource,
  copyWorkspace,
  refreshSource,
  snapshot,
  sourceIdentity,
  sourcePath,
  workspaceProject,
  type LinkMode,
} from "./workspaceLinks"
import { read, useStored } from "./storage"
import {
  activity,
  applyPatch,
  type Patch,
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
  showFilePanel: (panel: FilePanel | "files") => void,
  rightOpen: boolean,
) {
  const { activeId: id, turns, sessions } = chats
  const ai = useResources(chats, record)
  const project = record.name
  const workspaceId = chats.active?.workspaceId
  const view = workspaceProject(record, workspaceId)
  const scope = projectPrefix(view)
  const [linkMode, setLinkMode] = useStored<LinkMode>(scope + "linkMode", "Linked")
  const [forkRequest, setForkRequest] = useState<{ index: number; alternate?: Turn }>()
  const [compareFiles, setCompareFiles] = useState(false)
  const [highlight, setHighlight] = useState<number>()
  const [block, setBlock] = useState<string>()
  const [browserMark, setBrowserMark] = useState<Source>()
  const [terminalRequest, setTerminalRequest] = useState<{ command: string; confirm: boolean }>()
  const choices = alternatives(sessions, project, workspaceId)
  const [ignored, ignore] = useState("")
  const [sample] = useState(createReplySampler)
  const [savedTabs, setTabs] = useStored<Destination[]>(
    scope + "tools",
    [defaultTool],
    view.legacy && "aster.tools." + id,
  )
  const [savedTool, setTool] = useStored<Destination>(
    scope + "tool",
    defaultTool,
    view.legacy && "aster.tool." + id,
  )
  const [closed, setClosed] = useStored<Tool[]>(scope + "closedTools", [])
  const tool = isFilePanel(savedTool) ? "Files" : savedTool
  const tabs = useMemo(() => restoreToolTabs(savedTabs, savedTool), [savedTabs, savedTool])
  if (savedTabs.some(isFilePanel) || isFilePanel(savedTool)) setTabs(tabs)
  if (isFilePanel(savedTool)) {
    setTool("Files")
    showFilePanel(savedTool)
  }
  const [index, select] = useStored("aster.target." + id, 0)
  const [options, configure] = useStored("aster.options." + id, defaultOptions)
  const [memory, remember] = useStored<Memory>(
    projectPrefix(record) + "memory",
    { instructions: "", conventions: "" },
    record.legacy && "aster.memory." + record.legacy,
  )
  const [state, setContext] = useStored<ContextState>("aster.context." + id, { excluded: [] })
  const [storedSources, setSources] = useStored<Source[]>("aster.sources." + id, [])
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
  const { workspace } = drafts
  const terminalSources: Source[] = terminal.tabs.map((t) => ({
    kind: "Terminal",
    tabId: t.id,
    name: t.name,
    text: t.log ?? "Scratch terminal",
  }))
  const terminalSource = terminalSources.find((t) => t.tabId === terminal.active.id)!
  const browserSources: Source[] = browser.tabs.map((t) => ({
    kind: "Browser",
    tabId: t.id,
    url: t.history[t.index],
    viewport: t.viewport,
    name: t.history[t.index] || "Preview " + t.id,
    text: t.history[t.index] || "Local preview",
  }))
  const tabSources = [...terminalSources, ...browserSources]
  const sources = storedSources.some((src) => src.live)
    ? storedSources.map((src) => refreshSource(src, workspace, tabSources))
    : storedSources
  const currentSource: Source | undefined =
    tool === "Terminal"
      ? terminalSource
      : tool === "Browser"
        ? browserSources.find((t) => t.tabId === browser.active.id)
        : tool === "Files" && drafts.file
          ? (selection ?? { kind: "File", name: drafts.file.name, text: drafts.file.text })
          : undefined
  const automatic =
    rightOpen &&
    linkMode !== "Independent" &&
    !sources.length &&
    currentSource &&
    ignored !== id + sourceIdentity(currentSource)
      ? automaticSource(currentSource)
      : undefined
  const context = inspect(turns, memory, state, automatic ? [automatic] : sources)
  function dismissAuto() {
    if (currentSource) ignore(id + sourceIdentity(currentSource))
  }
  function removeSource(i: number) {
    if (automatic) dismissAuto()
    else {
      if (
        sources.length === 1 &&
        currentSource &&
        sourceIdentity(sources[i]) === sourceIdentity(currentSource)
      )
        dismissAuto()
      setSources(storedSources.filter((_, j) => j !== i))
      if (sources[i]?.kind === "Agent") configure({ ...options, agent: "Aster" })
    }
    setContext({
      ...state,
      excluded: state.excluded.flatMap((key) => {
        if (!key.startsWith("draft")) return [key]
        const at = Number(key.slice(5))
        return at === i ? [] : ["draft" + (at > i ? at - 1 : at)]
      }),
    })
  }
  function setSource(i: number, src: Source) {
    setSources(automatic ? [src] : storedSources.map((x, j) => (i === j ? src : x)))
  }
  function requestFork(index: number, alternate?: Turn) {
    if (turns[index]) setForkRequest({ index, alternate })
  }
  function confirmFork(separate: boolean, checkpoint = false) {
    if (!forkRequest) return false
    const next = separate ? crypto.randomUUID() : workspaceId
    const before = checkpoint ? turns[forkRequest.index].work?.snapshot : undefined
    if (separate) {
      try {
        if (!copyWorkspace(localStorage, record, view, next!, before ?? workspace, !!before)) return false
      } catch {
        return false
      }
    }
    const source = turns[forkRequest.index]
    const alternate =
      separate && before && source.work?.patches?.length ? suggest(source, before) : forkRequest.alternate
    chats.fork(forkRequest.index, alternate, next)
    setForkRequest(undefined)
    return true
  }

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
    setHighlight(undefined)
    setBlock(undefined)
    if (name === "Compare") setCompareFiles(target === undefined && choices.size > 0)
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
    if (closed.includes(workspace)) setClosed((old) => old.filter((name) => name !== workspace))
    setTool(workspace)
    warn("")
  }
  // Follow only transitions in the foreground job. Manual navigation stays put between steps.
  const followIndex =
    running >= 0
      ? running
      : turns.findLastIndex((t) => ["plan", "permission", "review"].includes(t.work?.phase ?? ""))
  const job = turns[followIndex]
  const pendingPatch = job?.work?.patches?.find((p) => p.state === "pending")
  const followStep = useEffectEvent(() => {
    if (linkMode !== "Follow Agent" || !job?.work) return
    const { phase } = job.work
    if (phase === "plan" || phase === "permission") {
      open("Tasks", followIndex)
      return
    }
    const target = job.prompt.sources?.find((item) => ["Selection", "File", "Diff"].includes(item.kind))
    const path = pendingPatch?.path ?? (target && sourcePath(target))
    if (path && drafts.files.some((f) => f.name === path)) {
      open("Files", followIndex)
      drafts.open(path, pendingPatch?.line ?? target?.line)
    } else if (pendingPatch) open("Changes", followIndex)
  })
  useEffect(() => {
    const frame = requestAnimationFrame(() => followStep())
    return () => cancelAnimationFrame(frame)
  }, [linkMode, id, job?.work?.id, job?.work?.phase, pendingPatch?.path])
  const [previous, setPrevious] = useState(id + scope)
  if (previous !== id + scope) {
    setPrevious(id + scope)
    ignore("")
    warn("")
    setHighlight(undefined)
    setBlock(undefined)
    setTerminalRequest(undefined)
    setBrowserMark(undefined)
  }
  function showBlock(i: number, kind: string) {
    open("Artifacts", i)
    setBlock(kind)
  }
  function canVisit(src: Source) {
    if (src.kind === "Browser" || src.kind === "Browser comment")
      return browser.tabs.some((t) =>
        src.tabId
          ? t.id === src.tabId && (src.url === undefined || t.history.includes(src.url))
          : t.history[t.index] === src.name,
      )
    if (src.kind === "Terminal")
      return terminal.tabs.some((t) => (src.tabId ? t.id === src.tabId : t.name === src.name))
    if (src.kind === "Folder") return workspace.folders.includes(src.name)
    if (src.kind === "Artifact") return src.index !== undefined && !!turns[src.index]
    if (src.kind === "Session" || src.kind === "Bookmark") return sessions.some((x) => x.id === src.id)
    return workspace.files.some((f) => f.name === sourcePath(src))
  }
  function visit(src: Source) {
    if (!canVisit(src)) return
    switch (src.kind) {
      case "Terminal":
        terminal.select(terminal.tabs.find((t) => (src.tabId ? t.id === src.tabId : t.name === src.name))!.id)
        open("Terminal")
        break
      case "Browser":
      case "Browser comment":
        browser.reveal(
          browser.tabs.find((t) => (src.tabId ? t.id === src.tabId : t.history[t.index] === src.name))!.id,
          src.url,
          src.viewport,
        )
        setBrowserMark(src.region ? src : undefined)
        open("Browser")
        break
      case "Artifact":
        open("Artifacts", src.index)
        break
      case "Bookmark":
      case "Session":
        chats.open(src.id!)
        reveal(src.index)
        break
      case "Folder":
        open("Files")
        showFilePanel("files")
        drafts.reveal(src.name)
        drafts.expand((old) => new Set([...old, src.name]))
        break
      default:
        open("Files")
        drafts.open(sourcePath(src), src.line, src.column, src.endLine, src.endColumn)
    }
  }
  function stageCommand(command: string, confirm: boolean) {
    open("Terminal")
    setTerminalRequest({ command, confirm })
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
  function attach(source: Source, instruction?: string, mode?: string) {
    setSources((old) => {
      const at = old.findIndex((item) => sourceIdentity(item) === sourceIdentity(source))
      return at < 0 ? [...old, source] : old.map((x, i) => (i === at ? { ...source, pinned: x.pinned } : x))
    })
    if (mode) configure({ ...options, mode })
    if (instruction) composer.current?.append(instruction)
    showChat()
    requestAnimationFrame(() => composer.current?.focus())
  }
  const snapshots = () => ai.items.map(item => ({...item, kind:"Snapshot"}))
  function handoff(index: number, agent: string, brief: string) {
    const source = turns[index]
    if (!ai.policy.enabled || source?.work?.phase !== "done" || !brief.trim()) return
    const mode = agent === "Coding Agent" ? "Edit" : agent === "Planning Agent" ? "Plan" : "Ask"
    const permission = [source.prompt.options?.permission, options.permission].includes("Read only")
      ? "Read only" : "Ask before edits"
    const next = startTurn({
      text: brief.trim(), attachment: "", project, sources: snapshots(),
      options: {...options, permission, agent, mode},
    }, sample(), workspace, turns.some(busy))
    chats.update([...turns, ai.prepare(next, record, index, source.work.route)])
    ai.setItems([])
    ai.open("Sessions", turns.length)
  }
  function send(prompt: Prompt, parallel = false) {
    if (!parallel) {
      const included = (automatic ? [automatic] : sources).filter(
        (_, i) => !state.excluded.includes("draft" + i),
      )
      prompt = { ...prompt, sources: [...included.map(snapshot), ...(ai.policy.enabled ? snapshots() : [])] }
      if (ai.policy.enabled && ai.items.length) ai.setItems([])
      ignore("")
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
    chats.update([...turns, ai.prepare(job)])
    if (!parallel) {
      setSources(storedSources.filter((x) => x.pinned))
      if (options.agent !== "Aster") configure({ ...options, agent: "Aster" })
    }
  }
  function runAutomation(name: string, text: string, target?: string) {
    const dest = sessions.find((s) => s.id === target)
    const targetProject = dest
      ? workspaceProject(projectFor(dest.turns[0].prompt.project, projects), dest.workspaceId)
      : conversations
    const projectName = targetProject.name
    const snapshot =
      targetProject.id === view.id
        ? workspace
        : read(
            projectPrefix(targetProject) + "workspace",
            targetProject.legacy
              ? read("aster.workspace." + targetProject.legacy, emptyWorkspace())
              : emptyWorkspace(),
          )
    const prompt = {
      text,
      attachment: "",
      project: projectName,
      options: { ...defaultOptions, agent: "Research Agent" },
    }
    const turn = ai.prepare(startTurn(prompt, sample(), snapshot, false, name), projectFor(projectName, projects))
    if (dest) chats.patch(dest.id, { turns: [...dest.turns, turn], updatedAt: Date.now() })
    else chats.replaceAll([{ ...makeSession(crypto.randomUUID(), [turn]), title: name }, ...sessions])
  }
  function patch(i: number, data: Partial<Work>, session = id) {
    const dest = sessions.find((s) => s.id === session)
    if (!dest) return
    const route = dest.turns[i]?.work?.route
    if (route?.wait && data.phase === "running") return
    if (route && data.phase === "stopped") data = {...data, route: {...route, active:undefined, wait:undefined}}
    const next = dest.turns.map((t, j) => (j === i ? { ...t, work: { ...t.work!, ...data } } : t))
    chats.patch(session, { turns: advance(next, Date.now()) })
  }
  function updatePatch(i: number, p: Patch, data: Partial<Patch>, preserve = true) {
    setHighlight(undefined)
    const t = turns[i]
    const patches = t.work?.patches
    if (!patches?.includes(p)) return
    if (data.state === "accepted") {
      const next = applyPatch(drafts.workspace, p)
      if (!next) {
        warn("File changed since this checkpoint. Review the latest file and request a fresh edit.")
        return
      }
      if (preserve && drafts.file) next.active = drafts.file.name
      drafts.replace(next, next.active)
    }
    warn("")
    const next = patches.map((x) => (x === p ? { ...x, ...data } : x))
    const done = next.every((x) => x.state !== "pending")
    patch(i, {
      patches: next,
      phase: done ? "done" : "review",
      answer: done
        ? "Review complete · " + next.filter((x) => x.state !== "rejected").length + " accepted."
        : t.work?.answer,
      steps: t.work!.steps.map((step) => ({ ...step, done: done || step.done })),
    })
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
    if (linkMode === "Linked") open("Changes", i)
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
    ...tabSources,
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
        t.bookmarked
          ? [{ kind: "Bookmark", name: t.prompt.text, id: s.id, index: i, text: t.prompt.text }]
          : [],
      ),
    ]),
  ]
  return {
    id,
    panel,
    ai,
    handoff,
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
    lastClosed: closed.find((name) => !tabs.includes(name)),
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
    browserMark,
    setBrowserMark,
    terminalSource,
    linkMode,
    setLinkMode,
    automatic,
    setSource,
    removeSource,
    visit,
    canVisit,
    requestFork,
    forkRequest,
    setForkRequest,
    confirmFork,
    choices,
    compareFiles,
    setCompareFiles,
    record,
    workspaceId,
    highlight,
    setHighlight,
    block,
    showBlock,
    stageCommand,
    terminalRequest,
    setTerminalRequest,
    updatePatch,
    problem,
    warn,
  }
}
export type Studio = ReturnType<typeof useStudio>
