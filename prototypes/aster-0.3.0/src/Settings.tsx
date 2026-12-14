import { FramePicker } from "./WindowDecoration"
import { decorations } from "./frameModel"
import { tr } from "./i18n"
import { languages, matchesLabel } from "./i18n"
import { useState, type RefObject } from "react"
import Shortcuts, { type KeysProps } from "./Shortcuts"
import { Keyboard, CodeXml, MessageSquare, Palette, RotateCcw, Settings2, X } from "lucide-react"
import { defaults, sidebarModes, sizes, tools, type usePreferences } from "./preferences"
import "./settings.css"

const sections = [
  {
    name: "General",
    Icon: Settings2,
    rows: [
      ["language", "Language", "Choose the language of the interface.", languages],
      ["sidebar", "Show sidebar", "Open the sidebar when Aster starts."],
      ["rightCanvas", "Show right canvas", "Open the tool area when Aster starts."],
      ["tool", "Default tool", "Choose which tool opens at startup.", tools],
    ],
  },
  {
    name: "Appearance",
    Icon: Palette,
    rows: [
      ["theme", "Theme", "Follow your system or choose a color scheme.", ["System", "Light", "Dark"]],
      [
        "font",
        "Interface font",
        "Menus, conversations and prompt.",
        ["Inter", "system-ui", "Arial", "Georgia"],
      ],
      ["decoration", "Window decoration", "Title bar", decorations],
      [
        "sidebarMode",
        "Sidebar mode",
        "Floating expands over chat on hover. Narrow windows use a drawer.",
        sidebarModes,
      ],
      ["compact", "Compact sidebar", "Reduce spacing between sidebar items."],
      ["smoke", "Animated background", "Show the pixel effect when both side panels are closed."],
    ],
  },
  {
    name: "Chat",
    Icon: MessageSquare,
    rows: [
      ["chatSize", "Text size", "Set the text size for chat messages.", sizes],
      ["turnMap", "Conversation map", "Show navigation marks after two or more messages."],
    ],
  },
  {
    name: "Editor",
    Icon: CodeXml,
    rows: [
      [
        "mono",
        "Monospace font",
        "Code and terminal.",
        ["JetBrains Mono", "Consolas", "Courier New", "monospace"],
      ],
      ["codeSize", "Font size", "Set the text size in the code editor.", sizes],
      ["wrap", "Word wrap", "Wrap long lines to fit the editor."],
      ["lineNumbers", "Line numbers", "Show line numbers in the gutter."],
      ["sticky", "Sticky scroll", "Keep enclosing scopes visible when scrolling."],
      ["whitespace", "Show whitespace", "Mark spaces and tabs."],
      ["minimap", "Minimap", "Show an overview of the file on the right."],
    ],
  },
  { name: "Keyboard Shortcuts", Icon: Keyboard, rows: [] },
] as const

export default function Settings({
  profile,
  save,
  dialog,
  settings,
  change,
  unsaved,
}: ReturnType<typeof usePreferences> &
  KeysProps & {
    dialog: RefObject<HTMLDialogElement | null>
  }) {
  const [section, select] = useState<(typeof sections)[number]>(sections[0])
  const [term, search] = useState("")
  const keys = section.name === "Keyboard Shortcuts"
  const rows = sections
    .flatMap((group) => group.rows.map((row) => ({ row, group })))
    .filter(({ row, group }) =>
      term
        ? matchesLabel(
            term,
            row[1],
            row[2],
            ...(row[0] === "decoration" ? [...decorations, "niri Sway Hyprland"] : []),
          )
        : group === section,
    )
  return (
    <dialog
      ref={dialog}
      className="settings-dialog"
      aria-label={tr("Settings")}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close()
      }}
    >
      <div className="settings-layout">
        <nav aria-label={tr("Settings categories")}>
          <h2>{tr("Settings")}</h2>
          {sections.map((item) => (
            <button
              key={item.name}
              aria-current={item === section ? "page" : undefined}
              data-category={item.name}
              onClick={() => {
                select(item)
                search("")
              }}
              title={tr(item.name)}
              aria-label={tr(item.name)}
            >
              <item.Icon size={16} />
              <span>{tr(item.name)}</span>
            </button>
          ))}
        </nav>
        <section aria-label={tr(section.name)}>
          <header>
            <h3>{tr(section.name)}</h3>
            <button aria-label={tr("Close settings")} onClick={() => dialog.current?.close()}>
              <X size={17} />
            </button>
          </header>
          {keys ? (
            <Shortcuts profile={profile} save={save} />
          ) : (
            <>
              <input
                className="filter-box"
                type="search"
                placeholder={tr("Search settings")}
                aria-label={tr("Search settings")}
                value={term}
                onChange={(e) => search(e.target.value)}
              />
              <div className="settings-rows" key={section.name}>
                {!rows.length && <p>{tr("No matching settings")}</p>}
                {rows.map(({ row: [name, title, description, options] }) =>
                  name === "decoration" ? (
                    <FramePicker
                      key={name}
                      value={settings.decoration}
                      change={(decoration) => change({ decoration })}
                    />
                  ) : (
                    <label key={name}>
                      <span>
                        <strong>{tr(title)}</strong>
                        <small>{tr(description)}</small>
                      </span>
                      {options ? (
                        <select
                          aria-label={tr(title)}
                          value={String(settings[name])}
                          onChange={(e) => change({ [name]: e.target.value })}
                        >
                          {options.map((value) => (
                            <option key={value} value={value}>
                              {tr(value)}
                              {options === sizes && " px"}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="checkbox"
                          role="switch"
                          aria-label={tr(title)}
                          checked={Boolean(settings[name])}
                          onChange={(e) => change({ [name]: e.target.checked })}
                        />
                      )}
                    </label>
                  ),
                )}
              </div>
            </>
          )}
          <footer>
            {unsaved ? (
              <small role="alert">{tr("Changes kept in memory only")}</small>
            ) : (
              <small>{tr("Saved automatically")}</small>
            )}
            <button
              onClick={() => change(defaults)}
              title={tr("Reset all settings")}
              disabled={sections.every((group) =>
                group.rows.every(([key]) => settings[key] === defaults[key]),
              )}
            >
              <RotateCcw size={13} /> {tr("Reset all")}
            </button>
          </footer>
        </section>
      </div>
    </dialog>
  )
}
