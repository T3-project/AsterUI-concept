// Deterministic simulator. All accounts, prices and token pools are local fixtures.
import type { Turn } from "../chat/sessions"
import type { Options } from "../work"

export const skills = ["Code", "Research", "Reasoning", "Fast"] as const
export type Skill = (typeof skills)[number]
export type Resource = {
  id: string
  provider: string
  account: string
  connection: string
  model: string
  skills: Skill[]
  price: number
  enabled: boolean
  online: boolean
  pool: string
}
export type Fleet = {
  resources: Resource[]
  pools: Record<string, { remaining: number | null; total: number }>
}
export const scopeKey = (r: Resource) => JSON.stringify([r.provider, r.account])
export const poolKey = (r: Resource) => JSON.stringify([r.provider, r.account, r.pool])
export const destination = (r: Resource) => [r.provider, r.account, r.connection, r.model].join(" · ")

export function sampleFleet(): Fleet {
  const resources: Resource[] = [
    {
      id: "g1",
      provider: "Google",
      account: "Studio",
      connection: "OAuth",
      model: "Gemini 4 Hydrogen",
      pool: "Pro",
      skills: ["Code", "Reasoning", "Research"],
      price: 2,
      enabled: true,
      online: true,
    },
    {
      id: "g2",
      provider: "Google",
      account: "Studio",
      connection: "API",
      model: "Gemini Flash",
      pool: "Flash",
      skills: ["Fast", "Research"],
      price: 0.4,
      enabled: true,
      online: true,
    },
    {
      id: "g3",
      provider: "Google",
      account: "Lab",
      connection: "OAuth",
      model: "Gemini 4 Hydrogen",
      pool: "Pro",
      skills: ["Research", "Reasoning"],
      price: 2,
      enabled: true,
      online: true,
    },
    {
      id: "o1",
      provider: "OpenAI",
      account: "Team",
      connection: "API",
      model: "GPT",
      pool: "Team",
      skills: ["Code", "Reasoning"],
      price: 3,
      enabled: true,
      online: true,
    },
    {
      id: "a1",
      provider: "Anthropic",
      account: "Studio",
      connection: "API",
      model: "Claude",
      pool: "Team",
      skills: ["Code", "Research"],
      price: 2.5,
      enabled: true,
      online: true,
    },
    {
      id: "q1",
      provider: "Local",
      account: "Device",
      connection: "Local",
      model: "Qwen",
      pool: "Device",
      skills: ["Fast", "Code"],
      price: 0,
      enabled: true,
      online: true,
    },
  ]
  const pools: Fleet["pools"] = {}
  const initial = [30000, 17000, 42000, 9000, 36000, 64000]
  resources.forEach((r, i) => {
    pools[poolKey(r)] = { remaining: initial[i], total: i === 5 ? 64000 : 50000 }
  })
  return { resources, pools }
}
export type Policy = {
  home: string
  enabled: boolean
  order: string[]
  budget: number
  fallback: boolean
  sort: "skill" | "priority" | "cost"
}
export const defaultPolicy: Policy = {
  home: "g1",
  enabled: false,
  order: ["g1", "g2", "g3", "o1", "a1", "q1"],
  budget: 12,
  fallback: true,
  sort: "skill",
}
export function ordered(fleet: Fleet, p: Policy) {
  const byId = new Map(fleet.resources.map((r) => [r.id, r]))
  return [...new Set([...p.order, ...byId.keys()])].flatMap((id) => byId.get(id) ?? [])
}
export function need(o: Options): Skill {
  if (o.agent === "Research Agent") return "Research"
  if (o.mode === "Edit" || o.agent === "Coding Agent") return "Code"
  if (o.mode === "Plan" || o.effort === "High" || o.agent === "Planning Agent" || o.agent === "Review Agent")
    return "Reasoning"
  return "Fast"
}
export type PacketItem = { name: string; text: string }
export type Attempt = {
  id: string
  to: string
  scope: string
  tokens: number
  cost: number
  at: number
  reason: "initial" | "fallback" | "approved"
  matches: boolean
}
export type Route = {
  projectId: string
  scope: string
  scopeLabel: string
  skill: Skill
  priority: number
  policy: Policy
  attempts: Attempt[]
  active?: string
  wait?: "approval" | "blocked"
  from?: number
  chain: string
}
export function managed(
  turn: Turn,
  projectId: string,
  policy: Policy,
  fleet: Fleet,
  from?: number,
  parent?: Route,
): Turn {
  if (!policy.enabled || !turn.work || !turn.prompt.options) return turn
  const home = fleet.resources.find((r) => r.id === policy.home)
  const route: Route = {
    projectId,
    // A missing home grants no other account automatic access.
    scope: home ? scopeKey(home) : "",
    scopeLabel: home ? home.provider + " · " + home.account : "—",
    policy,
    attempts: [],
    priority: 0,
    skill: need(turn.prompt.options),
    from,
    chain: parent?.chain ?? turn.work.id,
  }
  return { ...turn, work: { ...turn.work, route } }
}

// Only the visible prompt, its selected snapshots and steer notes make up the
// simulated payload. Never copy workspace snapshots, the entire chat or credentials.
export function packet(turn: Turn): PacketItem[] {
  const { text, attachment, sources } = turn.prompt
  return [
    { name: "Prompt", text },
    { name: "Attachment", text: attachment },
    ...(sources ?? []).map(({ name, text }) => ({ name, text })),
    ...(turn.work?.steering ?? []).map((text) => ({ name: "Steer", text })),
  ].filter((x) => x.text)
}
export const estimatedTokens = (items: PacketItem[]) =>
  160 + items.reduce((n, x) => n + Math.ceil(x.text.length / 4), 0)
export const spent = (r: Pick<Route, "attempts">) => r.attempts.reduce((n, x) => n + x.cost, 0)
export function choices(
  fleet: Fleet,
  route: Pick<Route, "policy" | "scope" | "skill" | "attempts">,
  tokens: number,
) {
  const { policy, scope, skill } = route
  const budget = Math.round((policy.budget - spent(route)) * 10000) / 10000
  const all = ordered(fleet, policy).map((resource) => {
    const remaining = fleet.pools[poolKey(resource)]?.remaining
    const same = scopeKey(resource) === scope
    const matches = resource.skills.includes(skill)
    const cost = Math.ceil(tokens * resource.price * 10) / 10000
    const problem = !resource.enabled
      ? "disabled"
      : !resource.online
        ? "offline"
        : remaining == null
          ? "unknown"
          : remaining < tokens
            ? "quota"
            : cost > budget
              ? "budget"
              : !policy.fallback && resource.id !== policy.home
                ? "fallback"
                : undefined
    return { resource, same, matches, cost, problem }
  })
  // Never cross a trust boundary for a lower price or a better skill match.
  const ranked = all
    .filter((x) => !x.problem)
    .sort(
      (a, b) =>
        Number(b.same) - Number(a.same) ||
        (policy.sort === "cost"
          ? a.cost - b.cost
          : policy.sort === "skill"
            ? Number(b.matches) - Number(a.matches)
            : 0),
    )
  return { all, best: ranked[0] as (typeof ranked)[number] | undefined }
}

// Charge once per simulated dispatch. A pre-paid attempt may finish even when it
// used the last token. Retry costs accumulate against this task's original budget.
export function dispatch(turn: Turn, fleet: Fleet, now: number, approval?: string) {
  const work = turn.work
  const route = work?.route
  const unchanged = { turn, fleet }
  if (!work || !route || !(work.phase === "running" || (work.phase === "paused" && route.wait)))
    return unchanged
  const active = fleet.resources.find((r) => r.id === route.active)
  if (active?.online && active.enabled) return unchanged
  const tokens = estimatedTokens(packet(turn))
  const { best } = choices(fleet, route, tokens)
  if (!best || (!best.same && approval !== best.resource.id)) {
    const wait = best ? "approval" : "blocked"
    if (route.wait === wait) return unchanged
    const paused: Turn = {
      ...turn,
      work: { ...work, phase: "paused", route: { ...route, active: undefined, wait } },
    }
    return { turn: paused, fleet }
  }
  const { resource: r, cost, matches } = best
  const key = poolKey(r)
  const pool = fleet.pools[key]
  const updated = {
    ...fleet,
    pools: { ...fleet.pools, [key]: { ...pool, remaining: pool.remaining! - tokens } },
  }
  const attempt: Attempt = {
    id: r.id,
    scope: scopeKey(r),
    to: destination(r),
    tokens,
    cost,
    at: now,
    matches,
    reason: !best.same ? "approved" : route.attempts.length ? "fallback" : "initial",
  }
  const next: Turn = {
    ...turn,
    prompt: { ...turn.prompt, options: { ...turn.prompt.options!, model: r.model } },
    work: {
      ...work,
      phase: "running",
      due: now + (turn.prompt.options?.effort === "Low" ? 3500 : 8500),
      route: {
        ...route,
        active: r.id,
        scope: attempt.scope,
        scopeLabel: r.provider + " · " + r.account,
        wait: undefined,
        attempts: [...route.attempts, attempt],
      },
    },
  }
  return { turn: next, fleet: updated }
}

// One shared balance per pool. Use the previous dispatch's result in the same
// sweep so concurrent conversations cannot both claim the same last tokens.
export function reconcile<T extends { id: string; turns: Turn[] }>(
  sessions: T[],
  fleet: Fleet,
  now: number,
  invalidated = new Set<string>(),
) {
  let next = fleet
  let changed = false
  const result = sessions.map((session) => {
    let touched = false
    const turns = session.turns.map((t) => {
      const w = t.work
      if (!w?.route || (w.phase !== "running" && w.phase !== "paused")) return t
      const retry = w.route.active && invalidated.has(w.route.active)
      const source = retry ? { ...t, work: { ...w, route: { ...w.route, active: undefined } } } : t
      // A manual pause stays paused, but must not retain an invalid reservation.
      if (w.phase === "paused" && !w.route.wait) {
        if (retry) touched = changed = true
        return source
      }
      const outcome = dispatch(source, next, now)
      next = outcome.fleet
      if (outcome.turn !== t) touched = changed = true
      return outcome.turn
    })
    return touched ? { ...session, turns } : session
  })
  return { sessions: changed ? result : sessions, fleet: next }
}
