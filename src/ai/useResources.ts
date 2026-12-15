import { useEffectEvent, useLayoutEffect, useState } from "react"
import type { Turn, useChatSessions } from "../chat/sessions"
import { projectPrefix, type Project } from "../projectModel"
import { useStored, read } from "../storage"
import {
  defaultPolicy,
  dispatch,
  managed,
  poolKey,
  reconcile,
  sampleFleet,
  type Fleet,
  type PacketItem,
  type Policy,
  type Route,
} from "./routing"

export type Section = "Resources" | "Orchestration" | "Sessions" | "Context" | "Plugins" | "Usage"
const policyKey = (project: Project) => projectPrefix(project) + "ai.policy.v1"
export function useResources(chats: ReturnType<typeof useChatSessions>, project: Project) {
  const [initial] = useState(sampleFleet)
  const [fleet, saveFleet, fleetError] = useStored<Fleet>("aster.ai.fleet.v1", initial)
  const [policy, configure, policyError] = useStored<Policy>(policyKey(project), defaultPolicy)
  const [items, setItems, contextError] = useStored<PacketItem[]>(
    projectPrefix(project) + "ai.context." + chats.activeId,
    [],
  )
  const [view, show] = useState<{ tab: Section; index?: number }>()
  function open(tab: Section = "Resources", index?: number) {
    document.querySelector<HTMLElement>(":popover-open")?.hidePopover()
    show({ tab, index })
  }
  const { sessions, replaceAll } = chats
  function settle(current: Fleet, invalidated?: Set<string>) {
    const next = reconcile(sessions, current, Date.now(), invalidated)
    if (next.fleet !== fleet) saveFleet(next.fleet)
    if (next.sessions !== sessions) replaceAll(next.sessions)
  }
  // Runs after queue promotion, resume and reload. Active attempts are idempotent.
  const sync = useEffectEvent(() => settle(fleet))
  useLayoutEffect(() => {
    if (
      sessions.some((s) =>
        s.turns.some((t) => t.work?.route && (t.work.phase === "running" || t.work.route.wait)),
      )
    )
      sync()
  }, [sessions, fleet])
  function change(next: Fleet) {
    // Manual outage simulation applies to every connection in the affected pool.
    const affected = next.resources.filter((r) => {
      const key = poolKey(r)
      const pool = next.pools[key]
      return pool !== fleet.pools[key] && !pool.remaining
    })
    settle(next, new Set(affected.map((r) => r.id)))
  }
  function prepare(t: Turn, target = project, from?: number, parent?: Route) {
    const rule = target.id === project.id ? policy : read<Policy>(policyKey(target), defaultPolicy)
    return managed(t, target.id, rule, fleet, from, parent)
  }
  function approve(index: number, id: string) {
    const t = chats.turns[index]
    if (!t?.work?.route?.wait || t.work.route.projectId !== project.id) return
    const next = dispatch(t, fleet, Date.now(), id)
    if (next.fleet === fleet) return
    saveFleet(next.fleet)
    chats.patch(chats.activeId, { turns: chats.turns.map((old, i) => (i === index ? next.turn : old)) })
  }
  return {
    fleet,
    change,
    policy,
    configure,
    items,
    setItems,
    prepare,
    view,
    open,
    close: () => show(undefined),
    approve,
    unsaved: fleetError || policyError || contextError,
  }
}
