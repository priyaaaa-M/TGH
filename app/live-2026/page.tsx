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

      {/* Header - spacing and type scale with the viewport, nothing fixed */}
      <section className="px-[clamp(1rem,4vw,2.5rem)] pt-[clamp(7.5rem,13vw,11rem)] pb-[clamp(1.5rem,3vw,2.75rem)] relative overflow-hidden">
        <div className="absolute top-[clamp(2rem,5vw,5rem)] right-[clamp(0.5rem,2.5vw,2.5rem)] w-[clamp(9rem,22vw,16rem)] h-[clamp(9rem,22vw,16rem)] bg-pastel-yellow/30 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-[clamp(0.5rem,2.5vw,2.5rem)] left-[clamp(0.5rem,2.5vw,2.5rem)] w-[clamp(11rem,26vw,20rem)] h-[clamp(11rem,26vw,20rem)] bg-lavender/30 rounded-full blur-3xl -z-10" />

        <div className="max-w-4xl mx-auto text-center space-y-[clamp(0.75rem,1.5vw,1.25rem)]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-[clamp(0.6rem,1.3vw,1rem)]"
          >
            <span className="inline-block bg-peach/40 border border-peach/50 px-[clamp(0.85rem,1.6vw,1.15rem)] py-[clamp(0.3rem,0.6vw,0.45rem)] rounded-full text-[clamp(0.7rem,1vw,0.75rem)] font-semibold uppercase tracking-wider text-foreground/80 -rotate-1">
              USF X The Girlfriend Hour
            </span>
            <h1 className="font-serif font-bold text-foreground text-[clamp(2.25rem,5.4vw,3.75rem)] leading-[1.06]">
              LIVE 2026
              <span className="font-handwritten text-peach font-normal block mt-[clamp(0.35rem,0.9vw,0.6rem)] text-[clamp(3rem,7vw,4.5rem)] leading-[1.1] rotate-1">
                6th to 20th December
              </span>
            </h1>
            <p className="text-foreground/70 font-medium max-w-xl mx-auto pt-[clamp(0.35rem,0.9vw,0.6rem)] text-[clamp(1.25rem,2.1vw,1.5rem)] leading-[1.45]">
              📍 Offline
              <br />
              🌱 Community-led
              <br />
              🎭 Youth Expression Experience
            </p>
            <p className="font-handwritten text-foreground/70 italic text-[clamp(1.15rem,1.8vw,1.3rem)]">
              no edits. no apologies. just you.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="pt-[clamp(1rem,2.4vw,1.75rem)]"
          >
            <button
              onClick={openRegisterModal}
              className="inline-flex items-center gap-[clamp(0.4rem,0.8vw,0.6rem)] bg-foreground text-primary-foreground px-[clamp(1.5rem,2.8vw,2.25rem)] py-[clamp(0.8rem,1.4vw,1.05rem)] rounded-full font-bold text-[clamp(0.95rem,1.2vw,1.05rem)] hover:scale-105 transition-transform shadow-soft border-2 border-foreground"
            >
              Join the Experience <Sparkles className="w-4 h-4 text-pastel-yellow" />
            </button>

          </motion.div>
        </div>
      </section>

      <LiveGroupsSection onShare={() => setIsShareOpen(true)} />

      {/* Register for the second TGFH with USF - two forms: leader + team member */}
      <section className="px-4 sm:px-6 lg:px-8 pb-12 md:pb-16">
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

      {/* Testimonials moved here from the home page */}
      <TestimonialsSection />

      <Footer />

      <TestimonialSubmitModal isOpen={isShareOpen} onClose={() => setIsShareOpen(false)} />
    </main>
  )
}
