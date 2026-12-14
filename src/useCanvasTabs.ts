import { useStored } from "./storage"

export type CanvasMode = "Files" | "Browser" | "Terminal"

function newTab(id: number) {
  return {
    id,
    preview: undefined as { part: string; before: string; after: string } | undefined,
    name: "Terminal " + id,
    history: [""],
    index: 0,
    revision: 0,
    loaded: -1,
    zoom: 100,
    log: undefined as string | undefined,
    commands: [] as string[],
    viewport: 0,
    exitCode: null as number | null,
  }
}

export function useCanvasTabs(key: string, legacy?: string) {
  const [tabs, setTabs] = useStored(key + ".tabs", [newTab(1)], legacy && "aster.tabs." + legacy)
  const [current, select] = useStored(key + ".current", 1, legacy && "aster.current." + legacy)
  const active = tabs.find((t) => t.id === current) ?? tabs[0]
  const [counter, count] = useStored(key + ".counter", Math.max(...tabs.map((t) => t.id)))
  const nextId = Math.max(counter, ...tabs.map((t) => t.id)) + 1
  const url = active.history[active.index]

  function update(change: Partial<typeof active>) {
    setTabs((old) =>
      old.map((t) =>
        t.id === current
          ? {
              ...t,
              ...change,
              revision: change.revision ?? (change.index === undefined ? t.revision : t.revision + 1),
            }
          : t,
      ),
    )
  }
  function add() {
    count(nextId)
    const next = newTab(nextId)
    setTabs((old) => [...old, next])
    select(next.id)
  }
  function close(id: number) {
    if (tabs.length === 1) {
      count(nextId)
      const next = newTab(nextId)
      setTabs([next])
      select(next.id)
      return
    }
    const remaining = tabs.filter((t) => t.id !== id)
    if (id === current) {
      const index = tabs.findIndex((t) => t.id === id)
      select(remaining[Math.min(index, remaining.length - 1)].id)
    }
    setTabs(remaining)
  }
  function loaded(id: number, revision: number) {
    setTabs((old) =>
      old.map((t) => (t.id === id && t.revision === revision ? { ...t, loaded: revision } : t)),
    )
  }
  function navigate(address: string) {
    if (address === url) update({ revision: active.revision + 1 })
    else
      update({
        revision: active.revision + 1,
        history: [...active.history.slice(0, active.index + 1), address],
        index: active.index + 1,
      })
  }
  function reveal(id: number, address?: string, viewport?: number) {
    select(id)
    if (address === undefined) return
    setTabs((old) =>
      old.map((tab) => {
        if (tab.id !== id) return tab
        const index = tab.history.lastIndexOf(address)
        if (index < 0) return tab
        return {
          ...tab,
          index,
          revision: tab.revision + Number(index !== tab.index),
          viewport: viewport ?? tab.viewport,
        }
      }),
    )
  }
  return { tabs, active, url, select, add, close, update, navigate, loaded, reveal }
}

export type CanvasTabs = ReturnType<typeof useCanvasTabs>
