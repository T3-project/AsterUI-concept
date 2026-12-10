# Aster Desktop v0.3.1 → v0.3.2 — Sidebar Islands

Apply from a clean v0.3.1 project root:

```bash
git apply --check Aster-Desktop-v0.3.2-SidebarIslands.patch
git apply Aster-Desktop-v0.3.2-SidebarIslands.patch
```

Open `preview.html` again. No rebuild is required. The patch includes JSX, CSS, compiled JS and the standalone preview. The project header outside Projects is removed; select a project by clicking its name, and expand/collapse via the chevron. All four sidebar groups share the existing material tokens. Explorer remains on the right. Existing screenshots are from older versions.

Reverse with `git apply -R Aster-Desktop-v0.3.2-SidebarIslands.patch`.
