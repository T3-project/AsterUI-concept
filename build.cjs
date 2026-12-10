/* Recompile JSX and regenerate the self-contained HTML. npm install is only needed to rebuild. */
const fs = require('node:fs');
const path = require('node:path');
let ts;
try { ts=require('typescript'); } catch { console.error('Run npm install before rebuilding JSX. The shipped preview already works.'); process.exit(1); }
const base=__dirname;
const read=f=>fs.readFileSync(path.join(base,f),'utf8');
const write=(f,s)=>fs.writeFileSync(path.join(base,f),s);
const result=ts.transpileModule(read('src/app.jsx'),{compilerOptions:{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.None},reportDiagnostics:true,fileName:'app.jsx'});
if (result.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error)) {
  for(const d of result.diagnostics) console.error(ts.flattenDiagnosticMessageText(d.messageText,'\n'));
  process.exit(1);
}
write('src/app.js',result.outputText);
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => '<style>' + read(f) + '</style>')
  .replace(/<script src="([^"]+)">\s*<\/script>/g, (_, f) => '<script>' + read(f).replace(/<\/script/gi, '<\\/script') + '</script>');
write('preview.html',html);
console.log('Built src/app.js and preview.html');
