"use client"

import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { motion } from "framer-motion"
import Image from "next/image"

export default function ClientsPage() {
  return (
    <main className="min-h-screen bg-[#F8F4EE] selection:bg-lavender selection:text-foreground overflow-x-hidden">
      <Navbar />
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 px-6">
        <div className="max-w-6xl mx-auto relative z-10 space-y-12">
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground text-center">KSHRujan CLIENTS</h1>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 items-center">
            {[
              { src: "/IMG_fol/usf_logo.png", alt: "Udayan Care Fellowship Logo" },
              { src: "/IMG_fol/akanksha_logo.png", alt: "Akanksha Foundation Logo" },
              { src: "/IMG_fol/patang_logo.png", alt: "Patang Foundation Logo" },
              { src: "/IMG_fol/atmasantosh_logo.png", alt: "Atmasantosh Foundation Logo" },
            ].map((l) => (
              <motion.div
                key={l.src}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-white p-3 pb-3 rounded-[4px] shadow-lg border border-foreground/5"
              >
                <div className="relative aspect-[4/3] bg-cream overflow-hidden">
                  <Image src={l.src} alt={l.alt} fill className="object-contain p-4" sizes="(max-width: 768px) 50vw, 25vw" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
