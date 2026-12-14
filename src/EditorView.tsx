import { useId } from "react"
import {
  BookOpen,
  Braces,
  Check,
  Columns2,
  ListOrdered,
  Map,
  Minus,
  Pilcrow,
  Plus,
  TextCursorInput,
  WrapText,
} from "lucide-react"
import { sizes, type usePreferences } from "./preferences"
import type { DraftController } from "./drafts"

const switches = [
  ["wrap", "Word wrap", WrapText],
  ["lineNumbers", "Line numbers", ListOrdered],
  ["sticky", "Sticky scroll", Braces],
  ["minimap", "Minimap", Map],
  ["whitespace", "Show whitespace", Pilcrow],
] as const

export function EditorView({
  drafts,
  preferences,
}: {
  drafts: DraftController
  preferences: ReturnType<typeof usePreferences>
}) {
  const id = useId()
  const { settings, change } = preferences
  const size = sizes.indexOf(settings.codeSize)
  const { reading, setReader, file, pin, reference } = drafts
  return (
    <>
      <button
        className="logo-button editor-view"
        popoverTarget={id}
        aria-label="Editor view"
        title="Editor view"
        data-reading={reading}
      >
        <BookOpen size={17} />
      </button>
      <div id={id} className="editor-view-panel" popover="auto" role="dialog" aria-label="Editor view">
        <header>Editor view</header>
        <div className="view-modes">
          <button aria-pressed={!reading} onClick={() => setReader(false)} disabled={!file}>
            <TextCursorInput size={14} />
            Edit
          </button>
          <button aria-pressed={reading} onClick={() => setReader(true)} disabled={!file}>
            <BookOpen size={14} />
            Read
          </button>
        </div>
        <div className="view-size">
          <span>Font size</span>
          <button
            title="Decrease font size"
            aria-label="Decrease font size"
            disabled={size === 0}
            onClick={() => change({ codeSize: sizes[size - 1] })}
          >
            <Minus size={13} />
          </button>
          <button title="Reset font size" onClick={() => change({ codeSize: "13" })}>
            {settings.codeSize} px
          </button>
          <button
            title="Increase font size"
            aria-label="Increase font size"
            disabled={size === sizes.length - 1}
            onClick={() => change({ codeSize: sizes[size + 1] })}
          >
            <Plus size={13} />
          </button>
        </div>
        {!drafts.article &&
          switches.map(([key, title, Icon]) => (
            <button
              key={key}
              className="view-command"
              role="switch"
              aria-checked={settings[key]}
              onClick={() => change({ [key]: !settings[key] })}
            >
              <Icon size={15} />
              {title}
              {settings[key] && <Check size={14} />}
            </button>
          ))}
        <hr />
        <button
          className="view-command"
          disabled={!file}
          onClick={(e) => {
            pin(reference ? undefined : file?.name)
            e.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover()
          }}
        >
          <Columns2 size={15} />
          {reference ? "Close side view" : "Open to the side"}
        </button>
      </div>
    </>
  )
}
