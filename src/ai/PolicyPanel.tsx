import { useState } from "react"
import { ArrowDown, ArrowUp, CirclePause, Route, ShieldQuestion } from "lucide-react"
import type { Studio } from "../useStudio"
import {
  choices,
  destination,
  estimatedTokens,
  need,
  scopeKey,
  skills,
  type Policy,
  type Skill,
} from "./routing"
import { account, blockedLabels, t, number } from "./labels"
import "./policyPanel.css"

export default function PolicyPanel({ s }: { s: Studio }) {
  const { fleet, policy, configure, items } = s.ai
  const [pending, setPending] = useState<string>()
  const [skill, setSkill] = useState(() => need(s.options))
  const [sample, setSample] = useState("")
  const home = fleet.resources.find((r) => r.id === policy.home)
  const candidate = fleet.resources.find((r) => r.id === pending)
  const selected = (s.automatic ? [s.automatic] : s.sources).filter(
    (_, i) => !s.state.excluded.includes("draft" + i),
  )
  const estimate = estimatedTokens([...selected, ...items])
  const tokens = Number(sample) || estimate
  const { all, best } = choices(
    fleet,
    { policy, scope: home ? scopeKey(home) : "", skill, attempts: [] },
    tokens,
  )

  const labels: Record<Skill, string> = {
    Code: t("Lập trình", "Code"),
    Research: t("Nghiên cứu", "Research"),
    Reasoning: t("Suy luận", "Reasoning"),
    Fast: t("Phản hồi nhanh", "Fast"),
  }
  const blocked = blockedLabels()
  const Icon = !best ? CirclePause : best.same ? Route : ShieldQuestion

  function update(next: Partial<Policy>) {
    configure({ ...policy, ...next })
  }
  function move(index: number, delta: number) {
    const order = all.map((x) => x.resource.id)
    const [id] = order.splice(index, 1)
    order.splice(index + delta, 0, id)
    update({ order })
  }
  function choose(id: string) {
    const resource = fleet.resources.find((r) => r.id === id)!
    if (!home || scopeKey(resource) !== scopeKey(home)) setPending(id)
    else {
      setPending(undefined)
      update({ home: id })
    }
  }
  return (
    <section className="ai-policy">
      <div className="ap-grid">
        <div className="ap-controls">
          <strong>{t("Quy tắc cho nhiệm vụ mới", "New task rules")}</strong>
          <label>
            {t("Kết nối gốc", "Home connection")}
            <select value={candidate?.id ?? home?.id ?? ""} onChange={(e) => choose(e.target.value)}>
              {!home && (
                <option value="" disabled>
                  {account()}
                </option>
              )}
              {fleet.resources.map((r) => (
                <option key={r.id} value={r.id}>
                  {destination(r)}
                </option>
              ))}
            </select>
          </label>
          {candidate && (
            <div className="ap-confirm">
              {t("Cho phép tự điều phối trong tài khoản ", "Allow automatic routing within ")}
              <b>{account(candidate)}</b>?
              <div>
                <button onClick={() => setPending(undefined)}>{t("Hủy", "Cancel")}</button>
                <button
                  onClick={() => {
                    update({ home: candidate.id })
                    setPending(undefined)
                  }}
                >
                  {t("Cho phép", "Allow")}
                </button>
              </div>
            </div>
          )}
          <div>
            <label className="ap-toggle">
              <input
                type="checkbox"
                checked={policy.fallback}
                onChange={(e) => update({ fallback: e.target.checked })}
              />
              {t("Cho phép kết nối thay thế", "Allow fallback connections")}
            </label>
            <p>
              {policy.fallback
                ? t(
                    `Ưu tiên các kết nối của ${account(home)}. Aster sẽ hỏi trước khi đổi tài khoản hoặc nhà cung cấp.`,
                    `Prefer connections in ${account(home)}. Aster asks before changing accounts or providers.`,
                  )
                : t(
                    "Chỉ dùng kết nối gốc. Nếu kết nối này không khả dụng, nhiệm vụ sẽ tạm dừng.",
                    "Use the home connection only. If it is unavailable, the task pauses.",
                  )}
            </p>
          </div>
          <label>
            {t("Ưu tiên theo", "Rank by")}
            <select
              disabled={!policy.fallback}
              value={policy.sort}
              onChange={(e) => update({ sort: e.target.value as Policy["sort"] })}
            >
              <option value="skill">{t("Năng lực phù hợp", "Best capability match")}</option>
              <option value="cost">{t("Chi phí thấp nhất", "Lowest cost")}</option>
              <option value="priority">{t("Thứ tự trong danh sách", "List order")}</option>
            </select>
          </label>
          <div>
            <label>
              {t("Ngân sách mỗi nhiệm vụ (điểm)", "Task budget (credits)")}
              <input
                type="number"
                min="0"
                step="any"
                defaultValue={policy.budget}
                required
                onChange={(e) => {
                  if (e.target.validity.valid) update({ budget: e.target.valueAsNumber })
                }}
                onBlur={(e) => {
                  e.target.value = String(policy.budget)
                }}
              />
            </label>
            <p>
              {t(
                "Tính cả lần thử lại. Đặt 0 để chỉ dùng mô hình miễn phí.",
                "Includes retries. Set to 0 for free models only.",
              )}
            </p>
          </div>
        </div>
        <div className="ap-test">
          <div className="ap-title">
            <strong>{t("Mô phỏng điều phối", "Routing preview")}</strong>
            <small>{t("Không trừ hạn mức", "No quota used")}</small>
          </div>
          <div className="ap-title">
            <select
              aria-label={t("Năng lực cần thử", "Sample capability")}
              value={skill}
              onChange={(e) => setSkill(e.target.value as Skill)}
            >
              {skills.map((x) => (
                <option key={x} value={x}>
                  {labels[x]}
                </option>
              ))}
            </select>
            <select
              aria-label={t("Số token mô phỏng", "Sample tokens")}
              value={sample}
              onChange={(e) => setSample(e.target.value)}
            >
              <option value="">
                {t("Ngữ cảnh", "Context")} ≈ {number(estimate)} {t("token", "tokens")}
              </option>
              {[1000, 4000, 16000, 64000].map((n) => (
                <option key={n} value={n}>
                  {number(n)} {t("token", "tokens")}
                </option>
              ))}
            </select>
          </div>
          <div className="ap-result" role="status">
            <Icon size={17} />
            <div>
              {!best ? (
                t("Tạm dừng · Không có kết nối phù hợp", "Paused · No eligible connection")
              ) : (
                <>
                  <b>{best.same ? t("Tự động", "Automatic") : t("Cần xác nhận", "Approval required")}</b>
                  {" · "}
                  {destination(best.resource)}
                </>
              )}
            </div>
          </div>
          <ol aria-label={t("Thứ tự ưu tiên", "Priority order")}>
            {all.map(({ resource, cost, problem, same, matches }, i) => (
              <li key={resource.id} data-best={resource === best?.resource}>
                <span>{i + 1}</span>
                <div className="ap-identity" title={destination(resource)}>
                  <b>{resource.model}</b>
                  <small>
                    {account(resource)} · {resource.connection}
                  </small>
                </div>
                <div className="ap-status">
                  {number(cost)} {t("điểm", "credits")}
                  <small>
                    {problem
                      ? blocked[problem]
                      : !same
                        ? t("Cần xác nhận", "Approval required")
                        : matches
                          ? t("Đúng năng lực", "Skill match")
                          : t("Khác năng lực", "Other skills")}
                  </small>
                </div>
                <div className="ap-move">
                  {[-1, 1].map((delta) => {
                    const label =
                      delta < 0 ? t("Ưu tiên cao hơn", "Move up") : t("Ưu tiên thấp hơn", "Move down")
                    const Arrow = delta < 0 ? ArrowUp : ArrowDown
                    return (
                      <button
                        key={delta}
                        title={label}
                        aria-label={label + " · " + destination(resource)}
                        disabled={!policy.fallback || !all[i + delta]}
                        onClick={() => move(i, delta)}
                      >
                        <Arrow size={14} />
                      </button>
                    )
                  })}
                </div>
              </li>
            ))}
          </ol>
          <p>
            {t(
              "Khi cùng mức ưu tiên, Aster chọn kết nối đứng trước trong danh sách.",
              "List order breaks ties between equally ranked connections.",
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
