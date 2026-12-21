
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
import { siteConfig } from "@/config/site"

import type { UserRole } from "@/features/auth/types/auth.types"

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
// Available Development Routes
// ========================================

const availableDevRoutes = new Set([
  "/dev/admin",
  "/dev/admin/cohorts",
  "/dev/admin/students",
  "/dev/admin/mentors",
  "/dev/admin/courses",

  "/dev/student",

  "/dev/mentor",
  "/dev/mentor/students",
])

// ========================================
// Available Production Routes
// ========================================

const availableProtectedRoutes = new Set([
  "/dashboard/admin",
  "/dashboard/admin/cohorts",
  "/dashboard/admin/students",
  "/dashboard/admin/mentors",
  "/dashboard/student",
  "/dashboard/mentor",
  "/dashboard/admin/courses",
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

  // Role-specific navigation
  const navigation = dashboardNavigation[role]

  const rolePath = role.toLowerCase()

  const productionBasePath = `/dashboard/${rolePath}`

  const developmentBasePath = `/dev/${rolePath}`

  // ========================================
  // Detect Development Preview
  // ========================================

  const isDevPreview =
    import.meta.env.DEV &&
    (
      location.pathname === developmentBasePath ||
      location.pathname.startsWith(
        `${developmentBasePath}/`
      )
    )

  // ========================================
  // Resolve Navigation Hrefs
  // ========================================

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

  // ========================================
  // Sidebar Home Link
  // ========================================

  const homeHref = isDevPreview
    ? developmentBasePath
    : "/dashboard"

  // ========================================
  // Render
  // ========================================

  return (
    <>
      {/* Mobile Overlay */}

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={onMobileClose}
          className="
            fixed inset-0 z-40
            bg-black/60
            backdrop-blur-sm
            lg:hidden
          "
        />
      )}

      {/* Sidebar */}

      <aside
        aria-label={`${role} sidebar`}
        className={`
          fixed inset-y-0 left-0 z-50
          flex h-screen flex-col
          border-r border-[var(--border)]
          bg-[var(--background)]
          text-[var(--foreground)]
          transition-all duration-300 ease-in-out
          lg:sticky lg:top-0 lg:translate-x-0
          ${
            collapsed
              ? "w-64 lg:w-20"
              : "w-64"
          }
          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >

        {/* ================================== */}
        {/* Brand */}
        {/* ================================== */}

        <div
          className="
            flex h-20 shrink-0
            items-center justify-between
            border-b border-[var(--border)]
            px-4
          "
        >
          <Link
            to={homeHref}
            onClick={onMobileClose}
            aria-label={`${siteConfig.name} home`}
            className="flex min-w-0 items-center gap-3"
          >
            {/* Existing NEXORA Logo Mark */}

            <div
              className="
                flex size-10 shrink-0
                items-center justify-center
                rounded-xl
                bg-indigo-600
                text-xl font-bold
                text-white
                shadow-lg shadow-indigo-600/20
              "
            >
              N
            </div>

            {/* Brand Name */}

            <span
              className={`
                truncate text-lg font-bold
                tracking-widest
                text-[var(--foreground)]
                ${
                  collapsed
                    ? "lg:hidden"
                    : ""
                }
              `}
            >
              {siteConfig.name}
            </span>
          </Link>

          {/* Mobile Close */}

          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close sidebar"
            className="
              rounded-lg p-2
              text-[var(--muted-foreground)]
              transition-colors
              hover:bg-[var(--accent)]
              hover:text-[var(--foreground)]
              lg:hidden
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* ================================== */}
        {/* Navigation */}
        {/* ================================== */}

        <nav
          aria-label={`${role} dashboard navigation`}
          className="
            flex-1 space-y-7
            overflow-y-auto
            px-3 py-6
          "
        >
          {navigation.map((group) => (
            <div key={group.title}>

              {/* Navigation Group Heading */}

              <p
                className={`
                  mb-3 px-3
                  text-[10px] font-semibold
                  uppercase tracking-wider
                  text-[var(--muted-foreground)]
                  ${
                    collapsed
                      ? "lg:hidden"
                      : ""
                  }
                `}
              >
                {group.title}
              </p>

              {/* Navigation Items */}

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

                  // Disabled Navigation Item

                  if (isUnavailable) {
                    return (
                      <button
                        key={item.href}
                        type="button"
                        disabled
                        title={`${item.title} - Coming soon`}
                        className={`
                          flex min-h-11 w-full
                          cursor-not-allowed
                          items-center gap-3
                          rounded-lg px-3
                          text-sm
                          text-[var(--muted-foreground)]
                          opacity-50
                          ${
                            collapsed
                              ? "lg:justify-center"
                              : ""
                          }
                        `}
                      >
                        <item.icon
                          size={19}
                          className="shrink-0"
                        />

                        <span
                          className={`
                            whitespace-nowrap
                            ${
                              collapsed
                                ? "lg:hidden"
                                : ""
                            }
                          `}
                        >
                          {item.title}
                        </span>
                      </button>
                    )
                  }

                  // Available Navigation Item

                  return (
                    <NavLink
                      key={item.href}
                      to={href}
                      end={isOverview}
                      title={item.title}
                      onClick={onMobileClose}
                      className={({ isActive }) =>
                        `
                          flex min-h-11
                          items-center gap-3
                          rounded-lg px-3
                          text-sm
                          transition-colors duration-200
                          ${
                            collapsed
                              ? "lg:justify-center"
                              : ""
                          }
                          ${
                            isActive
                              ? `
                                bg-indigo-600/10
                                font-semibold
                                text-indigo-500
                              `
                              : `
                                text-[var(--muted-foreground)]
                                hover:bg-[var(--accent)]
                                hover:text-[var(--foreground)]
                              `
                          }
                        `
                      }
                    >
                      <item.icon
                        size={19}
                        className="shrink-0"
                      />

                      <span
                        className={`
                          whitespace-nowrap
                          ${
                            collapsed
                              ? "lg:hidden"
                              : ""
                          }
                        `}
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

        {/* ================================== */}
        {/* Sidebar Footer */}
        {/* ================================== */}

        <div
          className="
            shrink-0
            border-t border-[var(--border)]
            p-4
          "
        >

          {/* Workspace Information */}

          <div
            className={`
              mb-4 rounded-xl
              border border-indigo-500/20
              bg-indigo-500/5
              p-3
              ${
                collapsed
                  ? "lg:hidden"
                  : ""
              }
            `}
          >
            <p className="text-xs font-semibold text-indigo-500">
              {role} WORKSPACE
            </p>

            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              {siteConfig.name} Community OS
            </p>

            {isDevPreview && (
              <p className="mt-2 text-[10px] font-medium text-amber-500">
                Development Preview
              </p>
            )}
          </div>

          {/* Desktop Collapse Button */}

          <button
            type="button"
            onClick={onToggle}
            aria-label={
              collapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            aria-expanded={!collapsed}
            className="
              hidden w-full
              items-center justify-center gap-3
              rounded-lg p-3
              text-[var(--muted-foreground)]
              transition-colors
              hover:bg-[var(--accent)]
              hover:text-[var(--foreground)]
              lg:flex
            "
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
