import { useRef, useState } from "react"
import { Keyboard, RotateCcw, X } from "lucide-react"
import { binding, builtins, combination, commands, conflict, parseProfile, type Profile } from "./commands"
import { downloadFile } from "./drafts"
export type KeysProps = { profile: Profile; save: (p: Profile) => void }

export default function Shortcuts({ profile: p, save }: KeysProps) {
  const [record, setRecord] = useState("")
  const [query, search] = useState("")
  const [error, warn] = useState("")
  const input = useRef<HTMLInputElement>(null)
  function apply(patch: Partial<Profile>) {
    try {
      save(parseProfile(JSON.stringify({ ...p, ...patch })))
      warn("")
      setRecord("")
    } catch (e) {
      warn((e as Error).message)
    }
  }
  function assign(id: string, value?: string) {
    const overrides = { ...p.overrides }
    if (value === undefined) delete overrides[id]
    else overrides[id] = value
    const c = commands.find((x) => x.id === id)!
    const reason = conflict(c, value ?? binding(c, { ...p, overrides }), p)
    if (reason) {
      warn(reason)
      return
    }
    apply({ overrides })
  }
  const matches = (...text: string[]) => text.join(" ").toLowerCase().includes(query.trim().toLowerCase())
  return (
    <div
      className="key-settings"
      onKeyDownCapture={(e) => {
        if (!record || e.nativeEvent.isComposing) return
        e.preventDefault()
        e.stopPropagation()
        if (e.key === "Escape") {
          setRecord("")
          warn("")
          return
        }
        const key = combination(e.nativeEvent)
        if (!key) return
        if (record === "filter") {
          search(key)
          setRecord("")
        } else assign(record, key)
      }}
    >
      <div className="actions">
        <select
          aria-label="Preset"
          value={Object.keys(p.overrides).length ? "Custom" : p.preset}
          onChange={(e) => apply({ preset: e.target.value as Profile["preset"], overrides: {} })}
        >
          <option>Aster</option>
          <option>VS Code</option>
          <option disabled>Custom</option>
        </select>
        <select
          aria-label="Platform"
          value={p.desktop ? "Desktop" : "Web"}
          onChange={(e) => apply({ desktop: e.target.value === "Desktop" })}
        >
          <option>Web</option>
          <option>Desktop</option>
        </select>
        <button onClick={() => input.current?.click()}>Import</button>
        <input
          type="file"
          hidden
          ref={input}
          accept=".json"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ""
            if (!f) return
            try {
              apply(parseProfile(await f.text()))
            } catch (e) {
              warn((e as Error).message)
            }
          }}
        />
        <button onClick={() => downloadFile({ name: "aster-keys.json", text: JSON.stringify(p, null, 2) })}>
          Export
        </button>
      </div>
      <div className="actions">
        <input
          className="filter-box"
          placeholder="Search commands or keys"
          aria-label="Search commands or keys"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <button
          title="Record shortcut to search"
          aria-label="Record shortcut to search"
          onClick={() => setRecord("filter")}
        >
          <Keyboard size={16} />
        </button>
        <button onClick={() => apply({ overrides: {} })}>Reset keys</button>
      </div>
      {record && <small role="status">Press keys · Esc to cancel</small>}
      {error && <small role="alert">{error}</small>}
      {p.desktop && <small>Desktop preview · your OS or browser may intercept shortcuts.</small>}
      <div className="key-list">
        {commands.map((c, i) => {
          const key = binding(c, p)
          if (!matches(c.title, key, c.scope)) return null
          return (
            <div key={c.id}>
              <span>
                {c.title}
                <small>
                  {c.scope}
                  {i < 12 ? " · Essential" : ""}
                </small>
              </span>
              <button
                aria-label={"Record " + c.title}
                onClick={() => {
                  warn("")
                  setRecord(c.id)
                }}
              >
                <kbd>{record === c.id ? "Press keys…" : key || "Assign"}</kbd>
              </button>
              <button disabled={!key} aria-label={"Clear " + c.title} onClick={() => assign(c.id, "")}>
                <X size={13} />
              </button>
              <button
                disabled={!Object.hasOwn(p.overrides, c.id)}
                aria-label={"Reset " + c.title}
                onClick={() => assign(c.id)}
              >
                <RotateCcw size={13} />
              </button>
            </div>
          )
        })}
        {builtins
          .filter((a) => matches(...a))
          .map(([label, key]) => (
            <div key={label}>
              <span>
                {label}
                <small>Built in</small>
              </span>
              <kbd>{key}</kbd>
            </div>
          ))}
      </div>
    </div>
  )
}
