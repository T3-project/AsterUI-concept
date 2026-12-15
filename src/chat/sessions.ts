import { conversations as defaultProject } from "../projectModel.ts"
import type { Work } from "../work"
import { useState, useEffect } from "react"
import type { Prompt } from "../PromptComposer"
import { isReply, type Reply } from "./replies.ts"

export type Turn = { prompt: Prompt; reply: Reply; bookmarked?: boolean; errorResolved?:boolean; work?: Work }
type Branch = { parentId: string; at: number; number: number }
export type Session = { workspaceId?: string; id: string; updatedAt: number; title: string; turns: Turn[]; branch?: Branch; pinned?: boolean; archived?: boolean }

export function sessionsByProject(sessions: Session[], names: string[]) {
  const groups = new Map<string, Session[]>(names.map(name => [name, []]))
  const conversations: Session[] = []
  for (const session of sessions) {
    const project = session.turns[0].prompt.project
    const group = project && groups.get(project)
    if (group) group.push(session)
    else conversations.push(session)
  }
  return { groups, conversations }
}

const prefix = "aster.chat.v1.session."
const activeKey = "aster.chat.v1.active"

function validTurn(turn: Turn) {
  return typeof turn?.prompt?.text === "string" && typeof turn.prompt.attachment === "string"
    && !!(turn.prompt.text.trim() || turn.prompt.attachment) && isReply(turn.reply)
}

export function makeSession(id: string, turns: Turn[], updatedAt = Date.now(), branch?: Branch): Session {
  const { text, attachment } = turns[branch ? branch.at - 1 : 0].prompt
  const title = text.trim().replace(/\s+/g, " ") || attachment
  return { id, title, updatedAt, turns, branch }
}

// A copied transcript is history. It must never start or bill a second live job.
function historicalTurn(turn: Turn): Turn {
  const w = turn.work
  if (!w?.route || !["queued","running","paused"].includes(w.phase)) return turn
  return { ...turn, work: { ...w, phase: "stopped", route: { ...w.route, active: undefined, wait: undefined } } }
}

export function forkSession(parent: Session, index: number, number: number) {
  const at = index + 1
  return makeSession(crypto.randomUUID(), parent.turns.slice(0, at).map(historicalTurn), Date.now(), {
    parentId: parent.id, at, number,
  })
}

// Keep each thread separate so sending a message only rewrites that thread.
export function saveSession(storage: Storage, session: Session, select = true) {
  const { id, ...data } = session
  storage.setItem(prefix + id, JSON.stringify(data))
  if (select) storage.setItem(activeKey, id)
}

export function withoutSession(sessions: Session[], id: string) {
  const parentId = sessions.find(s => s.id === id)?.branch?.parentId
  return sessions.filter(s => s.id !== id).map(s => {
    if (s.branch?.parentId !== id) return s
    return { ...s, branch: parentId ? { ...s.branch, parentId } : undefined }
  })
}

export function readSessions(storage: Storage) {
  const sessions: Session[] = []
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i)
    if (!key?.startsWith(prefix)) continue
    try {
      const { updatedAt, turns, branch, title, pinned, archived, workspaceId } = JSON.parse(storage.getItem(key) ?? "null")
      if (Number.isFinite(updatedAt) && Array.isArray(turns) && turns.length && turns.every(validTurn)) {
        const validBranch = typeof branch?.parentId === "string" && Number.isInteger(branch.number)
          && Number.isInteger(branch.at) && branch.at > 0 && branch.at <= turns.length
        const session = makeSession(key.slice(prefix.length), turns, updatedAt, validBranch ? branch : undefined)
        // Only replace an exact match for the old generated title, preserving custom names.
        const legacyTitle = session.branch && `Fork ${session.branch.number} · ${session.title}`
        if (typeof title === "string" && title.trim() && title !== legacyTitle) session.title = title
        if (typeof workspaceId === "string" && /^[a-f0-9-]{36}$/i.test(workspaceId)) session.workspaceId = workspaceId
        if (pinned) session.pinned = true
        if (archived) session.archived = true
        sessions.push(session)
      }
    } catch {
      // An unreadable session should not hide the other conversations.
    }
  }
  sessions.sort((a, b) => b.updatedAt - a.updatedAt)
  const activeId = storage.getItem(activeKey) ?? sessions[0]?.id ?? crypto.randomUUID()
  return { sessions, activeId }
}

export function moveProjectSessions(sessions: Session[], name: string, project?: string) {
  return sessions.map(session => {
    if (session.turns[0].prompt.project !== name) return session
    const turns = session.turns.map(turn => ({
      ...(!project || project===defaultProject.name ? historicalTurn(turn) : turn),
      prompt: { ...turn.prompt, project },
    }))
    const moved={ ...session, turns }
    if (!project || project===defaultProject.name) delete moved.workspaceId
    return moved
  })
}

export function useChatSessions() {
  const [{ sessions, activeId }, setHistory] = useState(() => {
    try {
      return readSessions(localStorage)
    } catch {
      return { sessions: [] as Session[], activeId: crypto.randomUUID() }
    }
  })
  const [memoryOnly, setMemoryOnly] = useState(false)
  const active = sessions.find(session => session.id === activeId)
  useEffect(()=>{
    try{localStorage.setItem(activeKey,activeId)}catch{ /* in-memory only */ }
  },[activeId])

  function open(id: string) {
    setHistory(old=>({ ...old, activeId: id }))
    try {
      localStorage.setItem(activeKey, id)
    } catch {
      setMemoryOnly(true)
    }
  }

  function commit(session: Session) {
    setHistory({ activeId: session.id, sessions: [session, ...sessions.filter(s => s.id !== session.id)] })
    try {
      saveSession(localStorage, session)
    } catch {
      setMemoryOnly(true)
    }
  }

  function update(turns: Turn[]) {
    commit(active ? { ...active, turns, updatedAt: Date.now() } : makeSession(activeId, turns))
  }

  function replaceAll(next: Session[]) {
    setHistory({ sessions: next, activeId })
    const old = new Set(sessions)
    try { for (const item of next) if (!old.has(item)) saveSession(localStorage,item,false) }
    catch { setMemoryOnly(true) }
  }

  function patch(id: string, data: Partial<Session>) {
    replaceAll(sessions.map(s => s.id === id ? {...s,...data} : s))
  }

  function rename(id: string, title: string) {
    const session = sessions.find(s => s.id === id)
    if (!session || !title.trim()) return
    const renamed = { ...session, title: title.trim() }
    setHistory({ activeId, sessions: sessions.map(s => s.id === id ? renamed : s) })
    try {
      saveSession(localStorage, renamed, false)
    } catch { setMemoryOnly(true) }
  }

  function changeProject(name: string, project?: string) {
    const next = moveProjectSessions(sessions, name, project)
    setHistory({ sessions: next, activeId })
    try {
      next.forEach((session, index) => {
        if (session !== sessions[index]) saveSession(localStorage, session, false)
      })
    } catch { setMemoryOnly(true) }
  }

  function remove(id: string) {
    const workspaceId = sessions.find(s=>s.id===id)?.workspaceId
    const clean = workspaceId && !sessions.some(s=>s.id!==id && s.workspaceId===workspaceId)
    const next = withoutSession(sessions, id)
    const selected = activeId !== id ? activeId : active?.branch?.parentId ?? next[0]?.id ?? crypto.randomUUID()
    setHistory({ sessions: next, activeId: selected })
    try {
      localStorage.removeItem(prefix + id)
      for(const key of Object.keys(localStorage)) {
        if(clean && key.startsWith("aster.project.") && key.includes(".branch."+workspaceId+".")) localStorage.removeItem(key)
        if(key.startsWith("aster.") && (key.endsWith("."+id)||key.startsWith("aster.layout."+id+".")||key.startsWith("aster.file."+id+"."))) localStorage.removeItem(key)
      }
      const old = new Set(sessions)
      for (const session of next) if (!old.has(session)) saveSession(localStorage, session, false)
      localStorage.setItem(activeKey, selected)
    } catch { setMemoryOnly(true) }
  }

  function fork(index: number, alternate?: Turn, workspaceId = active?.workspaceId) {
    if (!active?.turns[index]) return
    const siblings = sessions.filter(s => s.branch?.parentId === active.id)
    const child = forkSession(active, index, 1 + Math.max(0, ...siblings.map(s => s.branch!.number)))
    if (workspaceId) child.workspaceId = workspaceId
    if (alternate) child.turns[index] = historicalTurn(alternate)
    commit(child)
  }

  // An empty session gets its own composer, but no list entry until the first send.
  return { sessions, activeId, active, replaceAll, patch, turns: active?.turns ?? [], memoryOnly, open, update, fork, rename, remove, changeProject,
    start: () => open(crypto.randomUUID()) }
}
