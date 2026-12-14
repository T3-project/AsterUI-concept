import { ChevronDown, ChevronUp, Minus, Plus, Square, X } from "lucide-react"
import { tr } from "./i18n"
import { controls, decorations, resolveFrame, type Decoration, type Frame } from "./frameModel"
const labels = { close: "Close window", minimize: "Minimize window", maximize: "Maximize window" }

export function WindowControls({ frame, preview = false }: { frame: Frame; preview?: boolean }) {
  if (!controls[frame].length) return null
  const kde = frame === "KDE Plasma 6"
  const icons = {
    close: X,
    minimize: kde ? ChevronDown : Minus,
    maximize: kde ? ChevronUp : frame === "macOS" ? Plus : Square,
  }
  return (
    <span className="window-controls">
      {controls[frame].map((action) => {
        const Icon = icons[action]
        const glyph = (
          <span className="window-face">
            <Icon size={16} />
          </span>
        )
        if (preview)
          return (
            <span className="window-glyph" key={action} data-action={action}>
              {glyph}
            </span>
          )
        return (
          <button
            type="button"
            disabled
            className="window-glyph"
            key={action}
            data-action={action}
            aria-label={tr(labels[action])}
            title={tr(labels[action]) + " · " + tr("Desktop preview")}
          >
            {glyph}
          </button>
        )
      })}
    </span>
  )
}

export function FramePicker({ value, change }: { value: Decoration; change: (value: Decoration) => void }) {
  return (
    <fieldset className="frame-picker">
      <legend>{tr("Window decoration")}</legend>
      <small>{tr("Web preview only. Window buttons are inactive.")}</small>
      <div className="frame-grid">
        {decorations.map((choice) => {
          const frame = resolveFrame(choice)
          return (
            <label key={choice}>
              <span className="frame-preview" data-frame={frame} aria-hidden="true">
                <WindowControls frame={frame} preview />
                <span className="frame-title">Aster</span>
              </span>
              <span className="frame-caption">
                <input
                  type="radio"
                  name="decoration"
                  value={choice}
                  checked={choice === value}
                  onChange={() => change(choice)}
                />
                {tr(choice)}
              </span>
            </label>
          )
        })}
      </div>
      <small>
        {value === "OS default"
          ? tr("OS default is estimated by the browser.") +
            " " +
            tr("Current preview") +
            " · " +
            tr(resolveFrame(value))
          : tr("Choose No decoration for niri, Sway or Hyprland.")}
      </small>
    </fieldset>
  )
}
