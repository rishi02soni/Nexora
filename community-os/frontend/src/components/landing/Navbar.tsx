import { useState } from "react"
import { Link } from "react-router-dom"
import { Menu, X, ArrowUpRight } from "lucide-react"
import { siteConfig } from "@/config/site"

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6"
      >
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setIsOpen(false)}
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
            N
          </div>

          <span className="text-xl font-bold tracking-widest text-white">
            {siteConfig.name}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          {siteConfig.navigation.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-zinc-400 transition-colors duration-200 hover:text-indigo-400"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-5 lg:flex">
          <Link
            to="/login"
            className="text-sm font-medium text-zinc-300 transition-colors hover:text-white"
          >
            Sign In
          </Link>

          <Link
            to="/register"
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
          >
            Get Started
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsOpen((previous) => !previous)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          className="rounded-lg p-2 text-white transition-colors hover:bg-zinc-800 lg:hidden"
        >
          {isOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div
          id="mobile-navigation"
          className="space-y-5 border-t border-white/10 bg-zinc-950 p-6 lg:hidden"
        >
          {siteConfig.navigation.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className="block text-sm font-medium text-zinc-300 transition-colors hover:text-indigo-400"
            >
              {item.label}
            </a>
          ))}

          <div className="space-y-4 border-t border-zinc-800 pt-5">
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="block rounded-lg border border-zinc-700 px-5 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-zinc-900"
            >
              Sign In
            </Link>

            <Link
              to="/register"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              Get Started
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}