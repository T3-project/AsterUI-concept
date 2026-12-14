import { mkdir, readFile, writeFile } from "node:fs/promises"
import { build } from "vite"

// Make the editor worker, fonts and lazy modules available under file://.
const result = await build({
  plugins: [{
    name: "aster-inline-worker",
    enforce: "pre",
    transform(code, id) {
      if (id.endsWith("/CodeEditor.tsx")) return code.replace("editor.worker.js?worker", "editor.worker.js?worker&inline")
    },
  }],
  build: {
    write: false,
    cssCodeSplit: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    modulePreload: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
const files = result.output
const chunks = files.filter(file => file.type === "chunk")
if (chunks.length !== 1) throw new Error("Standalone build requires one JavaScript bundle")
const css = files.find(file => file.fileName.endsWith(".css")).source
const svg = async name => "data:image/svg+xml;base64," + (await readFile("public/" + name)).toString("base64")
const logo = await svg("aster-symbol.svg")
const js = chunks[0].code.replaceAll("/aster-symbol.svg", logo)
  .replace(/<\/script/gi, "<\\/script")
const page = (await readFile("index.html", "utf8"))
  .replace("/aster-symbol.svg", logo)
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace('<script type="module" src="/src/main.tsx"></script>', () => '<script type="module">' + js + '</script>')
await mkdir("release", { recursive: true })
await writeFile("release/Aster.html", page)
