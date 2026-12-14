import { useId, useRef, useState } from "react"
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
  ArrowUp, AudioLines, Check, ChevronDown, Cloud, Mic, Monitor,
  Plus, ShieldAlert, Sparkles, X,
} from "lucide-react"

const icons = {
  computer: Monitor, cloud: Cloud, check: Check, down: ChevronDown,
  plus: Plus, shield: ShieldAlert, mic: Mic, star: Sparkles,
  voice: AudioLines, send: ArrowUp, remove: X,
}

function Icon({ name }: { name: keyof typeof icons }) {
  const Glyph = icons[name]
  return <Glyph size={15} />
}

function Picker({ icon, label, options, projects }: {
  projects?: Projects
  icon?: keyof typeof icons
  label: string
  options: string[]
}) {
  const [choice, setValue] = useState(options[0])
  const value = projects?.selected ?? choice
  const menuId = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const activeIcon = icon === "computer" && value === "Cloud" ? "cloud" : icon

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={`prompt-picker picker-${icon ?? "project"}`}
        title={value}
        aria-label={`${label}: ${value}`}
        aria-haspopup="menu"
        popoverTarget={menuId}
      >
        {activeIcon && <Icon name={activeIcon} />}
        <span>{value}</span>
        <Icon name="down" />
      </button>
      {createPortal(
        <div
          id={menuId}
          className="sidebar-menu prompt-menu"
          role="menu"
          aria-label={label}
          popover="auto"
          onToggle={event => {
            const menu = event.currentTarget
            if (!menu.matches(":popover-open")) return
            const button = trigger.current!.getBoundingClientRect()
            const left = Math.min(button.left, window.innerWidth - menu.offsetWidth - 8)
            const above = button.top - menu.offsetHeight - 6
            menu.style.left = `${Math.max(8, left)}px`
            menu.style.top = `${above >= 8 ? above : button.bottom + 6}px`
            menu.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus()
          }}
          onKeyDown={event => {
            const keys = ["ArrowDown", "ArrowUp", "Home", "End"]
            if (!keys.includes(event.key)) return
            event.preventDefault()
            const items = Array.from(event.currentTarget.querySelectorAll("button"))
            const index = items.indexOf(event.target as HTMLButtonElement)
            const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1
              : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length
            items[next].focus()
          }}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.hidePopover()
          }}
        >
          {options.map(option => (
            <button
              key={option}
              type="button"
              role="menuitemradio"
              aria-checked={option === value}
              tabIndex={option === value ? 0 : -1}
              className="sidebar-menu-item"
              onClick={event => {
                if (projects) projects.select(option)
                else setValue(option)
                event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover()
                trigger.current?.focus()
              }}
            >
              {icon === "computer" && <Icon name={option === "Cloud" ? "cloud" : "computer"} />}
              <span className="sidebar-menu-label">{option}</span>
              {option === value && <Icon name="check" />}
            </button>
          ))}
        </div>,
        document.body,
      )}
    </>
  )
}

export type Prompt = { text: string; attachment: string; project?: string }

export default function PromptComposer({ projects, onSend, isNewSession }: {
  projects: Projects
  onSend: (prompt: Prompt) => void
  isNewSession: boolean
}) {
  const [hasText, setHasText] = useState(false)
  const [attachment, setAttachment] = useState("")
  const file = useRef<HTMLInputElement>(null)
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false }, underline: false, trailingNode: false }),
      Markdown, TableKit, TaskList, TaskItem,
    ],
    autofocus: isNewSession,
    editorProps: {
      attributes: {
        class: "prompt-input prompt-markdown",
        role: "textbox",
        "aria-label": "Prompt",
        "aria-multiline": "true",
        "data-placeholder": "Ask anything, @ to mention, / for actions",
      },
      handlePaste(view, event): boolean {
        const text = event.clipboardData?.getData("text/plain")
        if (!text || view.state.selection.$from.parent.type.spec.code) return false
        return editor.commands.insertContent(text, { contentType: "markdown" })
      },
    },
    onUpdate: ({ editor }) => setHasText(Boolean(editor.getText().trim())),
  })
  const ready = hasText || Boolean(attachment)

  function submit() {
    if (!ready) return
    onSend({ project: isNewSession && projects.selected !== "No Project" ? projects.selected : undefined,
      text: hasText ? editor.getMarkdown().trimEnd() : "", attachment })
    editor.chain().clearContent().focus().run()
    setAttachment("")
  }

  return (
    <div className="content-island">
      <div className="prompt-shell">
        <div className="prompt-context" inert={!isNewSession}>
          <Picker icon="computer" label="Environment" options={["This Computer", "Cloud"]} />
          <Picker projects={projects} label="Project" options={["No Project", ...projects.names]} />
        </div>
        <div className="prompt-editor">
          {attachment && (
            <button className="prompt-file" title="Remove attachment" onClick={() => setAttachment("")}>
              <span>{attachment}</span><Icon name="remove" />
            </button>
          )}
          <EditorContent editor={editor} onKeyDownCapture={event => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229) return
            event.preventDefault()
            event.stopPropagation()
            if (event.shiftKey) editor.commands.enter()
            else submit()
          }} />
          <div className="prompt-tools">
            <input hidden type="file" ref={file} onChange={event => {
              const selected = event.target.files?.[0]
              if (selected) setAttachment(selected.name)
              event.target.value = ""
            }} />
            <button aria-label="Attach file" title="Attach file" onClick={() => file.current?.click()}><Icon name="plus" /></button>
            <Picker icon="star" label="Model" options={["Gemini 4 Hydrogen High", "Gemini 4 Hydrogen Low"]} />
            <Picker icon="shield" label="Mode" options={["Turbo", "Standard"]} />
            <button disabled aria-label="Dictate" title="Dictation unavailable in preview"><Icon name="mic" /></button>
            <button className="prompt-action" disabled={!ready} onClick={submit}
              aria-label={ready ? "Send prompt" : "Voice mode"} title={ready ? "Send locally" : "Voice unavailable in preview"}>
              <Icon name={ready ? "send" : "voice"} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
