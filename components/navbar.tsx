"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Menu, X } from "lucide-react"
import { RegistrationButton } from "@/components/registration-button"
import { useRegisterModal } from "@/components/register-modal-provider"

const navItems = [
  { name: "Home", href: "/" },
  { name: "About", href: "/explore" },
  { name: "LIVE 2026", href: "/live-2026" },
  { name: "TGHF June 2026", href: "/groups" },
  { name: "Clients", href: "/clients" },
  { name: "BTS - peeps", href: "/bts-peeps" },
  { name: "FAQ", href: "/faq" },
]

export function Navbar() {
  const { openRegisterModal } = useRegisterModal()
  const pathname = usePathname()
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"))
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-[#F8F4EE]/90 backdrop-blur-md shadow-soft"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl md:text-3xl font-serif font-bold tracking-tight">
              TGH
            </span>
            <span className="hidden sm:block text-xs text-muted-foreground">
              The Girlfriend Hour
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-7">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`text-sm font-medium transition-colors relative group px-3 py-1.5 rounded-full ${
                  isActive(item.href) ? "bg-foreground text-primary-foreground" : "text-foreground/80 hover:text-foreground"
                }`}
              >
                {item.name}
                {item.href === "/live-2026" && (
                  <span className="relative inline-flex h-2.5 w-2.5 ml-1.5 align-middle">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75 animate-ping" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
                  </span>
                )}
                {!isActive(item.href) && (
                  <span className="absolute -bottom-0.5 left-3 right-3 h-0.5 bg-lavender scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
                )}
              </Link>
            ))}
          </div>

          {/* Desktop Join CTA — single clean button */}
          <div className="hidden md:flex items-center">
            <RegistrationButton className="" text="Join The Space" onClick={openRegisterModal} />
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2.5 -mr-2 rounded-full bg-white/40 backdrop-blur-md border border-foreground/5 hover:bg-lavender/30 transition-colors shadow-sm"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#F8F4EE]/95 backdrop-blur-xl border-t border-border/50 absolute w-full shadow-soft"
          >
            <div className="px-6 py-8 space-y-5">
              {navItems.map((item, index) => (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`block text-xl font-serif font-medium py-2 px-4 rounded-2xl transition-colors ${
                      isActive(item.href) ? "bg-foreground text-primary-foreground" : "hover:text-lavender"
                    }`}
                  >
                    {item.name}
                    {item.href === "/live-2026" && (
                  <span className="relative inline-flex h-2.5 w-2.5 ml-1.5 align-middle">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75 animate-ping" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
                  </span>
                )}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="pt-6"
              >
                <RegistrationButton className="w-full" text="Join The Space" onClick={openRegisterModal} />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
