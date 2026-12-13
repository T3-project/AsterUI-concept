# Application Shell — P0 / P1 review

## Revised layouts

Four core layouts: **Assistant, Dev, Orches, Research**. Focus is no longer a layout. Computer Use is no longer a separate layout: Desktop and Browser are ordinary tools, available alongside Editor and Review in Dev and in other layouts.

Canvas and Office are optional first-party extension layouts. In Extensions & tools, independently enable Canvas, Documents, Spreadsheets, Slides or PDF. All are disabled initially. Office appears when at least one Office tool is enabled. Disabling a tool removes its tab, split, preset and command without deleting its sample content. This is an interaction concept, not a commitment to an implementation technology, lazy-loading architecture or startup time.

## Shell interaction

- Title Bar: global controls for sidebar, session, workbench, Bottom Dock, and Customize Layout. Settings stays in sidebar.
- Session Tab Bar: new session, actions, maximize/restore and close panel. Pinning in menu only.
- Unified Workbench Header: a tool switcher, current tool's content tabs, context-specific add action, and panel controls share one row. No separate tool tab strip. From Title Bar to Editor code there are at most three rows (Title Bar, unified header, breadcrumb). Closing the current/other tools remains in Workbench actions; closing the last tool leaves an empty workbench.
- Editor file tabs retain the original file selection/close actions. Review files, Desktop targets, Research sources, Artifacts and enabled Office document types use the same row. Browser and Canvas show their existing single preview/board; no new independent browser tabs, desktop capture, boards or document instances are implied. Split View puts both selectors and content tabs in the same header row, with panel controls at the right. Both tab styles retain fixed-width content tabs and horizontal overflow.
- File/Changes Explorer belongs to its tool. Dock maximize stays inside the workbench. Dock actions contain terminal management.
- Pill tabs use a softly tinted, higher-contrast active background; Connected tabs use a neutral document-tab surface. Both reserve fixed tab widths and close slots, regardless of selection.
- Closing a panel preserves its content. Maximize temporarily changes geometry; restore returns prior panel visibility/width. New sessions and selecting sessions preserve a visible split. Explicit navigation to a hidden conversation reveals it, without resetting tool tabs or dock state.
- Shell menus are positioned at viewport level and clamped horizontally/vertically; compact controls and scrollable tab strips reduce overflow. Reduced-motion preference is respected.

## Review scope

This stacked review branch adds experimental Work Profiles and P2 work surfaces. See [WORK-PROFILES.md](WORK-PROFILES.md). The shell remains the base. Desktop, Canvas and Office are mock work tools, not functional external applications. No backend, native runtime or performance claim. Review in preview.html and index.html; visual checks on different screen sizes are still required.
