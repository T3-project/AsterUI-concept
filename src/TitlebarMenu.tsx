import { tr } from "./i18n"
import type { KeyboardEvent, ReactNode, Ref, ToggleEvent } from "react"
import { Check, type LucideIcon } from "lucide-react"

function focusInitialItem(e: ToggleEvent<HTMLDivElement>) {
  if (e.newState !== "open") return
  const menu = e.currentTarget
  const current = menu.querySelector<HTMLButtonElement>('[aria-checked="true"]')
  const initial = current ?? menu.querySelector<HTMLButtonElement>("button:enabled")
  initial?.focus()
}

function navigate(e: KeyboardEvent<HTMLDivElement>) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"))
  if (!items.length) return
  e.preventDefault()
  const index = items.findIndex((item) => item === document.activeElement)
  const next =
    e.key === "Home"
      ? 0
      : e.key === "End"
        ? items.length - 1
        : (index + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length
  items[next].focus()
}

export function Item({
  icon: Icon,
  label,
  shortcut,
  checked,
  radio,
  action,
}: {
  icon: LucideIcon
  label: string
  shortcut?: string
  checked?: boolean
  radio?: boolean
  action?: () => void
}) {
  return (
    <button
      className="sidebar-menu-item"
      role={radio ? "menuitemradio" : "menuitem"}
      aria-checked={radio ? checked : undefined}
      disabled={!action}
      onClick={(e) => {
        e.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover()
        action?.()
      }}
    >
      <Icon size={14} />
      <span className="sidebar-menu-label">{tr(label)}</span>
      {shortcut && <kbd>{shortcut}</kbd>}
      {checked && <Check size={14} />}
    </button>
  )
}

export function TitlebarMenu({
  id,
  label,
  children,
  ref,
  onOpenChange,
}: {
  id: string
  label: string
  children: ReactNode
  ref?: Ref<HTMLDivElement>
  onOpenChange?: (open: boolean) => void
}) {
  return (
    <div
      id={id}
      ref={ref}
      role="menu"
      className="sidebar-menu titlebar-menu"
      popover="auto"
      aria-label={tr(label)}
      onToggle={(event) => {
        onOpenChange?.(event.newState === "open")
        focusInitialItem(event)
      }}
      onKeyDown={navigate}
    >
      {children}
    </div>
  )
}
