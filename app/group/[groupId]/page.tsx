import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

export const dynamic = "force-dynamic"

interface Member {
  name: string
  role?: string
  photo?: string
  bio?: string
}

interface Group {
  id: string
  group_name: string
  tagline: string
  activity: string
  script: string
  hero_image: string
  members: Member[]
  gallery: string[]
}

async function getGroup(id: string): Promise<Group | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null

  try {
    const res = await fetch(
      `${url}/rest/v1/live_groups?id=eq.${encodeURIComponent(id)}&select=*`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        cache: "no-store",
      },
    )
    if (!res.ok) return null
    const rows = (await res.json()) as Group[]
    return rows[0] ?? null
  } catch {
    return null
  }
}

function initialsOf(name: string): string {
  const words = (name || "").split(/\s+/).filter((w) => w && !/^(the|a|an)$/i.test(w))
  const letters = words.slice(0, 2).map((w) => w[0]).join("")
  return (letters || (name || "?").slice(0, 1)).toUpperCase()
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ groupId: string }>
}): Promise<Metadata> {
  const { groupId } = await params
  const group = await getGroup(groupId)
  if (!group) return { title: "The Girlfriend Hour" }
  return {
    title: `${group.group_name} · The Girlfriend Hour`,
    description: group.tagline || `${group.group_name} at The Girlfriend Hour, 6–20 December 2026.`,
  }
}

export default async function GroupPage({
  params,
}: {
  params: Promise<{ groupId: string }>
}) {
  const { groupId } = await params
  const group = await getGroup(groupId)
  if (!group) notFound()

  const cover = group.hero_image || (group.gallery && group.gallery[0]) || ""
  const story = (group.script || "").trim()
  const paragraphs = story
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
  const members = (group.members || []).filter((m) => m && m.name)
  const strip = (group.gallery || []).filter((src) => src !== cover)

  return (
    <main className="min-h-screen bg-[#F8F4EE] selection:bg-lavender selection:text-foreground">
      <Navbar />

      <article className="pt-32 pb-20 md:pt-40 md:pb-24 px-5 sm:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <Link
              href="/live-2026#groups"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground/60 hover:text-foreground"
            >
              ← All groups
            </Link>
          </div>

          {group.activity && (
            <div className="mb-6">
              <span className="inline-block bg-white/90 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border border-foreground/10">
                {group.activity}
              </span>
            </div>
          )}

          <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden bg-lavender/25 mb-8 border border-foreground/10">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} alt={group.group_name} className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-lavender/50 via-peach/30 to-pastel-yellow/50">
                <span className="font-serif font-bold text-foreground/40 tracking-[0.06em] text-[clamp(3rem,9vw,5.5rem)] select-none">
                  {initialsOf(group.group_name)}
                </span>
              </div>
            )}
          </div>

          <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight break-words">
            {group.group_name}
          </h1>
          {group.tagline && (
            <p className="font-handwritten text-2xl md:text-3xl text-foreground/75 italic mt-2 leading-snug">
              {group.tagline}
            </p>
          )}

          <div className="h-px bg-foreground/10 my-8" />

          {paragraphs.length > 0 ? (
            <div className="space-y-5">
              {paragraphs.map((p, i) => (
                <p key={i} className="text-base md:text-lg text-foreground/80 leading-relaxed whitespace-pre-line">
                  {p}
                </p>
              ))}
            </div>
          ) : (
            <p className="text-base text-foreground/50 italic">they have not shared their story yet.</p>
          )}

          {members.length > 0 && (
            <div className="mt-12">
              <p className="text-xs font-bold uppercase tracking-widest text-foreground/50 mb-3">
                {members.length === 1 ? "The person behind it" : `The ${members.length} people behind it`}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {members.map((m, i) => (
                  <Link
                    key={i}
                    href={`/team/${group.id}/${i}`}
                    className="flex items-center gap-3 bg-white border border-foreground/10 rounded-2xl p-3 hover:border-foreground/30 hover:shadow-[0_8px_24px_-14px_rgba(17,17,17,0.4)] transition-all"
                  >
                    <span className="relative w-12 h-12 rounded-full overflow-hidden bg-lavender/30 shrink-0">
                      {m.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.photo} alt={m.name} className="absolute inset-0 w-full h-full object-cover" />
                      ) : (
                        <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-foreground/50">
                          {initialsOf(m.name)}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-bold text-sm truncate">{m.name}</span>
                      {m.role && <span className="block text-xs text-foreground/55 truncate">{m.role}</span>}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {strip.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-10">
              {strip.map((src, i) => (
                <div key={i} className="relative aspect-square rounded-2xl overflow-hidden bg-lavender/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}

          <div className="mt-12 pt-8 border-t border-foreground/10 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/live-2026#groups"
              className="inline-flex items-center gap-2 bg-foreground text-primary-foreground px-6 py-3 rounded-full font-bold text-sm"
            >
              ← Back to all groups
            </Link>
            <span className="text-xs text-foreground/40">The Girlfriend Hour · 6–20 December 2026</span>
          </div>
        </div>
      </article>

      <Footer />
    </main>
  )
}
