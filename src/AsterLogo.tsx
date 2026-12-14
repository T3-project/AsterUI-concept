import { tr } from "./i18n"
import { useRef, useState, type SyntheticEvent } from "react"
import { PanelLeft, PanelLeftDashed, PanelLeftOpen } from "lucide-react"
import { sidebarModes, type SidebarMode } from "./preferences"
import { Item, TitlebarMenu } from "./TitlebarMenu"

const icons = { Default: PanelLeft, "Icons Only": PanelLeftDashed, Floating: PanelLeftOpen }

type Props = {
  sidebarVisible: boolean
  mode: SidebarMode
  onClick: () => void
  onModeChange: (mode: SidebarMode) => void
  shortcut: string
}

export function AsterLogo({ sidebarVisible, mode, onClick, onModeChange, shortcut }: Props) {
  const menu = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const label = sidebarVisible ? "Ẩn thanh bên" : "Hiện thanh bên"

  function showMenu(event: SyntheticEvent<HTMLButtonElement>) {
    event.preventDefault()
    event.currentTarget.focus({ preventScroll: true })
    menu.current?.showPopover()
  }

  return (
    <>
      <button
        type="button"
        className="logo-button aster-logo"
        aria-label={tr(label)}
        aria-pressed={sidebarVisible}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="aster-menu"
        aria-description={tr("Nhấp chuột phải hoặc nhấn Shift+F10 để chọn chế độ thanh bên")}
        title={tr([label, shortcut, "Chuột phải để chọn chế độ thanh bên"].filter(Boolean).join(" · "))}
        onClick={onClick}
        onContextMenu={showMenu}
        onKeyDown={(event) => {
          if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) showMenu(event)
        }}
      >
        <img className="titlebar-logo" src="/aster-symbol.svg" alt="" width="20" height="20" />
      </button>
      <TitlebarMenu id="aster-menu" ref={menu} label="Sidebar mode" onOpenChange={setOpen}>
        {sidebarModes.map((option) => (
          <Item
            key={option}
            label={option}
            icon={icons[option]}
            radio
            checked={mode === option}
            action={() => onModeChange(option)}
          />
        ))}
      </TitlebarMenu>
    </>
  )
}
