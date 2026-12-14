import type { LucideIcon } from "lucide-react"
import { leaf, type Entry } from "./fileTree"

export type MenuAction = {
  label: string
  run: () => void
  icon?: LucideIcon
  filename?: string
  literal?: boolean
  checked?: boolean
  disabled?: boolean
  danger?: boolean
}
export type MenuData = { x: number; y: number; actions: MenuAction[] }

export function atButton(button: HTMLElement, actions: MenuAction[]): MenuData {
  const rect = button.getBoundingClientRect()
  return { x: rect.left, y: rect.bottom + 4, actions }
}

export function compareEntries(a: Entry, b: Entry) {
  return Number(b.folder) - Number(a.folder) || leaf(a.path).localeCompare(leaf(b.path), undefined, { numeric: true })
}

