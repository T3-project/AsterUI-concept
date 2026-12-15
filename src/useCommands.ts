import { useEffect, useRef } from "react"
import { commands, binding, combination, preset, type Scope, type Profile } from "./commands"
import { read, useStored, write } from "./storage"
import type { Studio } from "./useStudio"
import { isFilePanel, tools, type Tool } from "./work"
import type { CanvasTabs } from "./useCanvasTabs"
import { flushSync } from "react-dom"

const el = (selector: string) => document.querySelector<HTMLElement>(selector)
const click = (selector: string) => el(selector)?.click()
const after = (fn: () => void) => requestAnimationFrame(fn)
const focus = (selector: string) => after(() => el(selector)?.focus())
const signal = (name: string) => window.dispatchEvent(new Event("aster-" + name))

export function useCommands(
  s: Studio,
  browser: CanvasTabs,
  terminal: CanvasTabs,
  actions: Record<string, () => void>,
) {
  const [profile, save] = useStored<Profile>("aster.shortcuts", preset)
  const palette = useRef<(value: string) => void>(null)
  function hint(id: string) {
    const c = commands.find((c) => c.id === id)
    return c ? binding(c, profile) : ""
  }
  function showJob(i: number) {
    const job = s.inbox[i]
    if (!job) return
    document.querySelector<HTMLElement>(":popover-open")?.hidePopover()
    flushSync(() => {
      if (job.work.automation) s.patch(job.index, { dismissed: true }, job.session.id)
      s.chats.open(job.session.id)
    })
    if (job.work.route?.wait) s.ai.open("Sessions", job.index)
    else if (job.work.patches) s.open("Reviews", job.index)
    else if (!job.work.automation) s.open("Tasks", job.index)
    else s.reveal(job.index)
  }
  function run(id: string) {
    const freq = read<Record<string, number>>("aster.frequent", {})
    write("aster.frequent", { ...freq, [id]: (freq[id] ?? 0) + 1 })
    if (Object.hasOwn(actions, id)) {
      actions[id]()
      return
    }
    const marked = el(".turn-map-rail button:focus") ?? el(".turn-map-rail [aria-current]")
    const index = Number(marked?.dataset.index ?? s.turns.length - 1)
    const t = s.turns[index]
    const tool = s.tool
    switch (id) {
      case "palette":
        palette.current?.(">")
        break
      case "search":
        palette.current?.("")
        break
      case "open":
        palette.current?.("@")
        break
      case "bookmarks":
        palette.current?.("*")
        break
      case "keys":
        actions.settings()
        click('[data-category="Keyboard Shortcuts"]')
        break
      case "sidebar":
        click(".titlebar>.logo-button")
        break
      case "right":
        click(".titlebar>.right-toggle")
        break
      case "pending": {
        const at = s.inbox.findIndex((j) => j.session.id === s.id && j.index === s.index)
        if (s.inbox.length) showJob((at + 1) % s.inbox.length)
        else run("inbox")
        break
      }
      case "prevSession":
      case "nextSession": {
        const sessions = s.chats.sessions.filter((x) => !x.archived)
        const n = sessions.length
        if (n) {
          const i = sessions.findIndex((x) => x.id === s.id)
          s.chats.open(sessions[(i + n + (id === "prevSession" ? -1 : 1)) % n].id)
          s.reveal()
        }
        break
      }
      case "nextTab":
      case "prevTab": {
        const n = s.tabs.length
        if (n) s.open(s.tabs[(s.tabs.indexOf(tool) + n + (id === "prevTab" ? -1 : 1)) % n])
        break
      }
      case "add":
        click(".canvas-add")
        break
      case "mode":
        s.composer.current?.cycle()
        break
      case "attach":
        click(".prompt-tools [type=file]")
        break
      case "historyUp":
      case "historyDown":
      case "edit":
        s.composer.current?.history(id === "historyDown" ? 1 : -1)
        break
      case "copy":
        click('.chat-turn:last-child [data-copy-response]')
        break
      case "fork":
        if (t) s.requestFork(index)
        break
      case "bookmark":
        if (t) s.change(index, { ...t, bookmarked: !t.bookmarked })
        break
      case "back":
      case "forward":
        if (t) s.reveal(Math.min(s.turns.length - 1, Math.max(0, index + (id === "back" ? -1 : 1))))
        break
      case "compact":
        s.compact()
        break
      case "save":
        void s.drafts.save()
        break
      case "gotoLine":
      case "find":
        s.open("Files")
        if (s.drafts.article) s.drafts.setReader(false)
        after(() => signal(id))
        break
      case "Files":
        s.open("Files")
        after(() => signal("editor"))
        break
      case "file":
      case "folder":
      case "rename":
        actions.showExplorer()
        after(() =>
          id === "rename"
            ? signal("rename")
            : click('.island-header [data-action="New ' + (id === "file" ? "File" : "Folder") + '"]'),
        )
        break
      case "code": {
        const f = s.drafts.file
        if (s.selection) s.attach(s.selection)
        else if (f) s.attach({ kind: "File", name: f.name, text: f.text })
        break
      }
      case "prevChange":
      case "nextChange": {
        const lines = Array.from(document.querySelectorAll<HTMLElement>('.diff-line[data-added="true"]'))
        if (!lines.length) {
          if (s.tool !== "Files") s.open("Changes")
          break
        }
        const i = lines.indexOf(document.activeElement as HTMLElement)
        lines[i < 0 ? 0 : (i + lines.length + (id === "nextChange" ? 1 : -1)) % lines.length].focus()
        break
      }
      case "submit":
        click("[data-command=submit]")
        break
      case "Browser":
      case "address":
        s.open("Browser")
        focus(".canvas-address input")
        break
      case "reload":
        s.open("Browser")
        browser.navigate(browser.url)
        break
      case "comment":
        s.open("Browser")
        after(() => click("[data-comment]"))
        break
      case "clear":
        terminal.update({ log: "" })
        break
      case "interrupt": {
        const input = el(".scratch-terminal input") as HTMLInputElement | null
        if (input) input.value = ""
        terminal.update({ log: (terminal.active.log ?? "") + "\n^C", exitCode: 130 })
        break
      }
      case "output":
        s.attach(s.terminalSource)
        break
      case "agents":
      case "automations":
      case "plugins":
        actions.revealSidebar()
        click("." + id + "-trigger")
        break
      case "inbox":
        s.panel("inbox")
        break
      case "notifications":
        click(".status-alerts")
        break
      default:
        if (isFilePanel(id)) s.open(id)
        else if (tools.includes(id as Tool)) s.open(id as Tool)
    }
  }
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.keyCode === 229 ||
        e.getModifierState("AltGraph") ||
        document.querySelector("dialog[open],:popover-open")
      )
        return
      const target = e.target as HTMLElement
      if (!target.closest) return
      const input = target.closest("input,textarea,select,[contenteditable=true]")
      const prompt = target.closest(".prompt-input")
      // Monaco handles navigation and find locally inside the read-only side pane.
      const inEditor = target.closest(".code-surface") && !target.closest(".reference-pane")
      if (target.closest(".reference-pane") && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        return
      }
      const inTools = target.closest("#right-canvas")
      if (e.key === "Escape") {
        if (
          !inTools &&
          !el(".suggestions,.session-results,.turn-map-preview,[role=menu]:not([popover])") &&
          s.running >= 0
        ) {
          e.preventDefault()
          s.patch(s.running, { phase: "stopped" })
        }
        return
      }
      const key = combination(e)
      if (!key) return
      const scopes: Scope[] = ["Global"]
      if (prompt) scopes.unshift("Prompt")
      if (target.closest(".turn-map")) scopes.unshift("Map")
      if (inEditor) scopes.unshift("Editor")
      if (target.closest("#right-island") && !el(".file-panel") && s.tool === "Files" && !input) scopes.unshift("Explorer")
      if (!inTools) scopes.push("Chat")
      if (inTools && s.tool === "Browser") scopes.unshift("Browser")
      if (target.closest(".scratch-terminal")) scopes.unshift("Terminal")
      if (
        (s.tool === "Changes" || (target.closest("#right-island") && el('[data-panel="Reviews"]'))) &&
        el("#right-canvas:not([inert])") &&
        !prompt
      )
        scopes.unshift("Review")
      const command = scopes
        .map((scope) => commands.find((c) => c.scope === scope && binding(c, profile) === key))
        .find(Boolean)
      if (!command) return
      if (input && !prompt && !inEditor && !inTools && command.scope !== "Global") return
      if (input && !e.altKey && !e.metaKey && !e.ctrlKey && !["mode", "edit"].includes(command.id)) return
      if (
        prompt &&
        (command.id === "edit" || command.id === "mode") &&
        (prompt.textContent || el(".suggestions"))
      )
        return
      if (command.id === "interrupt" && window.getSelection()?.toString()) return
      if ((inEditor || input) && ["Ctrl+B", "Ctrl+Shift+Z", "Ctrl+I", "Ctrl+U", "Ctrl+A", "Ctrl+Y"].includes(key))
        return
      e.preventDefault()
      e.stopPropagation()
      if (!e.repeat || ["forward", "back", "historyUp", "historyDown"].includes(command.id)) run(command.id)
    }
    document.addEventListener("keydown", handle, true)
    return () => document.removeEventListener("keydown", handle, true)
  })
  return { profile, save, palette, run, showJob, hint }
}
