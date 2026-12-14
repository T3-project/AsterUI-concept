import { useEffect, useRef, useState } from "react"
import { createPixelSmoke } from "./pixelSmoke"
import { MOTION_MS } from "./motion"

export default function PixelSmokeBackground({ visible }: { visible: boolean }) {
  const [mounted, setMounted] = useState(visible)

  useEffect(() => {
    if (visible) {
      const frame = requestAnimationFrame(() => setMounted(true))
      return () => cancelAnimationFrame(frame)
    }
    if (!mounted) return

    const timer = window.setTimeout(() => setMounted(false), MOTION_MS)
    return () => window.clearTimeout(timer)
  }, [visible, mounted])

  return mounted ? <SmokeCanvas visible={visible} /> : null
}

function SmokeCanvas({ visible }: { visible: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const smoke = createPixelSmoke(canvas, {
      theme: "light",
      preset: 0,
      cell: 7,
      speed: 2.1,
      density: 1.85,
      interaction: 1.8,
    })

    return () => smoke.destroy()
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="smoke-canvas"
      aria-hidden="true"
      style={{
        opacity: visible ? "var(--smoke-opacity, 1)" : 0,
        transition: `opacity ${MOTION_MS}ms ease-in-out`,
      }}
    />
  )
}
