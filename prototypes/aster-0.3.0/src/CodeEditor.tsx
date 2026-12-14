import { tr,locale } from "./i18n"
import { EditorBridge } from "./EditorBridge"
import { snippetMime } from "./workspaceLinks"
import type { Studio } from "./useStudio"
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
import "monaco-editor/features/dnd/register"
import "monaco-editor/features/stickyScroll/register"
import "monaco-editor/features/wordHighlighter/register"
import "monaco-editor/features/gotoLine/register"
import "monaco-editor/features/quickCommand/register"
import "monaco-editor/features/smartSelect/register"
import "monaco-editor/features/indentation/register"
import "monaco-editor/features/cursorUndo/register"
import "monaco-editor/features/readOnlyMessage/register"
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
  base: "vs",
  inherit: true,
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
    "editorIndentGuide.activeBackground1": "#D2DBEC",
    "editorStickyScroll.background": "#FCFDFF",
    "editorStickyScroll.border": "#E7EBF2",
    "editorStickyScroll.shadow": "#11182708",
    "editorBracketMatch.background": "#D6E8FF88",
    "editorBracketMatch.border": "#85A7D9",
    "editor.selectionHighlightBackground": "#B8DCFA66",
  },
})

type DocumentState = {
  model: editor.ITextModel
  view: editor.ICodeEditorViewState | null
}

import type { EditorStatus } from "./StatusBar"

export default function CodeEditor({
  onSelection,
  preferences,
  file,
  files,
  jump,
  onEdit,
  onStatus,
  reading,
  reference = false,
  studio,
}: {
  reading: boolean
  reference?: boolean
  studio?: Studio
  onSelection?: (source?: Source) => void
  preferences: Preferences
  onStatus?: (value: EditorStatus) => void
  files: Draft[]
  jump: DraftController["jump"]
  file: Draft
  onEdit?: (name: string, text: string) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const language=locale()
  const instance = useRef<editor.IStandaloneCodeEditor | null>(null)
  const documents = useRef(new Map<string, DocumentState>())
  useLayoutEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const code = editor.create(host.current!, {
      model: null,
      theme: "aster",
      automaticLayout: true,
      fontFamily: '"JetBrains Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace',
      fontSize: 13,
      lineHeight: 21,
      padding: { top: 6, bottom: 12 },
      minimap: { enabled: false },
      stickyScroll: { enabled: false },
      scrollBeyondLastLine: false,
      lineNumbersMinChars: 3,
      lineDecorationsWidth: 12,
      glyphMargin: false,
      wordWrap: "on",
      wrappingIndent: "same",
      renderLineHighlight: "all",
      scrollbar: { verticalScrollbarSize: 7, horizontalScrollbarSize: 7 },
      overviewRulerLanes: 0,
      hideCursorInOverviewRuler: true,
      overviewRulerBorder: false,
      cursorBlinking: "solid",
      folding: true,
      links: false,
      contextmenu: true,
      dragAndDrop: true,
      bracketPairColorization: { enabled: true },
      guides: { bracketPairs: "active", bracketPairsHorizontal: "active", highlightActiveIndentation: true },
      autoIndent: "full",
      autoClosingBrackets: "always",
      autoSurround: "languageDefined",
      renderLineHighlightOnlyWhenFocus: true,
      roundedSelection: true,
      occurrencesHighlight: "singleFile",
      selectionHighlight: true,
      find: { addExtraSpaceOnTop: false },
    })
    const updateMotion = () =>
      code.updateOptions({
        cursorSmoothCaretAnimation: motion.matches ? "off" : "on",
        smoothScrolling: !motion.matches,
      })
    updateMotion()
    motion.addEventListener("change", updateMotion)
    const theme = () =>
      editor.setTheme(document.documentElement.dataset.theme === "dark" ? "vs-dark" : "aster")
    const observer = new MutationObserver(theme)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })
    theme()
    const find = () => {
      code.focus()
      void code.getAction("actions.find")?.run()
    }
    const goToLine = () => {
      code.focus()
      void code.getAction("editor.action.gotoLine")?.run()
    }
    const focus = () => code.focus()
    if (!reference) {
      window.addEventListener("aster-find", find)
      window.addEventListener("aster-gotoLine", goToLine)
      window.addEventListener("aster-editor", focus)
    }
    instance.current = code
    const cache = documents.current
    return () => {
      motion.removeEventListener("change", updateMotion)
      observer.disconnect()
      window.removeEventListener("aster-find", find)
      window.removeEventListener("aster-gotoLine", goToLine)
      window.removeEventListener("aster-editor", focus)
      code.dispose()
      instance.current = null
      cache.forEach((doc) => doc.model.dispose())
      cache.clear()
    }
  }, [reference])

  const { codeSize, wrap, minimap, mono, lineNumbers, sticky, whitespace } = preferences
  useLayoutEffect(() => {
    instance.current?.updateOptions({
      fontFamily: mono + ", monospace",
      fontSize: Number(codeSize),
      lineHeight: Number(codeSize) + (reading ? 11 : 8),
      readOnly: reading,
      readOnlyMessage: {
        value: tr(reference ? "Read-only reference" : "Switch to Edit in Editor view to make changes."),
      },
      lineNumbers: lineNumbers ? "on" : "off",
      renderWhitespace: whitespace ? "all" : "selection",
      stickyScroll: { enabled: sticky, maxLineCount: 3 },
      wordWrap: wrap ? "on" : "off",
      minimap: { enabled: minimap && !reference, maxColumn: 72, renderCharacters: false },
    })
  }, [codeSize, wrap, minimap, mono, lineNumbers, sticky, whitespace, reading, reference, language])

  // Discard obsolete models so a new file can reuse a deleted or renamed path.
  useLayoutEffect(() => {
    const names = new Set(files.map((item) => item.name))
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
      const uri = Uri.from({ scheme: reference ? "reference" : "inmemory", path: "/" + file.name })
      const model = editor.createModel(file.text, undefined, uri)
      model.updateOptions({ tabSize: 2, insertSpaces: true })
      doc = { model, view: null }
      cache.set(file.name, doc)
    }
    const switching = cache.size > 1
    code.setModel(doc.model)
    code.updateOptions({ ariaLabel: file.name })
    if (doc.view) code.restoreViewState(doc.view)
    if (switching && !reference && !reading && !document.activeElement?.closest(".prompt-input")) code.focus()
    const id = doc.model.getLanguageId()
    const labels: Record<string, string> = {
      c: "C",
      cpp: "C++",
      csharp: "C#",
      typescript: "TypeScript",
      javascript: "JavaScript",
      html: "HTML",
      css: "CSS",
      plaintext: "Plain text",
    }
    const publish = () => {
      if (!onStatus) return
      const markers = editor.getModelMarkers({ resource: doc!.model.uri })
      const { lineNumber, column } = code.getPosition()!
      onStatus({
        lineNumber,
        column,
        language: labels[id] ?? id,
        errors: markers.filter((m) => m.severity === MarkerSeverity.Error).length,
        warnings: markers.filter((m) => m.severity === MarkerSeverity.Warning).length,
      })
    }
    publish()
    onSelection?.()
    const selection = code.onDidChangeCursorSelection(({ selection }) => {
      onSelection?.(
        selection.isEmpty()
          ? undefined
          : {
              kind: "Selection", path:file.name,line:selection.startLineNumber,column:selection.startColumn,endLine:selection.endLineNumber,endColumn:selection.endColumn,
              name: file.name + ":" + selection.startLineNumber + "-" + selection.endLineNumber,
              text: doc!.model.getValueInRange(selection),
            },
      )
    })
    const cursor = code.onDidChangeCursorPosition(publish)
    const diagnostics = editor.onDidChangeMarkers(publish)
    const { model } = doc
    const listener = onEdit && model.onDidChangeContent(() => onEdit(file.name, model.getValue()))
    return () => {
      selection.dispose()
      cursor.dispose()
      diagnostics.dispose()
      listener?.dispose()
      doc.view = code.saveViewState()
      code.setModel(null)
    }
    // Monaco owns the live buffer. Only switch models when the file changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file.name, onEdit, onStatus, onSelection, reference])

  useLayoutEffect(() => {
    const model = documents.current.get(file.name)?.model
    if (model && model.getValue() !== file.text) {
      const code = instance.current!
      const view = code.saveViewState()
      model.setValue(file.text)
      if (view) code.restoreViewState(view)
    }
  }, [file])

  useLayoutEffect(() => {
    if (!jump || jump.name !== file.name) return
    const code = instance.current!
    const target = { lineNumber: jump.line, column: jump.column }
    if(jump.endLine){
      const model=code.getModel()!
      const end=Math.min(jump.endLine,model.getLineCount())
      code.setSelection({startLineNumber:jump.line,startColumn:jump.column,endLineNumber:end,endColumn:jump.endColumn??model.getLineMaxColumn(end)})
    }else code.setPosition(target)
    code.revealPositionInCenter(target)
    if (!document.activeElement?.closest(".prompt-input")) code.focus()
  }, [file.name, jump])

  return (
    <div className="code-surface" onDragOverCapture={event=>{
      if(!event.dataTransfer.types.includes(snippetMime))return
      event.preventDefault();event.stopPropagation()
      event.dataTransfer.dropEffect=reading?"none":"copy"
      if(!reading){
        const code=instance.current!
        const pos=code.getTargetAtClientPoint(event.clientX,event.clientY)?.position
        if(pos)code.setPosition(pos)
      }
    }} onDropCapture={event=>{
      const text=event.dataTransfer.getData(snippetMime)
      if(!text)return
      event.preventDefault();event.stopPropagation()
      if(reading)return
      const code=instance.current!
      const pos=code.getTargetAtClientPoint(event.clientX,event.clientY)?.position??code.getPosition()!
      code.pushUndoStop()
      code.executeEdits("chat-snippet",[{range:{startLineNumber:pos.lineNumber,startColumn:pos.column,endLineNumber:pos.lineNumber,endColumn:pos.column},text}])
      code.pushUndoStop()
      code.focus()
    }}>
      <div className="code-host" ref={host} />
      {studio&&<EditorBridge s={studio} instance={instance}/> }
    </div>
  )
}
