"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { X, Users, ChevronDown, ChevronUp, Plus, Loader2 } from "lucide-react"
import { GroupUploadForm, type GroupFormData } from "@/components/group-upload-form"
import { supabase, isSupabaseConfigured, type LiveGroupRow } from "@/lib/supabase"

// Leader email check (same as /create-group). Set NEXT_PUBLIC_LIVE_REQUIRE_LEADER_EMAIL=false to open it up.
const REQUIRE_LEADER_EMAIL = process.env.NEXT_PUBLIC_LIVE_REQUIRE_LEADER_EMAIL !== "false"

function rowFromForm(d: GroupFormData): Omit<LiveGroupRow, "id" | "hidden" | "created_at"> {
  return {
    group_name: d.groupName.trim().slice(0, 80),
    tagline: d.tagline.trim().slice(0, 160),
    activity: d.activity.trim().slice(0, 80),
    script: (d.script || d.description || "").trim().slice(0, 4000),
    hero_image: d.heroImage,
    members: d.members.filter((m) => m.name.trim()).slice(0, 20),
    gallery: d.gallery.slice(0, 20),
  }
}

function GroupCard({ g }: { g: LiveGroupRow }) {
  const [open, setOpen] = useState(false)
  const long = g.script.length > 220
  // The photo a group actually uploaded: their cover, or the first photo in their gallery.
  const cover = g.hero_image || (g.gallery && g.gallery[0]) || ""
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl border border-foreground/10 shadow-sm overflow-hidden flex flex-col min-w-0"
    >
      <div className="relative aspect-[16/10] bg-lavender/30">
        {cover ? (
          <Image src={cover} alt={g.group_name} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-5xl">🌸</div>
        )}
        {g.activity && (
          <span className="absolute top-3 left-3 max-w-[70%] truncate bg-white/90 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
            {g.activity}
          </span>
        )}
      </div>
      <div className="p-5 flex flex-col gap-3 min-w-0">
        <div className="min-w-0">
          <h3 className="font-serif text-xl font-bold leading-tight break-words">{g.group_name}</h3>
          {g.tagline && <p className="font-handwritten text-lg text-foreground/70 italic break-words line-clamp-2">{g.tagline}</p>}
        </div>
        {g.script && (
          <div>
            <p className={`text-sm text-foreground/75 leading-relaxed whitespace-pre-line break-words ${open ? "max-h-72 overflow-y-auto pr-1" : "line-clamp-4"}`}>
              {g.script}
            </p>
            {long && (
              <button onClick={() => setOpen(!open)} className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-foreground/60 hover:text-foreground">
                {open ? <>Show less <ChevronUp className="w-3 h-3" /></> : <>Read more <ChevronDown className="w-3 h-3" /></>}
              </button>
            )}
          </div>
        )}
        {g.members.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {g.members.map((m, i) => (
              <Link
                key={i}
                href={`/team/${g.id}/${i}`}
                className="inline-flex items-center gap-1.5 bg-[#F8F4EE] rounded-full pl-1 pr-3 py-1 text-xs font-semibold max-w-full hover:bg-lavender/40 transition-colors"
              >
                <span className="relative w-6 h-6 rounded-full overflow-hidden bg-lavender/40 shrink-0 flex items-center justify-center">
                  {m.photo ? (
                    <Image src={m.photo} alt={m.name} fill sizes="24px" className="object-cover" />
                  ) : (
                    <span className="text-[11px] leading-none">🌸</span>
                  )}
                </span>
                <span className="truncate">{m.name}{m.role ? ` · ${m.role}` : ""}</span>
              </Link>
            ))}
          </div>
        )}
        {g.gallery.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1 snap-x -mx-1 px-1">
            {g.gallery.map((src, i) => (
              <div key={i} className="relative w-20 h-20 shrink-0 snap-start rounded-lg overflow-hidden bg-lavender/20">
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.article>
  )
}

export function LiveGroupsSection({ onShare }: { onShare?: () => void }) {
  const [groups, setGroups] = useState<LiveGroupRow[]>([])
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [isOpen, setIsOpen] = useState(false)
  const [verified, setVerified] = useState(!REQUIRE_LEADER_EMAIL)
  const [email, setEmail] = useState("")
  const [checking, setChecking] = useState(false)
  const [gateError, setGateError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!supabase) return
    let cancelled = false
    supabase
      .from("live_groups")
      .select("*")
      .eq("hidden", false)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!cancelled) {
          if (!error && data) setGroups(data as LiveGroupRow[])
          setLoading(false)
        }
      })
    return () => { cancelled = true }
  }, [])

  const close = () => {
    setIsOpen(false)
    setTimeout(() => { setSuccess(false); setSaveError(null) }, 400)
  }

  const checkEmail = async () => {
    setChecking(true)
    setGateError(null)
    try {
      const res = await fetch("/api/verify-group-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (data.allowed) setVerified(true)
      else setGateError("This email is not on the leaders list.")
    } catch {
      setGateError("Something went wrong. Please try again.")
    } finally {
      setChecking(false)
    }
  }

  const handleSave = async (data: GroupFormData) => {
    setSaving(true)
    setSaveError(null)
    const row = rowFromForm(data)
    // The email gate already checked this address; keep it with the group so the same
    // person can find and edit their own entry later without the private link.
    const submitterEmail = email.trim().toLowerCase()
    try {
      if (isSupabaseConfigured && supabase) {
        const payload = submitterEmail.includes("@") ? { ...row, submitter_email: submitterEmail } : row
        const { data: saved, error } = await supabase.from("live_groups").insert(payload).select().single()
        if (error) throw error
        setGroups((prev) => [saved as LiveGroupRow, ...prev])
      } else {
        // Fallback until Supabase is connected: shows on this page only, not stored.
        setGroups((prev) => [{ ...row, id: `local-${Date.now()}`, hidden: false, created_at: new Date().toISOString() }, ...prev])
      }
      setSuccess(true)
      setTimeout(close, 1800)
    } catch (e) {
      console.error("live group save failed", e)
      setSaveError("Could not save. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="px-4 sm:px-6 lg:px-8 pt-2 pb-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between gap-3 mb-8">
          <div className="min-w-0">
            <h2 className="font-handwritten text-3xl md:text-5xl text-foreground/85 italic leading-tight">
              our group life <span className="not-italic">🌸</span>
            </h2>
            <p className="text-sm md:text-base text-muted-foreground mt-1">
              {groups.length > 0 ? `${groups.length} group${groups.length === 1 ? "" : "s"} so far, scroll down` : "add yours, it shows up here right away"}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
          <motion.button
            onClick={() => setIsOpen(true)}
            whileHover={{ scale: 1.08, rotate: -3 }}
            whileTap={{ scale: 0.94 }}
            animate={{ y: [0, -3, 0] }}
            transition={{ y: { duration: 2.4, repeat: Infinity, ease: "easeInOut" } }}
            className="shrink-0 inline-flex items-center gap-1 bg-pastel-yellow text-foreground border-2 border-foreground rounded-full px-5 py-3 text-base font-bold shadow-[2px_2px_0_0_rgba(17,17,17,0.9)]"
          >
            <span>✨</span> Add yours <span>📸</span>
          </motion.button>
          {onShare && (
            <motion.button
              onClick={onShare}
              whileHover={{ scale: 1.06, rotate: 2 }}
              whileTap={{ scale: 0.94 }}
              className="shrink-0 inline-flex items-center gap-2 bg-lavender text-foreground border-2 border-foreground rounded-full px-5 py-3 text-base font-bold shadow-[3px_3px_0_0_rgba(17,17,17,0.9)]"
            >
              <span>✍️</span> Share Your Story
            </motion.button>
          )}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-foreground/40" /></div>
        ) : groups.length === 0 ? (
          <p className="text-center font-handwritten text-xl text-foreground/50 italic py-8">
            No groups here yet. Yours can be the first.
          </p>
        ) : (
          <div className="max-h-[85vh] overflow-y-auto overscroll-contain scroll-smooth px-1 py-3 -mx-1 [scrollbar-width:thin] [mask-image:linear-gradient(to_bottom,transparent,black_16px,black_calc(100%-24px),transparent)]">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
              <AnimatePresence initial={false}>
                {groups.map((g) => <GroupCard key={g.id} g={g} />)}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-3 sm:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} className="fixed inset-0 bg-[#111111]/40 backdrop-blur-md" />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              className="relative w-full max-w-2xl bg-[#F8F4EE] rounded-[2rem] border-4 border-foreground shadow-2xl p-4 sm:p-8 max-h-[92vh] overflow-y-auto z-10"
            >
              <button onClick={close} aria-label="Close" className="absolute top-4 right-4 p-2 rounded-full border border-foreground/10 hover:bg-lavender/35 z-20">
                <X className="w-5 h-5" />
              </button>
              <h3 className="font-serif text-2xl sm:text-3xl font-black text-center mb-1">Add your group</h3>
              <p className="font-handwritten text-xl text-foreground/70 italic text-center mb-5">show us what you made.</p>

              {!verified ? (
                <div className="max-w-sm mx-auto space-y-3 py-4">
                  <label className="block text-xs font-bold uppercase tracking-widest text-foreground/50">Leader email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="the email you registered with"
                    className="w-full bg-white border-2 border-foreground/15 rounded-xl px-4 py-3 font-medium focus:outline-none focus:border-foreground/40"
                  />
                  {gateError && <p className="text-sm font-semibold text-red-500">{gateError}</p>}
                  <button onClick={checkEmail} disabled={checking || !email.trim()} className="w-full bg-foreground text-primary-foreground py-3 rounded-full font-bold disabled:opacity-60">
                    {checking ? "Checking..." : "Continue"}
                  </button>
                </div>
              ) : (
                <GroupUploadForm
                  maxGallery={20}
                  onSave={handleSave}
                  isSaving={saving}
                  saveLabel="SHARE ON LIVE 2026"
                  successMessage="Added! It's on the dashboard now 💫"
                  error={saveError}
                  success={success}
                />
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}
