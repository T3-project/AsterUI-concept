import { useLayoutEffect, useRef, useState } from "react"
import { read,write } from '../storage'
import { MOTION_MS } from "../motion"

// Use the turn crossing the upper third of the viewport, including tall replies.
function visibleTurn(view: HTMLElement) {
  const line = view.scrollTop + view.clientHeight / 3
  let low = 0
  let high = view.children.length - 1
  while (low < high) {
    const middle = Math.ceil((low + high) / 2)
    if ((view.children[middle] as HTMLElement).offsetTop <= line) low = middle
    else high = middle - 1
  }
  return low
}

export function useTurnNavigation(count: number, id: string) {
  const history = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(count - 1)
  const [showLatest, setShowLatest] = useState(false)
  const frame = useRef(0)

  function cancelJump() {
    cancelAnimationFrame(frame.current)
    frame.current = 0
  }

  function jump(index?: number) {
    const view = history.current!
    const end = view.scrollHeight - view.clientHeight
    const turn = index === undefined ? null : view.children[index] as HTMLElement
    const to = turn ? Math.min(turn.offsetTop, end) : end
    const from = view.scrollTop
    cancelJump()
    setCurrent(index ?? count - 1)
    if (Math.abs(to - from) < 1 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      view.scrollTop = to
      return
    }
    const start = performance.now()
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / MOTION_MS))
      view.scrollTop = from + (to - from) * (1 - (1 - t) ** 3)
      frame.current = t < 1 ? requestAnimationFrame(tick) : 0
    }
    frame.current = requestAnimationFrame(tick)
  }

  useLayoutEffect(() => {
    if (!count) return
    const view = history.current!
    let width = view.clientWidth
    let height = view.clientHeight
    const saved = read("aster.scroll."+id,{count:0,y:0})
    const end = view.scrollHeight - height
    const start = (view.lastElementChild as HTMLElement).offsetTop
    // Let short turns flow to the bottom. For long replies, keep the prompt and
    // some preceding context in view instead of skipping to the final block.
    view.scrollTop = saved.count===count ? saved.y : end <= start ? end : Math.max(0, start - height / 6)
    let following = end - view.scrollTop < 2

    function sync() {
      const remaining = view.scrollHeight - view.clientHeight - view.scrollTop
      if (width === view.clientWidth && height === view.clientHeight) following = remaining < 2
      if (!frame.current) setCurrent(remaining < 2 ? count - 1 : visibleTurn(view))
      setShowLatest(remaining > view.clientHeight / 3)
    }

    function resize() {
      width = view.clientWidth
      height = view.clientHeight
      if (following) view.scrollTop = view.scrollHeight
      sync()
    }
    function interrupt() {
      if (!frame.current) return
      cancelJump()
      sync()
    }
    sync()
    const observer = new ResizeObserver(resize)
    observer.observe(view)
    if(view.lastElementChild)observer.observe(view.lastElementChild)
    const save=()=>write("aster.scroll."+id,{count,y:view.scrollTop})
    window.addEventListener("pagehide",save)
    view.addEventListener("scroll", sync)
    view.addEventListener("wheel", interrupt)
    view.addEventListener("pointerdown", interrupt)
    view.addEventListener("keydown", interrupt)
    return () => {
      window.removeEventListener("pagehide",save)
      save()
      cancelJump()
      observer.disconnect()
      view.removeEventListener("scroll", sync)
      view.removeEventListener("wheel", interrupt)
      view.removeEventListener("pointerdown", interrupt)
      view.removeEventListener("keydown", interrupt)
    }
  }, [count,id])

  return { history, current, showLatest, jump }
}
