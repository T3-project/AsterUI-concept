import { months, paragraphs, phrases, samples, series } from "./sampleData.ts"
import type { Reply } from "./replies"
import type { Session } from "./sessions"

export function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d").replace(/\s+/g, " ").trim()
}

// The prototype persists seeds and block kinds, not HTML.
export function replyText({ blocks, seed }: Reply) {
  const i = Math.abs(seed) % 3
  const title = samples[i][0] + ".md"
  return blocks.map(kind => {
    switch (kind) {
      case "markdown": return [
        paragraphs[0],
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam. Quis nostrud exercitation.",
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis aute irure dolor in reprehenderit in voluptate velit esse.",
      ][seed % 4]
      case "code": return seed % 2 ? 'JavaScript const lorem = ["ipsum", "dolor"] for (const word of lorem) { console.log(word) }'
        : 'Python def lorem(ipsum): return ipsum.title() print(lorem("dolor sit amet"))'
      case "table": return "Lorem Ipsum Dolor " + ["Amet", "Elit", "Veniam"].map((name, j) =>
        `${name} ${(seed + j * 37) % 91 + 10} ${(Math.floor(seed / 9) + j * 23) % 79 + 20}%`).join(" ")
      case "citation": return (seed % 2 ? "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip."
        : "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt.") + ` Lorem ipsum · § ${seed % 9 + 1}.${seed % 7 + 1}`
      case "media": return "Lorem ipsum dolor sit amet."
      case "diagram": return phrases[i].join(" ")
      case "chart": return phrases[i].slice(0,2).join(" ") + " " + months.map((m,j) => m + " " + series[i][j] + "%").join(" ")
      case "artifact": return title + " Markdown " + paragraphs[i]
      case "interactive": return "Checklist " + samples[i].join(" ")
      case "tool": return "Search sample.md " + paragraphs.filter(p => p.toLowerCase().includes(["dolor","ut","in"][i])).join(" ")
      case "error": return "Demo timeout " + title
      case "progress": return "Preview ready " + title
    }
  }).join(" ")
}

export function searchSessions(sessions: readonly Session[], query: string) {
  const term = normalize(query)
  const results: { id: string; title: string; index?: number; snippet: string }[] = []
  const content: typeof results = []
  for (const { id, title, turns } of sessions) {
    if (!term || normalize(title).includes(term)) {
      results.push({ id, title, index: term && turns[0].prompt.text === title ? 0 : undefined, snippet: "" })
    }
    if (!term) continue
    turns.forEach(({ prompt, reply, work }, index) => {
      const fields = [prompt.text, prompt.attachment, work?.answer ?? replyText(reply), work?.artifact ?? "", ...(prompt.sources ?? []).map(s=>s.name)]
      for (const field of fields) {
        const text = field.replace(/\s+/g, " ").trim()
        const pos = normalize(text).indexOf(term)
        if (pos < 0) continue
        if (index === 0 && text === title) break
        const start = Math.max(0, pos - 20)
        content.push({ id, title, index, snippet: (start ? "…" : "") + text.slice(start, pos + term.length + 60) })
        break
      }
    })
  }
  return results.concat(content)
}
