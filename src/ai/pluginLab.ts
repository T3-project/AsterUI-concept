export type Capability = "Runtime" | "MCP" | "Skill" | "Editor"
export type Grant = { installation: string; access: "ask" | "allow" | "deny" }

// Only local fixtures are available to the preview. Load them on first approved use.
export function sampleResult(
  kind: Capability,
  vi: boolean,
  installation: string | undefined,
  grant: Grant | undefined,
  allowOnce = false,
) {
  if (!installation || grant?.installation !== installation) return
  if (grant.access !== "allow" && !(grant.access === "ask" && allowOnce)) return

  switch (kind) {
    case "Runtime": {
      const times = [32, 28, 30, 38, 42]
      const mean = times.reduce((sum, time) => sum + time, 0) / times.length
      const slow = times.filter((time) => time > 35).length
      return vi
        ? `Trung bình ${mean} giây. ${slow}/5 lần dựng vượt mốc 35 giây. Lần gần nhất mất ${times.at(-1)} giây.`
        : `Average ${mean} s. ${slow}/5 builds exceeded 35 s. The latest took ${times.at(-1)} s.`
    }
    case "MCP":
      return vi
        ? "#42 · Lỗi khi xuất PDF trên màn hình hẹp. Cần kiểm tra bản xem trước ở 390 px trước khi đóng."
        : "#42 · PDF export fails on narrow screens. Verify the preview at 390 px before closing."
    case "Skill":
      return vi
        ? "Kiểm tra bản phát hành\n1. Mở dự án cũ.\n2. Lưu và mở lại bản nháp.\n3. Kiểm tra hoàn tác sau khi đổi tab."
        : "Release checklist\n1. Open an older project.\n2. Save and reopen a draft.\n3. Verify undo after switching tabs."
    case "Editor": {
      const markdown = vi
        ? "# Hướng dẫn\n## Cài đặt\nChọn thư mục.\n## Mở dự án"
        : "# Guide\n## Installation\nChoose a folder.\n## Open a project"
      return markdown
        .split("\n")
        .filter((line) => line.startsWith("#"))
        .join("\n")
    }
  }
}
