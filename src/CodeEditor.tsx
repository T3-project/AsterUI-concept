import type { Source } from "./work"
import type { Preferences } from "./preferences"
import { useLayoutEffect, useRef } from "react"
import { editor, MarkerSeverity, Uri } from "monaco-editor/editor"
import EditorWorker from "monaco-editor/editor/editor.worker.js?worker"
import "monaco-editor/features/codicon/register"
import "monaco-editor/features/bracketMatching/register"
import "monaco-editor/features/clipboard/register"
import "monaco-editor/features/comment/register"
import "monaco-editor/features/contextmenu/register"
import "monaco-editor/features/find/register"
import "monaco-editor/features/folding/register"
import "monaco-editor/features/linesOperations/register"
import "monaco-editor/features/multicursor/register"
import "monaco-editor/features/snippet/register"
import "monaco-editor/features/suggest/register"
import "monaco-editor/features/wordOperations/register"
import "monaco-editor/languages/definitions/typescript/register"
import "monaco-editor/languages/definitions/javascript/register"
import "monaco-editor/languages/definitions/css/register"
import "monaco-editor/languages/definitions/cpp/register"
import "monaco-editor/languages/definitions/csharp/register"
import "monaco-editor/languages/definitions/java/register"
import "monaco-editor/languages/definitions/html/register"
import "monaco-editor/languages/definitions/python/register"
import "monaco-editor/languages/definitions/markdown/register"
import "monaco-editor/languages/definitions/shell/register"
import { type Draft, type DraftController } from "./drafts"

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }

editor.defineTheme("aster", {
  base: "vs", inherit: true,
  rules: [
    { token: "keyword", foreground: "8441AD" },
    { token: "number", foreground: "1461AC" },
    { token: "string", foreground: "117359" },
    { token: "comment", foreground: "778397", fontStyle: "italic" },
    { token: "type.identifier", foreground: "116988" },
    { token: "delimiter", foreground: "576373" },
  ],
  colors: {
    "editor.foreground": "#283040",
    "editor.background": "#FFFFFF",
    "editorLineNumber.foreground": "#9A9EAA",
    "editorLineNumber.activeForeground": "#495269",
    "editor.lineHighlightBackground": "#F5F7FB",
    "editor.lineHighlightBorder": "#00000000",
    "editorCursor.foreground": "#2975E2",
    "editor.selectionBackground": "#CFE3FF",
    "editorIndentGuide.background1": "#EEF0F4",
    "editorIndentGuide.activeBackground1": "#DCE2ED",
  },
})

type DocumentState = {
  model: editor.ITextModel
  view: editor.ICodeEditorViewState | null
}

import type { EditorStatus } from "./StatusBar"

export default function CodeEditor({ onSelection, preferences, file, files, jump, onEdit, onStatus }: {
  onSelection:(source?:Source)=>void
  preferences: Preferences
  onStatus: (value: EditorStatus) => void
  files: Draft[]
  jump: DraftController["jump"]
  file: Draft
  onEdit: (name: string, text: string) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const instance = useRef<editor.IStandaloneCodeEditor | null>(null)
  const documents = useRef(new Map<string, DocumentState>())
  useLayoutEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const code = editor.create(host.current!, {
      model: null, theme: "aster", automaticLayout: true,
      fontFamily: '"JetBrains Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace',
      fontSize: 13, lineHeight: 21, padding: { top: 12, bottom: 12 },
      minimap: { enabled: false }, stickyScroll: { enabled: false },
      scrollBeyondLastLine: false, lineNumbersMinChars: 2,
      lineDecorationsWidth: 12, glyphMargin: false, wordWrap: "on",
      wrappingIndent: "same", renderLineHighlight: "all",
      scrollbar: { verticalScrollbarSize: 7, horizontalScrollbarSize: 7 },
      overviewRulerLanes: 0, hideCursorInOverviewRuler: true,
      overviewRulerBorder: false, cursorBlinking: "solid",
      folding: true, links: false, contextmenu: true,
      find: { addExtraSpaceOnTop: false },
    })
    const updateMotion = () => code.updateOptions({
      cursorSmoothCaretAnimation: motion.matches ? "off" : "on",
      smoothScrolling: !motion.matches,
    })
    updateMotion()
    motion.addEventListener("change", updateMotion)
    const theme=()=>editor.setTheme(document.documentElement.dataset.theme==="dark"?"vs-dark":"aster")
    const observer=new MutationObserver(theme)
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]})
    theme()
    const find=()=>code.getAction("actions.find")?.run()
    const focus=()=>code.focus()
    window.addEventListener("aster-find",find)
    window.addEventListener("aster-editor",focus)
    instance.current = code
    const cache = documents.current
    return () => {
      motion.removeEventListener("change", updateMotion)
      observer.disconnect()
      window.removeEventListener("aster-find",find)
      window.removeEventListener("aster-editor",focus)
      code.dispose()
      instance.current = null
      cache.forEach(doc => doc.model.dispose())
      cache.clear()
    }
  }, [])

  const { codeSize, wrap, minimap, mono } = preferences
  useLayoutEffect(() => {
    instance.current?.updateOptions({
      fontFamily:mono+", monospace",fontSize: Number(codeSize), lineHeight: Number(codeSize) + 8,
      wordWrap: wrap ? "on" : "off", minimap: { enabled: minimap },
    })
  }, [codeSize, wrap, minimap, mono])

  // Discard obsolete models so a new file can reuse a deleted or renamed path.
  useLayoutEffect(() => {
    const names = new Set(files.map(item => item.name))
    const cache = documents.current
    for (const [name, doc] of cache) {
      if (names.has(name)) continue
      cache.delete(name)
      doc.model.dispose()
    }
  }, [files])

  useLayoutEffect(() => {
    const code = instance.current!
    const cache = documents.current
    let doc = cache.get(file.name)
    if (!doc) {
      const uri = Uri.from({ scheme: "inmemory", path: "/" + file.name })
      const model = editor.createModel(file.text, undefined, uri)
      model.updateOptions({ tabSize: 2, insertSpaces: true })
      doc = { model, view: null }
      cache.set(file.name, doc)
    }
    const switching = cache.size > 1
    code.setModel(doc.model)
    code.updateOptions({ ariaLabel: file.name })
    if (doc.view) code.restoreViewState(doc.view)
    if (switching) code.focus()
    const id = doc.model.getLanguageId()
    const labels: Record<string, string> = {
      c: "C", cpp: "C++", csharp: "C#", typescript: "TypeScript", javascript: "JavaScript", html: "HTML", css: "CSS", plaintext: "Plain text",
    }
    const publish = () => {
      const markers = editor.getModelMarkers({})
      const { lineNumber, column } = code.getPosition()!
      onStatus({ lineNumber, column, language: labels[id] ?? id,
        errors: markers.filter(m => m.severity === MarkerSeverity.Error).length,
        warnings: markers.filter(m => m.severity === MarkerSeverity.Warning).length })
    }
    publish()
    onSelection()
    const selection = code.onDidChangeCursorSelection(({selection})=>{
      onSelection(selection.isEmpty()?undefined:{kind:"Selection",name:file.name+":"+selection.startLineNumber+"-"+selection.endLineNumber,text:doc!.model.getValueInRange(selection)})
    })
    const cursor = code.onDidChangeCursorPosition(publish)
    const diagnostics = editor.onDidChangeMarkers(publish)
    const { model } = doc
    const listener = model.onDidChangeContent(() => onEdit(file.name, model.getValue()))
    return () => {
      selection.dispose()
      cursor.dispose()
      diagnostics.dispose()
      listener.dispose()
      doc.view = code.saveViewState()
      code.setModel(null)
    }
    // Monaco owns the live buffer. Only switch models when the file changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file.name, onEdit, onStatus])

  useLayoutEffect(() => {
    const model=documents.current.get(file.name)?.model
    if(model&&model.getValue()!==file.text) model.setValue(file.text)
  },[file])

  useLayoutEffect(() => {
    if (!jump || jump.name !== file.name) return
    const code = instance.current!
    const target = { lineNumber: jump.line, column: jump.column }
    code.setPosition(target)
    code.revealPositionInCenter(target)
    code.focus()
  }, [file.name, jump])

  return (
    <div className="code-surface">
      <div className="code-host" ref={host} />
    </div>
  )
}
