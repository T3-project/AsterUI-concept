import { tr } from "./i18n"
import type {Studio} from "./useStudio"
import {useStored} from "./storage"
import { useId, useState } from "react"
import { BookOpen, GitPullRequest, LayoutGridPlus, MessagesSquare, PenTool, X } from "lucide-react"
import "./sidebar-panel.css"

const catalog = [
  { id: "github", name: "GitHub", description: "Issues and pull requests", Icon: GitPullRequest },
  { id: "notion", name: "Notion", description: "Pages and databases", Icon: BookOpen },
  { id: "figma", name: "Figma", description: "Designs and components", Icon: PenTool },
  { id: "slack", name: "Slack", description: "Channels and messages", Icon: MessagesSquare },
] as const

const key = "aster.plugins.v1"
type Installed = Partial<Record<typeof catalog[number]["id"], boolean>>

function loadInstalled(): Installed {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null")
    if (saved && typeof saved === "object" && !Array.isArray(saved)) {
      return Object.fromEntries(catalog.filter(({ id }) => typeof saved[id] === "boolean")
        .map(({ id }) => [id, saved[id]]))
    }
  } catch { /* Use the demo defaults when storage is unavailable. */ }
  return { github: true, notion: false }
}

export default function Plugins({studio:s}:{studio:Studio}) {
  const [config,setConfig]=useStored<Record<string,{access:string;workspace:string}>>("aster.pluginConfig",{})
  const panelId = useId()
  const [installed, setInstalled] = useState(loadInstalled)
  const [unsaved, setUnsaved] = useState(false)

  function toggle(id: keyof Installed) {
    // Missing keys represent plugins that have not been installed yet.
    const next = { ...installed, [id]: !installed[id] }
    setInstalled(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setUnsaved(false)
    } catch { setUnsaved(true) }
  }

  return <>
    <button type="button" className="sidebar-item sidebar-panel-trigger plugins-trigger" aria-label={tr("Plugins")} title={tr("Plugins")}
      popoverTarget={panelId} aria-haspopup="dialog">
      <LayoutGridPlus />
      <span>{tr("Plugins")}</span>
    </button>
    <section id={panelId} className="sidebar-panel plugins-panel" popover="auto" role="dialog" aria-label={tr("Plugins")}>
      <header>
        <strong>{tr("Plugins")}</strong>
        <span>{Object.keys(installed).length} {tr("installed")}</span>
        <button type="button" aria-label={tr("Close plugins")} popoverTarget={panelId} popoverTargetAction="hide">
          <X size={15} />
        </button>
      </header>
      <div className="actions"><button onClick={() => s.ai.open("Plugins")}>{tr("Project plugins")}</button></div>
      <ul>
        {catalog.map(({ id, name, description, Icon }) => {
          const data=config[id]??{access:"Ask every time",workspace:""}
          const enabled = installed[id]
          const available = enabled === undefined
          return (
            <li key={id}>
              <span className="panel-icon"><Icon size={17} /></span>
              <div>
                <strong>{name}</strong>
                <small>{tr(description)}</small>
                {!available&&<details>
                  <summary>{tr("Configure")}</summary>
                  <label>{tr("Workspace")}<input className="job-input" value={data.workspace} placeholder={tr("Demo workspace")} onChange={e=>setConfig({...config,[id]:{...data,workspace:e.target.value}})}/></label>
                  <label>{tr("Permissions")}<select className="job-input" value={data.access} onChange={e=>setConfig({...config,[id]:{...data,access:e.target.value}})}>
                    <option value="Ask every time">{tr("Ask every time")}</option><option value="Read only">{tr("Read only")}</option><option value="Read and write">{tr("Read and write")}</option>
                  </select></label>
                  <button className="mini" disabled={!enabled} popoverTarget={panelId} popoverTargetAction="hide"
                    onClick={()=>s.attach({kind:"Plugin",name,text:description+" · "+(data.workspace||"Demo workspace")+" · "+data.access})}>{tr("Add to prompt")}</button>
                </details>}
              </div>
              <button type="button" className={available ? "plugin-install" : "panel-switch"}
                role={available ? undefined : "switch"} aria-checked={enabled}
                aria-label={tr(available ? `Install ${name}` : name)}
                title={tr(available ? `Install ${name}` : enabled ? "Turn off" : "Turn on")}
                onClick={() => toggle(id)}>
                {available && tr("Install")}
              </button>
            </li>
          )
        })}
      </ul>
      {unsaved && <small role="alert">{tr("Changes could not be saved on this device.")}</small>}
    </section>
  </>
}
