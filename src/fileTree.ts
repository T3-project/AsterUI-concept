export type Draft = { name: string; text: string }
export type Workspace = { files: Draft[]; folders: string[]; active: string }
export type Entry = { path: string; folder: boolean }

export const leaf = (path: string) => path.slice(path.lastIndexOf("/") + 1)
export const parent = (path: string) => path.substring(0, path.lastIndexOf("/"))
export const join = (base: string, name: string) => base ? base + "/" + name : name
export const inside = (path: string, base: string) => path === base || path.startsWith(base + "/")

export function ancestors(path: string) {
  const result: string[] = []
  for (let p = parent(path); p; p = parent(p)) result.unshift(p)
  return result
}

export function entries(tree: Workspace): Entry[] {
  return [
    ...tree.folders.map(path => ({ path, folder: true })),
    ...tree.files.map(f => ({ path: f.name, folder: false })),
  ]
}

function checkDestination(tree: Workspace, path: string) {
  if (path.split("/").some(n => !n.trim() || /^\.{1,2}$/.test(n) || /[\\:*?"<>|]/.test(n))) {
    throw Error("Invalid name")
  }
  if (entries(tree).some(e => e.path === path)) throw Error("Name already in use")
  if (tree.files.some(f => inside(path, f.name))) throw Error("Parent is a file")
}

export function addEntry(tree: Workspace, path: string, folder: boolean, text = ""): Workspace {
  checkDestination(tree, path)
  const folders = new Set([...tree.folders, ...ancestors(path)])
  if (folder) folders.add(path)
  return {
    folders: [...folders],
    files: folder ? tree.files : [...tree.files, { name: path, text }],
    active: folder ? tree.active : path,
  }
}

export function transfer(tree: Workspace, from: string, to: string, copy = false): Workspace {
  if (!from || !entries(tree).some(e => e.path === from)) throw Error("Item no longer exists")
  if (inside(to, from)) throw Error("Cannot move into itself")
  checkDestination(tree, to)
  const map = (path: string) => to + path.slice(from.length)
  const files = tree.files.flatMap(f => {
    if (!inside(f.name, from)) return [f]
    const moved = { ...f, name: map(f.name) }
    return copy ? [f, moved] : [moved]
  })
  const folders = tree.folders.flatMap(p => !inside(p, from) ? [p] : copy ? [p, map(p)] : [map(p)])
  const active = inside(tree.active, from) && !copy ? map(tree.active) : tree.active
  return { files, folders: [...new Set([...folders, ...ancestors(to)])], active }
}

export function removeEntry(tree: Workspace, path: string): Workspace {
  const files = tree.files.filter(f => !inside(f.name, path))
  const folders = tree.folders.filter(f => !inside(f, path))
  const active = inside(tree.active, path) ? files[0]?.name ?? "" : tree.active
  return { files, folders, active }
}

export function availableName(tree: Workspace, path: string) {
  const names = new Set(entries(tree).map(e => e.path))
  const ext = leaf(path).lastIndexOf(".")
  const suffix = ext > 0 ? leaf(path).slice(ext) : ""
  const base = path.slice(0, path.length - suffix.length)
  let name = path
  for (let i = 1; names.has(name); i++) name = base + " copy" + (i === 1 ? "" : " " + i) + suffix
  return name
}
