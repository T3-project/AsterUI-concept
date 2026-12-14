import test from "node:test"
import assert from "node:assert/strict"
import { systemFrame, resolveFrame, controls, decorations } from "../src/frameModel.ts"

test("OS default estimates a desktop frame and leaves mobile and unidentified hosts undecorated", () => {
  assert.equal(systemFrame("Mozilla/5.0 (Macintosh; Intel Mac OS X)"), "macOS")
  assert.equal(systemFrame("Windows NT 10.0; Win64"), "Windows 11")
  assert.equal(systemFrame("X11; Linux x86_64"), "GNOME")
  assert.equal(systemFrame("Linux KDE Plasma"), "KDE Plasma 6")
  for (const agent of ["Linux niri", "Sway", "Hyprland", "Linux Android", "iPhone like Mac OS X", ""]) {
    assert.equal(systemFrame(agent), "No decoration")
  }
})

test("Manual frames override the host and preserve control order", () => {
  for (const choice of decorations.filter((name) => name !== "OS default")) {
    assert.equal(resolveFrame(choice), choice)
  }
  assert.deepEqual(controls["No decoration"], [])
  assert.deepEqual(controls.GNOME, ["close"])
  assert.deepEqual(controls.macOS, ["close", "minimize", "maximize"])
  for (const frame of ["Windows 10", "Windows 11", "KDE Plasma 6"]) {
    assert.deepEqual(controls[frame], ["minimize", "maximize", "close"])
  }
})
