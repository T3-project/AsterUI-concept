import { decorations, type Decoration } from "./frameModel"
import { useState, useLayoutEffect } from "react"
import type { CanvasMode } from "./useCanvasTabs"

import { languages, setLanguage, settingsKey as key, type Language } from "./i18n"
export const tools: CanvasMode[] = ["Files", "Browser", "Terminal"]
export const sidebarModes = ["Default", "Icons Only", "Floating"] as const
export type SidebarMode = (typeof sidebarModes)[number]
export const sizes = ["12", "13", "14", "15", "16", "18"]
export const defaults = {
  decoration: decorations[0] as Decoration,
  language: languages[0] as Language,
  sidebar: true,
  rightCanvas: true,
  tool: tools[0],
  theme: "System",
  font: "Inter",
  mono: "JetBrains Mono",
  sidebarMode: sidebarModes[0] as SidebarMode,
  compact: false,
  smoke: true,
  chatSize: "14",
  turnMap: true,
  codeSize: "13",
  wrap: true,
  minimap: false,
  lineNumbers: true,
  sticky: true,
  whitespace: false,
}
export type Preferences = typeof defaults

function load(): Preferences {
  const result = { ...defaults }
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null")
    if (!saved) return result
    if (saved.rail === true) result.sidebarMode = "Icons Only"
    for (const name of Object.keys(defaults) as (keyof Preferences)[]) {
      const value = saved[name]
      if (name === "decoration") {
        if (decorations.includes(value)) result.decoration = value
      } else if (name === "language") {
        if (languages.includes(value)) result.language = value
      } else if (name === "sidebarMode") {
        if (sidebarModes.includes(value)) result.sidebarMode = value
      } else if (name === "tool") {
        if (tools.includes(value)) result.tool = value
      } else if (name === "chatSize" || name === "codeSize") {
        if (sizes.includes(value)) result[name] = value
      } else if (name === "theme" || name === "font" || name === "mono") {
        if (typeof value === "string") result[name] = value
      } else if (typeof value === "boolean") result[name] = value
    }
  } catch {
    /* Fall back to defaults. */
  }
  return result
}

export function usePreferences() {
  const [settings, setSettings] = useState(load)
  const [unsaved, setUnsaved] = useState(false)
  useLayoutEffect(() => {
    setLanguage(settings.language)
    const root = document.documentElement
    const media = matchMedia("(prefers-color-scheme: dark)")
    const theme = () => {
      root.dataset.theme =
        settings.theme === "Dark" || (settings.theme === "System" && media.matches) ? "dark" : "light"
    }
    theme()
    root.style.setProperty("--font-sans", settings.font + ", system-ui, sans-serif")
    root.style.setProperty("--font-mono", settings.mono + ", monospace")
    media.addEventListener("change", theme)
    return () => media.removeEventListener("change", theme)
  }, [settings.language, settings.theme, settings.font, settings.mono])
  function change(patch: Partial<Preferences>) {
    const next = { ...settings, ...patch }
    setLanguage(next.language)
    setSettings(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setUnsaved(false)
    } catch {
      setUnsaved(true)
    }
  }
  return { settings, change, unsaved }
}
