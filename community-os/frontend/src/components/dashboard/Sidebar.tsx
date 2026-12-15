import {
  Link,
  NavLink,
  useLocation,
} from "react-router-dom"

import {
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react"

import { dashboardNavigation } from "@/config/dashboard"

import type {
  UserRole,
} from "@/features/auth/types/auth.types"

// ========================================
// Sidebar Props
// ========================================

interface SidebarProps {
  role: UserRole
  collapsed: boolean
  mobileOpen: boolean
  onToggle: () => void
  onMobileClose: () => void
}

// ========================================
// Implemented Dashboard Routes
// ========================================

const availableDevRoutes = new Set([
  "/dev/admin",
  "/dev/admin/cohorts",
  "/dev/admin/students",
  "/dev/admin/mentors",
  "/dev/student",
  "/dev/mentor",
])

const availableProtectedRoutes = new Set([
  "/dashboard/admin",
  "/dashboard/admin/cohorts",
  "/dashboard/admin/students",
  "/dashboard/admin/mentors",
  "/dashboard/student",
  "/dashboard/mentor",
])

// ========================================
// Sidebar Component
// ========================================

export default function Sidebar({
  role,
  collapsed,
  mobileOpen,
  onToggle,
  onMobileClose,
}: SidebarProps) {
  const location = useLocation()

  const navigation = dashboardNavigation[role]

  const rolePath = role.toLowerCase()

  const productionBasePath =
    `/dashboard/${rolePath}`

  const developmentBasePath =
    `/dev/${rolePath}`

  // Detect Development Preview

  const isDevPreview =
    import.meta.env.DEV &&
    (
      location.pathname === developmentBasePath ||
      location.pathname.startsWith(
        `${developmentBasePath}/`
      )
    )

  // Convert Production Routes to Preview Routes

  function resolveHref(href: string): string {
    if (
      isDevPreview &&
      (
        href === productionBasePath ||
        href.startsWith(`${productionBasePath}/`)
      )
    ) {
      return href.replace(
        productionBasePath,
        developmentBasePath
      )
    }

    return href
  }

  // Brand Navigation

  const homeHref = isDevPreview
    ? developmentBasePath
    : "/dashboard"

  return (
    <>

      {/* Mobile Overlay */}

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onMobileClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* Sidebar */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-zinc-800 bg-zinc-950 text-white transition-all duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          collapsed ? "lg:w-20" : "lg:w-64"
        } ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >

        {/* Brand */}

        <div className="flex h-20 shrink-0 items-center justify-between border-b border-zinc-800 px-4">

          <Link
            to={homeHref}
            className="flex items-center gap-3"
            onClick={onMobileClose}
          >

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold">
              N
            </div>

            <span
              className={`text-lg font-bold tracking-widest ${
                collapsed ? "lg:hidden" : ""
              }`}
            >
              NEXORA
            </span>

          </Link>

          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close sidebar"
            className="text-zinc-400 lg:hidden"
          >
            <X size={20} />
          </button>

        </div>

        {/* Navigation */}

        <nav
          aria-label={`${role} dashboard navigation`}
          className="flex-1 space-y-7 overflow-y-auto px-3 py-6"
        >

          {navigation.map((group) => (
            <div key={group.title}>

              <p
                className={`mb-3 px-3 text-[10px] font-semibold tracking-wider text-zinc-500 ${
                  collapsed ? "lg:hidden" : ""
                }`}
              >
                {group.title}
              </p>

              <div className="space-y-1">

                {group.items.map((item) => {
                  const href = resolveHref(item.href)

                  const isOverview =
                    item.href === productionBasePath

                  const availableRoutes = isDevPreview
                    ? availableDevRoutes
                    : availableProtectedRoutes

                  const isUnavailable =
                    !availableRoutes.has(href)

                  // Disabled Upcoming Modules

                  if (isUnavailable) {
                    return (
                      <button
                        key={item.href}
                        type="button"
                        disabled
                        title={`${item.title} - Coming soon`}
                        className={`flex min-h-11 w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 text-sm text-zinc-500 opacity-60 ${
                          collapsed
                            ? "lg:justify-center"
                            : ""
                        }`}
                      >

                        <item.icon
                          size={19}
                          className="shrink-0"
                        />

                        <span
                          className={`whitespace-nowrap ${
                            collapsed ? "lg:hidden" : ""
                          }`}
                        >
                          {item.title}
                        </span>

                      </button>
                    )
                  }

                  // Available Navigation

                  return (
                    <NavLink
                      key={item.href}
                      to={href}
                      end={isOverview}
                      title={item.title}
                      onClick={onMobileClose}
                      className={({ isActive }) =>
                        `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors ${
                          collapsed
                            ? "lg:justify-center"
                            : ""
                        } ${
                          isActive
                            ? "bg-indigo-600/15 font-medium text-indigo-400"
                            : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                        }`
                      }
                    >

                      <item.icon
                        size={19}
                        className="shrink-0"
                      />

                      <span
                        className={`whitespace-nowrap ${
                          collapsed ? "lg:hidden" : ""
                        }`}
                      >
                        {item.title}
                      </span>

                    </NavLink>
                  )
                })}

              </div>

            </div>
          ))}

        </nav>

        {/* Sidebar Footer */}

        <div className="border-t border-zinc-800 p-4">

          <div
            className={`mb-4 rounded-lg border border-indigo-500/20 bg-indigo-500/10 p-3 ${
              collapsed ? "lg:hidden" : ""
            }`}
          >

            <p className="text-xs font-semibold text-indigo-400">
              {role} WORKSPACE
            </p>

            <p className="mt-1 text-xs text-zinc-500">
              NEXORA Community OS
            </p>

            {isDevPreview && (
              <p className="mt-2 text-[10px] text-amber-400">
                Development Preview
              </p>
            )}

          </div>

          {/* Collapse Sidebar */}

          <button
            type="button"
            onClick={onToggle}
            aria-label={
              collapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            className="hidden w-full items-center justify-center gap-3 rounded-lg p-3 text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-white lg:flex"
          >

            {collapsed ? (
              <PanelLeftOpen size={20} />
            ) : (
              <PanelLeftClose size={20} />
            )}

            {!collapsed && (
              <span className="text-sm">
                Collapse Sidebar
              </span>
            )}

          </button>

        </div>

      </aside>

    </>
  )
}