# Aster Desktop v0.3.2 -> v0.3.3 — Session Tabs

Apply from a clean v0.3.2 project root:

```bash
git apply --check Aster-Desktop-v0.3.3-SessionTabs.patch
git apply Aster-Desktop-v0.3.3-SessionTabs.patch
```

Open `preview.html` again; no rebuild needed. Open a session in the left sidebar to add its tab. Use the tab strip arrow menu to pin/unpin the active session or open another session in the same project. Close tabs without deleting the underlying session. Pinned tabs must be unpinned before closing. New sessions start from the plus button. Drafts and panel layout are retained during a running preview, not across reload. Existing screenshot files are from older versions.

Reverse with `git apply -R Aster-Desktop-v0.3.3-SessionTabs.patch`.
