import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Menu, Moon, Search, Sun } from 'lucide-react'
import { Sidebar } from '@/components/layout/Sidebar'
import { NAV_ITEMS } from '@/components/navigation/navConfig'
import { GitHubLink } from '@/components/ui/GitHubLink'
import { useTheme } from '@/hooks/useTheme'

interface AppLayoutProps {
  children: ReactNode
  onOpenSearch: () => void
}

export function AppLayout({ children, onOpenSearch }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()

  const activeItem =
    NAV_ITEMS.find((item) => item.path === location.pathname) ?? NAV_ITEMS[0]

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-zinc-800/80 bg-zinc-950/90 px-4 backdrop-blur-md lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-md border border-zinc-800 p-1.5 text-zinc-300 hover:bg-zinc-900 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-1.5 text-xs"
            >
              <Link
                to="/"
                className="font-mono text-zinc-500 transition hover:text-zinc-200"
              >
                organon
              </Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-zinc-600" />
              <span className="truncate font-medium text-zinc-100">
                {activeItem.label}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-xs text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search docs...</span>
              <kbd className="hidden rounded border border-zinc-700 bg-zinc-950 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 md:inline">
                Ctrl K
              </kbd>
            </button>

            <GitHubLink variant="header" />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              title={theme === 'dark' ? 'Switch to light surface' : 'Switch to dark surface'}
              className="rounded-md border border-zinc-800 bg-zinc-900/70 p-1.5 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
