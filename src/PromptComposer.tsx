import { tr, projectLabel, matchesLabel,tabLabel } from "./i18n"
import { Chip, LinkPicker } from "./ContextLinks"
import {sourceMime,explorerMime} from "./workspaceLinks"
import { fileDragType } from "./useFileDrop"
import { conversations } from "./projectModel"
import { useId, useRef, useState, useImperativeHandle, useLayoutEffect } from "react"
import { createPortal } from "react-dom"
import "./PromptComposer.css"
import type { Projects } from "./useProjects"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { Markdown } from "@tiptap/markdown"
import { TableKit } from "@tiptap/extension-table"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import "./chat/prompt-markdown.css"

import {
  ArrowUp,
  AudioLines,
  Check,
  ChevronDown,
  Cloud,
  Mic,
  Monitor,
  Plus,
  ShieldAlert,
  Sparkles,
  X,
  Gauge,
  MessageCircle,
  Square,
  ListPlus,
  CornerUpRight,
} from "lucide-react"

const icons = {
  mode: MessageCircle,
  effort: Gauge,
  computer: Monitor,
  cloud: Cloud,
  check: Check,
  down: ChevronDown,
  plus: Plus,
  shield: ShieldAlert,
  mic: Mic,
  star: Sparkles,
  voice: AudioLines,
  send: ArrowUp,
  remove: X,
}

function Icon({ name }: { name: keyof typeof icons }) {
  const Glyph = icons[name]
  return <Glyph size={15} />
}

function Picker({
  icon,
  label,
  options,
  selected,
  choose,
  manage,
}: {
  manage?: () => void
  selected?: string
  choose?: (value: string) => void
  icon?: keyof typeof icons
  label: string
  options: string[]
}) {
  const [choice, setValue] = useState(options[0])
  const display=label==="Project"?projectLabel:tr
  const value = selected ?? choice
  const menuId = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const activeIcon = icon === "computer" && value === "Cloud" ? "cloud" : icon

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={`prompt-picker picker-${icon ?? "project"}`}
        title={display(value)}
        aria-label={tr(label)+": "+display(value)}
        aria-haspopup="menu"
        popoverTarget={menuId}
      >
        {activeIcon && <Icon name={activeIcon} />}
        <span>{display(value)}</span>
        <Icon name="down" />
      </button>
      {createPortal(
        <div
          id={menuId}
          className="sidebar-menu prompt-menu"
          role="menu"
          aria-label={tr(label)}
          popover="auto"
          onToggle={(event) => {
            const menu = event.currentTarget
            if (!menu.matches(":popover-open")) return
            const button = trigger.current!.getBoundingClientRect()
            const left = Math.min(button.left, window.innerWidth - menu.offsetWidth - 8)
            const above = button.top - menu.offsetHeight - 6
            menu.style.left = `${Math.max(8, left)}px`
            menu.style.top = `${above >= 8 ? above : button.bottom + 6}px`
            menu.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus()
          }}
          onKeyDown={(event) => {
            const keys = ["ArrowDown", "ArrowUp", "Home", "End"]
            if (!keys.includes(event.key)) return
            event.preventDefault()
            const items = Array.from(event.currentTarget.querySelectorAll("button"))
            const index = items.indexOf(event.target as HTMLButtonElement)
            const next =
              event.key === "Home"
                ? 0
                : event.key === "End"
                  ? items.length - 1
                  : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length
            items[next].focus()
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.hidePopover()
          }}
        >
          {options.map((option) => (
            <button
              key={option}
              type="button"
              role="menuitemradio"
              aria-checked={option === value}
              tabIndex={option === value ? 0 : -1}
              className="sidebar-menu-item"
              onClick={(event) => {
                if (choose) choose(option)
                else setValue(option)
                event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover()
                trigger.current?.focus()
              }}
            >
              {icon === "computer" && <Icon name={option === "Cloud" ? "cloud" : "computer"} />}
              <span className="sidebar-menu-label">{display(option)}</span>
              {option === value && <Icon name="check" />}
            </button>
          ))}
          {manage && <button className="sidebar-menu-item" type="button" role="menuitem" onClick={manage}>
            <Icon name="star" />{tr("AI Resources")}
          </button>}
        </div>,
        document.body,
      )}
    </>
  )
}

import type { Options, Source } from "./work"
export type Prompt = { text: string; attachment: string; project?: string; options?: Options; sources?: Source[] }

import { efforts, models, modes, permissions, busy } from "./work"
import { agents } from "./agents"
import type { Studio } from "./useStudio"
import { read, write } from "./storage"

type Draft = { text: string; attachment: string; caret?: number; project?: string }
export type Composer = {
  focus: () => void
  edit: (prompt: Prompt) => void
  history: (delta: number) => void
  send: () => void
  append: (text:string) => void
  cycle: () => void
}
const actions = [
  "plan",
  "review",
  "explain",
  "compact",
  "fork",
  "diff",
  "browser",
  "terminal",
  "agent",
  "automation",
]
export default function PromptComposer({
  projects,
  studio: s,
  onSend,
}: {
  projects: Projects
  studio: Studio
  onSend: (prompt: Prompt) => void
}) {
  const { options, configure, turns, sources, setSources } = s
  const isNewSession = !turns.length
  const key = "aster.draft." + s.id
  const [initial] = useState(() => read<Draft>(key, { text: "", attachment: "" }))
  const [autoFocus] = useState(isNewSession)
  const [hasText, setHasText] = useState(Boolean(initial.text))
  const [overFile, setOverFile] = useState(false)
  const [attachment, setAttachment] = useState(initial.attachment)
  const [menu, show] = useState<{ token: string; from: number; at: number } | null>(null)
  const [cursor, move] = useState(0)
  const pos = useRef(turns.length)
  const scratch = useRef<Prompt | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const [dirty, setDirty] = useState(0)
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false }, underline: false, trailingNode: false }),
      Markdown,
      TableKit,
      TaskList,
      TaskItem,
    ],
    content: initial.text,
    contentType: "markdown",
    editorProps: {
      attributes: {
        class: "prompt-input prompt-markdown",
        role: "textbox",
        "aria-label": tr("Prompt"),
        "aria-multiline": "true",
        "data-placeholder": tr("Ask anything, @ for context, / for actions"),
      },
      handlePaste(view, event): boolean {
        const text = event.clipboardData?.getData("text/plain")
        if (!text || view.state.selection.$from.parent.type.spec.code) return false
        return editor.commands.insertContent(text, { contentType: "markdown" })
      },
    },
    onUpdate({ editor }) {
      setHasText(Boolean(editor.getText().trim()))
      const { $from, from } = editor.state.selection
      const match = $from.parent.textBetween(0, $from.parentOffset).match(/(?:^|\s)([@/][^\s@/]*)$/)
      show(
        match && !$from.parent.type.spec.code
          ? { token: match[1], from: from - match[1].length, at: from }
          : null,
      )
      move(0)
      setDirty((v) => v + 1)
    },
    onSelectionUpdate() {
      setDirty((v) => v + 1)
    },
  })
  useLayoutEffect(() => {
    if (initial.caret) editor.commands.setTextSelection(initial.caret)
    if (autoFocus && !document.querySelector("dialog[open]")) editor.commands.focus(initial.caret ?? "end")
  }, [editor, initial.caret, autoFocus])
  useLayoutEffect(() => {
    const data = {
      text: editor.getMarkdown(),
      attachment,
      caret: editor.state.selection.from,
      project: s.project,
    }
    write(key, hasText || attachment || sources.length ? data : undefined)
  }, [dirty, attachment, sources, s.project, key, editor, editor.state.selection.from, hasText])
  useLayoutEffect(() => {
    pos.current = turns.length
    scratch.current = null
  }, [turns.length])
  const ready = hasText || Boolean(attachment)
  const focus = () => editor.commands.focus()
  const draft = (): Prompt => ({
    text: hasText ? editor.getMarkdown().trimEnd() : "",
    attachment,
    sources,
    options,
  })
  function edit(prompt: Prompt) {
    editor.commands.setContent(prompt.text, { contentType: "markdown" })
    setAttachment(prompt.attachment)
    setSources(prompt.sources ?? [])
    if (prompt.options) configure(prompt.options)
    editor.commands.focus("end")
    show(null)
  }
  function history(delta: number) {
    if (!turns.length) return
    if (pos.current === turns.length) scratch.current = draft()
    pos.current = Math.max(0, Math.min(turns.length, pos.current + delta))
    edit(turns[pos.current]?.prompt ?? scratch.current!)
  }
  function cycle() {
    configure({ ...options, mode: modes[(modes.indexOf(options.mode) + 1) % modes.length] })
  }
  function append(text:string){
    editor.chain().focus("end").insertContent({type:"text",text:(editor.isEmpty?"":" ")+text}).run()
  }
  useImperativeHandle(s.composer, () => ({ focus, edit, history, send: submit, cycle, append }))
  function action(value: string) {
    switch (value) {
      case "plan":
        configure({ ...options, mode: "Plan" })
        break
      case "review":
      case "explain":
        configure({ ...options, mode: "Ask", agent: value === "review" ? "Review Agent" : "Aster" })
        editor.commands.insertContent("/" + value + " ")
        break
      case "compact":
        s.compact()
        break
      case "fork":
        s.requestFork(turns.length - 1)
        break
      case "diff":
        s.open("Changes")
        break
      case "browser":
        s.open("Browser")
        break
      case "terminal":
        s.open("Terminal")
        break
      case "agent":
      case "automation":
        s.panel(value === "agent" ? "agents" : "automations")
    }
  }
  function submit(steer = false) {
    if (!ready) return
    const prompt = draft()
    const command = prompt.text.match(/^\/(\w+)\b/)
    if (steer && s.running >= 0) {
      const work = turns[s.running].work!
      s.patch(s.running, {
        steering: [...(work.steering ?? []), prompt.text || attachment],
        due: Date.now() + 4000,
      })
      setSources(sources.filter(src=>src.pinned))
    } else if (command && actions.includes(command[1]) && !["plan", "review", "explain"].includes(command[1])) {
      editor.commands.clearContent()
      action(command[1])
      return
    } else {
      if (command?.[1] === "plan") prompt.options = { ...options, mode: "Plan" }
      onSend(prompt)
    }
    editor.chain().clearContent().focus().run()
    setAttachment("")
    show(null)
  }

  const candidates: Source[] = menu?.token.startsWith("/")
    ? actions
        .filter((a) => a !== "fork" || turns.length)
        .map((name) => ({ kind: "Action", name: "/" + name, text: name }))
    : [
        ...s.available,
        ...[conversations.name,...projects.names].map((name) => ({ kind: "Project", name, text: name })),
        ...agents.map((a) => ({ kind: "Agent", name: a.name, text: a.activity })),
      ]
  const matches = menu
    ? candidates.filter((c) => matchesLabel(menu.token.slice(1),c.kind,c.name))
    : []
  function choose(item: Source) {
    if (!menu) return
    editor.chain().focus().deleteRange({ from: menu.from, to: menu.at }).run()
    show(null)
    if (item.kind === "Action") action(item.text)
    else {
      if (item.kind === "Agent") configure({ ...options, agent: item.name })
      s.attach(item)
    }
  }
  const queue = turns.some(busy)
  return (
    <div className="content-island">
      {menu && !!matches.length && (
        <div
          className="suggestions"
          role="listbox"
          aria-label={tr("Prompt suggestions")}
          onMouseDown={(e) => e.preventDefault()}
        >
          {matches.map((item, i) => (
            <button key={i} role="option" aria-selected={cursor === i} onClick={() => choose(item)}>
              <span>{item.kind==="Agent"?tr(item.name):item.kind==="Project"?projectLabel(item.name):item.kind==="Terminal"||item.kind==="Browser"?tabLabel(item.name):item.name}</span>
              <small>{item.kind==="Action" && tr(item.name)!==item.name?tr(item.name):tr(item.kind)}</small>
            </button>
          ))}
        </div>
      )}
      <div className="prompt-shell" data-attach={overFile}
        onDragOverCapture={event=>{
          if (!event.dataTransfer.types.some(type=>[fileDragType,explorerMime,sourceMime].includes(type))) return
          event.preventDefault()
          event.stopPropagation()
          event.dataTransfer.dropEffect = "copy"
          setOverFile(true)
        }}
        onDragLeave={event=>{
          if (!event.currentTarget.contains(event.relatedTarget as Node|null)) setOverFile(false)
        }}
        onDropCapture={event=>{
          setOverFile(false)
          const name = event.dataTransfer.getData(fileDragType) || event.dataTransfer.getData(explorerMime)
          const ref=event.dataTransfer.getData(sourceMime)
          if (!name && !ref) return
          event.preventDefault()
          event.stopPropagation()
          const source=ref==="Selection"?s.selection:s.available.find(item=>name?
            (item.kind==="Folder" || item.kind==="File") && item.name===name:
            item.tabId!==undefined && item.kind+":"+item.tabId===ref)
          if (source) s.attach(source)
        }}>
        {overFile && <div className="prompt-drop"><Plus size={16}/>{tr("Add to prompt")}</div>}
        <div className="prompt-context" inert={!isNewSession}>
          <Picker
            icon="computer"
            label="Environment"
            options={["This Computer", "Cloud"]}
            selected={options.environment}
            choose={(environment) => configure({ ...options, environment })}
          />
          <Picker selected={s.project} choose={name => {
            if (name !== s.project) setSources([])
            projects.select(name)
          }} label="Project" options={[conversations.name, ...projects.names]} />
          {isNewSession && <LinkPicker s={s}/>}
        </div>
        <div className="prompt-editor">
          <div className="chips">
            {s.ai.policy.enabled && s.ai.items.length>0 && (
              <button type="button" className="prompt-file" title={s.ai.items.map(x=>x.name).join(" · ")}
                onClick={()=>s.ai.open("Context")}>
                <span>{tr("Snapshot")} · {s.ai.items.length}</span>
              </button>
            )}
            {attachment && (
              <button className="prompt-file" title={tr("Remove attachment")} onClick={() => setAttachment("")}>
                <span>{attachment}</span>
                <Icon name="remove" />
              </button>
            )}
            {(s.automatic?[s.automatic]:sources).map((src,i)=><Chip key={src.kind+":"+src.name+i} s={s} src={src} index={i}/>)}
          </div>
          <EditorContent
            editor={editor}
            onBlur={() => show(null)}
            onKeyDownCapture={(e) => {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return
              const stop = () => {
                e.preventDefault()
                e.stopPropagation()
              }
              if (menu && matches.length) {
                if (e.key === "Escape") {
                  stop()
                  show(null)
                  return
                }
                if (e.key === "Enter" || e.key === "Tab") {
                  stop()
                  choose(matches[cursor] ?? matches[0])
                  return
                }
                if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                  stop()
                  const next = (cursor + (e.key === "ArrowUp" ? -1 : 1) + matches.length) % matches.length
                  move(next)
                  document.querySelector(".suggestions")?.children[next]?.scrollIntoView({ block: "nearest" })
                  return
                }
                if (["ArrowLeft", "ArrowRight"].includes(e.key)) show(null)
              }
              if (e.key === "Enter" && !e.ctrlKey && !e.altKey && !e.metaKey) {
                stop()
                if (e.shiftKey) editor.commands.enter()
                else submit()
              }
            }}
          />
          <div className="prompt-tools">
            <input
              hidden
              type="file"
              ref={file}
              onChange={(e) => {
                setAttachment(e.target.files?.[0]?.name ?? "")
                e.target.value = ""
              }}
            />
            <button aria-label={tr("Attach file")} title={tr("Attach file")} onClick={() => file.current?.click()}>
              <Icon name="plus" />
            </button>
            <Picker
              icon="mode"
              label="Mode"
              options={modes}
              selected={options.mode}
              choose={(mode) => configure({ ...options, mode })}
            />
            {s.ai.policy.enabled ? <button type="button" className="prompt-picker picker-star"
              title={tr("Auto routing")} aria-label={tr("Auto routing")} onClick={()=>s.ai.open("Orchestration")}>
              <Icon name="star"/><span>{tr("Auto")}</span><Icon name="down"/>
            </button> : <Picker
              manage={()=>s.ai.open()}
              icon="star"
              label="Model"
              options={models}
              selected={options.model}
              choose={(model) => configure({ ...options, model })}
            />}
            <Picker
              icon="effort"
              label="Reasoning"
              options={efforts}
              selected={options.effort}
              choose={(effort) => configure({ ...options, effort })}
            />
            <Picker
              icon="shield"
              label="Permissions"
              options={permissions}
              selected={options.permission}
              choose={(permission) => configure({ ...options, permission })}
            />
            {s.running >= 0 && ready && (
              <button onClick={() => submit(true)} data-steer="" title={tr("Steer current response")} aria-label={tr("Steer")}>
                <CornerUpRight size={16} />
              </button>
            )}
            {s.running >= 0 && (
              <button title={tr("Stop")} aria-label={tr("Stop")} onClick={() => s.patch(s.running, { phase: "stopped" })}>
                <Square size={13} fill="currentColor" />
              </button>
            )}
            {(!queue || ready) && (
              <button
                className="prompt-action"
                disabled={!ready}
                onClick={() => submit()}
                aria-label={tr(queue ? "Queue prompt" : "Send prompt")}
                title={tr(queue ? "Queue prompt" : "Send locally")}
              >
                {queue ? <ListPlus /> : <ArrowUp />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
