import { useEffect, useRef } from "react"
import { MOTION_MS } from "./motion"

export function useSmoothScroll() {
  const element = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const view = element.current!
    const reduce = matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let target = 0
    const cancel = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }
    function wheel(event: WheelEvent) {
      if (reduce.matches || event.ctrlKey || event.deltaX || !event.deltaY || !event.cancelable) return
      const limit = view.scrollHeight - view.clientHeight
      if (limit <= 0) return
      event.preventDefault()
      const step = event.deltaMode === 1 ? 24 : event.deltaMode === 2 ? view.clientHeight : 1
      const from = view.scrollTop
      target = Math.max(0, Math.min(limit, (frame ? target : from) + event.deltaY * step))
      cancel()
      const start = performance.now()
      function tick(now: number) {
        const t = Math.max(0, Math.min(1, (now - start) / MOTION_MS))
        view.scrollTop = from + (target - from) * (1 - (1 - t) ** 3)
        frame = t < 1 ? requestAnimationFrame(tick) : 0
      }
      frame = requestAnimationFrame(tick)
    }
    view.addEventListener("wheel", wheel, { passive: false })
    view.addEventListener("pointerdown", cancel)
    return () => {
      cancel()
      view.removeEventListener("wheel", wheel)
      view.removeEventListener("pointerdown", cancel)
    }
  }, [])
  return element
}
