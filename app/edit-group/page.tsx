"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@supabase/supabase-js"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

export const EMAIL_KEY = "tgh-edit-email"

interface Row {
  id: string
  group_name: string
}

export default function FindMyGroupPage() {
  const router = useRouter()

  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) return null
    return createClient(url, key, { auth: { persistSession: false } })
  }, [])

  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [noMatch, setNoMatch] = useState(false)

  useEffect(() => {
    const saved = typeof window !== "undefined" ? window.sessionStorage.getItem(EMAIL_KEY) : null
    if (saved) setEmail(saved)
  }, [])

  const normalise = (value: string) => value.trim().toLowerCase()

  const find = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    const clean = normalise(email)
    if (!clean.includes("@")) {
      setError("That does not look like an email address.")
      return
    }
    setBusy(true)
    setError(null)
    try {
      const { data, error: err } = await supabase
        .from("live_groups")
        .select("id, group_name")
        .eq("submitter_email", clean)
        .limit(2)
      if (err) throw err
      const rows = (data as Row[]) || []
      if (rows.length === 1) {
        window.sessionStorage.setItem(EMAIL_KEY, clean)
        router.push(`/edit-group/${rows[0].id}`)
        return
      }
      if (rows.length > 1) {
        window.sessionStorage.setItem(EMAIL_KEY, clean)
        router.push(`/edit-group/${rows[0].id}`)
        return
      }
      // No group carries this address. Say so plainly: there is no picker and no claim path.
      setNoMatch(true)
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#F8F4EE] selection:bg-lavender selection:text-foreground">
      <Navbar />

      <section className="pt-32 pb-20 md:pt-40 md:pb-24 px-4 sm:px-6">
        <div className="max-w-xl mx-auto">
          <div className="mb-6">
            <Link href="/live-2026" className="text-sm font-bold text-foreground/60 hover:text-foreground">
              ← LIVE 2026
            </Link>
          </div>

          <div className="bg-white rounded-3xl border border-foreground/10 shadow-sm p-6 sm:p-8">
            <h1 className="font-serif text-3xl font-bold text-center">Edit your group</h1>
            <p className="font-handwritten text-xl text-foreground/70 italic text-center mt-1 mb-6">
              type the email you used and we will take you to it.
            </p>

            <form onSubmit={find} className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-widest text-foreground/50">Your email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="the email you submitted with"
                className="w-full bg-[#F8F4EE] border-2 border-foreground/10 rounded-xl px-4 py-3 font-medium focus:outline-none focus:border-foreground/30"
              />
              <button
                type="submit"
                disabled={busy || !email.trim()}
                className="w-full bg-foreground text-primary-foreground py-3 rounded-full font-bold disabled:opacity-60"
              >
                {busy ? "Looking..." : "Find my group"}
              </button>
            </form>

            {error && <p className="text-sm font-semibold text-red-500 mt-4">{error}</p>}

            {noMatch && (
              <div className="mt-8 border-t border-foreground/10 pt-6">
                <p className="text-sm font-bold mb-1">No group is linked to that email yet.</p>
                <p className="text-xs text-foreground/55">
                  If you added a group with a different address, use the private link the TGH team sent you, or ask them for it.
                </p>
              </div>
            )}

            <div className="mt-8 pt-5 border-t border-foreground/10">
              <p className="text-[11px] leading-relaxed text-foreground/45">
                This checks that the address was typed here, not that it belongs to you. If you have a private link from the
                TGH team, use that instead - it is the safer way in.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
