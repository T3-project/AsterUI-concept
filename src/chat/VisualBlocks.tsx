import { tr } from "../i18n"
import { months, phrases, series } from "./sampleData"
import { useId, useState } from "react"
import { FileText, Folder, Layers } from "lucide-react"
import "./visual-blocks.css"

type VisualBlockProps = { kind: "chart" | "media" | "diagram"; seed: number; values?:number[] }

function Chart({ variant,values=series[variant] }: { variant: number; values?:number[] }) {
  const fill = useId()
  const [selected, select] = useState(values.length - 1)
  const points = values.map((value, i) => `${i * 25},${100 - value}`).join(" ")

  return (
    <div className="chat-chart">
      <div className="chat-chart-heading">
        <span>{phrases[variant][0]} {phrases[variant][1].toLowerCase()}</span>
        <span>{tr(months[selected])} <strong>{values[selected]}%</strong></span>
      </div>
      <div className="chat-chart-plot">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true">
          <defs>
            <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#539bff" stopOpacity=".28" />
              <stop offset="1" stopColor="#539bff" stopOpacity=".02" />
            </linearGradient>
          </defs>
          <path d="M0 0H100 M0 50H100 M0 100H100" vectorEffect="non-scaling-stroke"
            stroke="#e1e5eb" strokeDasharray="3 3" />
          <polygon points={`0,100 ${points} 100,100`} fill={`url(#${fill})`} />
          <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {values.map((value, i) => (
          <button type="button" key={months[i]} style={{ left: i * 25 + "%" }}
            aria-label={`${tr(months[i])} ${value}%`} aria-pressed={selected === i}
            onPointerEnter={() => select(i)} onClick={() => select(i)}>
            <span style={{ bottom: value + "%" }} />
            <small>{tr(months[i])}</small>
          </button>
        ))}
      </div>
    </div>
  )
}

function Diagram({ variant }: { variant: number }) {
  const [source, left, right] = phrases[variant]
  return (
    <div className="chat-diagram" role="img" aria-label={source+" "+tr("branches into")+" "+left+", "+right}>
      <span><Layers size={14} />{source}</span>
      <svg width="50%" height="34" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true">
        <path d="M50 0V8Q50 16 44 16H6Q0 16 0 24V34 M50 8Q50 16 56 16H94Q100 16 100 24V34"
          vectorEffect="non-scaling-stroke" stroke="#92a5c0" strokeWidth="1.4" fill="none" />
      </svg>
      <span><Folder size={14} />{left}</span>
      <span><FileText size={14} />{right}</span>
    </div>
  )
}

const skies = [
  ["#7ba7cf", "#ffd9bd", "#ffc591"],
  ["#667eb2", "#f3bad1", "#ffb29d"],
  ["#6ea7d2", "#d2eeff", "#ffedc9"],
]

function Landscape({ variant }: { variant: number }) {
  const id = useId()
  const [top, horizon, light] = skies[variant]
  return (
    <>
      <svg className="chat-landscape" viewBox="0 0 720 320" preserveAspectRatio="xMidYMid slice"
        role="img" aria-label={tr("A white sailboat on an alpine lake between pine-covered hills")}>
        <defs>
          <linearGradient id={id + "sky"} x2="0" y2="1">
            <stop stopColor={top} /><stop offset="1" stopColor={horizon} />
          </linearGradient>
          <linearGradient id={id + "lake"} x2="0" y2="1">
            <stop stopColor="#9fc6df" /><stop offset="1" stopColor="#315982" />
          </linearGradient>
          <path id={id + "pine"} d="M0 0L-7 22L-3 20L-11 37L-5 34L-15 54H15L5 34L11 37L3 20L7 22Z" />
        </defs>
        <rect width="720" height="192" fill={`url(#${id}sky)`} />
        <circle cx="406" cy="124" r="42" fill={light} opacity=".32" />
        <circle cx="406" cy="124" r="25" fill="#fff6dd" />
        <path fill="#fffbeb" opacity=".55" d="M44 88L181 79L303 88Z M436 105L530 99L606 105Z M309 128L360 124L430 128Z" />
        <path fill="#919abb" d="M0 80L180 136L217 122L253 140L301 99L358 148L373 139L421 164L485 111L513 131L720 86V192H0Z" />
        <path fill="#fffafa" opacity=".8" d="M268 127L301 99L336 129L308 114L311 120L298 111L296 121L290 116Z" />
        <path fill="#6585ac" d="M0 89L154 128L227 116L274 144L306 149L378 184L438 154L481 146L562 92L720 123V192H0Z" />
        <path fill="#3d668c" d="M0 117Q142 122 229 153T348 192H0Z M401 192L550 144L720 105V192Z" />
        <path fill="none" stroke="#364f6e" strokeWidth="2" strokeLinecap="round"
          d="M333 91q6 0 9 4q3-6 10-7 M352 102q4 0 6 3q2-4 7-5" />
        <rect y="192" width="720" height="128" fill={`url(#${id}lake)`} />
        <path stroke="#ffefcf" strokeLinecap="round" opacity=".9" strokeWidth="2.5"
          d="M391 196h26 M399 201h25 M392 207h17 M404 215h12 M408 232h20" />
        <path stroke="#cce5f4" strokeLinecap="round" opacity=".7" strokeWidth="2"
          d="M269 209h63 M308 216h11 M322 241h45 M371 228h29 M427 208h86 M383 259h116" />
        <path fill="#fffdf4" d="M378 186V219H355Z M381 195L394 219H381Z" />
        <path fill="#274566" d="M353 221H395L388 227H360Z" />
        <g fill="#224666">
          <path d="M0 172L232 224L354 272L455 238L549 202L720 180V320H0Z" />
          {[120, 180, 212, 246, 466, 492, 520, 583].map((x, i) => (
            <use key={x} href={"#" + id + "pine"}
              transform={`translate(${x} ${230 - Math.abs(x - 360) * .32 - i % 3 * 8}) scale(${1 + i % 3 * .3})`} />
          ))}
        </g>
        <path fill="#152f4e" d="M0 184Q260 238 373 309L720 214V320H0Z" />
      </svg>
      <figcaption className="chat-landscape-caption">Lorem ipsum dolor sit amet.</figcaption>
    </>
  )
}

export function VisualBlock({ kind, seed,values }: VisualBlockProps) {
  const variant = Math.abs(Math.trunc(seed)) % 3
  return (
    <figure className={`chat-visual chat-visual-${kind}`}>
      {kind === "chart" && <Chart variant={variant} values={values} />}
      {kind === "media" && <Landscape variant={variant} />}
      {kind === "diagram" && <Diagram variant={variant} />}
    </figure>
  )
}
