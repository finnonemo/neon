// The menu these screens share: each destination opens another pattern of this example.
import { ChartPie, Search, ListOrdered, ClipboardList, Repeat } from "lucide-react"
import type { NavItem } from "@/layout/navItems"
const at = (p: string) => `/?example=screen-patterns&p=${p}`
export const nav = (active: string): NavItem[] => [
  { label: "พอร์ต", icon: ChartPie, href: "/?example=fund-detail", active: false },
  { label: "คำสั่ง", icon: ListOrdered, href: at("P5"), active: active === "P5" },
  { label: "งานรออนุมัติ", icon: ClipboardList, href: at("P6"), active: active === "P6" },
  { label: "ค้นหา", icon: Search, href: at("P12"), active: active === "P12" },
  { label: "แผนลงทุน", icon: Repeat, href: at("P2"), active: active === "P2" },
]
