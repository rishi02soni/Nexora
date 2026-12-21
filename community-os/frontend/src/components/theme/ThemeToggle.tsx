
import { Moon, Sun } from "lucide-react"
import { useTheme } from "./useTheme"

interface ThemeToggleProps {
  showLabel?: boolean
  className?: string
}

export default function ThemeToggle({
  showLabel = false,
  className = "",
}: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()

  const isDark = theme === "dark"

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm font-medium text-[var(--foreground)] shadow-sm transition-all duration-200 hover:border-[#8175f2] hover:bg-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8175f2] ${className}`}
    >
      {isDark ? (
        <Sun size={18} className="text-amber-400" />
      ) : (
        <Moon size={18} className="text-[#5145c5]" />
      )}

      {showLabel && (
        <span>
          {isDark ? "Light mode" : "Dark mode"}
        </span>
      )}
    </button>
  )
}
