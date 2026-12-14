import { useRef, useState } from "react"

const storageKey = "aster.projects.v1"

export function useProjects() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [names, setNames] = useState<string[]>(() => {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey) ?? "[]")
      if (Array.isArray(data)) return data.filter(item => typeof item === "string" && item.trim())
    } catch { /* Keep the prototype usable when storage is unavailable. */ }
    return []
  })
  const [memoryOnly, setMemoryOnly] = useState(false)
  const [selected, select] = useState(()=>{
    try {
      const id=localStorage.getItem("aster.chat.v1.active")
      const name=JSON.parse(localStorage.getItem("aster.draft."+id)??"null")?.project
      if(names.includes(name))return name as string
    }catch { /* empty draft */ }
    return "No Project"
  })
  function save(next: string[]) {
    setNames(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setMemoryOnly(false)
    } catch { setMemoryOnly(true) }
  }
  function change(name: string, next?: string) {
    save(next ? names.map(item => item === name ? next : item) : names.filter(item => item !== name))
    if (selected === name) select(next ?? "No Project")
  }
  return { names, selected, select, create: (name: string) => save([name, ...names]), change, dialog, memoryOnly }
}

export type Projects = ReturnType<typeof useProjects>

