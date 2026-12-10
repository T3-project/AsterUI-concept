# Application Shell — review concept

This branch implements a visual prototype for the eight agreed workspace layouts. It does not select any production technology or change agent behavior.

- Assistant: conversation first, workbench hidden by default.
- Dev: editor and terminal, session on the left.
- Orches: existing session-agent coordination and artifacts, session on the left.
- Computer Use: existing browser preview, session on the left.
- Research: sample source reader and editable synthesis notes, session on the left.
- Canvas: sample board and editable notes, session on the right, compact navigation.
- Office: sample documents, spreadsheets, slides and PDF preview, session on the right, compact navigation.
- Focus: hide navigation and conversation, preserve the selected tool, restore the preceding layout via Exit Focus.

The title bar has a layout switcher and Customize Layout. Layout presets do not change the current session or composer agent mode. Panel arrangements are remembered while the prototype is open. Workbench tools have a separate tab strip with open, close, pin, reorder and split controls. Customize Layout includes expanded/compact/hidden navigation, session side, workbench, bottom dock, status bar, density, material and tab style.

## Review

Open preview.html offline, or index.html with the existing files. Choose a session, switch through the eight layouts, and check that the session remains selected. Try changing the session side, toggling panels, opening and closing tools, splitting the workbench and entering/exiting Focus. Existing editor, review, browser, agent and terminal interactions are retained. The new Research, Canvas and Office tools contain illustrative sample content only. The second split uses the existing tool controls and shared sample state; independent tool instances, full document editors, desktop capture and custom saved presets are not part of this review.
