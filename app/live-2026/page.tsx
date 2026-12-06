"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { TestimonialsSection } from "@/components/testimonials-section"
import { motion } from "framer-motion"
import { Heart, Sparkles } from "lucide-react"
import { useRegisterModal } from "@/components/register-modal-provider"
import { LiveGroupsSection } from "@/components/live-groups-section"
import { TestimonialSubmitModal } from "@/components/testimonial-submit-modal"

export default function Live2026Page() {
  const { openRegisterModal } = useRegisterModal()
  const [isShareOpen, setIsShareOpen] = useState(false)

  return (
    <main className="min-h-screen bg-[#F8F4EE] selection:bg-lavender selection:text-foreground">
      <Navbar />

      {/* Header */}
      <section className="pt-28 pb-8 md:pt-36 md:pb-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute top-20 right-10 w-64 h-64 bg-pastel-yellow/30 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-10 left-10 w-80 h-80 bg-lavender/30 rounded-full blur-3xl -z-10" />

        <div className="max-w-4xl mx-auto text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-4"
          >
            <span className="inline-block bg-peach/40 border border-peach/50 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-foreground/80 -rotate-1">
              USF X The Girlfriend Hour
            </span>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground">
              LIVE 2026
              <span className="font-handwritten text-peach font-normal block mt-2 text-5xl md:text-7xl rotate-1">
                6th to 20th December
              </span>
            </h1>
            <p className="text-lg text-foreground/70 font-medium max-w-xl mx-auto pt-2">
              📍 Offline
              <br />
              🌱 Community-led
              <br />
              🎭 Youth Expression Experience
            </p>
            <p className="font-handwritten text-xl text-foreground/70 italic">
              no edits. no apologies. just you.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="pt-6"
          >
            <button
              onClick={openRegisterModal}
              className="inline-flex items-center gap-2 bg-foreground text-primary-foreground px-8 py-4 rounded-full font-bold hover:scale-105 transition-transform shadow-soft border-2 border-foreground"
            >
              Join the Experience <Sparkles className="w-4 h-4 text-pastel-yellow" />
            </button>
            <div className="mt-3">
              <button
                onClick={() => setIsShareOpen(true)}
                className="inline-flex items-center gap-2 bg-pastel-yellow text-foreground border-2 border-foreground rounded-full px-5 py-2.5 text-sm font-bold shadow-[2px_2px_0_0_rgba(17,17,17,0.9)] hover:scale-105 transition-transform"
              >
                ✍️ Share your story
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Register for the second TGFH with USF - two forms: leader + team member */}
      <section className="px-4 sm:px-6 lg:px-8 pb-8 md:pb-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center bg-white/70 border-2 border-foreground/10 rounded-3xl p-8 md:p-12 shadow-soft relative overflow-hidden"
        >
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-7 bg-pastel-yellow/85 -rotate-2 border border-foreground/10" />
          <span className="inline-block bg-lavender/40 border border-lavender/50 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-foreground/80 rotate-1 mb-4">
            Registrations Open
          </span>
          <h2 className="text-2xl md:text-4xl font-serif font-bold text-foreground mb-3">
            TGFH with USF is here.
          </h2>
          <p className="text-foreground/70 font-medium mb-8 max-w-lg mx-auto">
            6th – 20th December 2026.
            <br />
            Fill the registration form and come as you are.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="https://forms.gle/ZYZ6mQT25sbnRHg79"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-foreground text-primary-foreground px-8 py-4 rounded-full font-bold hover:scale-105 transition-transform border-2 border-foreground"
            >
              Are you a LEADER? Click here <span className="text-lg">→</span>
            </a>
            <a
              href="https://forms.gle/HpnF2KCr4mdpSc5e8"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-white/60 hover:bg-white text-foreground/75 hover:text-foreground font-bold px-6 py-3.5 rounded-full transition-all hover:scale-105 border border-foreground/10"
            >
              Are you a team member? Click here
            </a>
          </div>
        </motion.div>
      </section>

      <LiveGroupsSection />

      {/* Testimonials moved here from the home page */}
      <TestimonialsSection onAdd={() => setIsShareOpen(true)} />

      <Footer />

      <TestimonialSubmitModal isOpen={isShareOpen} onClose={() => setIsShareOpen(false)} />
    </main>
  )
}
