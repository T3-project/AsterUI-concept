# Aster Desktop v0.3 → v0.3.1 — Right Explorer

Apply from the v0.3 project root:

```bash
git apply --check Aster-Desktop-v0.3.1-ExplorerRight.patch
git apply Aster-Desktop-v0.3.1-ExplorerRight.patch
```

Open `preview.html` again. The patch includes React source, CSS, compiled JS and the standalone preview. Existing screenshots are from v0.3. Explorer and Changes now occupy an independent, width-resizable panel at the right edge of the workspace. Hide/show it with the titlebar folder button; Ctrl/Cmd+Shift+E opens Files. The left sidebar and the Glass/Solid settings remain independent.

Reverse with `git apply -R Aster-Desktop-v0.3.1-ExplorerRight.patch`.
