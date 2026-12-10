# Aster Desktop v0.3.3 — Editor Explorer hotfix

Apply from a clean v0.3.3 project root:

```bash
git apply --check Aster-Desktop-v0.3.3-EditorExplorer.patch
git apply Aster-Desktop-v0.3.3-EditorExplorer.patch
```

Open `preview.html` again; no rebuild needed. Explorer is nested inside Editor/Review. Toggle Files/Changes from the right end of each tool's toolbar; Ctrl/Cmd+Shift+E opens Files. Other tools do not display Explorer. All data remains simulated. This is a layout hotfix only, not the planned layout-presets update. Existing screenshots are from earlier versions.

Reverse with `git apply -R Aster-Desktop-v0.3.3-EditorExplorer.patch`.
