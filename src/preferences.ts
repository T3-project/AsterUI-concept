import { useState, useLayoutEffect } from "react"
import type { CanvasMode } from "./useCanvasTabs"

const key = "aster.settings.v1"
export const tools: CanvasMode[] = ["Files", "Browser", "Terminal"]
export const sizes = ["12", "13", "14", "15", "16", "18"]
export const defaults = {
  sidebar: true, rightCanvas: true, tool: tools[0],
  theme:"System", font:"Inter", mono:"JetBrains Mono", rail:false,
  compact: false, smoke: true,
  chatSize: "14", turnMap: true,
  codeSize: "13", wrap: true, minimap: false,
}
export type Preferences = typeof defaults

function load(): Preferences {
  const result = { ...defaults }
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null")
    if (!saved) return result
    for (const name of Object.keys(defaults) as (keyof Preferences)[]) {
      const value = saved[name]
      if (name === "tool") {
        if (tools.includes(value)) result.tool = value
      } else if (name === "chatSize" || name === "codeSize") {
        if (sizes.includes(value)) result[name] = value
      } else if (name==="theme"||name==="font"||name==="mono") {
        if(typeof value==="string") result[name]=value
      } else if (typeof value === "boolean") result[name] = value
    }
  } catch { /* Fall back to defaults. */ }
  return result
}

export function usePreferences() {
  const [settings, setSettings] = useState(load)
  const [unsaved, setUnsaved] = useState(false)
  useLayoutEffect(()=>{
    const root=document.documentElement
    const media=matchMedia("(prefers-color-scheme: dark)")
    const theme=()=>{root.dataset.theme=settings.theme==="Dark" || (settings.theme==="System"&&media.matches)?"dark":"light"}
    theme()
    root.style.setProperty("--font-sans",settings.font+", system-ui, sans-serif")
    root.style.setProperty("--font-mono",settings.mono+", monospace")
    media.addEventListener("change",theme)
    return ()=>media.removeEventListener("change",theme)
  },[settings.theme,settings.font,settings.mono])
  function change(patch: Partial<Preferences>) {
    const next = { ...settings, ...patch }
    setSettings(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setUnsaved(false)
    } catch { setUnsaved(true) }
  }
  return { settings, change, unsaved }
}
