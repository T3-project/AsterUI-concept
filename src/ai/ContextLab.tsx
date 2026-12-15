import { useRef, useState } from "react"
import { Check, Files, Pencil, Plus, Scissors, X } from "lucide-react"
import { locale, projectLabel, tr } from "../i18n"
import type { Studio } from "../useStudio"
import type { Source } from "../work"
import { sourcePath } from "../workspaceLinks"
import "./contextLab.css"

type Item = { name: string; text: string }
type Props = { s: Studio; items: Item[]; change: (items: Item[]) => void }
const limit = 2400
const maxItems = 5
const tokens = (text: string) => Math.ceil(text.length / 4)
const number = (n: number) => n.toLocaleString(locale())
const label = (en: string, vi: string) => (locale() === "vi-VN" ? vi : en)

function choices(s: Studio) {
  const sources = new Map<string, Source>()
  const draft = s.automatic ? [s.automatic] : s.sources
  draft.forEach((src, i) => sources.set("draft" + i, src))
  s.turns.forEach((turn, i) => {
    turn.prompt.sources?.forEach((src, j) => sources.set(i + "." + j, src))
  })
  const options = new Map<string, Item>()
  const file = s.drafts.file
  // A separate editor shortcut must not reopen an excluded file or selection.
  const blocked =
    file &&
    s.context.parts.some(({ id, included, name }) => {
      if (included) return false
      const src = sources.get(id)
      if (src?.kind === "Folder") return file.name.startsWith(src.name + "/")
      return src ? sourcePath(src) === file.name : name === "Result · " + file.name
    })
  if (file && !blocked) {
    if (s.selection?.text && sourcePath(s.selection) === file.name)
      options.set("selection", { name: tr("Selection") + " · " + s.selection.name, text: s.selection.text })
    if (file.text) options.set("file", { name: tr("File") + " · " + file.name, text: file.text })
  }
  for (const { id, name, text, included } of s.context.parts) {
    if (!included || id === "system") continue
    const src = sources.get(id)
    // Conversation and bookmark attachments can include another project's history.
    if (src && ["Session", "Bookmark", "Project"].includes(src.kind)) continue
    const turn = /^(?:turn)?(\d+)/.exec(id)
    if (turn && (s.turns[Number(turn[1])]?.prompt.project ?? s.project) !== s.project) continue
    if (src && (src.kind === "Selection" || src.kind === "File")) {
      const current = options.get(src.kind.toLowerCase())
      if (current && sourcePath(src) === file?.name && current.text === text) continue
    }
    options.set(id, { name: tr(name), text })
  }
  return options
}

export default function ContextLab(props: Props) {
  const { id, record, workspaceId } = props.s
  return <Picker key={[record.id, workspaceId, id].join("/")} {...props} />
}

function Picker({ s, items, change }: Props) {
  const [editing, setEditing] = useState<number>()
  const [source, setSource] = useState("")
  const [draft, setDraft] = useState<Item>({ name: "", text: "" })
  const input = useRef<HTMLTextAreaElement>(null)
  const options = choices(s)
  const full = items.length >= maxItems
  const total = items.reduce((sum, item) => sum + tokens(item.text), 0)
  const original = options.get(source)
  const brief = label("Brief", "Ghi chú")
  const edit = editing !== undefined

  function load(key: string, index?: number) {
    const item = index === undefined ? options.get(key) : items[index]
    setSource(key)
    setEditing(index)
    setDraft(
      item
        ? { name: item.name, text: item.text.slice(0, limit).replace(/[\uD800-\uDBFF]$/, "") }
        : { name: "", text: "" },
    )
  }
  function save() {
    if (!draft.text.trim() || (!edit && (full || (source && !original)))) return
    const item = { name: draft.name || brief, text: draft.text.slice(0, limit) }
    change(edit ? items.map((x, i) => (i === editing ? item : x)) : [...items, item])
    load("")
  }
  function shorten() {
    const { selectionStart, selectionEnd, value } = input.current!
    const text =
      selectionStart !== selectionEnd
        ? value.slice(selectionStart, selectionEnd)
        : value.slice(0, Math.ceil(value.length / 2)).replace(/[\uD800-\uDBFF]$/, "")
    if (text.trim()) setDraft({ ...draft, text })
  }

  return (
    <section className="ai-context-lab" aria-label={tr("Context")}>
      <div className="acl-head">
        <strong>{label("Selected context", "Ngữ cảnh đã chọn")}</strong>
        <span aria-live="polite">
          {items.length}/{maxItems} · ≈ {number(total)} {tr("tokens")}
        </span>
      </div>
      <p>
        {projectLabel(s.project)} ·{" "}
        {label(
          "Only added copies go with the task or handoff. Edits here leave the originals intact.",
          "Chỉ các bản sao đã thêm mới đi kèm nhiệm vụ hoặc lượt bàn giao. Chỉnh sửa tại đây sẽ giữ nguyên bản gốc.",
        )}
      </p>
      <div className="acl-columns">
        <div className="acl-list">
          {!items.length && (
            <div className="acl-empty">
              <Files size={21} />
              {label("No context selected", "Chưa chọn ngữ cảnh")}
            </div>
          )}
          {items.map((item, i) => (
            <div className="acl-entry" key={i} data-selected={i === editing}>
              <button
                type="button"
                onClick={() => load("", i)}
                title={item.name}
                aria-label={tr("Edit") + " " + item.name}
                aria-pressed={editing === i}
              >
                <Pencil size={13} />
                <span>
                  {item.name}
                  <small>{item.text}</small>
                </span>
              </button>
              <button
                type="button"
                aria-label={tr("Remove") + " " + item.name}
                title={tr("Remove")}
                onClick={() => {
                  change(items.filter((_, j) => j !== i))
                  if (editing === i) load("")
                  else if (edit && editing > i) setEditing(editing - 1)
                }}
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>
        <div className="acl-editor">
          {edit ? (
            <strong>
              {tr("Edit")} · {draft.name}
            </strong>
          ) : (
            <select
              aria-label={label("Context source", "Nguồn ngữ cảnh")}
              value={source}
              onChange={(e) => load(e.target.value)}
            >
              <option value="">{label("Write a brief", "Viết ghi chú")}</option>
              {[...options].map(([key, item]) => (
                <option key={key} value={key}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
          {original && original.text.length > limit && (
            <small>
              {label(
                `Copied the first ${number(limit)} of ${number(original.text.length)} characters.`,
                `Đã sao chép ${number(limit)} ký tự đầu trong tổng số ${number(original.text.length)} ký tự.`,
              )}
            </small>
          )}
          <textarea
            rows={5}
            ref={input}
            value={draft.text}
            maxLength={limit}
            aria-label={label("Context preview", "Xem trước ngữ cảnh")}
            placeholder={label(
              "Write a note or choose a source above.",
              "Viết ghi chú hoặc chọn nguồn ở trên.",
            )}
            onChange={(e) => setDraft({ ...draft, text: e.target.value })}
          />
          <small>
            {number(draft.text.length)}/{number(limit)} {label("characters", "ký tự")} · ≈{" "}
            {number(tokens(draft.text))} {tr("tokens")}
          </small>
          <div className="acl-actions">
            <button
              type="button"
              disabled={draft.text.length < 2}
              onClick={shorten}
              title={label("Keep the selected text or the first half", "Giữ vùng chọn hoặc nửa đầu văn bản")}
            >
              <Scissors size={14} />
              {label("Shorten", "Rút gọn")}
            </button>
            {edit && (
              <button type="button" onClick={() => load("")}>
                {tr("Cancel")}
              </button>
            )}
            <button
              type="button"
              className="acl-save"
              onClick={save}
              disabled={!draft.text.trim() || (!edit && (full || (!!source && !original)))}
            >
              {edit ? <Check size={15} /> : <Plus size={15} />}
              {edit ? tr("Save") : tr("Add")}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
