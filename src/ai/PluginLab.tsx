import { useState } from "react"
import { Cable, Check, ClipboardList, FileText, Timer, Unplug } from "lucide-react"
import { locale } from "../i18n"
import { t as label } from "./labels"
import { projectPrefix } from "../projectModel"
import { useStored } from "../storage"
import type { Studio } from "../useStudio"
import type { Capability, Grant } from "./pluginLab.ts"
import "./pluginLab.css"

type Props = {
  s: Studio
  onContext?: (item: { name: string; text: string }) => void
}
type Registry<T> = Partial<Record<Capability, T>>

export default function PluginLab({ s, onContext }: Props) {
  const plugins = [
    {
      kind: "Runtime",
      Icon: Timer,
      name: label("Thời gian dựng", "Build times"),
      action: label("Phân tích 5 lần dựng mẫu", "Analyze 5 sample builds"),
    },
    {
      kind: "MCP",
      Icon: Cable,
      name: label("Theo dõi lỗi", "Issue tracker"),
      action: label("Đọc phiếu mẫu #42", "Read sample issue #42"),
    },
    {
      kind: "Skill",
      Icon: ClipboardList,
      name: label("Duyệt phát hành", "Release review"),
      action: label("Tạo danh sách kiểm tra mẫu", "Create a sample checklist"),
    },
    {
      kind: "Editor",
      Icon: FileText,
      name: label("Mục lục Markdown", "Markdown outline"),
      action: label("Lấy tiêu đề từ tài liệu mẫu", "Extract sample headings"),
    },
  ] as const
  const [installed, install, installError] = useStored<Registry<string>>(
    "aster.ai.pluginLab.installations.v1",
    { Runtime: "demo1", MCP: "demo2" },
  )
  const [grants, grant, grantError] = useStored<Registry<Grant>>(
    projectPrefix(s.record) + "ai.pluginLab.v1",
    {},
  )
  const [selected, select] = useState(0)
  const { kind, name, action } = plugins[selected]
  // A reinstall has a new ID, so it never revives permissions in other projects.
  const enabled = (id: Capability) => !!installed[id] && grants[id]?.installation === installed[id]
  const installation = installed[kind]
  const access = enabled(kind) ? grants[kind] : undefined

  function setAccess(value?: Grant["access"]) {
    grant({ ...grants, [kind]: installation && value ? { installation, access: value } : undefined })
  }

  return (
    <div className="plugin-lab">
      <strong>{label("Plugin dự án", "Project plugins")}</strong>
      <p>
        {label(
          "Mô phỏng cục bộ. Chỉ dùng dữ liệu mẫu, không đọc tệp hay kết nối mạng.",
          "Local demo with sample data only. No file or network access.",
        )}
      </p>
      <div className="pl-grid">
        <div className="pl-library" role="group" aria-label={label("Thư viện plugin", "Plugin library")}>
          {plugins.map(({ kind: id, name, Icon }, i) => (
            <button key={id} type="button" aria-pressed={i === selected} onClick={() => select(i)}>
              <Icon size={17} />
              <span>
                {name}
                <small>
                  {id} ·{" "}
                  {enabled(id)
                    ? label("Đã bật", "Enabled")
                    : installed[id]
                      ? label("Đã cài", "Installed")
                      : label("Chưa cài", "Available")}
                </small>
              </span>
            </button>
          ))}
        </div>
        <div className="pl-detail">
          <div className="pl-row">
            <div>
              <strong>{name}</strong>
              <small>
                {kind} · {label("Trình duyệt này", "This browser")}
              </small>
            </div>
            <button
              type="button"
              className={installation ? "" : "pl-primary"}
              onClick={() => {
                install({ ...installed, [kind]: installation ? undefined : crypto.randomUUID() })
                setAccess()
              }}
            >
              {installation ? label("Gỡ cài đặt", "Uninstall") : label("Cài đặt", "Install")}
            </button>
          </div>
          <label className="pl-row">
            {label("Bật cho dự án này", "Enable for this project")}
            <input
              type="checkbox"
              role="switch"
              checked={!!access}
              disabled={!installation}
              onChange={(e) => setAccess(e.target.checked ? "ask" : undefined)}
            />
          </label>
          {access && installation ? (
            <>
              <label className="pl-row">
                {label("Quyền chạy", "Run permission")}
                <select value={access.access} onChange={(e) => setAccess(e.target.value as Grant["access"])}>
                  <option value="ask">{label("Hỏi mỗi lần", "Ask each time")}</option>
                  <option value="allow">{label("Cho phép", "Allow")}</option>
                  <option value="deny">{label("Chặn", "Block")}</option>
                </select>
              </label>
              <Sample
                key={[s.record.id, kind, installation, access.access].join("/")}
                kind={kind}
                name={name}
                action={action}
                installation={installation}
                grant={access}
                onContext={onContext}
              />
            </>
          ) : (
            <p>
              {action}.{" "}
              {installation
                ? label("Bật để dùng thử.", "Enable to try it.")
                : label(
                    "Cài một lần rồi bật riêng cho từng dự án.",
                    "Install once, then enable in each project.",
                  )}
            </p>
          )}
        </div>
      </div>
      {(installError || grantError) && (
        <p role="alert">
          {label("Không lưu được thay đổi trên máy này.", "Changes could not be saved on this device.")}
        </p>
      )}
    </div>
  )
}

function Sample({
  kind,
  name,
  action,
  installation,
  grant,
  onContext,
}: Pick<Props, "onContext"> & {
  kind: Capability
  name: string
  action: string
  installation: string
  grant: Grant
}) {
  const [stage, setStage] = useState<"idle" | "ask" | "loading" | "error" | "loaded" | "added">("idle")
  const [text, setText] = useState("")
  const loaded = stage === "loaded" || stage === "added"
  async function run() {
    if (grant.access === "deny") return
    if (grant.access === "ask" && stage !== "ask") return setStage("ask")
    setStage("loading")
    try {
      const { sampleResult } = await import("./pluginLab.ts")
      const result = sampleResult(kind, locale() === "vi-VN", installation, grant, stage === "ask")
      if (!result) return setStage("error")
      setText(result.slice(0, 400))
      setStage("loaded")
    } catch {
      setStage("error")
    }
  }
  return (
    <div className="pl-sample" aria-live="polite">
      {loaded ? (
        <>
          <div className="pl-row">
            <strong>
              <Check size={14} />
              {label("Đã nạp", "Loaded")}
            </strong>
            <button
              type="button"
              onClick={() => {
                setText("")
                setStage("idle")
              }}
            >
              <Unplug size={14} />
              {label("Dỡ khỏi bộ nhớ", "Unload")}
            </button>
          </div>
          <p>{text}</p>
          {onContext && (
            <button
              type="button"
              disabled={stage === "added"}
              onClick={() => {
                onContext({ name: name + label(" · Mẫu", " · Sample"), text })
                setStage("added")
              }}
            >
              {stage === "added"
                ? label("Đã thêm bản chụp", "Snapshot added")
                : label("Thêm bản chụp vào hội thoại này", "Add snapshot to this conversation")}
            </button>
          )}
        </>
      ) : stage === "ask" ? (
        <>
          <p>{action}?</p>
          <div className="pl-row">
            <button type="button" onClick={() => setStage("idle")}>
              {label("Hủy", "Cancel")}
            </button>
            <button type="button" className="pl-primary" onClick={run}>
              {label("Cho phép một lần", "Allow once")}
            </button>
          </div>
        </>
      ) : (
        <>
          <p>
            {grant.access === "deny"
              ? label("Dự án đã chặn thao tác này.", "Blocked in this project.")
              : stage === "error"
                ? label("Không nạp được. Hãy thử lại.", "Could not load. Try again.")
                : stage === "loading"
                  ? label("Đang nạp…", "Loading…")
                  : label("Chưa nạp. Plugin chỉ nạp khi chạy.", "Unloaded until you run it.")}
          </p>
          <button
            className="pl-primary"
            type="button"
            disabled={stage === "loading" || grant.access === "deny"}
            onClick={run}
          >
            {action}
          </button>
        </>
      )}
    </div>
  )
}
