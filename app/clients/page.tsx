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
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground text-center">Clients</h1>
            {/* FOUNDATION 3: UDAYAN CARE FELLOWSHIP PROGRAM (USF) */}
            <div className="grid md:grid-cols-12 gap-8 md:gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="md:col-span-7 space-y-6"
              >
                <div className="inline-flex items-center gap-2 bg-[#F2F4FC] border border-[#D3DBFA] px-4 py-1.5 rounded-full">
                  <span className="text-xs font-bold tracking-wider text-[#3B66D4] uppercase">03 / The Support System</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-serif font-bold text-[#1D3557] leading-tight">
                  UDAYAN CARE FELLOWSHIP (USF)
                </h3>
                <p className="text-base md:text-lg text-foreground/80 leading-relaxed font-medium">
                  The <strong>Udayan Shalini Fellowship (USF)</strong> program is a cornerstone of systemic support and social impact. Dedicated to fostering high-quality educational exposure and strong emotional support systems, USF walks alongside young women from disadvantaged backgrounds, building them into self-reliant, socially aware leaders of tomorrow.
                </p>
                <p className="text-sm font-handwritten text-muted-foreground/80 italic border-l-2 border-lavender/50 pl-4 py-1">
                  “Education shapes minds, but fellowship shapes lives.”
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95, rotate: -1 }}
                whileInView={{ opacity: 1, scale: 1, rotate: -2 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="md:col-span-5 flex justify-center relative"
              >
                <div className="bg-white p-3 pb-8 rounded-[4px] shadow-lg w-full max-w-sm border border-foreground/5 transform -rotate-2 hover:rotate-0 transition-transform">
                  <div className="relative aspect-[4/3] bg-cream overflow-hidden">
                    <Image
                      src="/IMG_fol/usf_logo.png"
                      alt="Udayan Care Fellowship Logo"
                      fill
                      className="object-contain p-4"
                    />
                  </div>
                  <p className="font-handwritten text-sm text-center text-foreground/75 mt-3">fellowship that empowers. 💫</p>
                </div>
                <div className="absolute -top-2 left-6 w-12 h-4 bg-soft-pink/60 transform -rotate-6" />
              </motion.div>
            </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
