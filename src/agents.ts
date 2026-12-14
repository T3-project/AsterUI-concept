export type Agent = {
  id: "coding" | "plan" | "review" | "research"
  name: string
  status: "running" | "waiting" | "completed" | "idle"
  activity: string
  notification?: { title: string; detail: string }
}

export const agents: Agent[] = [
  {
    id: "coding",
    name: "Coding Agent",
    status: "running",
    activity: "Writing unit tests",
  },
  {
    id: "review",
    name: "Review Agent",
    status: "completed",
    activity: "Reviewed your changes",
    notification: {
      title: "Review complete",
      detail: "The review agent has finished checking your changes.",
    },
  },
  {
    id: "plan",
    name: "Planning Agent",
    status: "waiting",
    activity: "Waiting for plan approval",
    notification: {
      title: "Plan ready",
      detail: "The planning agent has prepared a task list for review.",
    },
  },
  {
    id: "research",
    name: "Research Agent",
    status: "idle",
    activity: "Ready for a new task",
  },
]
