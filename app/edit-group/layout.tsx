import type { Metadata } from "next"

// This route carries a private edit token in the URL. Keep it out of search engines
// and keep the URL from travelling in referrer headers to third parties.
export const metadata: Metadata = {
  title: "Edit your group · The Girlfriend Hour",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
  referrer: "no-referrer",
}

export default function EditGroupLayout({ children }: { children: React.ReactNode }) {
  return children
}
