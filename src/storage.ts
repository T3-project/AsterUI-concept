import { useLayoutEffect, useState } from "react"

export function read<T>(key: string, initial: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? initial
  } catch {
    return initial
  }
}

export function write(key: string, value: unknown) {
  try {
    if (value === undefined) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

// Resolve the new key during render so dependent hooks already see the new
// project or session. Only the first access falls back to pre-project keys.
export function useStored<T>(key: string, initial: T, legacyKey?: string) {
  const load = () => read<T | null>(key, null) ?? (legacyKey ? read(legacyKey, initial) : initial)
  const [id, setId] = useState(key)
  const [stored, set] = useState<T>(load)
  const value = id === key ? stored : load()
  const [unsaved, warn] = useState(false)
  if (id !== key) {
    setId(key)
    set(value)
  }
  useLayoutEffect(() => {
    const failed = !write(key, value)
    if (failed !== unsaved) queueMicrotask(() => warn(failed))
  }, [key, value, unsaved])
  return [value, set, unsaved] as const
}
