"use client"

import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { motion } from "framer-motion"
import Image from "next/image"

const peeps = [
  { name: "Dipti Paras Shah", role: "Program Curator", image: "/profile_pic/dipti_shah.png" },
  { name: "Dimple Jogani", role: "Creative Storyteller", image: "/profile_pic/dimple_jogani.png" },
  { name: "Sourabh Bagree", role: "Facilitator", image: "/profile_pic/sourabh_bagree.png" },
  { name: "Priyanka Mandal", role: "Digital Lead", image: "/profile_pic/priyanka_mandal.png" },
  { name: "Neena", role: "Storyteller", image: "/profile_pic/Neena  .png" },
  { name: "Shalina", role: "Storyteller", image: "/profile_pic/Shalina.png" },
  { name: "Krishna Bhatt Sarda", role: "Storyteller", image: "/profile_pic/Krishna .png" },
  { name: "Priyanka Sagar Maheshwari", role: "Storyteller", image: "/profile_pic/Priyanka Storyteller.png" },
  { name: "Janki Chotalia", role: "Counsellor", image: "/profile_pic/Janki Chotalia .png" },
  { name: "Achint Kaur Anand", role: "Counsellor", image: "/profile_pic/Achint Kaur Anand.png" },
]

export default function BtsPeepsPage() {
  return (
    <main className="min-h-screen bg-[#F8F4EE] selection:bg-lavender selection:text-foreground overflow-x-hidden">
      <Navbar />
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 px-6">
        <div className="max-w-6xl mx-auto relative z-10 space-y-12">
          <div className="text-center space-y-3">
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground">BTS - peeps</h1>
            <p className="font-handwritten text-xl md:text-2xl text-foreground/70">
              immense gratitude for your selfless participation
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 md:gap-8">
            {peeps.map((p, i) => (
              <motion.div
                key={p.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 5) * 0.06 }}
                className="bg-white p-2.5 pb-4 rounded-[4px] shadow-md border border-foreground/5"
              >
                <div className="relative aspect-[4/5] bg-cream overflow-hidden">
                  <Image src={p.image} alt={p.name} fill className="object-cover" sizes="(max-width: 768px) 50vw, 20vw" />
                </div>
                <p className="font-serif font-bold text-sm md:text-base text-center mt-3 leading-tight">{p.name}</p>
                <p className="text-[11px] uppercase tracking-wide text-center text-foreground/60 mt-1">{p.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
