import { ClipboardList, Ellipsis, House, Package, ShoppingCart, type LucideIcon } from 'lucide-react'

export interface NavItem {
  href: string
  label: string
  Icon: LucideIcon
  primary?: boolean
}

/** Approved retailer navigation: Home · Stock · Sell · Restock · More. */
export const NAV_ITEMS: NavItem[] = [
  { href: '/home', label: 'Home', Icon: House },
  { href: '/stock', label: 'Stock', Icon: Package },
  { href: '/sell', label: 'Sell', Icon: ShoppingCart, primary: true },
  { href: '/restock', label: 'Restock', Icon: ClipboardList },
  { href: '/more', label: 'More', Icon: Ellipsis },
]

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}
