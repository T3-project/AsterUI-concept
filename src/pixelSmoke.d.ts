export interface PixelSmokeOptions {
  theme: "light" | "dark"
  preset: number
  cell: number
  speed: number
  density: number
  interaction: number
  accent: [number, number, number] | null
  paused: boolean
}

export interface PixelSmokeInstance {
  set(options?: Partial<PixelSmokeOptions>): PixelSmokeOptions
  reset(): void
  get(): PixelSmokeOptions
  destroy(): void
}

export function createPixelSmoke(
  canvas: HTMLCanvasElement,
  options?: Partial<PixelSmokeOptions>,
): PixelSmokeInstance
