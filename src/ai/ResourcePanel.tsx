import { useId, useState } from "react"
import { Asterisk, Cpu, Flower2, Link2, Plus, Server, SlidersHorizontal, Sparkles } from "lucide-react"
import { locale } from "../i18n"
import { t } from "./labels"
import { type Fleet, type Resource, type Skill, skills, scopeKey, poolKey } from "./routing"
import "./resources.css"

type Props = { fleet: Fleet; change: (fleet: Fleet) => void }
const format = (n: number) => n.toLocaleString(locale(), { maximumFractionDigits: 6 })
const balance = (n: number | null) => (n === null ? t("Chưa rõ", "Unknown") : format(n))

function providerGlyph(provider: string) {
  switch (provider) {
    case "Google":
      return <Sparkles size={17} />
    case "OpenAI":
      return <Flower2 size={17} />
    case "Anthropic":
      return <Asterisk size={17} />
    case "Local":
      return <Cpu size={17} />
    default:
      return <Server size={17} />
  }
}
function ProviderIcon({ provider }: { provider: string }) {
  return (
    <span className="res-icon" data-provider={provider} aria-hidden>
      {providerGlyph(provider)}
    </span>
  )
}

export default function ResourcePanel({ fleet, change }: Props) {
  const [editor, edit] = useState<string>()
  const { resources, pools } = fleet
  if (editor !== undefined) {
    return (
      <ResourceEditor
        fleet={fleet}
        existing={resources.find((r) => r.id === editor)}
        change={(next) => {
          change(next)
          edit(undefined)
        }}
        cancel={() => edit(undefined)}
      />
    )
  }

  function toggle(resource: Resource, key: "enabled" | "online") {
    change({
      ...fleet,
      resources: resources.map((r) => (r.id === resource.id ? { ...r, [key]: !r[key] } : r)),
    })
  }

  const counts = new Map<string, number>()
  for (const r of resources) counts.set(poolKey(r), (counts.get(poolKey(r)) ?? 0) + 1)
  return (
    <div className="res-panel">
      <div className="res-tools">
        <span>
          {resources.filter((r) => r.enabled).length}/{resources.length} {t("đã bật", "enabled")} ·{" "}
          {counts.size} {t("nhóm hạn mức", "quota pools")}
        </span>
        <button type="button" className="res-primary" onClick={() => edit("")}>
          <Plus size={15} /> {t("Thêm tài nguyên", "Add resource")}
        </button>
      </div>
      <div className="res-row res-head" aria-hidden>
        <span>{t("Mô hình và tài khoản", "Model and account")}</span>
        <span>{t("Kết nối", "Connection")}</span>
        <span>{t("Token còn lại", "Tokens left")}</span>
        <span>{t("Điểm / 1k", "Credits / 1k")}</span>
        <span>{t("Bật", "On")}</span>
      </div>
      {resources.map((r) => {
        const { total, remaining } = pools[poolKey(r)]
        const count = counts.get(poolKey(r))!
        const name = [r.model, r.provider, r.account, r.connection].join(" · ")
        const status = r.online ? t("Đã kết nối", "Connected") : t("Mất kết nối", "Offline")
        const action = r.online ? t("Ngắt kết nối", "Disconnect") : t("Kết nối lại", "Reconnect")
        const details = t("Chỉnh sửa", "Edit") + " " + name
        const pool =
          count > 1
            ? r.pool + " · " + t(`dùng chung cho ${count} tài nguyên`, `shared by ${count} resources`)
            : r.pool
        return (
          <div key={r.id} className="res-row" role="group" aria-label={name}>
            <div className="res-identity" title={name}>
              <ProviderIcon provider={r.provider} />
              <div>
                <strong>{r.model}</strong>
                <small>
                  {r.provider} · {r.account}
                </small>
              </div>
            </div>
            <div className="res-connection">
              <span title={r.connection}>{r.connection}</span>
              <button
                type="button"
                data-online={r.online}
                title={action}
                aria-label={action + " " + name + " · " + status}
                onClick={() => toggle(r, "online")}
              >
                {status}
              </button>
            </div>
            <div className="res-quota" title={pool} data-empty={remaining === 0}>
              <div>
                {balance(remaining)} <span>/ {format(total)}</span>
              </div>
              <div className="res-bar" data-unknown={remaining === null}>
                {remaining !== null && (
                  <div style={{ width: (total ? (remaining / total) * 100 : 0) + "%" }} />
                )}
              </div>
              <small>
                {count > 1 && <Link2 size={12} />} {pool}
              </small>
            </div>
            <div className="res-price">
              {format(r.price)}
              <small> {t("điểm / 1k", "credits / 1k")}</small>
            </div>
            <div className="res-actions">
              <input
                type="checkbox"
                role="switch"
                aria-label={t("Bật", "Enable") + " " + name}
                checked={r.enabled}
                onChange={() => toggle(r, "enabled")}
              />
              <button type="button" title={details} aria-label={details} onClick={() => edit(r.id)}>
                <SlidersHorizontal size={15} />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

const blank: Resource = {
  id: "",
  provider: "",
  account: "",
  connection: "",
  model: "",
  pool: "",
  enabled: true,
  online: true,
  price: 1,
  skills: ["Code"],
}

function ResourceEditor({
  fleet,
  existing,
  change,
  cancel,
}: Props & { existing?: Resource; cancel: () => void }) {
  const id = useId()
  const [draft, setDraft] = useState(existing ?? blank)
  const [limit, setLimit] = useState<string>()
  const [left, setLeft] = useState<string>()
  const resource = {
    ...draft,
    provider: draft.provider.trim(),
    account: draft.account.trim(),
    connection: draft.connection.trim(),
    model: draft.model.trim(),
    pool: draft.pool.trim(),
  }
  const account = fleet.resources.filter((r) => scopeKey(r) === scopeKey(resource))
  const duplicate =
    !existing && account.some((r) => r.model === resource.model && r.connection === resource.connection)
  const key = poolKey(resource)
  const shared = account.filter((r) => poolKey(r) === key && r.id !== resource.id)
  const current = fleet.pools[key]
  const joining = !existing && !!current
  // Read live balances until a user explicitly overrides them. Joining a pool never writes its quota.
  const total = limit ?? String(current?.total ?? 10000)
  const remaining = left ?? (current ? String(current.remaining ?? "") : total)
  const skillNames: Record<Skill, string> = {
    Code: t("Lập trình", "Code"),
    Research: t("Nghiên cứu", "Research"),
    Reasoning: t("Suy luận", "Reasoning"),
    Fast: t("Phản hồi nhanh", "Fast"),
  }

  function field(
    key: "provider" | "account" | "connection" | "model" | "pool",
    label: string,
    options: Resource[],
  ) {
    const list = id + key
    return (
      <label>
        {label}
        <input
          name={key}
          required
          pattern=".*\S.*"
          maxLength={48}
          autoFocus={key === "provider"}
          list={list}
          value={draft[key]}
          onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
        />
        <datalist id={list}>
          {[...new Set(options.map((r) => r[key]))].map((value) => (
            <option key={value} value={value} />
          ))}
        </datalist>
      </label>
    )
  }

  const error = duplicate
    ? t("Kết nối này đã có mô hình đó.", "This connection already has this model.")
    : !draft.skills.length
      ? t("Chọn ít nhất một khả năng.", "Select at least one capability.")
      : !joining && Number(remaining) > Number(total)
        ? t("Số token còn lại vượt hạn mức.", "Remaining tokens exceed the limit.")
        : ""
  return (
    <div className="res-panel">
      <form
        className="res-editor"
        autoComplete="off"
        onSubmit={(event) => {
          event.preventDefault()
          if (error) return
          const price = Number(new FormData(event.currentTarget).get("price"))
          const next = { ...resource, price, id: resource.id || crypto.randomUUID() }
          const resources = existing
            ? fleet.resources.map((r) => (r.id === existing.id ? next : r))
            : [...fleet.resources, next]
          const quota = { total: Number(total), remaining: remaining === "" ? null : Number(remaining) }
          const pools =
            joining || (existing && limit === undefined && left === undefined)
              ? fleet.pools
              : { ...fleet.pools, [key]: quota }
          change({ ...fleet, resources, pools })
        }}
      >
        <div className="res-title">
          {existing && <ProviderIcon provider={existing.provider} />}
          <div>
            <strong>{existing?.model ?? t("Thêm tài nguyên mô phỏng", "Add a simulated resource")}</strong>
            <small>
              {existing
                ? [existing.provider, existing.account, existing.connection, existing.pool].join(" · ")
                : t(
                    "Chỉ dùng tên mô phỏng. Đừng nhập khóa API hay mật khẩu.",
                    "Use sample names only. Never enter API keys or passwords.",
                  )}
            </small>
          </div>
        </div>
        {!existing && (
          <>
            {field("provider", t("Nhà cung cấp", "Provider"), fleet.resources)}
            {field(
              "account",
              t("Tài khoản", "Account"),
              fleet.resources.filter((r) => r.provider === resource.provider),
            )}
            {field("connection", t("Tên kết nối", "Connection name"), account)}
            {field("model", t("Mô hình", "Model"), fleet.resources)}
            {field("pool", t("Nhóm hạn mức", "Quota pool"), account)}
          </>
        )}
        <label>
          {t("Điểm / 1.000 token", "Credits / 1,000 tokens")}
          <input
            name="price"
            autoFocus={!!existing}
            defaultValue={draft.price}
            type="number"
            min={0}
            max={1000}
            step="0.000001"
            required
          />
        </label>
        <fieldset>
          <legend>{t("Khả năng", "Capabilities")}</legend>
          {skills.map((skill) => (
            <label key={skill}>
              <input
                type="checkbox"
                checked={draft.skills.includes(skill)}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    skills: e.target.checked
                      ? [...draft.skills, skill]
                      : draft.skills.filter((s) => s !== skill),
                  })
                }
              />{" "}
              {skillNames[skill]}
            </label>
          ))}
        </fieldset>
        {joining ? (
          <p role="status">
            {t("Dùng hạn mức hiện có", "Uses existing quota")} · {balance(current.remaining)} /{" "}
            {format(current.total)} token
          </p>
        ) : (
          <>
            <label>
              {t("Hạn mức token", "Token limit")}
              <input
                type="number"
                min={0}
                max={10000000}
                required
                value={total}
                onChange={(e) => setLimit(e.target.value)}
              />
            </label>
            <label>
              {t("Token còn lại", "Tokens left")}
              <input
                type="number"
                min={0}
                max={total}
                value={remaining}
                placeholder={t("Chưa rõ", "Unknown")}
                onChange={(e) => setLeft(e.target.value)}
              />
            </label>
            <div className="res-presets">
              <button type="button" onClick={() => setLeft("0")}>
                {t("Hết hạn mức", "Exhaust quota")}
              </button>
              <button type="button" onClick={() => setLeft(total)}>
                {t("Nạp đầy", "Refill")}
              </button>
              <button type="button" onClick={() => setLeft("")}>
                {t("Chưa rõ", "Unknown")}
              </button>
            </div>
          </>
        )}
        {shared.length > 0 && (
          <small>
            {t("Dùng chung với", "Shared with")}{" "}
            {shared.map((r) => r.model + " (" + r.connection + ")").join(", ")}
          </small>
        )}
        {error && <small role="alert">{error}</small>}
        <div className="res-save">
          <button type="button" onClick={cancel}>
            {t("Hủy", "Cancel")}
          </button>
          <button type="submit" className="res-primary" disabled={!!error}>
            {existing ? t("Lưu", "Save") : t("Thêm", "Add")}
          </button>
        </div>
      </form>
    </div>
  )
}
