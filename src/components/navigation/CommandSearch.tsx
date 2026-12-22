import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CornerDownLeft, Search, X } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { API_ENDPOINTS } from '@/data/apiSpec'
import { ARCHITECTURE_NODES } from '@/data/architecture'
import { AUDIT_FINDINGS } from '@/data/audit'
import { INGESTION_STAGES, QUERY_STAGES } from '@/data/dataFlow'
import { CORE_MODULES } from '@/data/modules'
import { PROVIDERS } from '@/data/providers'
import { ROADMAP_ITEMS } from '@/data/roadmap'
import { SECURITY_CONTROLS } from '@/data/security'
import type { SearchDocument } from '@/types/organon'
import { cn } from '@/utils/cn'

function buildSearchCorpus(): SearchDocument[] {
  const docs: SearchDocument[] = []

  for (const node of ARCHITECTURE_NODES) {
    docs.push({
      id: `arch-${node.id}`,
      title: node.label,
      subtitle: `${node.layer} layer · ${node.sourcePath}`,
      category: 'Architecture',
      route: `/architecture?node=${encodeURIComponent(node.id)}`,
      keywords: [node.category, node.responsibility, ...node.symbols],
    })
  }

  for (const stage of [...INGESTION_STAGES, ...QUERY_STAGES]) {
    docs.push({
      id: `flow-${stage.id}`,
      title: `${stage.pipeline === 'ingestion' ? 'Ingest' : 'Query'} Step ${stage.step}: ${stage.title}`,
      subtitle: stage.sourceModule,
      category: 'Data Flow',
      route: `/data-flow?pipeline=${stage.pipeline}&stage=${encodeURIComponent(stage.id)}`,
      keywords: [stage.purpose, stage.executionType, ...stage.symbols],
    })
  }

  for (const mod of CORE_MODULES) {
    docs.push({
      id: `mod-${mod.id}`,
      title: mod.name,
      subtitle: `${mod.category} · ${mod.sourcePath}`,
      category: 'Module',
      route: `/modules?id=${encodeURIComponent(mod.id)}`,
      keywords: [mod.description, ...mod.symbols],
    })
  }

  for (const prov of PROVIDERS) {
    docs.push({
      id: `prov-${prov.id}`,
      title: prov.name,
      subtitle: `${prov.category} · ${prov.registryNames.join(', ')}`,
      category: 'Provider',
      route: `/providers?id=${encodeURIComponent(prov.id)}`,
      keywords: [prov.className, prov.registryCategory, prov.sourcePath],
    })
  }

  for (const sec of SECURITY_CONTROLS) {
    docs.push({
      id: `sec-${sec.id}`,
      title: sec.title,
      subtitle: `${sec.layer} · ${sec.sourcePath}`,
      category: 'Security',
      route: `/security?id=${encodeURIComponent(sec.id)}`,
      keywords: [sec.summary, ...sec.symbols],
    })
  }

  for (const ep of API_ENDPOINTS) {
    docs.push({
      id: `api-${ep.id}`,
      title: `${ep.method} ${ep.path}`,
      subtitle: ep.summary,
      category: 'API',
      route: `/api?id=${encodeURIComponent(ep.id)}`,
      keywords: [ep.description, ep.requiredAction ?? 'public'],
    })
  }

  for (const aud of AUDIT_FINDINGS) {
    docs.push({
      id: `aud-${aud.id}`,
      title: `${aud.id}: ${aud.title}`,
      subtitle: `${aud.severity} · ${aud.domain}`,
      category: 'Audit',
      route: `/audit?id=${encodeURIComponent(aud.id)}`,
      keywords: [aud.evidence, ...aud.symbols, ...aud.affectedFiles],
    })
  }

  for (const rm of ROADMAP_ITEMS) {
    docs.push({
      id: `rm-${rm.id}`,
      title: `${rm.id}: ${rm.title}`,
      subtitle: `${rm.status} · ${rm.priority}`,
      category: 'Roadmap',
      route: `/roadmap?id=${encodeURIComponent(rm.id)}`,
      keywords: [rm.description, ...rm.targetFiles],
    })
  }

  return docs
}

const CORPUS = buildSearchCorpus()

interface CommandSearchProps {
  open: boolean
  onClose: () => void
}

function CommandSearchDialog({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 10)
    return () => clearTimeout(timer)
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return CORPUS.slice(0, 12)
    return CORPUS.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) ||
        doc.subtitle.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.keywords.some((k) => k.toLowerCase().includes(q)),
    ).slice(0, 20)
  }, [query])

  const safeIndex = Math.min(activeIndex, Math.max(0, results.length - 1))

  const selectResult = (doc: SearchDocument) => {
    navigate(doc.route)
    onClose()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) =>
        results.length ? (prev - 1 + results.length) % results.length : 0,
      )
    } else if (e.key === 'Enter' && results[safeIndex]) {
      e.preventDefault()
      selectResult(results[safeIndex])
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Global documentation search"
      onKeyDown={handleKeyDown}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-[1px]"
      />
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-xl border border-zinc-800 bg-[#0d0d10] shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-zinc-800 px-4 py-3">
          <Search className="h-4 w-4 text-emerald-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
            placeholder="Search modules, providers, API routes, security, audit findings..."
            className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-zinc-800/60">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-zinc-500">
              No documentation entries matched &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((doc, idx) => {
              const active = idx === safeIndex
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => selectResult(doc)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition',
                    active ? 'bg-emerald-500/12' : '',
                  )}
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-zinc-100">
                      {doc.title}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[11px] text-zinc-500">
                      {doc.subtitle}
                    </div>
                  </div>
                  <Badge variant={active ? 'emerald' : 'neutral'} className="shrink-0">
                    {doc.category}
                  </Badge>
                </button>
              )
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-zinc-800 bg-zinc-950/70 px-4 py-2 font-mono text-[10px] text-zinc-500">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="h-3 w-3" /> Open
            </span>
            <span>ESC Close</span>
          </div>
          <span>{CORPUS.length} indexed items</span>
        </div>
      </div>
    </div>
  )
}

export function CommandSearch({ open, onClose }: CommandSearchProps) {
  if (!open) return null
  return <CommandSearchDialog onClose={onClose} />
}
