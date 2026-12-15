import { tr } from "./i18n"
import { useLayoutEffect, useRef } from "react"
import {
  EllipsisVertical,
  History,
  MessageSquare,
  PanelsTopLeft,
  Plus,
  RotateCcw,
  Square,
  X,
  CopyX,
} from "lucide-react"
import type { Studio } from "./useStudio"
import { toolGroups, type Tool } from "./work"
import { TitlebarMenu, Item } from "./TitlebarMenu"
import { icons } from "./toolIcons"

type Props = {
  s: Studio
  visible: boolean
  expanded: boolean
  compact: boolean
  focused: boolean
  close: (...names: Tool[]) => void
  run: (id: string) => void
  hint: (id: string) => string
}

export function WorkspaceTabs({ s, visible, compact, expanded, focused, close, run, hint }: Props) {
  const groups = toolGroups
    .map((group) => group.filter((name) => !visible || !s.tabs.includes(name)))
    .filter((group) => group.length)
  const others = s.tabs.filter((name) => name !== s.tool)
  const last = s.lastClosed
  const active = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const tab = active.current?.parentElement
    if (!tab?.parentElement) return
    const reveal = () => tab.scrollIntoView({ block: "nearest", inline: "nearest" })
    const observer = new ResizeObserver(reveal)
    observer.observe(tab.parentElement)
    reveal()
    return () => observer.disconnect()
  }, [s.tool, s.tabs, visible])
  return (
    <>
      <div className="tool-tabs">
        {visible && (
          <div
            role="tablist"
            aria-label={tr("Open tools")}
            onWheel={(e) => {
              e.currentTarget.scrollLeft += e.deltaY
            }}
          >
            {s.tabs.map((name) => {
              const Icon = icons[name]
              return (
                <div key={name} data-active={s.tool === name}>
                  <button
                    role="tab"
                    aria-label={tr(name)}
                    title={tr(name)}
                    ref={s.tool === name ? active : null}
                    aria-selected={s.tool === name}
                    onClick={() => s.open(name, s.index)}
                    onMouseDown={(e) => {
                      if (e.button === 1) close(name)
                    }}
                  >
                    <Icon size={14} />
                    <span>{tr(name)}</span>
                  </button>
                  <button title={tr("Close " + name)} aria-label={tr("Close " + name)} onClick={() => close(name)}>
                    <X size={12} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
        <button
          className="canvas-add"
          title={tr("Open tool")}
          aria-label={tr("Open tool")}
          aria-haspopup="menu"
          popoverTarget="canvas-tools"
        >
          <Plus size={16} />
        </button>
      </div>
      <button
        type="button"
        className="canvas-more"
        popoverTarget="canvas-options"
        aria-haspopup="menu"
        aria-label={tr("Workspace actions")}
        title={tr("Workspace actions")}
      >
        <EllipsisVertical size={16} />
      </button>
      <TitlebarMenu id="canvas-tools" label="Open tool">
        {groups.map((group) => (
          <div key={group[0]}>
            {group.map((name) => (
              <Item
                key={name}
                label={name}
                icon={icons[name]}
                shortcut={hint(name)}
                checked={!visible && s.tabs.includes(name)}
                action={() => s.open(name, s.tabs.includes(name) ? s.index : undefined)}
              />
            ))}
          </div>
        ))}
        {!groups.length && <p>{tr("All tools are open")}</p>}
      </TitlebarMenu>
      <TitlebarMenu id="canvas-options" label="Workspace actions">
        <div>
          {last && <Item icon={History} label={"Reopen " + last} action={() => s.open(last, s.index)} />}
          {visible ? (
            <>
              <Item
                icon={X}
                label={"Close " + s.tool}
                shortcut={hint("close")}
                action={() => close(s.tool)}
              />
              <Item
                icon={Square}
                label="Close Other Tabs"
                action={others.length ? () => close(...others) : undefined}
              />
              <Item
                icon={CopyX}
                label="Close All Tabs"
                action={s.tabs.length > 1 ? () => close(...s.tabs) : undefined}
              />
            </>
          ) : (
            <Item
              icon={PanelsTopLeft}
              label="Show Workspace"
              shortcut={hint("right")}
              action={() => run("right")}
            />
          )}
        </div>
        <div>
          {!compact && (
            <Item
              icon={MessageSquare}
              label={focused ? "Exit Chat Focus" : "Focus on Chat"}
              shortcut={hint("focus")}
              action={() => run("focus")}
            />
          )}
          {!compact && !focused && (
            <Item
              icon={PanelsTopLeft}
              label={expanded ? "Show split view" : "Focus on tools"}
              shortcut={hint("expand")}
              action={() => run("expand")}
            />
          )}
          <Item icon={RotateCcw} label="Reset Layout" shortcut={hint("reset")} action={() => run("reset")} />
        </div>
      </TitlebarMenu>
    </>
  )
}
