"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@supabase/supabase-js"
import { Loader2 } from "lucide-react"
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
  const [showGroups, setShowGroups] = useState(false)
  const [groups, setGroups] = useState<Row[]>([])
  const [claiming, setClaiming] = useState<string | null>(null)

  useEffect(() => {
    const saved = typeof window !== "undefined" ? window.sessionStorage.getItem(EMAIL_KEY) : null
    if (saved) setEmail(saved)
  }, [])

  useEffect(() => {
    if (!supabase || !showGroups) return
    supabase
      .from("live_groups")
      .select("id, group_name")
      .order("created_at", { ascending: true })
      .then(({ data }) => setGroups((data as Row[]) || []))
  }, [supabase, showGroups])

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
        setGroups(rows)
        setShowGroups(true)
        return
      }
      setShowGroups(true)
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const claim = async (groupId: string) => {
    if (!supabase) return
    const clean = normalise(email)
    setClaiming(groupId)
    setError(null)
    try {
      const { data, error: err } = await supabase.rpc("tgh_claim_group", { gid: groupId, email: clean })
      if (err) throw err
      if (data === true) {
        window.sessionStorage.setItem(EMAIL_KEY, clean)
        router.push(`/edit-group/${groupId}`)
        return
      }
      // Already claimed by someone else (or a bad email): say so plainly.
      setError("That group has already been linked to another email. If it is yours, ask the TGH team for your private link.")
    } catch {
      setError("Could not link that group. Please try again.")
    } finally {
      setClaiming(null)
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

            {showGroups && (
              <div className="mt-8 border-t border-foreground/10 pt-6">
                <p className="text-sm font-bold mb-1">Which one is yours?</p>
                <p className="text-xs text-foreground/55 mb-4">
                  We could not find a group for that email yet. Pick the group you added and we will link it to this email.
                </p>
                {groups.length === 0 ? (
                  <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-foreground/30" /></div>
                ) : (
                  <ul className="space-y-2">
                    {groups.map((g) => (
                      <li key={g.id} className="flex items-center justify-between gap-3 bg-[#F8F4EE] rounded-2xl px-4 py-3">
                        <span className="font-semibold text-sm truncate">{g.group_name}</span>
                        <button
                          onClick={() => claim(g.id)}
                          disabled={claiming === g.id}
                          className="shrink-0 text-xs font-bold bg-white border border-foreground/15 rounded-full px-4 py-2 disabled:opacity-60"
                        >
                          {claiming === g.id ? "Linking..." : "This is my group"}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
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
