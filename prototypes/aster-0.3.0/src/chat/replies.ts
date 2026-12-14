// Draw without replacement so a short demo shows a variety of formats.
const features = ["code", "table", "chart", "media", "diagram", "artifact", "interactive"] as const
const details = ["citation", "tool", "progress", "error"] as const

export type BlockKind = "markdown" | typeof features[number] | typeof details[number]
export type Reply = { seed: number; blocks: BlockKind[] }

const formats = new Set<string>(["markdown", ...features, ...details])

export function isReply(reply: Reply | undefined): reply is Reply {
  return !!reply && Number.isSafeInteger(reply.seed) && Array.isArray(reply.blocks)
    && reply.blocks.length > 0 && reply.blocks.every(kind => formats.has(kind))
    && new Set(reply.blocks).size === reply.blocks.length
}

function pool<T>(options: readonly T[], random: () => number) {
  const remaining: T[] = []
  return (exclude?: T) => {
    if (!remaining.length) remaining.push(...options)
    const candidates = remaining.filter(item => item !== exclude)
    const choice = candidates[Math.floor(random() * candidates.length)]
    remaining.splice(remaining.indexOf(choice), 1)
    return choice
  }
}

export function createReplySampler(random = Math.random) {
  const feature = pool(features, random)
  const detail = pool(details, random)
  let previous: typeof features[number] | undefined
  // Skip the demo timeout on the first turn and avoid repeats at pool boundaries.
  let previousDetail: typeof details[number] = "error"

  return (): Reply => {
    const main = feature(previous)
    const extra = detail(previousDetail)
    const blocks: BlockKind[] = ["markdown", main]
    previous = main
    previousDetail = extra
    if (random() < 0.25) {
      previous = feature(main)
      blocks.push(previous)
    }
    // Keep simulated work before the result, and notes after it.
    if (extra === "tool" || extra === "progress") blocks.splice(1, 0, extra)
    else blocks.push(extra)
    return { seed: Math.floor(random() * 1_000_000), blocks }
  }
}
