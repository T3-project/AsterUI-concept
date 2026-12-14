import { useRef, type PointerEvent } from "react"
import type { Region } from "./work"

function point(e: PointerEvent<HTMLDivElement>) {
  const rect = e.currentTarget.getBoundingClientRect()
  const percent = (v: number) => Math.round(Math.min(100, Math.max(0, v * 100)))
  return {
    x: percent((e.clientX - rect.left) / rect.width),
    y: percent((e.clientY - rect.top) / rect.height),
  }
}

export function RegionOverlay({
  drawing,
  region,
  onChange,
  onDone,
  cancel,
}: {
  drawing: boolean
  region?: Region
  onChange: (r?: Region) => void
  onDone: (r: Region) => void
  cancel: () => void
}) {
  const start = useRef<{ x: number; y: number } | undefined>(undefined)
  function rect(e: PointerEvent<HTMLDivElement>) {
    const from = start.current!
    const to = point(e)
    return {
      x: Math.min(from.x, to.x),
      y: Math.min(from.y, to.y),
      width: Math.abs(from.x - to.x),
      height: Math.abs(from.y - to.y),
    }
  }
  return (
    <div
      className="region-overlay"
      data-drawing={drawing}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        start.current = point(e)
        onChange()
      }}
      onPointerMove={(e) => {
        if (start.current && e.isPrimary) onChange(rect(e))
      }}
      onPointerUp={(e) => {
        if (!start.current || !e.isPrimary) return
        const area = rect(e)
        start.current = undefined
        if (area.width < 1 || area.height < 1) onChange()
        else onDone(area)
      }}
      onPointerCancel={cancel}
    >
      {region && (
        <div
          className="region-frame"
          style={{
            left: region.x + "%",
            top: region.y + "%",
            width: region.width + "%",
            height: region.height + "%",
          }}
        />
      )}
    </div>
  )
}
