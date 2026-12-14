import { useState, type RefObject } from "react"
import { CodeXml, MessageSquare, Palette, RotateCcw, Settings2, X } from "lucide-react"
import { defaults, sizes, tools, type usePreferences } from "./preferences"
import "./settings.css"

const sections = [
  { name: "General", Icon: Settings2, rows: [
    ["sidebar", "Show sidebar", "Open the sidebar when Aster starts."],
    ["rightCanvas", "Show right canvas", "Open the tool area when Aster starts."],
    ["tool", "Default tool", "Choose which tool opens at startup.", tools],
  ] },
  { name: "Appearance", Icon: Palette, rows: [
    ["compact", "Compact sidebar", "Reduce spacing between sidebar items."],
    ["smoke", "Animated background", "Show the pixel effect when both side panels are closed."],
  ] },
  { name: "Chat", Icon: MessageSquare, rows: [
    ["chatSize", "Text size", "Set the text size for chat messages.", sizes],
    ["turnMap", "Conversation map", "Show navigation marks after two or more messages."],
  ] },
  { name: "Editor", Icon: CodeXml, rows: [
    ["codeSize", "Font size", "Set the text size in the code editor.", sizes],
    ["wrap", "Word wrap", "Wrap long lines to fit the editor."],
    ["minimap", "Minimap", "Show an overview of the file on the right."],
  ] },
] as const

export default function Settings({ dialog, settings, change, unsaved }: ReturnType<typeof usePreferences> & {
  dialog: RefObject<HTMLDialogElement | null>
}) {
  const [section, select] = useState<typeof sections[number]>(sections[0])
  return (
    <dialog ref={dialog} className="settings-dialog" aria-label="Settings"
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <div className="settings-layout">
        <nav aria-label="Settings categories">
          <h2>Settings</h2>
          {sections.map(item => (
            <button key={item.name} aria-current={item === section ? "page" : undefined}
              onClick={() => select(item)} title={item.name} aria-label={item.name}>
              <item.Icon size={16} /><span>{item.name}</span>
            </button>
          ))}
        </nav>
        <section aria-label={section.name}>
          <header>
            <h3>{section.name}</h3>
            <button aria-label="Close settings" onClick={() => dialog.current?.close()}><X size={17} /></button>
          </header>
          <div className="settings-rows" key={section.name}>
            {section.rows.map(([name, title, description, options]) => (
              <label key={name}>
                <span><strong>{title}</strong><small>{description}</small></span>
                {options ? (
                  <select aria-label={title} value={String(settings[name])}
                    onChange={e => change({ [name]: e.target.value })}>
                    {options.map(value => <option key={value} value={value}>{value}{options === sizes && " px"}</option>)}
                  </select>
                ) : (
                  <input type="checkbox" role="switch" aria-label={title} checked={Boolean(settings[name])}
                    onChange={e => change({ [name]: e.target.checked })} />
                )}
              </label>
            ))}
          </div>
          <footer>
            {unsaved ? <small role="alert">Changes kept in memory only</small> : <small>Saved automatically</small>}
            <button onClick={() => change(defaults)} title="Reset all settings"
              disabled={sections.every(group => group.rows.every(([key]) => settings[key] === defaults[key]))}>
              <RotateCcw size={13} /> Reset all
            </button>
          </footer>
        </section>
      </div>
    </dialog>
  )
}
