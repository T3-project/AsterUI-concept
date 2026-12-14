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

// Read synchronously when the active conversation changes. Never write the
// previous conversation's state into the new key while React is switching.
export function useStored<T>(key: string, initial: T) {
  const [id, setId] = useState(key)
  const [value, set] = useState<T>(() => read(key, initial))
  const [unsaved, warn] = useState(false)
  if (id !== key) {
    setId(key)
    set(read(key, initial))
  }
  useLayoutEffect(() => {
    const failed = !write(key, value)
    if (failed !== unsaved) queueMicrotask(() => warn(failed))
  }, [key, value, unsaved])
  return [value, set, unsaved] as const
}
