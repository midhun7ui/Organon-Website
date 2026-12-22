import { NavLink } from 'react-router-dom'
import { ArrowUpRight, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { NAV_ITEMS, type NavItem } from '@/components/navigation/navConfig'
import { GitHubLink, ORGANON_GITHUB_URL } from '@/components/ui/GitHubLink'
import { cn } from '@/utils/cn'

interface SidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

const GROUPS: NavItem['group'][] = [
  'Architecture',
  'Reference',
  'Quality & Governance',
]

function OrganonMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className="h-7 w-7 shrink-0"
      aria-hidden="true"
    >
      <rect
        width="32"
        height="32"
        rx="7"
        fill="#09090B"
        stroke="#27272A"
        strokeWidth="1.5"
      />
      <polygon
        points="16,5 26,10.5 26,21.5 16,27 6,21.5 6,10.5"
        stroke="#10B981"
        strokeWidth="1.75"
        fill="#10B981"
        fillOpacity="0.1"
      />
      <circle cx="16" cy="16" r="3.1" fill="#10B981" />
      <path
        d="M16 8.5V12.8M22.5 12.2L18.8 14.4M22.5 19.8L18.8 17.6M16 23.5V19.2M9.5 19.8L13.2 17.6M9.5 12.2L13.2 14.4"
        stroke="#34D399"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const renderNavContent = (isMobile: boolean) => {
    const compact = collapsed && !isMobile

    return (
      <div className="flex h-full flex-col bg-[#0c0c0f]">
        <div
          className={cn(
            'flex h-14 items-center border-b border-zinc-800/80 px-3',
            compact ? 'justify-center' : 'justify-between',
          )}
        >
          <NavLink
            to="/"
            onClick={isMobile ? onCloseMobile : undefined}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <OrganonMark />
            {!compact ? (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold tracking-tight text-zinc-100">
                    ORGANON
                  </span>
                  <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1 py-0.2 font-mono text-[10px] text-emerald-400">
                    v0.1.0
                  </span>
                </div>
                <p className="truncate font-mono text-[10px] text-zinc-500">
                  Modular RAG Explorer
                </p>
              </div>
            ) : null}
          </NavLink>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          ) : !compact ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden rounded-md p-1.5 text-zinc-500 transition hover:bg-zinc-800/70 hover:text-zinc-200 lg:inline-flex"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto px-2.5 py-4" aria-label="Main navigation">
          {GROUPS.map((group) => {
            const items = NAV_ITEMS.filter((item) => item.group === group)
            return (
              <div key={group}>
                {!compact ? (
                  <div className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    {group}
                  </div>
                ) : (
                  <div className="mx-2 mb-2 border-t border-zinc-800/70" />
                )}
                <ul className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon
                    return (
                      <li key={item.path}>
                        <NavLink
                          to={item.path}
                          end={item.path === '/'}
                          onClick={isMobile ? onCloseMobile : undefined}
                          title={compact ? item.label : undefined}
                          className={({ isActive }) =>
                            cn(
                              'group relative flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition',
                              compact ? 'justify-center px-0' : '',
                              isActive
                                ? 'bg-emerald-500/12 text-emerald-300'
                                : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100',
                            )
                          }
                        >
                          {({ isActive }) => (
                            <>
                              {isActive ? (
                                <span
                                  className="absolute inset-y-1 left-0 w-0.5 rounded-r bg-emerald-400"
                                  aria-hidden="true"
                                />
                              ) : null}
                              <Icon
                                className={cn(
                                  'h-4 w-4 shrink-0',
                                  isActive
                                    ? 'text-emerald-400'
                                    : 'text-zinc-500 group-hover:text-zinc-300',
                                )}
                              />
                              {!compact ? (
                                <span className="truncate">{item.label}</span>
                              ) : null}
                            </>
                          )}
                        </NavLink>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </nav>

        <div className="border-t border-zinc-800/80 p-2.5">
          {compact ? (
            <div className="space-y-1">
              <GitHubLink variant="icon" />
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                className="flex w-full items-center justify-center rounded-md py-1.5 text-zinc-500 transition hover:bg-zinc-800/70 hover:text-zinc-200"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <a
              href={ORGANON_GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group block rounded-md border border-zinc-800/80 bg-zinc-950/70 px-2.5 py-2 font-mono text-[11px] text-zinc-500 transition hover:border-emerald-500/40 hover:bg-zinc-900/90"
            >
              <div className="flex items-center justify-between text-zinc-300 group-hover:text-emerald-300">
                <span>midhun7ui/ORGANON</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
              <p className="mt-0.5 truncate text-[10px]">
                Python 3.11+ · v0.1.0 · MIT
              </p>
            </a>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      <aside
        className={cn(
          'hidden shrink-0 border-r border-zinc-800/80 transition-[width] duration-200 lg:block',
          collapsed ? 'w-[68px]' : 'w-[248px]',
        )}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/70 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 h-full w-64 border-r border-zinc-800">
            {renderNavContent(true)}
          </aside>
        </div>
      ) : null}
    </>
  )
}
