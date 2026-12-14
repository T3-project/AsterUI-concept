import { tr, locale } from "./i18n"
import type { Studio } from "./useStudio"
import { useId, useState, useEffect, useEffectEvent } from "react"
import { CalendarClock, Clock, Plus, X } from "lucide-react"
import "./sidebar-panel.css"
import "./automations.css"

type Automation = {
  id: string
  name: string
  schedule: string
  time: string
  enabled: boolean
  prompt?:string;target?:string;last?:string;history?:string[]
}

const storageKey = "aster.automations.v1"
const examples: Automation[] = [
  { id: "summary", name: "Daily project summary", schedule: "Weekdays", time: "09:00", enabled: true },
  { id: "review", name: "Review open PRs", schedule: "Daily", time: "15:00", enabled: true },
  { id: "report", name: "Weekly report", schedule: "Every Friday", time: "17:00", enabled: false },
]

function loadAutomations(): Automation[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null")
    if (Array.isArray(saved) && saved.every(item => item && typeof item.enabled === "boolean" &&
      [item.id, item.name, item.schedule, item.time].every(value => typeof value === "string"))) return saved
  } catch { /* Fall back to the demo list. */ }
  return examples
}

export default function Automations({studio:s}:{studio:Studio}) {
  const id = useId()
  const [items, setItems] = useState(loadAutomations)
  const [creating, setCreating] = useState(false)
  const [unsaved, setUnsaved] = useState(false)

  function save(next: Automation[]) {
    setItems(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setUnsaved(false)
    } catch { setUnsaved(true) }
  }

  const displayName=(item:Automation)=>examples.some(x=>x.id===item.id)?tr(item.name):item.name
  function run(item:Automation){
    const now=new Date()
    const stamp=now.toLocaleString(locale())
    s.runAutomation(displayName(item),item.prompt||displayName(item),item.target)
    save(items.map(x=>x===item?{...x,last:now.toDateString(),history:[stamp,...(x.history??[])].slice(0,20)}:x))
  }
  const tick=useEffectEvent(()=>{
      const d=new Date()
      const day=d.toLocaleDateString("en-US",{weekday:"long"})
      const due=items.find(x=>x.enabled&&x.last!==d.toDateString()&&d.toTimeString().slice(0,5)===x.time&&
        (x.schedule==="Daily"||x.schedule==="Every "+day||(x.schedule==="Weekdays"&&d.getDay()>0&&d.getDay()<6)))
      if(due)run(due)
  })
  useEffect(()=>{
    const timer=setInterval(tick,5000)
    return ()=>clearInterval(timer)
  },[])
  return <>
    <button type="button" className="sidebar-item sidebar-panel-trigger automations-trigger" aria-label={tr("Automations")} title={tr("Automations")} popoverTarget={id} aria-haspopup="dialog">
      <Clock />
      <span>{tr("Automations")}</span>
    </button>
    <section id={id} className="sidebar-panel automations-panel" popover="auto" role="dialog"
      aria-label={tr("Automations")} onToggle={event => {
        if (event.newState === "closed") setCreating(false)
      }}>
      <header>
        <strong>{tr(creating ? "New automation" : "Automations")}</strong>
        {!creating && <span>{items.length}</span>}
        <button type="button" aria-label={tr("Close automations")} popoverTarget={id} popoverTargetAction="hide">
          <X size={15} />
        </button>
      </header>
      {creating ? (
        <form onSubmit={event => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const name = String(data.get("name")).trim()
          if (!name) return
          save([{ id: crypto.randomUUID(), name, schedule: String(data.get("schedule")),
            time: String(data.get("time")), prompt:String(data.get("prompt")),target:String(data.get("target")),enabled: true }, ...items])
          setCreating(false)
        }}>
          <label>{tr("Name")}
            <input autoFocus required pattern=".*\S.*" maxLength={80} name="name" placeholder={tr("Summarize recent changes")} />
          </label>
          <label className="wide">{tr("Prompt")}<input name="prompt" placeholder={tr("Defaults to the name")}/></label>
          <label className="wide">{tr("Destination")}<select name="target"><option value="">{tr("New conversation")}</option>
            {s.chats.sessions.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}
          </select></label>
          <label>{tr("Repeat")}
            <select name="schedule">
              <option value="Daily">{tr("Daily")}</option>
              <option value="Weekdays">{tr("Weekdays")}</option>
              {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day =>
                <option key={day} value={"Every "+day}>{tr("Every")} {tr(day)}</option>)}
            </select>
          </label>
          <label>{tr("Time")}
            <input type="time" name="time" required defaultValue="09:00" />
          </label>
          <footer>
            <button type="button" onClick={() => setCreating(false)}>{tr("Cancel")}</button>
            <button type="submit">{tr("Create")}</button>
          </footer>
        </form>
      ) : <>
        <button type="button" className="new-automation" onClick={() => setCreating(true)}>
          <Plus size={15} /> {tr("New automation")}
        </button>
        <small className="schedule-tip">{tr("Local time · schedules run while this tab is open.")}</small>
        <ul>
          {items.map(item => (
            <li key={item.id}>
              <span className="panel-icon"><CalendarClock size={17} /></span>
              <div>
                <strong>{displayName(item)}</strong>
                <small>{tr(item.schedule)} · {item.time}</small>
                <details><summary>{tr("History ·")} {item.history?.length??0}</summary>
                  <small>{item.prompt||displayName(item)} → {s.chats.sessions.find(x=>x.id===item.target)?.title??tr("New conversation")}</small>
                  {item.history?.map((stamp,i)=><small key={i}>{stamp}</small>)}
                </details>
                <button className="mini" onClick={()=>run(item)}>{tr("Run now")}</button>
              </div>
              <button type="button" className="panel-switch" role="switch" aria-label={displayName(item)}
                aria-checked={item.enabled} title={tr(item.enabled ? "Turn off" : "Turn on")}
                onClick={() => save(items.map(entry => entry.id === item.id
                  ? { ...entry, enabled: !entry.enabled } : entry))} />
            </li>
          ))}
        </ul>
      </>}
      {unsaved && <small role="alert">{tr("Changes could not be saved on this device.")}</small>}
    </section>
  </>
}
