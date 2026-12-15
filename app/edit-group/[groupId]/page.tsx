"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@supabase/supabase-js"
import { Loader2 } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { GroupUploadForm, type GroupFormData } from "@/components/group-upload-form"

const EMAIL_KEY = "tgh-edit-email"

interface LiveGroupRow {
  id: string
  group_name: string
  tagline: string
  activity: string
  script: string
  hero_image: string
  members: { name: string; role: string; photo: string; bio?: string }[]
  gallery: string[]
  submitter_email: string | null
}

export default function EditGroupPage() {
  const params = useParams<{ groupId: string }>()
  const router = useRouter()
  const groupId = params?.groupId as string

  // Two ways in: the private token (URL fragment - never sent to a server) or the email
  // the group was linked to. The token is the strong route; the email is the convenient one.
  const [token, setToken] = useState<string | null>(null)
  const [email, setEmail] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "")
    setToken(hash || null)
    try {
      setEmail(window.sessionStorage.getItem(EMAIL_KEY))
    } catch {
      setEmail(null)
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (ready && !token && !email) router.replace("/edit-group")
  }, [ready, token, email, router])

  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) return null
    if (token) {
      return createClient(url, key, {
        global: { headers: { "x-edit-token": token } },
        auth: { persistSession: false },
      })
    }
    if (email) {
      return createClient(url, key, {
        global: { headers: { "x-claim-email": email } },
        auth: { persistSession: false },
      })
    }
    return null
  }, [token, email])

  const [group, setGroup] = useState<LiveGroupRow | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [bindEmail, setBindEmail] = useState("")

  useEffect(() => {
    if (!supabase || !groupId) return
    let cancelled = false
    supabase
      .from("live_groups")
      .select("*")
      .eq("id", groupId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (!error && data) setGroup(data as LiveGroupRow)
        setLoading(false)
      })
    return () => { cancelled = true }
  }, [supabase, groupId])

  // Email route: only this group's own address may open it. Anyone else gets sent back.
  useEffect(() => {
    if (!ready || !group || token) return
    if (group.submitter_email && email && group.submitter_email.toLowerCase() !== email.toLowerCase()) {
      setSaveError("This group is linked to a different email.")
    }
  }, [ready, group, token, email])

  const initialData: Partial<GroupFormData> | undefined = group
    ? {
        groupName: group.group_name || "",
        tagline: group.tagline || "",
        activity: group.activity || "",
        script: group.script || "",
        description: group.script || "",
        heroImage: group.hero_image || "",
        members: (group.members || []).map((m) => ({ name: m.name || "", role: m.role || "", photo: m.photo || "" })),
        gallery: group.gallery || [],
      }
    : undefined

  const handleSave = async (data: GroupFormData) => {
    if (!supabase || !groupId) return
    setSaving(true)
    setSaveError(null)
    setSaved(false)
    try {
      const payload: Record<string, unknown> = {
        group_name: data.groupName.trim().slice(0, 80),
        tagline: data.tagline.trim().slice(0, 160),
        activity: data.activity.trim().slice(0, 80),
        script: (data.script || data.description || "").trim().slice(0, 4000),
        hero_image: data.heroImage,
        members: data.members
          .filter((m) => m.name.trim())
          .slice(0, 20)
          .map((m) => ({ name: m.name.trim().slice(0, 60), role: m.role.trim().slice(0, 60), photo: m.photo })),
        gallery: data.gallery.slice(0, 20),
      }
      // A leader arriving on their private link can attach the email they used, so the
      // email route finds this group later too.
      if (token && !group?.submitter_email && bindEmail.trim().includes("@")) {
        payload.submitter_email = bindEmail.trim().toLowerCase()
      }

      const { data: rows, error } = await supabase
        .from("live_groups")
        .update(payload)
        .eq("id", groupId)
        .select()

      if (error) throw error
      if (!rows || rows.length === 0) {
        setSaveError("This edit link is no longer valid. Ask for a fresh one.")
        return
      }
      setGroup(rows[0] as LiveGroupRow)
      if (token && bindEmail.trim().includes("@")) {
        try {
          window.sessionStorage.setItem(EMAIL_KEY, bindEmail.trim().toLowerCase())
        } catch {}
        setBindEmail("")
      }
      setSaved(true)
    } catch (e: any) {
      setSaveError(e?.message ? String(e.message) : "Could not save. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const blocked = !token && !!group?.submitter_email && !!email &&
    group.submitter_email.toLowerCase() !== email.toLowerCase()

  return (
    <main className="min-h-screen bg-[#F8F4EE] selection:bg-lavender selection:text-foreground">
      <Navbar />

      <section className="pt-32 pb-20 md:pt-40 md:pb-24 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <Link href="/live-2026" className="text-sm font-bold text-foreground/60 hover:text-foreground">
              ← LIVE 2026
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-foreground/40" /></div>
          ) : !group ? (
            <div className="bg-white rounded-3xl border border-foreground/10 p-8 text-center space-y-3">
              <h1 className="font-serif text-2xl font-bold">This link does not work</h1>
              <p className="text-foreground/70">
                The group may have been removed, or the link is incomplete. Ask for a fresh link.
              </p>
            </div>
          ) : blocked ? (
            <div className="bg-white rounded-3xl border border-foreground/10 p-8 text-center space-y-3">
              <h1 className="font-serif text-2xl font-bold">This group belongs to another email</h1>
              <p className="text-foreground/70">
                {group.group_name} is linked to a different address. Use the email it was added with, or ask the TGH team
                for your private link.
              </p>
              <Link href="/edit-group" className="inline-block mt-2 text-sm font-bold text-foreground/70 hover:text-foreground">
                Try another email →
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-foreground/10 shadow-sm p-5 sm:p-8">
              <h1 className="font-serif text-3xl font-bold text-center">Edit your group</h1>
              <p className="font-handwritten text-xl text-foreground/70 italic text-center mt-1 mb-1">
                {group.group_name}
              </p>
              <p className="text-center text-xs text-foreground/45 mb-6">
                Your changes show up on LIVE 2026 straight away.
              </p>

              {token && !group.submitter_email && (
                <div className="mb-6 bg-[#F8F4EE] rounded-2xl p-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-foreground/50 mb-2">
                    Email you used (optional)
                  </label>
                  <input
                    type="email"
                    value={bindEmail}
                    onChange={(e) => setBindEmail(e.target.value)}
                    placeholder="so you can find this page again without the link"
                    className="w-full bg-white border-2 border-foreground/10 rounded-xl px-4 py-3 font-medium focus:outline-none focus:border-foreground/30"
                  />
                </div>
              )}

              <GroupUploadForm
                initialData={initialData}
                onSave={handleSave}
                isSaving={saving}
                saveLabel="SAVE CHANGES"
                successMessage="Saved. Your page is updated."
                error={saveError}
                success={saved}
                maxGallery={20}
              />

              <div className="mt-6 pt-5 border-t border-foreground/10 flex flex-wrap items-center justify-between gap-3 text-xs text-foreground/50">
                <span>
                  {token ? "Private link - only this group can be edited with it." : "Signed in by email for this visit."}
                </span>
                <Link href={`/live-2026`} className="font-bold text-foreground/70 hover:text-foreground">
                  See it on LIVE 2026 →
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  )
}
