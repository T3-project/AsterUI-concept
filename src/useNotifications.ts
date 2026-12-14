import { useState } from "react"
import type {Activity} from "./work"
import { agents } from "./agents"

const key = "aster.notifications.read.v1"
const samples = agents.flatMap(({ id, notification }) =>
  notification ? [{ id, ...notification }] : [],
)

export function useNotifications(jobs:Activity[]) {
  const [read, setRead] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "[]")
      if (Array.isArray(saved)) return saved
    } catch { /* Storage may be unavailable. */ }
    return []
  })
  const recent=jobs.filter(j=>["done","stopped"].includes(j.work.phase)).slice(-20).map(j=>({
    id:j.session.id+j.work.id+j.work.phase,title:(j.work.automation??j.agent)+" · "+j.work.phase,detail:j.turn.prompt.text
  }))
  const items = [...recent.reverse(),...samples].map(item => ({ ...item, read: read.includes(item.id) }))
  function markRead(id?: string) {
    const next = items.filter(item => item.read || !id || item.id === id).map(item => item.id)
    setRead(next)
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* Keep in memory. */ }
  }
  return { items, unread: items.filter(item => !item.read).length, markRead }
}
