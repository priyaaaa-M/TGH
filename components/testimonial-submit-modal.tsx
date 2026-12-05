"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { X, Heart, Loader2, PenLine } from "lucide-react"
import { db } from "@/lib/firebase"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { supabase, isSupabaseConfigured, type TestimonialRow } from "@/lib/supabase"

const EMOJI_CHOICES = ["💜", "🌸", "✨", "🌼", "🌿", "💙"]

const BLOCKED_WORDS = ["fuck", "shit", "bitch", "cunt", "dick", "porn", "onlyfans", "nude"]
const URL_PATTERN = /(https?:\/\/|www\.)/i

interface TestimonialSubmitModalProps {
  isOpen: boolean
  onClose: () => void
}

export function TestimonialSubmitModal({ isOpen, onClose }: TestimonialSubmitModalProps) {
  const [name, setName] = useState("")
  const [quote, setQuote] = useState("")
  const [emoji, setEmoji] = useState(EMOJI_CHOICES[0])
  const [website, setWebsite] = useState("") // honeypot, bots only
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanQuote = quote.trim()
    const cleanName = name.trim()
    if (!cleanQuote) {
      setError("Write a little something first 🌸")
      return
    }
    if (website) {
      // honeypot filled: likely a bot, pretend it worked and store nothing
      setSuccess(true)
      return
    }
    if (URL_PATTERN.test(cleanQuote) || URL_PATTERN.test(cleanName)) {
      setError("Links aren't needed here - just your words 🌸")
      return
    }
    const lower = cleanQuote.toLowerCase()
    if (BLOCKED_WORDS.some((w) => lower.includes(w))) {
      setError("Let's keep the wall kind - rephrase that bit? 🌸")
      return
    }
    setIsSaving(true)
    setError(null)
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error: insertError } = await supabase
          .from("testimonials")
          .insert({
            name: cleanName || "Anonymous",
            role: "Participant",
            quote: cleanQuote,
            emoji,
            event: "LIVE 2026",
          })
          .select()
          .single()
        if (insertError) throw insertError
        if (data) {
          window.dispatchEvent(
            new CustomEvent<TestimonialRow>("tgh:testimonial-added", { detail: data as TestimonialRow })
          )
        }
      } else {
        await addDoc(collection(db, "testimonials"), {
          name: cleanName || "Anonymous",
          role: "Participant",
          quote: cleanQuote,
          emoji,
          event: "LIVE 2026",
          createdAt: serverTimestamp(),
        })
      }
      setSuccess(true)
    } catch (err) {
      console.error("Error submitting testimonial:", err)
      setError("Something went wrong. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleClose = () => {
    onClose()
    // reset after the close animation
    setTimeout(() => {
      setName("")
      setQuote("")
      setEmoji(EMOJI_CHOICES[0])
      setError(null)
      setSuccess(false)
    }, 400)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#111111]/40 backdrop-blur-md z-40"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.12 }}
            className="relative w-full max-w-lg bg-[#F8F4EE] rounded-[2rem] p-6 sm:p-10 shadow-2xl border-4 border-foreground overflow-y-auto max-h-[90vh] z-50 my-8 mx-auto"
          >
            {/* Scrapbook tape */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-7 bg-pastel-yellow -rotate-2 shadow-sm z-20 flex items-center justify-center border border-foreground/10">
              <span className="font-handwritten text-foreground text-xs font-black tracking-widest">
                YOUR WORDS
              </span>
            </div>

            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 rounded-full border border-foreground/10 hover:bg-lavender/35 hover:scale-105 active:scale-95 transition-all z-20 text-foreground"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            {success ? (
              <div className="relative mt-8 text-center space-y-4 py-6">
                <div className="text-5xl">🌸</div>
                <h3 className="font-serif text-2xl font-bold text-foreground">Thank you for sharing.</h3>
                <p className="text-foreground/70 font-medium max-w-sm mx-auto">
                  {isSupabaseConfigured
                    ? "It's live on the wall below - scroll down and see your words. 🌸"
                    : "Your words are with us. They'll appear on this page once the team adds them to the wall."}
                </p>
                <button
                  onClick={handleClose}
                  className="inline-flex items-center gap-2 bg-foreground text-primary-foreground px-6 py-3 rounded-full font-bold hover:scale-105 transition-transform border-2 border-foreground"
                >
                  Back to LIVE 2026 <Heart className="w-4 h-4 text-soft-pink fill-soft-pink" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="relative mt-8 space-y-5">
                <div className="text-center space-y-2">
                  <h3 className="text-2xl sm:text-3xl font-serif font-black text-foreground">
                    Add your voice
                  </h3>
                  <p className="font-handwritten text-xl text-foreground/70 italic">
                    how did LIVE 2026 feel for you?
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-foreground/50 mb-2">
                    Your name (or stay anonymous)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Anonymous"
                    maxLength={60}
                    className="w-full bg-white/70 border-2 border-foreground/15 rounded-xl px-4 py-3 font-medium text-foreground placeholder:text-foreground/35 focus:outline-none focus:border-foreground/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-foreground/50 mb-2">
                    Your words
                  </label>
                  <textarea
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                    placeholder="I felt heard here for the first time..."
                    rows={4}
                    maxLength={400}
                    className="w-full bg-white/70 border-2 border-foreground/15 rounded-xl px-4 py-3 font-handwritten text-xl text-foreground placeholder:text-foreground/35 focus:outline-none focus:border-foreground/40 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-foreground/50 mb-2">
                    Pick a feeling
                  </label>
                  <div className="flex gap-2">
                    {EMOJI_CHOICES.map((e) => (
                      <button
                        key={e}
                        type="button"
                        onClick={() => setEmoji(e)}
                        className={`text-2xl w-11 h-11 rounded-xl border-2 transition-all hover:scale-110 ${
                          emoji === e ? "border-foreground bg-white" : "border-foreground/10 bg-white/50"
                        }`}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>

                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute opacity-0 pointer-events-none h-0 w-0"
                />

                {error && (
                  <p className="text-sm font-semibold text-red-500 text-center">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full inline-flex items-center justify-center gap-2 bg-foreground text-primary-foreground px-8 py-4 rounded-full font-bold hover:scale-[1.02] transition-transform border-2 border-foreground disabled:opacity-60 disabled:hover:scale-100"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Sharing...
                    </>
                  ) : (
                    <>
                      Share your words <PenLine className="w-4 h-4 text-pastel-yellow" />
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
