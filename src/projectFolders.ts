import type { Draft } from "./fileTree"

type LocalPickers = {
  showDirectoryPicker?: (options: {
    mode: "read" | "readwrite"
    startIn: "documents"
  }) => Promise<FileSystemDirectoryHandle>
  showSaveFilePicker?: (options: {
    startIn?: FileSystemDirectoryHandle
    suggestedName: string
  }) => Promise<FileSystemFileHandle>
}
const host = window as Window & LocalPickers
export const directoryPicker = host.showDirectoryPicker?.bind(window)

// A handle is only a starting location for explicit Save As. Never write on
// import, edit, rename, deletion, or switching projects.
const roots = new Map<string, FileSystemDirectoryHandle>()
export function rememberFolder(id: string, root: FileSystemDirectoryHandle) {
  roots.set(id, root)
}
export function forgetFolder(id: string) {
  roots.delete(id)
}

export async function saveAs(id: string, file: Draft, download: (file: Draft) => void) {
  if (!host.showSaveFilePicker) return download(file)
  const parts = file.name.split("/")
  const suggestedName = parts.pop()!
  let startIn = roots.get(id)
  try {
    if (startIn) {
      for (const name of parts) {
        try {
          startIn = await startIn.getDirectoryHandle(name)
        } catch {
          break
        }
      }
    }
    const handle = await host.showSaveFilePicker({ suggestedName, startIn })
    const stream = await handle.createWritable()
    await stream.write(file.text)
    await stream.close()
  } catch (err) {
    if (!(err instanceof DOMException && err.name === "AbortError"))
      window.alert("File could not be saved to disk. Your editor copy is still available.")
  }
}
