import { useLayoutEffect, useRef } from "react"
import { CircleCheck, Network, PanelRightOpen } from "lucide-react"
import { locale, tr } from "../i18n"
import type { Studio } from "../useStudio"
import { agents } from "../agents"
import { busy } from "../work"
import { choices, destination, estimatedTokens, packet, spent, type Attempt } from "./routing"
import { blockedLabels, account, t, number } from "./labels"

export default function SessionPanel({
  s,
  brief,
  setBrief,
  agent,
  setAgent,
}: {
  s: Studio
  brief: string
  setBrief: (v: string) => void
  agent: string
  setAgent: (v: string) => void
}) {
  const { ai, turns } = s
  const list = s.jobs.filter((j) => j.session.id === s.id)
  const job =
    list.find((j) => j.index === ai.view?.index) ?? list.find((j) => j.work.route?.wait) ?? list.at(-1)
  const selectedRow = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const row = selectedRow.current
    if (!row) return
    row.scrollIntoView({ block: "nearest", inline: "nearest" })
    const main = row.closest("main")
    if (main) main.scrollTop = 0
  }, [job?.index])
  if (!job)
    return (
      <div className="ai-empty">
        <Network size={25} />
        <strong>{t("Chưa có công việc", "No tasks yet")}</strong>
        <span>
          {t(
            "Gửi tin nhắn để bắt đầu. Mỗi lượt giao việc sẽ xuất hiện ở đây.",
            "Send a message to begin. Each new task will appear here.",
          )}
        </span>
        <button
          onClick={() => {
            ai.close()
            s.reveal()
            requestAnimationFrame(() => s.composer.current?.focus())
          }}
        >
          {t("Về hội thoại", "View in chat")}
        </button>
      </div>
    )
  const { turn, work, index } = job
  const route = work.route
  const wait = route?.wait
  const input = packet(turn)
  const tokens = estimatedTokens(input)
  const preview = wait && route ? choices(ai.fleet, route, tokens) : undefined
  const best = preview?.best
  const labels = blockedLabels()
  const reasons = [
    ...new Set(
      preview?.all.flatMap((candidate) =>
        candidate.same && candidate.problem ? [labels[candidate.problem]] : [],
      ),
    ),
  ]
  const queue = list
    .filter((j) => j.work.phase === "queued")
    .sort((a, b) => (b.work.route?.priority ?? 0) - (a.work.route?.priority ?? 0))
  const open = (i: number) => {
    if (i !== index) setBrief("")
    ai.open("Sessions", i)
  }
  const jump = () => {
    ai.close()
    s.reveal(index)
  }
  const stop = () => s.patch(index, { phase: "stopped" })
  const home = ai.fleet.resources.find((r) => r.id === ai.policy.home)
  return (
    <div className="ai-session">
      <aside>
        <strong title={s.chats.active?.title}>{s.chats.active?.title}</strong>
        {list.map((j) => (
          <button
            ref={j.index === index ? selectedRow : undefined}
            key={j.index}
            data-selected={j.index === index}
            onClick={() => open(j.index)}
          >
            <span>
              #{j.index + 1} · {tr(j.agent)}
            </span>
            <span>{j.turn.prompt.text || j.turn.prompt.attachment}</span>
            <small>
              {j.work.route?.wait
                ? tr(j.work.route.wait === "approval" ? "Review destination" : "Check resources")
                : tr(j.work.phase)}
              {j.work.phase === "queued" && " · " + (queue.indexOf(j) + 1) + "/" + queue.length}
            </small>
          </button>
        ))}
      </aside>
      <section key={index}>
        <div className="ai-line">
          <strong>
            #{index + 1} · {tr(job.agent)} · {tr(work.phase)}
          </strong>
          <button onClick={jump}>
            <PanelRightOpen size={14} />
            {t("Về hội thoại", "View in chat")}
          </button>
        </div>
        {route?.from !== undefined && (
          <button onClick={() => open(route.from!)}>
            {t("Bàn giao từ", "Handoff from")} #{route.from + 1} ·{" "}
            {tr(turns[route.from]?.prompt.options?.agent ?? "Aster")}
          </button>
        )}
        {list
          .filter((j) => j.work.route?.from === index)
          .map((j) => (
            <button key={j.index} onClick={() => open(j.index)}>
              {t("Đã bàn giao cho", "Passed to")} #{j.index + 1} · {tr(j.agent)}
            </button>
          ))}
        <p className="ai-brief">{turn.prompt.text || turn.prompt.attachment}</p>
        {!wait && work.phase !== "stopped" && (
          <div className="ai-line">
            <small>
              {t("Tiến độ", "Progress")} · {work.steps.filter((step) => step.done).length}/{work.steps.length}{" "}
              {t("bước", "steps")}
            </small>
            <button
              onClick={() => {
                ai.close()
                s.open("Tasks", index)
              }}
            >
              {tr("Tasks")}
            </button>
          </div>
        )}
        {route && (
          <>
            {route.attempts.map((a, i) => (
              <Trace key={i} entry={a} />
            ))}
            <small>
              {t("Ngân sách đã dùng", "Budget used")} · {number(spent(route))} / {number(route.policy.budget)}{" "}
              {t("điểm", "credits")}
            </small>
            {wait && (
              <div className="ai-decision" role="status">
                <strong>
                  {wait === "approval"
                    ? tr("Review destination")
                    : t("Không có tài nguyên đủ điều kiện", "No eligible resources")}
                </strong>
                <p>
                  {route.scopeLabel} · {t("Chưa chuyển ngữ cảnh.", "Context has not been transferred.")}{" "}
                  {reasons.join(" · ")}
                </p>
                {best && (
                  <>
                    <strong>→ {destination(best.resource)}</strong>
                    <small>
                      ≈ {number(tokens)} token · {number(best.cost)} {t("điểm", "credits")}
                    </small>
                  </>
                )}
                <small>{input.map((item) => tr(item.name)).join(" · ")}</small>
              </div>
            )}
            {wait && (
              <div className="ai-line">
                {wait === "approval" && best && !best.same && (
                  <button className="ai-primary" onClick={() => ai.approve(index, best.resource.id)}>
                    {t("Duyệt cho việc này", "Approve for this task")}
                  </button>
                )}
                <button onClick={stop}>{tr(wait === "approval" ? "Decline" : "Stop")}</button>
                <button onClick={() => ai.open("Resources", index)}>{tr("AI Resources")}</button>
                {JSON.stringify(ai.policy) !== JSON.stringify(route.policy) && ai.policy.enabled && (
                  <button onClick={() => s.patch(index, { route: { ...route, policy: ai.policy } })}>
                    {t(
                      "Thử lại với quy tắc mới, giữ phạm vi cũ",
                      "Retry with new rules, keep original scope",
                    )}
                  </button>
                )}
              </div>
            )}
            <details open={!!wait}>
              <summary>
                {t("Dữ liệu đi kèm", "Payload")} · {input.length} · ≈ {number(tokens)} token
              </summary>
              {input.map((item, i) => (
                <div key={i}>
                  <small>{tr(item.name)}</small>
                  <pre>{item.text}</pre>
                </div>
              ))}
            </details>
            {work.phase === "queued" && (
              <label>
                {t("Ưu tiên", "Priority")}
                <select
                  value={route.priority}
                  onChange={(e) => s.patch(index, { route: { ...route, priority: Number(e.target.value) } })}
                >
                  <option value="1">{tr("High")}</option>
                  <option value="0">{tr("Medium")}</option>
                  <option value="-1">{tr("Low")}</option>
                </select>
              </label>
            )}
          </>
        )}
        {busy(turn) && !wait && (
          <div className="ai-line">
            {work.phase !== "queued" && (
              <button
                onClick={() =>
                  s.patch(index, {
                    phase: work.phase === "running" ? "paused" : "running",
                    due: Date.now() + 4000,
                  })
                }
              >
                {tr(work.phase === "running" ? "Pause" : "Resume")}
              </button>
            )}
            <button onClick={stop}>{tr("Stop")}</button>
          </div>
        )}
        {work.phase === "review" && (
          <button
            onClick={() => {
              ai.close()
              s.open("Changes", index)
            }}
          >
            {tr("Review")}
          </button>
        )}
        {work.phase === "done" && ai.policy.enabled && (
          <div className="ai-transfer">
            <strong>{t("Bàn giao công việc", "Hand off work")}</strong>
            <small>
              {t(
                "Chỉ chuyển chỉ dẫn và bản chụp đã chọn. Phạm vi tự động",
                "Send only the brief and selected snapshots. Automatic scope",
              )}{" "}
              · {account(home)}
            </small>
            <div className="ai-line">
              <select
                aria-label={t("Tác nhân tiếp nhận", "Receiving agent")}
                value={agent}
                onChange={(e) => setAgent(e.target.value)}
              >
                {agents.map((a) => (
                  <option key={a.id} value={a.name}>
                    {tr(a.name)}
                  </option>
                ))}
              </select>
              <button onClick={() => ai.open("Context", index)}>
                {tr("Context")} · {ai.items.length}
              </button>
            </div>
            <textarea
              aria-label={t("Chỉ dẫn bàn giao", "Handoff brief")}
              rows={3}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder={t("Quyết định của bạn và việc cần làm tiếp…", "Your decision and next steps…")}
            />
            <button
              className="ai-primary"
              disabled={!brief.trim()}
              onClick={() => {
                s.handoff(index, agent, brief)
                setBrief("")
              }}
            >
              {t("Bàn giao", "Hand off")}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

function Trace({ entry: a }: { entry: Attempt }) {
  const reason =
    a.reason === "approved"
      ? t("Đã duyệt", "Approved")
      : a.reason === "fallback"
        ? t("Tự chuyển", "Fallback")
        : t("Đã giao", "Assigned")
  return (
    <div className="ai-trace">
      <CircleCheck size={15} />
      <div>
        {a.to}
        <small>
          {new Date(a.at).toLocaleTimeString(locale())} · {reason} ·{" "}
          {a.matches ? t("Khớp năng lực", "Skill match") : t("Năng lực thay thế", "Alternate skill")} ·{" "}
          {number(a.tokens)} token · {number(a.cost)} {t("điểm", "credits")}
        </small>
      </div>
    </div>
  )
}
