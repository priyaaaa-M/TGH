"use client"

import { usePathname } from "next/navigation"
import { Analytics } from "@vercel/analytics/next"

// The private edit route carries a token in its URL. Do not send page views for it
// to analytics, so a private link can never end up in a dashboard or a log.
export function AnalyticsGate() {
  const pathname = usePathname()
  if (pathname && pathname.startsWith("/edit-group")) return null
  return <Analytics />
}
