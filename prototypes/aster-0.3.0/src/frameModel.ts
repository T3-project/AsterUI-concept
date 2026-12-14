// Logical dimensions at 1×, supplied as prototype references, not native API guarantees.
// For a desktop build, resolve "OS default" via the host at runtime and honor its
// button layout, maximized state, scale and theme. Never draw a second set over SSD.
// "No decoration" leaves tiling, borders, focus and window actions to the WM.
//
// Native handoff (macOS 11–15 Aqua measurements in pt, others in px):
// Style     toolkit / compositor          normal/compact/extended   radius   outline / resize   shadow (y blur alpha)
// GNOME     GTK4 Adwaita / Mutter CSD     46 / 36 / 47+             15       1 / 8              12 36 25%
// Plasma 6  Qt6 Breeze / KWin SSD         32 / configurable          5       theme / config      8 32 30%
// macOS     AppKit / WindowServer         28 / 28 / 52             10–11     ~1 / system        22 50 35%
// Win10     Win32 or WinUI / DWM          30–32 / app / 48           0       ~1 / 8              8 24 20%
// Win11     Win32 or WinUI 3 / DWM        32 / 32 / 48               8       ~1 / 8              8 32 22%
// Maximized radius 0 (macOS depends on mode). No outer frame or shadow in the web viewport.
// Native titles: centered Adwaita Sans/Cantarell 14/700, Noto Sans 13/400, SF Pro 13/600,
// left Segoe UI 12/400 (Variable on Win11). Header padding x/y: 7/6, 4/4, 8/8, 8/0, 16/0.
// Shell light/dark: FAFAFA/242424, FCFCFC/232629, FFFFFF/1E1E1E, FFFFFF/202020, F9F9F9/272727.
// Dark borders: 484848, 3D4145, 515151, 333333, 454545. Accents: 3584E4, 3DAEE9, 007AFF, 0078D7, 0067C0.
// Unfocused controls: 929292, 7F8C8D, gray traffic lights, 999999 on Windows.
// Reserve empty titlebar space for native dragging, double-click maximize/zoom and
// context menu. Delegate fullscreen, restore, snapping (including Win11 Snap Layouts),
// KWin tiling, macOS vibrancy and Windows acrylic/Mica to the host.
export const decorations = [
  "OS default",
  "Aster",
  "GNOME",
  "KDE Plasma 6",
  "macOS",
  "Windows 10",
  "Windows 11",
  "No decoration",
] as const
export type Decoration = (typeof decorations)[number]
export type Frame = Exclude<Decoration, "OS default">

// Web browsers often report the same platform for both Windows versions and
// for different Linux desktops. Show the approximation without persisting it.
export function systemFrame(agent: string): Frame {
  if (/Android|iPhone|iPad|iPod|CrOS|Mobile/i.test(agent)) return "No decoration"
  if (/Macintosh|Mac OS X/i.test(agent)) return "macOS"
  if (/Windows/i.test(agent)) return "Windows 11"
  if (/\b(niri|sway|hyprland)\b/i.test(agent)) return "No decoration"
  if (/\b(KDE|Plasma)\b/i.test(agent)) return "KDE Plasma 6"
  if (/Linux|GNOME/i.test(agent)) return "GNOME"
  return "No decoration"
}

export function resolveFrame(choice: Decoration): Frame {
  return choice === "OS default" ? systemFrame(navigator.userAgent) : choice
}

export const controls = {
  Aster: ["close", "minimize"],
  GNOME: ["close"],
  "KDE Plasma 6": ["minimize", "maximize", "close"],
  macOS: ["close", "minimize", "maximize"],
  "Windows 10": ["minimize", "maximize", "close"],
  "Windows 11": ["minimize", "maximize", "close"],
  "No decoration": [],
} as const satisfies Record<Frame, readonly string[]>
