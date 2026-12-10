# Application Shell — P0 / P1 review

## Revised layouts

Four core layouts: **Assistant, Dev, Orches, Research**. Focus is no longer a layout. Computer Use is no longer a separate layout: Desktop and Browser are ordinary tools, available alongside Editor and Review in Dev and in other layouts.

Canvas and Office are optional first-party extension layouts. In Extensions & tools, independently enable Canvas, Documents, Spreadsheets, Slides or PDF. All are disabled initially. Office appears when at least one Office tool is enabled. Disabling a tool removes its tab, split, preset and command without deleting its sample content. This is an interaction concept, not a commitment to an implementation technology, lazy-loading architecture or startup time.

## Shell interaction

- Title Bar: global controls for sidebar, session, workbench, Bottom Dock, and Customize Layout. Settings stays in sidebar.
- Session Tab Bar: new session, actions, maximize/restore and close panel. Pinning in menu only.
- Workbench Tab Bar: add tool, split, actions, maximize/restore and close panel. No pin buttons. Closing the last tool leaves an empty workbench.
- File/Changes Explorer belongs to its tool. Dock maximize stays inside the workbench. Dock actions contain terminal management.
- Pill tabs use a quiet active background without accent stripes, multiple borders or pin buttons. Close affordances reserve space and are visible on active, hover or keyboard focus.
- Closing a panel preserves its content. Maximize temporarily changes geometry; restore returns prior panel visibility/width. New sessions and selecting sessions preserve a visible split. Explicit navigation to a hidden conversation reveals it, without resetting tool tabs or dock state.
- Shell menus are positioned at viewport level and clamped horizontally/vertically; compact controls and scrollable tab strips reduce overflow. Reduced-motion preference is respected.

## Review scope

Orches and Research content are unchanged pending P2. Desktop, Canvas and Office are mock work tools, not functional external applications. No backend, native runtime or performance claim. Review in preview.html and index.html; visual checks on different screen sizes are still required.
