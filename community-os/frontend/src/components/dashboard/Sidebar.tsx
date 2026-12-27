
import {
  Link,
  NavLink,
  useLocation,
} from "react-router-dom";

import {
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Clock,
} from "lucide-react";

import { dashboardNavigation } from "@/config/dashboard";
import { siteConfig } from "@/config/site";
import type { UserRole } from "@/features/auth/types/auth.types";

interface SidebarProps {
  role: UserRole;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggle: () => void;
  onMobileClose: () => void;
}

const availableDevRoutes = new Set([
  "/dev/admin",
  "/dev/admin/cohorts",
  "/dev/admin/students",
  "/dev/admin/mentors",
  "/dev/admin/courses",
  "/dev/admin/sessions",
  "/dev/admin/assignments",
  "/dev/admin/profiles",
  "/dev/admin/leaderboard",
  "/dev/admin/achievements",

  "/dev/student",
  "/dev/student/assignments",
  "/dev/student/cohorts",
  "/dev/student/sessions",
  "/dev/student/learning",
  "/dev/student/progress",

  "/dev/mentor",
  "/dev/mentor/cohorts",
  "/dev/mentor/students",
  "/dev/mentor/sessions",
  "/dev/mentor/assignments",
]);

const availableProtectedRoutes = new Set([
  "/dashboard/admin",
  "/dashboard/admin/cohorts",
  "/dashboard/admin/students",
  "/dashboard/admin/mentors",
  "/dashboard/admin/courses",
  "/dashboard/admin/sessions",
  "/dashboard/admin/assignments",
  "/dashboard/admin/profiles",
  "/dashboard/admin/leaderboard",
  "/dashboard/admin/achievements",

  "/dashboard/student",

  "/dashboard/mentor",
]);

export default function Sidebar({
  role,
  collapsed,
  mobileOpen,
  onToggle,
  onMobileClose,
}: SidebarProps) {
  const location = useLocation();

  const navigation = dashboardNavigation[role];

  const rolePath = role.toLowerCase();

  const productionBasePath = `/dashboard/${rolePath}`;
  const developmentBasePath = `/dev/${rolePath}`;

  const isDevPreview =
    import.meta.env.DEV &&
    (
      location.pathname === developmentBasePath ||
      location.pathname.startsWith(`${developmentBasePath}/`)
    );

  const availableRoutes = isDevPreview
    ? availableDevRoutes
    : availableProtectedRoutes;

  function resolveHref(href: string): string {
    if (!isDevPreview) return href;

    if (
      href === productionBasePath ||
      href.startsWith(`${productionBasePath}/`)
    ) {
      return href.replace(
        productionBasePath,
        developmentBasePath
      );
    }

    return href;
  }

  const comingSoonHref = isDevPreview
    ? `${developmentBasePath}/coming-soon`
    : `${productionBasePath}/coming-soon`;

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onMobileClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex flex-col
          border-r border-[var(--border)]
          bg-[var(--card)]
          transition-all duration-300
          lg:sticky lg:top-0 lg:z-30
          lg:h-screen
          ${
            collapsed
              ? "lg:w-[76px]"
              : "lg:w-[260px]"
          }
          w-[260px]
          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }
        `}
      >
        {/* Logo / Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border)] px-4">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-3"
            onClick={onMobileClose}
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
              N
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <h2 className="truncate text-lg font-bold tracking-tight text-[var(--foreground)]">
                  {siteConfig.name}
                </h2>

                <p className="text-[10px] font-medium uppercase tracking-widest text-[var(--muted-foreground)]">
                  Workspace
                </p>
              </div>
            )}
          </Link>

          {/* Mobile Close */}
          <button
            type="button"
            onClick={onMobileClose}
            className="rounded-lg p-2 text-[var(--muted-foreground)] hover:bg-[var(--muted)] lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>

          {/* Desktop Collapse */}
          <button
            type="button"
            onClick={onToggle}
            className="hidden rounded-lg p-2 text-[var(--muted-foreground)] transition hover:bg-[var(--muted)] lg:block"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {navigation.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[var(--muted-foreground)]">
                  {group.title}
                </p>
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const href = resolveHref(item.href);

                  const isOverview =
                    href === productionBasePath ||
                    href === developmentBasePath;

                  const isUnavailable =
                    !availableRoutes.has(href);

                  const Icon = item.icon;

                  const linkClass = ({ isActive }: {
                    isActive: boolean;
                  }) => `
                    group flex items-center gap-3 rounded-xl
                    px-3 py-2.5 text-sm font-medium
                    transition-all duration-200
                    ${
                      isActive
                        ? "bg-indigo-500/10 text-indigo-500"
                        : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
                    }
                    ${collapsed ? "justify-center" : ""}
                  `;

                  return (
                    <div key={item.href}>
                      {isUnavailable ? (
                        <NavLink
                          to={comingSoonHref}
                          state={{ title: item.title }}
                          onClick={onMobileClose}
                          className={({ isActive }) => `
                            group flex items-center gap-3 rounded-xl
                            px-3 py-2.5 text-sm font-medium
                            transition-all duration-200
                            ${
                              isActive
                                ? "bg-indigo-500/10 text-indigo-500"
                                : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
                            }
                            ${collapsed ? "justify-center" : ""}
                          `}
                          title={
                            collapsed
                              ? `${item.title} - Coming Soon`
                              : undefined
                          }
                        >
                          <Icon
                            size={19}
                            className="shrink-0"
                          />

                          {!collapsed && (
                            <>
                              <span className="min-w-0 flex-1 truncate">
                                {item.title}
                              </span>

                              <span className="flex shrink-0 items-center gap-1 rounded-md bg-indigo-500/10 px-1.5 py-1 text-[9px] font-semibold text-indigo-500">
                                <Clock size={10} />
                                Soon
                              </span>
                            </>
                          )}
                        </NavLink>
                      ) : (
                        <NavLink
                          to={href}
                          end={isOverview}
                          onClick={onMobileClose}
                          className={linkClass}
                          title={collapsed ? item.title : undefined}
                        >
                          <Icon
                            size={19}
                            className="shrink-0"
                          />

                          {!collapsed && (
                            <span className="min-w-0 flex-1 truncate">
                              {item.title}
                            </span>
                          )}
                        </NavLink>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="shrink-0 border-t border-[var(--border)] p-3">
          {!collapsed ? (
            <div className="rounded-xl bg-[var(--muted)]/50 p-3">
              <p className="text-xs font-semibold text-[var(--foreground)]">
                NEXORA Workspace
              </p>

              <p className="mt-1 text-[11px] leading-5 text-[var(--muted-foreground)]">
                Learn. Build. Connect. Grow.
              </p>
            </div>
          ) : (
            <div
              className="flex justify-center py-2 text-xs font-bold text-indigo-500"
              title="NEXORA Workspace"
            >
              N
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
