# Aster — Workspace Layouts

Status: revised P0/P1 concept for review in PR #1. Supersedes the original eight-layout list when merged.

| Core layout | Purpose |
| --- | --- |
| Assistant | Q&A, brainstorming and conversation |
| Dev | IDE and AI copilot, with Editor, Review, Browser, Desktop and Terminal |
| Orches | Coordinate tasks and agents; Mission Control redesign pending P2 |
| Research | Research and synthesis; Research Lab redesign pending P2 |

Focus is replaced by Maximize/Restore controls. Computer Use becomes an ability available through Browser and Desktop tools, rather than a separate layout.

| Optional layout | Extension |
| --- | --- |
| Canvas | Aster Canvas |
| Office | Any enabled Aster Documents, Spreadsheets, Slides or PDF extension |

Optional tools are disabled by default and managed in Extensions & tools. Enabling/disabling tools changes visible layout and tool availability. This is a UI/UX requirement; implementation and performance are not yet decided.

Workspace Layout describes arrangement, Session describes the current work, and Workbench contains the tools. Layout changes preserve the session and work. See [APPLICATION-SHELL.md](APPLICATION-SHELL.md) for panel controls and review scope.
