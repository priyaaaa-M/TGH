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

function resolveMember(group: Group, index: number): Member | null {
  if (!Array.isArray(group.members)) return null
  const m = group.members[index]
  if (!m || !m.name) return null
  return m
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ groupId: string; memberIndex: string }>
}): Promise<Metadata> {
  const { groupId, memberIndex } = await params
  const group = await getGroup(groupId)
  if (!group) return { title: "The Girlfriend Hour" }
  const member = resolveMember(group, Number(memberIndex))
  if (!member) return { title: "The Girlfriend Hour" }
  return {
    title: `${member.name} · ${group.group_name} · The Girlfriend Hour`,
    description: member.role
      ? `${member.name}, ${member.role} of ${group.group_name}.`
      : `${member.name} of ${group.group_name}.`,
  }
}

export default async function TeamMemberPage({
  params,
}: {
  params: Promise<{ groupId: string; memberIndex: string }>
}) {
  const { groupId, memberIndex } = await params
  const group = await getGroup(groupId)
  if (!group) notFound()

  const member = resolveMember(group, Number(memberIndex))
  if (!member) notFound()

  const writeUp = (member.bio || group.script || "").trim()
  const paragraphs = writeUp
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <main className="min-h-screen bg-[#F8F4EE] selection:bg-lavender selection:text-foreground">
      <Navbar />

      <article className="pt-32 pb-20 md:pt-40 md:pb-24 px-5 sm:px-8">
        <div className="max-w-2xl mx-auto">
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

          {group.hero_image && (
            <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden bg-lavender/25 mb-6 border border-foreground/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={group.hero_image} alt={group.group_name} className="absolute inset-0 w-full h-full object-cover" />
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-7 mb-8">
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-lavender/30 border-4 border-white shadow-sm shrink-0">
              {member.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={member.photo}
                  alt={member.name}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-4xl">🌸</span>
              )}
            </div>

            <div className="min-w-0">
              <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight break-words">
                {member.name}
              </h1>
              {member.role && (
                <p className="font-handwritten text-xl md:text-2xl text-foreground/70 italic mt-1">
                  {member.role}
                </p>
              )}
              <p className="text-sm text-foreground/50 mt-2">
                Part of{" "}
                <Link href={`/group/${group.id}`} className="font-semibold text-foreground/70 hover:text-foreground">
                  {group.group_name}
                </Link>
              </p>
            </div>
          </div>

          <div className="h-px bg-foreground/10 mb-8" />

          {group.tagline && (
            <p className="font-handwritten text-2xl md:text-3xl text-foreground/75 italic mb-8 leading-snug">
              {group.tagline}
            </p>
          )}

          {paragraphs.length > 0 ? (
            <div className="space-y-5">
              {paragraphs.map((p, i) => (
                <p key={i} className="text-base md:text-lg text-foreground/80 leading-relaxed whitespace-pre-line">
                  {p}
                </p>
              ))}
            </div>
          ) : (
            <p className="text-base text-foreground/50 italic">
              No write-up yet.
            </p>
          )}

          {group.members.filter((m) => m.name).length > 1 && (
            <div className="mt-10">
              <p className="text-xs font-bold uppercase tracking-widest text-foreground/50 mb-3">
                The rest of {group.group_name}
              </p>
              <div className="flex flex-wrap gap-2">
                {group.members.map((m, i) =>
                  m.name && i !== Number(memberIndex) ? (
                    <Link
                      key={i}
                      href={`/team/${group.id}/${i}`}
                      className="inline-flex items-center gap-2 bg-white border border-foreground/10 rounded-full pl-1 pr-3 py-1 text-xs font-semibold hover:bg-lavender/30 transition-colors"
                    >
                      <span className="relative w-6 h-6 rounded-full overflow-hidden bg-lavender/30 shrink-0">
                        {m.photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={m.photo} alt={m.name} className="absolute inset-0 w-full h-full object-cover" />
                        ) : (
                          <span className="absolute inset-0 flex items-center justify-center text-[11px]">
                            {m.name.trim().slice(0, 1).toUpperCase()}
                          </span>
                        )}
                      </span>
                      <span className="truncate">{m.name}</span>
                    </Link>
                  ) : null,
                )}
              </div>
            </div>
          )}

          {group.gallery?.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-10">
              {group.gallery.map((src, i) => (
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
