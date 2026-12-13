# Application Shell — P0 / P1 review

## Revised layouts

Four core layouts: **Assistant, Dev, Orches, Research**. Focus is no longer a layout. Computer Use is no longer a separate layout: Desktop and Browser are ordinary tools, available alongside Editor and Review in Dev and in other layouts.

Canvas and Office are optional first-party extension layouts. In Extensions & tools, independently enable Canvas, Documents, Spreadsheets, Slides or PDF. All are disabled initially. Office appears when at least one Office tool is enabled. Disabling a tool removes its tab, split, preset and command without deleting its sample content. This is an interaction concept, not a commitment to an implementation technology, lazy-loading architecture or startup time.

## Shell interaction

- Adaptive Title Bar: app menu, sidebar toggle, back/forward history and command search precede contextual session and workbench controls. The separate session and workbench header rows are removed. Session tabs and tool/content tabs share the Title Bar; the editor keeps its breadcrumb as the second row above code. Project, session actions and status remain accessible in the title or status bar. Fixed-width tabs scroll; session and workbench action menus expose overflowed content. Layout presets and panel controls are in Customize Layout. Settings remains in the sidebar and App Menu.
- Home without a Workbench has minimal title chrome. Agent manager, task queue, Automations, Extensions and Settings temporarily occupy the primary content area without resetting the underlying workbench, dock, or tabs. Explicit tool actions return to work. Back/forward navigates between visited pages and sessions.
- Floating Islands, their material, padding, gaps and existing panel geometry remain. Only the relocated header chrome is removed; the standalone breadcrumb uses the existing island border/radius. Native window controls are not simulated as clickable buttons in the browser prototype.
- Editor file tabs retain the original file selection/close actions. Review files, Desktop targets, Research sources, Artifacts and enabled Office document types use the same row. Browser and Canvas show their existing single preview/board; no new independent browser tabs, desktop capture, boards or document instances are implied. Split View puts both selectors and content tabs in the same header row, with panel controls at the right. Both tab styles retain fixed-width content tabs and horizontal overflow.
- File/Changes Explorer belongs to its tool. Dock maximize stays inside the workbench. Dock actions contain terminal management.
- Pill tabs use a softly tinted, higher-contrast active background; Connected tabs use a neutral document-tab surface. Both reserve fixed tab widths and close slots, regardless of selection.
- Closing a panel preserves its content. Maximize temporarily changes geometry; restore returns prior panel visibility/width. New sessions and selecting sessions preserve a visible split. Explicit navigation to a hidden conversation reveals it, without resetting tool tabs or dock state.
- Shell menus are positioned at viewport level and clamped horizontally/vertically; compact controls and scrollable tab strips reduce overflow. Reduced-motion preference is respected.

## Review scope

Orches and Research content are unchanged pending P2. Desktop, Canvas and Office are mock work tools, not functional external applications. No backend, native runtime or performance claim. Review in preview.html and index.html; visual checks on different screen sizes are still required.
