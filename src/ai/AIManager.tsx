import { useLayoutEffect, useRef, useState } from "react"
import { Activity, Boxes, Cpu, Layers, Network, Route as RouteIcon, X } from "lucide-react"
import { projectLabel, tr } from "../i18n"
import type { Studio } from "../useStudio"
import SessionPanel from "./SessionPanel"
import { account, t, number } from "./labels"
import type { Section } from "./useResources"
import { poolKey, type Attempt } from "./routing"
import ResourcePanel from "./ResourcePanel"
import PolicyPanel from "./PolicyPanel"
import PluginLab from "./PluginLab.tsx"
import ContextLab from "./ContextLab"
import "./ai.css"

type Props = { s: Studio }

export default function AIManager({ s }: Props) {
  const { ai } = s
  const { tab, index } = ai.view!
  const modal = useRef<HTMLDialogElement>(null)
  const { policy, items } = ai
  const home = ai.fleet.resources.find((r) => r.id === policy.home)
  const pending = s.turns.filter((x) => x.work?.route?.wait).length
  const [brief, setBrief] = useState("")
  const [agent, setAgent] = useState("Review Agent")
  const tabs: [Section, typeof Cpu, string, number?][] = [
    ["Resources", Cpu, t("Tài nguyên", "Resources")],
    ["Orchestration", RouteIcon, t("Điều phối", "Routing")],
    ["Sessions", Network, t("Phiên làm việc", "Session"), pending],
    ["Context", Layers, tr("Context"), items.length],
    ["Plugins", Boxes, tr("Plugins")],
    ["Usage", Activity, t("Mức dùng", "Usage")],
  ]
  useLayoutEffect(() => {
    modal.current?.showModal()
  }, [])
  useLayoutEffect(() => {
    modal.current
      ?.querySelector("nav [aria-current]")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [tab])
  return (
    <dialog
      ref={modal}
      className="ai-manager"
      aria-labelledby="ai-name"
      onClose={ai.close}
      onClick={(e) => {
        if (e.target === modal.current) ai.close()
      }}
    >
      <div className="ai-frame">
        <header className="ai-header">
          <div>
            <strong id="ai-name">{tr("AI Resources")}</strong>
            <small title={s.location}>
              {projectLabel(s.project)} · {t("Mô phỏng cục bộ", "Local simulation")}
            </small>
          </div>
          <label>
            <span>
              {tr("Auto routing")}
              <small>{account(home)}</small>
            </span>
            <input
              type="checkbox"
              role="switch"
              aria-label={tr("Auto routing")}
              checked={policy.enabled}
              onChange={(e) => ai.configure({ ...policy, enabled: e.target.checked })}
            />
          </label>
          <button aria-label={tr("Close")} title={tr("Close")} onClick={ai.close}>
            <X size={17} />
          </button>
        </header>
        <nav aria-label={tr("AI Resources")}>
          {tabs.map(([id, Icon, label, count]) => (
            <button
              key={id}
              aria-current={tab === id ? "page" : undefined}
              onClick={() => ai.open(id, index)}
            >
              <Icon size={15} />
              {label}
              {!!count && <b>{count}</b>}
            </button>
          ))}
        </nav>
        <main key={tab}>
          {tab === "Resources" && (
            <>
              <p className="ai-hint">
                {t(
                  "Tài nguyên dùng chung cho các dự án. Nhấn trạng thái kết nối để thử mất mạng, hoặc chỉnh hạn mức bằng nút bên phải.",
                  "Resources are shared across projects. Click a connection status to simulate an outage or use the controls on the right to edit quota.",
                )}
              </p>
              <ResourcePanel fleet={ai.fleet} change={ai.change} />
            </>
          )}
          {tab === "Orchestration" && <PolicyPanel s={s} />}
          {tab === "Sessions" && (
            <SessionPanel s={s} brief={brief} setBrief={setBrief} agent={agent} setAgent={setAgent} />
          )}
          {tab === "Context" && (
            <>
              <ContextLab s={s} items={items} change={ai.setItems} />
              <p className="ai-hint">
                {t(
                  "Bản chụp được dùng một lần cho lượt gửi có điều phối tiếp theo hoặc khi bàn giao. Khi gửi từ ô chat, các nguồn gắn trong ô vẫn đi kèm.",
                  "Snapshots go once with the next routed composer message or handoff. Sending from chat also includes the sources in the composer.",
                )}
              </p>
            </>
          )}
          {tab === "Plugins" && (
            <>
              <PluginLab
                s={s}
                onContext={items.length < 5 ? (item) => ai.setItems([...items, item]) : undefined}
              />
              {items.length >= 5 && (
                <p className="ai-hint">
                  {t(
                    "Đã chọn đủ 5 bản chụp. Bỏ bớt trong Ngữ cảnh để thêm nguồn mới.",
                    "All five slots are full. Remove a snapshot in Context to add another.",
                  )}
                </p>
              )}
            </>
          )}
          {tab === "Usage" && <Usage s={s} />}
        </main>
        <footer role="status">
          {ai.unsaved || s.chats.memoryOnly
            ? tr("Unsaved")
            : policy.enabled
              ? t(
                  "Áp dụng cho việc mới trong dự án này. Đổi tài khoản hoặc nhà cung cấp cần được duyệt.",
                  "New tasks in this project only. Switching account or provider requires approval.",
                )
              : t(
                  "Đang chọn mô hình thủ công. Bật điều phối để thử với việc mới trong dự án này.",
                  "Manual model selection. Turn on routing to try it for new tasks in this project.",
                )}
        </footer>
      </div>
    </dialog>
  )
}

function Usage({ s }: Props) {
  const attempts = new Map<string, Attempt>()
  const { fleet } = s.ai
  const jobs = s.jobs.filter((j) => j.work.route?.projectId === s.record.id)
  for (const { work } of jobs) work.route!.attempts.forEach((a, i) => attempts.set(work.id + "/" + i, a))
  const rows = [...attempts.values()]
  const tokens = rows.reduce((n, a) => n + a.tokens, 0)
  const cost = rows.reduce((n, a) => n + a.cost, 0)
  const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory
  return (
    <section className="ai-usage">
      <strong>
        {projectLabel(s.project)} · {t("Lịch sử điều phối", "Routing history")}
      </strong>
      <div className="ai-totals">
        {[
          [number(tokens), t("Token ước tính", "Estimated tokens")],
          [number(cost), t("Điểm mô phỏng", "Demo credits")],
          [jobs.filter((j) => j.work.phase === "running").length, t("Đang chạy", "Running")],
          [
            jobs.filter((j) => j.work.phase === "queued" || j.work.phase === "paused").length,
            t("Đang chờ", "Waiting"),
          ],
        ].map(([value, label]) => (
          <div key={label}>
            <strong>{value}</strong>
            <small>{label}</small>
          </div>
        ))}
      </div>
      <p className="ai-hint">
        {t(
          "Tính theo lịch sử còn lưu, kể cả lần thử lại. Ước tính mỗi 4 ký tự là 1 token, cộng 160 token dự phòng mỗi lượt. Hạn mức còn lại dùng chung toàn ứng dụng.",
          "Based on saved history including retries. One token per four characters plus 160 reserved per attempt. Remaining quotas are app-wide.",
        )}
      </p>
      {fleet.resources.map((r) => {
        const uses = rows.filter((a) => a.id === r.id)
        const remaining = fleet.pools[poolKey(r)].remaining
        return (
          <div key={r.id} className="ai-line">
            <span>
              {r.model}
              <small>
                {r.provider} · {r.account} · {r.connection}
              </small>
            </span>
            <span>
              {uses.length} {t("lượt", "attempts")} · {number(uses.reduce((n, a) => n + a.tokens, 0))} token
              <small>
                {t("Còn lại", "Left")} · {remaining === null ? t("Chưa rõ", "Unknown") : number(remaining)}
              </small>
            </span>
          </div>
        )
      })}
      <p className="ai-hint">
        {t("Trình duyệt", "Browser")} · {navigator.hardwareConcurrency} {t("luồng logic", "logical threads")}
        {memory && " · JS heap ≈ " + number(Math.round(memory.usedJSHeapSize / 1048576)) + " MiB"} ·{" "}
        {t("Không đo được tải CPU của ứng dụng.", "App CPU usage unavailable.")}
      </p>
    </section>
  )
}
