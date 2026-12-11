import { Link } from "react-router-dom"
import { siteConfig } from "@/config/site"

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-950 px-6 pb-8 pt-16">

      <div className="mx-auto max-w-7xl">

        <div className="grid gap-12 md:grid-cols-4">

          {/* Brand */}
          <div className="md:col-span-2">

            <Link to="/" className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 font-bold text-white">
                N
              </div>

              <span className="text-xl font-bold tracking-widest">
                {siteConfig.name}
              </span>

            </Link>

            <p className="mt-5 max-w-sm leading-relaxed text-zinc-400">
              Empowering communities, connecting students,
              and transforming learning into measurable growth.
            </p>

          </div>

          {/* Product Links */}
          <div>

            <h3 className="mb-5 font-semibold text-white">
              Product
            </h3>

            <div className="space-y-3 text-sm text-zinc-400">

              <a href="/#features" className="block hover:text-white">
                Features
              </a>

              <a href="/#platform" className="block hover:text-white">
                Integrations
              </a>

              <Link to="/register" className="block hover:text-white">
                Get Started
              </Link>

            </div>
          </div>

          {/* Account Links */}
          <div>

            <h3 className="mb-5 font-semibold text-white">
              Account
            </h3>

            <div className="space-y-3 text-sm text-zinc-400">

              <Link to="/login" className="block hover:text-white">
                Sign In
              </Link>

              <Link to="/register" className="block hover:text-white">
                Create Account
              </Link>

            </div>
          </div>

        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-zinc-800 pt-7 text-sm text-zinc-500 md:flex-row md:justify-between">

          <p>
            © {new Date().getFullYear()} NEXORA. All rights reserved.
          </p>

          <p>
            Built for the next generation of developers.
          </p>

        </div>

      </div>
    </footer>
  )
}