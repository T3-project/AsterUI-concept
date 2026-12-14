import { useId } from "react"
import { Bot, CodeXml, GitPullRequest, ListChecks, Telescope, X } from "lucide-react"
import { agents } from "./agents"
import type { useNotifications } from "./useNotifications"
import "./sidebar-panel.css"

const icons = { coding: CodeXml, review: GitPullRequest, plan: ListChecks, research: Telescope }

export default function AgentPanel({ notifications }: { notifications: ReturnType<typeof useNotifications> }) {
  const id = useId()
  const { items, unread } = notifications
  return <>
    <button type="button" className="sidebar-item sidebar-panel-trigger agents-trigger" popoverTarget={id} aria-haspopup="dialog">
      <Bot />
      <span>Agents</span>
      {unread > 0 && (
        <span className="sidebar-badge" aria-label={`${unread} thông báo mới`}>
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </button>
    <section id={id} className="sidebar-panel agents-panel" popover="auto" role="dialog" aria-label="Agents">
      <header>
        <strong>Agents</strong>
        <span>{agents.length}</span>
        <button type="button" aria-label="Close agents" popoverTarget={id} popoverTargetAction="hide">
          <X size={15} />
        </button>
      </header>
      <ul>
        {agents.map(agent => {
          const Icon = icons[agent.id]
          const notice = items.find(item => item.id === agent.id && !item.read)
          return (
            <li key={agent.id}>
              <span className="panel-icon">
                <Icon size={17} />
                {notice && <span className="agent-unread" role="img" aria-label={`Unread: ${notice.title}`}
                  title={notice.detail} />}
              </span>
              <div>
                <strong>{agent.name}</strong>
                <small>{agent.activity}</small>
              </div>
              <span className="agent-status" data-status={agent.status}>{agent.status}</span>
            </li>
          )
        })}
      </ul>
    </section>
  </>
}
