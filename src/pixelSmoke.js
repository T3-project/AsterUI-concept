/* PIXEL SMOKE — a real-time, advected density field, rendered as a dithered
   lattice of crisp square pixels. Adapted from the reference prototype:
   no libraries, assets or network requests.
   Pointer movement stirs the field; click/tap creates a small vortex. */

export function createPixelSmoke(canvas, options = {}) {
  const ctx = canvas.getContext('2d', { alpha: false })
  const TAU = Math.PI * 2
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
  const mix = (a, b, t) => a + (b - a) * t
  const smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a))
    return t * t * (3 - 2 * t)
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const presets = [
    { name: 'Smoke', width: 1.08, amount: 1.16, flow: 1.42, lift: 0.64, replenish: 0.32, alpha: 0.64, color: [24, 24, 24] },
    { name: 'Ink', width: 1.25, amount: 1.3, flow: 1.13, lift: 0.35, replenish: 0.38, alpha: 0.72, color: [16, 16, 16] },
    { name: 'Mist', width: 0.94, amount: 0.98, flow: 1.72, lift: 1.1, replenish: 0.27, alpha: 0.49, color: [40, 40, 40] },
  ]
  const config = {
    theme: 'light',
    preset: 0,
    cell: 7,
    speed: 2.1,
    density: 1.85,
    interaction: 1.8,
    accent: null,
    paused: reduced,
    ...options,
  }
  let W = 0
  let H = 0
  let NX = 0
  let NY = 0
  let N = 0
  let DPR = 1
  let CELL = 8
  let offsetX = 0
  let offsetY = 0
  let density
  let densityNext
  let dye
  let dyeNext
  let target
  let threshold
  let phase
  let time = 0
  let clock = 0
  let raf = 0
  let dirty = true
  let dead = false
  let nextTarget = 0
  let palette = []
  let baseColor
  let seed = 17
  let vortices = []
  const pointer = {
    x: 0,
    y: 0,
    px: 0,
    py: 0,
    vx: 0,
    vy: 0,
    active: false,
    heat: 0,
    last: 0,
    initialized: false,
  }
  const wakes = []
  const listeners = []
  const on = (el, event, fn, opts) => {
    el.addEventListener(event, fn, opts)
    listeners.push([el, event, fn, opts])
  }

  function hash(x, y, s = 0) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177)
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295
  }

  function noise(x, y, s = 0) {
    const X = Math.floor(x)
    const Y = Math.floor(y)
    const a = x - X
    const b = y - Y
    const u = a * a * (3 - 2 * a)
    const v = b * b * (3 - 2 * b)
    return mix(
      mix(hash(X, Y, s), hash(X + 1, Y, s), u),
      mix(hash(X, Y + 1, s), hash(X + 1, Y + 1, s), u),
      v,
    )
  }

  function fbm(x, y, s) {
    return (
      noise(x, y, s) * 0.58 +
      noise(x * 2.07 + 9.4, y * 2.07 - 6.2, s + 5) * 0.28 +
      noise(x * 4.13 - 1.7, y * 4.13 + 12.4, s + 11) * 0.14
    )
  }

  function makePalette() {
    const light = config.theme === 'light'
    const p = presets[config.preset]
    baseColor = light ? [255, 255, 255] : [10, 10, 10]
    const accent = config.accent || (light ? [0, 0, 0] : [255, 255, 255])
    const ink = light ? [84, 84, 84] : [205, 205, 205]
    // The pixels are opaque pre-blended colors, so they stay sharp and legible.
    palette = []
    for (let a = 0; a < 16; a++)
      for (let c = 0; c < 9; c++) {
        const t = c / 8
        const op = (a / 15) * mix(p.alpha, 1, Math.pow(t, 0.85))
        const tint = light ? mix(ink[0], accent[0], t) : null
        const rgb = light
          ? [0, 1, 2].map(() => Math.round(mix(baseColor[0], tint, op)))
          : baseColor.map((b, i) =>
              Math.round(mix(b, mix(ink[i], accent[i], t), op)),
            )
        palette.push(`rgb(${rgb.join(',')})`)
      }
  }

  function sourceAt(x, y, t) {
    const p = presets[config.preset]
    const u = x / Math.max(1, NX - 1)
    const v = y / Math.max(1, NY - 1)
    const aspect = NX / NY
    const X = u * aspect
    const Y = v
    // Two broad, folded ribbons, warped by multi-scale noise, with hollow spaces.
    const warp1 = fbm(X * 2.5 + 0.13 * t, Y * 3.0 - 0.1 * t, seed) - 0.5
    const warp2 = fbm(X * 3.1 - 0.07 * t + 20, Y * 2.6 + 0.12 * t - 11, seed + 31) - 0.5
    const a = u + (warp1 * 0.22) / Math.max(1, aspect / 1.5)
    const b = v + warp2 * 0.33
    const center = 0.255 + 0.225 * Math.sin(b * 4.9 - 0.65) + 0.035 * Math.sin(b * 10.0 + 0.15 * t)
    const width = (0.073 + 0.035 * smooth(0.0, 1, b) + 0.024 * Math.sin(b * 8.5 + 1.1)) * p.width
    const ribbon = Math.exp(-Math.pow((a - center) / Math.max(0.026, width), 2) * 1.5)
    const edgeCenter = 1.035 - 0.09 * Math.sin(b * 3.3 - 1.1) + 0.028 * Math.sin(b * 10 + 0.12 * t)
    const edgeWidth = (0.095 + 0.04 * Math.sin(b * 5.2)) * p.width
    const edge = Math.exp(-Math.pow((a - edgeCenter) / edgeWidth, 2) * 1.1) * (0.48 + 0.52 * smooth(0.12, 0.8, v))
    const curls = fbm(X * 5.9 + warp2 * 2.3 - 0.035 * t, Y * 6.0 + warp1 * 2.5 + 0.04 * t, seed + 83)
    const billow = smooth(0.17, 0.79, curls)
    const grain = fbm(X * 12.2 + warp1 * 2, Y * 12.7 + warp2 * 2, seed + 49)
    const mid = clamp((ribbon * 0.99 + edge * 1.22) * (0.53 + billow * 0.8) + 0.035 * Math.max(0, grain - 0.44))
    const fade = mix(0.32, 1, smooth(0, 0.31, v))
    return clamp(mid * fade * p.amount * config.density)
  }

  function refreshTarget() {
    for (let y = 0, k = 0; y < NY; y++)
      for (let x = 0; x < NX; x++, k++) target[k] = sourceAt(x, y, time * 0.26)
  }

  function resize() {
    if (dead) return
    // clientWidth/Height bỏ qua transform (vd. animation scale của cửa sổ),
    // nhờ vậy bitmap luôn khớp đúng kích thước layout của canvas.
    W = Math.max(1, canvas.clientWidth)
    H = Math.max(1, canvas.clientHeight)
    DPR = Math.min(2, devicePixelRatio || 1)
    canvas.width = Math.round(W * DPR)
    canvas.height = Math.round(H * DPR)
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0)
    ctx.imageSmoothingEnabled = false
    // Bound the simulation size on very large displays.
    CELL = Math.max(config.cell, Math.sqrt((W * H) / 44000))
    NX = Math.ceil(W / CELL) + 2
    NY = Math.ceil(H / CELL) + 2
    N = NX * NY
    offsetX = (W - NX * CELL) * 0.5
    offsetY = (H - NY * CELL) * 0.5
    density = new Float32Array(N)
    densityNext = new Float32Array(N)
    dye = new Float32Array(N)
    dyeNext = new Float32Array(N)
    target = new Float32Array(N)
    threshold = new Float32Array(N)
    phase = new Float32Array(N)
    refreshTarget()
    for (let y = 0, k = 0; y < NY; y++)
      for (let x = 0; x < NX; x++, k++) {
        threshold[k] = hash(x, y, seed + 5)
        phase[k] = hash(x, y, seed + 91)
        density[k] = target[k]
      }
    if (!pointer.initialized) {
      pointer.x = W * 0.48
      pointer.y = H * 0.59
      pointer.px = pointer.x
      pointer.py = pointer.y
    } else {
      pointer.x = clamp(pointer.x, 0, W)
      pointer.y = clamp(pointer.y, 0, H)
    }
    nextTarget = time + 0.42
    makePalette()
    dirty = true
    draw()
  }

  function sample(a, x, y) {
    x = clamp(x, 0, NX - 1.001)
    y = clamp(y, 0, NY - 1.001)
    const i = x | 0
    const j = y | 0
    const k = j * NX + i
    const fx = x - i
    const fy = y - j
    return mix(mix(a[k], a[k + 1], fx), mix(a[k + NX], a[k + NX + 1], fx), fy)
  }

  function step(dt) {
    const p = presets[config.preset]
    time += dt
    if (time >= nextTarget) {
      refreshTarget()
      nextTarget = time + 0.45
    }
    const flow = p.flow
    const s = H / CELL
    const t = time
    // Moving vortices form an incompressible, continuously changing flow field.
    // Velocity is the curl of smooth Gaussian stream functions.
    vortices = [
      [NX * (0.31 + 0.105 * Math.sin(t * 0.13)), NY * (0.33 + 0.12 * Math.cos(t * 0.17)), s * 0.26, s * 0.105],
      [NX * (0.46 + 0.08 * Math.cos(t * 0.16 + 1.7)), NY * (0.73 + 0.1 * Math.sin(t * 0.13)), s * 0.23, -s * 0.115],
      [NX * (0.89 + 0.05 * Math.sin(t * 0.14 + 2)), NY * (0.6 + 0.16 * Math.cos(t * 0.11)), s * 0.29, s * 0.13],
      [NX * (0.18 + 0.055 * Math.sin(t * 0.21)), NY * (0.92 + 0.13 * Math.cos(t * 0.15 + 1)), s * 0.19, -s * 0.09],
      [NX * (0.7 + 0.08 * Math.sin(t * 0.11)), NY * (0.2 + 0.1 * Math.sin(t * 0.18 + 1)), s * 0.25, -s * 0.07],
    ]
    const vx = pointer.vx
    const vy = pointer.vy
    pointer.vx *= Math.exp(-dt * 8)
    pointer.vy *= Math.exp(-dt * 8)
    const live = pointer.active && (pointer.kind === 'mouse' || performance.now() - pointer.last < 2200)
    pointer.heat = mix(pointer.heat, live ? 1 : 0, 1 - Math.exp(-dt * (live ? 6 : 1.5)))
    const px = (pointer.x - offsetX) / CELL - 0.5
    const py = (pointer.y - offsetY) / CELL - 0.5
    const rad = clamp(Math.min(W, H) * 0.23, 100, 225) / CELL
    const rad2 = rad * rad
    for (let i = wakes.length - 1; i >= 0; i--) {
      wakes[i].age += dt
      if (wakes[i].age > 3.4) wakes.splice(i, 1)
    }
    const renew = 1 - Math.exp(-p.replenish * dt)
    const dyeDecay = Math.exp(-dt * 0.82)
    for (let y = 0, k = 0; y < NY; y++)
      for (let x = 0; x < NX; x++, k++) {
        let fx = s * 0.014 * Math.sin((y / NY) * 5.4 + t * 0.31)
        let fy = -s * 0.013 * p.lift
        for (let i = 0; i < vortices.length; i++) {
          const v = vortices[i]
          const dx = x - v[0]
          const dy = y - v[1]
          const r = v[2]
          const q = (dx * dx + dy * dy) / (r * r)
          if (q < 9) {
            const f = (v[3] / r) * Math.exp(-q * 0.75)
            fx -= dy * f
            fy += dx * f
          }
        }
        fx *= flow
        fy *= flow
        const dx = x - px
        const dy = y - py
        const d2 = dx * dx + dy * dy
        let influence = 0
        if (pointer.heat > 0.002 && d2 < rad2 * 4) {
          influence = Math.exp((-d2 / rad2) * 1.65) * pointer.heat
          const push = config.interaction * influence
          // An outward pressure pocket, drag from the moving pointer, and a curl.
          // The pressure creates a clear hole in the smoke instead of a glowing cursor.
          fx += (dx * 0.68 - dy * 1.05 + vx * 0.52) * push
          fy += (dy * 0.68 + dx * 1.05 + vy * 0.52) * push
        }
        for (let i = 0; i < wakes.length; i++) {
          const w = wakes[i]
          const wx = x - w.x
          const wy = y - w.y
          const rr = w.r * (1 + w.age * 0.16)
          const q = (wx * wx + wy * wy) / (rr * rr)
          if (q < 5) {
            const f = Math.exp(-q * 1.3 - w.age * 1.4) * w.power
            fx += (-wy * 0.86 + wx * 0.28) * f
            fy += (wx * 0.86 + wy * 0.28) * f
          }
        }
        const bx = x - fx * dt
        const by = y - fy * dt
        const adv = sample(density, bx, by)
        // Gentle replenishment preserves smoke masses over long running sessions.
        // At screen edges the stronger source feeds new wisps into the flow.
        const edge = x < 3 || x > NX - 4 || y < 3 || y > NY - 4 ? 3.2 : 1
        let d = mix(adv, target[k], Math.min(1, renew * edge))
        if (influence > 0.7) d *= 1 - dt * 0.12 * config.interaction * influence
        densityNext[k] = clamp(d)
        const old = sample(dye, bx, by) * dyeDecay
        dyeNext[k] = clamp(Math.max(old, influence * 1.18 * smooth(0.015, 0.2, d)))
      }
    ;[density, densityNext] = [densityNext, density]
    ;[dye, dyeNext] = [dyeNext, dye]
  }

  function draw() {
    ctx.fillStyle = `rgb(${baseColor.join(',')})`
    ctx.fillRect(0, 0, W, H)
    const paths = new Array(palette.length)
    const size = Math.max(1, Math.round(CELL * 0.73 * DPR) / DPR)
    const inset = (CELL - size) * 0.5
    const px = (pointer.x - offsetX) / CELL - 0.5
    const py = (pointer.y - offsetY) / CELL - 0.5
    const rr = Math.pow(clamp(Math.min(W, H) * 0.23, 100, 225) / CELL, 2)
    for (let y = 0, k = 0; y < NY; y++)
      for (let x = 0; x < NX; x++, k++) {
        const d = density[k]
        if (d < 0.025) continue
        // Dithering reveals only a fraction of the squares along diffuse edges.
        // The lattice is fixed, but the density travels and rearranges organically.
        const prob = Math.pow(d, 1.04) * 0.98
        const reveal = smooth(threshold[k] - 0.055, threshold[k] + 0.055, prob)
        if (reveal < 0.035) continue
        const dx = x - px
        const dy = y - py
        const local = pointer.heat * Math.exp((-(dx * dx + dy * dy) / rr) * 1.45)
        const emphasis = clamp(Math.max(dye[k], local) * 1.3)
        const a = clamp(mix(0.31 + d * 0.69, 1, emphasis * 0.82) * reveal * mix(0.86 + 0.14 * phase[k], 1, emphasis))
        const level = Math.min(15, Math.round(a * 15))
        if (level === 0) continue
        const tone = Math.round(emphasis * 8)
        const i = level * 9 + tone
        if (!paths[i]) paths[i] = new Path2D()
        const X = Math.round((offsetX + x * CELL + inset) * DPR) / DPR
        const Y = Math.round((offsetY + y * CELL + inset) * DPR) / DPR
        paths[i].rect(X, Y, size, size)
      }
    for (let i = 0; i < paths.length; i++)
      if (paths[i]) {
        ctx.fillStyle = palette[i]
        ctx.fill(paths[i])
      }
    dirty = false
  }

  let lastDraw = 0
  let acc = 0

  function frame(now) {
    if (dead) return
    raf = requestAnimationFrame(frame)
    if (document.hidden) {
      clock = now
      acc = 0
      return
    }
    const elapsed = clock ? Math.min((now - clock) / 1000, 0.08) : 0
    clock = now
    if (config.paused) {
      if (dirty) draw()
      return
    }
    acc += elapsed * config.speed
    // Fixed simulation steps, with independent display refresh. Cap catch-up work.
    const fixed = 1 / 30
    let n = 0
    while (acc >= fixed && n < 4) {
      step(fixed)
      acc -= fixed
      n++
    }
    if (n === 4) acc = Math.min(acc, fixed)
    if ((n || dirty) && now - lastDraw >= 1000 / 60) {
      draw()
      lastDraw = now
    }
  }

  function move(e) {
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const now = performance.now()
    if (x < 0 || x > W || y < 0 || y > H) {
      pointer.active = false
      return
    }
    const dt = Math.max(0.012, Math.min(0.1, (now - pointer.last) / 1000 || 0.016))
    if (pointer.initialized && now - pointer.last < 250) {
      pointer.vx = mix(pointer.vx, clamp((x - pointer.x) / CELL / dt, -90, 90), 0.34)
      pointer.vy = mix(pointer.vy, clamp((y - pointer.y) / CELL / dt, -90, 90), 0.34)
    }
    pointer.initialized = true
    pointer.x = x
    pointer.y = y
    pointer.active = true
    pointer.kind = e.pointerType || 'mouse'
    pointer.last = now
    if (config.paused) {
      pointer.heat = 1
      dirty = true
    }
  }

  function down(e) {
    move(e)
    if (!pointer.active) return
    wakes.push({
      x: (pointer.x - offsetX) / CELL - 0.5,
      y: (pointer.y - offsetY) / CELL - 0.5,
      r: (Math.min(W, H) * 0.16) / CELL,
      power: (e.shiftKey ? -1 : 1) * 3.8 * config.interaction,
      age: 0,
    })
    if (wakes.length > 5) wakes.shift()
  }

  function set(next = {}) {
    const old = { ...config }
    Object.assign(config, next)
    config.theme = config.theme === 'light' ? 'light' : 'dark'
    config.preset = clamp(Math.round(Number(config.preset) || 0), 0, presets.length - 1)
    config.cell = clamp(Number(config.cell) || 8, 4, 20)
    config.speed = clamp(Number(config.speed) || 1, 0.1, 3)
    config.density = clamp(Number(config.density) || 1, 0.25, 2)
    config.interaction = clamp(Number(config.interaction) || 0, 0, 3)
    if (old.cell !== config.cell || old.preset !== config.preset || old.density !== config.density) {
      resize()
    } else {
      makePalette()
      dirty = true
      draw()
    }
    return { ...config }
  }

  function reset() {
    seed += 17
    time = 0
    wakes.length = 0
    resize()
  }

  on(window, 'pointermove', move, { passive: true })
  on(window, 'pointerdown', down, { passive: true })
  on(window, 'pointerout', (e) => {
    if (!e.relatedTarget) pointer.active = false
  })
  on(window, 'pointerup', (e) => {
    if (e.pointerType !== 'mouse') pointer.active = false
  }, { passive: true })
  on(window, 'pointercancel', () => (pointer.active = false), { passive: true })
  on(window, 'blur', () => (pointer.active = false))
  on(window, 'resize', resize, { passive: true })
  const observer =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          if (
            Math.abs(canvas.clientWidth - W) > 0.5 ||
            Math.abs(canvas.clientHeight - H) > 0.5
          )
            resize()
        })
      : null
  observer?.observe(canvas)
  resize()
  raf = requestAnimationFrame(frame)
  return {
    set,
    reset,
    get: () => ({ ...config }),
    destroy() {
      dead = true
      cancelAnimationFrame(raf)
      observer?.disconnect()
      for (const [el, e, f, o] of listeners) el.removeEventListener(e, f, o)
    },
  }
}
