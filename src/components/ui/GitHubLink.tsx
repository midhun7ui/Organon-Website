import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/utils/cn'

export const ORGANON_GITHUB_URL = 'https://github.com/midhun7ui/ORGANON'

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn('h-4 w-4 shrink-0', className)}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  )
}

interface GitHubLinkProps {
  variant?: 'header' | 'hero' | 'icon'
  className?: string
}

export function GitHubLink({ variant = 'header', className }: GitHubLinkProps) {
  if (variant === 'icon') {
    return (
      <a
        href={ORGANON_GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open ORGANON on GitHub"
        title="github.com/midhun7ui/ORGANON"
        className={cn(
          'flex w-full items-center justify-center rounded-md py-1.5 text-zinc-400 transition hover:bg-zinc-800/70 hover:text-emerald-300',
          className,
        )}
      >
        <GitHubIcon className="h-4 w-4" />
      </a>
    )
  }

  if (variant === 'hero') {
    return (
      <a
        href={ORGANON_GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'group relative inline-flex items-center gap-2.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-200 transition hover:border-emerald-400/60 hover:bg-emerald-500/15 hover:text-white',
          className,
        )}
      >
        <GitHubIcon className="h-4 w-4 text-emerald-400 transition group-hover:scale-105" />
        <span className="font-mono">midhun7ui/ORGANON</span>
        <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
    )
  }

  return (
    <a
      href={ORGANON_GITHUB_URL}
      target="_blank"
      rel="noopener noreferrer"
      title="View source on GitHub (midhun7ui/ORGANON)"
      className={cn(
        'group inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-xs text-zinc-300 transition hover:border-emerald-500/40 hover:bg-zinc-900 hover:text-emerald-300',
        className,
      )}
    >
      <GitHubIcon className="h-3.5 w-3.5 text-zinc-400 transition group-hover:text-emerald-400" />
      <span className="hidden font-mono text-[11px] sm:inline">midhun7ui/ORGANON</span>
      <ArrowUpRight className="h-3 w-3 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-400" />
    </a>
  )
}
