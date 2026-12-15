import type { Resource } from "./routing"
import { locale } from "../i18n"
export const t = (vi: string, en: string) => (locale() === "vi-VN" ? vi : en)
export const number = (n: number) => n.toLocaleString(locale(), { maximumFractionDigits: 4 })
export const blockedLabels = (): Record<string, string> => ({
  disabled: t("Đã tắt", "Disabled"),
  offline: t("Mất kết nối", "Offline"),
  unknown: t("Chưa rõ hạn mức", "Quota unknown"),
  quota: t("Thiếu token", "Low quota"),
  budget: t("Vượt ngân sách", "Over budget"),
  fallback: t("Ngoài lựa chọn", "Not selected"),
})
export const account = (r?: Resource) =>
  r ? r.provider + " · " + r.account : t("Thiếu kết nối gốc", "Missing home connection")
