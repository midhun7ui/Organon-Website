import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AlertTriangle, Cpu, Search } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { Drawer } from '@/components/ui/Drawer'
import { CORE_MODULES } from '@/data/modules'
import type { ModuleCategory } from '@/types/organon'
import { cn } from '@/utils/cn'

const ALL_CATEGORIES: ('All' | ModuleCategory)[] = [
  'All',
  'Application & Engine',
  'Configuration',
  'API & CLI',
  'Ingestion',
  'Preprocessing',
  'Chunking',
  'Embeddings',
  'Vector Stores',
  'Metadata',
  'Retrieval',
  'Reranking',
  'Context',
  'Generation',
  'Security',
  'Caching',
  'Observability',
  'Evaluation',
]

export function ModulesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'All' | ModuleCategory>('All')
  const selectedId = searchParams.get('id')
  const selected = useMemo(
    () => CORE_MODULES.find((m) => m.id === selectedId) ?? null,
    [selectedId],
  )
  const setSelected = (modId: string | null) => {
    if (modId) setSearchParams({ id: modId })
    else setSearchParams({})
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return CORE_MODULES.filter((mod) => {
      if (category !== 'All' && mod.category !== category) return false
      if (!q) return true
      return (
        mod.name.toLowerCase().includes(q) ||
        mod.sourcePath.toLowerCase().includes(q) ||
        mod.description.toLowerCase().includes(q) ||
        mod.symbols.some((s) => s.toLowerCase().includes(q))
      )
    })
  }, [query, category])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
              Core Modules Explorer
            </h1>
            <Badge variant="emerald">{CORE_MODULES.length} Modules</Badge>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Searchable directory of verified Python modules under{' '}
            <code className="text-zinc-300">Organon/core/</code>. Click any module to view
            responsibilities, dependencies, and limitations.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter modules, symbols, paths..."
            aria-label="Filter core modules"
            className="w-full rounded-md border border-zinc-800 bg-[#111114] py-1.5 pl-8 pr-3 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap gap-1.5">
        {ALL_CATEGORIES.map((cat) => {
          const count =
            cat === 'All'
              ? CORE_MODULES.length
              : CORE_MODULES.filter((m) => m.category === cat).length
          if (cat !== 'All' && count === 0) return null
          const active = cat === category
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition',
                active
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200',
              )}
            >
              <span>{cat}</span>
              <span className="font-mono text-[10px] text-zinc-500">{count}</span>
            </button>
          )
        })}
      </div>

      {/* Modules Grid */}
      {filtered.length === 0 ? (
        <Card className="p-8 text-center text-xs text-zinc-400">
          No modules matched &ldquo;{query}&rdquo; in category {category}.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => setSelected(mod.id)}
              className="surface-panel group flex flex-col justify-between rounded-lg border border-zinc-800/90 bg-[#111114] p-4 text-left transition hover:border-emerald-500/40"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 shrink-0 text-emerald-400" />
                    <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-emerald-300">
                      {mod.name}
                    </h3>
                  </div>
                  <Badge
                    variant={mod.status === 'implemented' ? 'emerald' : 'amber'}
                  >
                    {mod.status}
                  </Badge>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">{mod.category}</Badge>
                  <code className="truncate font-mono text-[11px] text-zinc-400">
                    {mod.sourcePath}
                  </code>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                  {mod.description}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/70 pt-3">
                <div className="flex flex-wrap gap-1">
                  {mod.symbols.slice(0, 3).map((sym) => (
                    <span
                      key={sym}
                      className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300"
                    >
                      {sym}
                    </span>
                  ))}
                  {mod.symbols.length > 3 ? (
                    <span className="font-mono text-[10px] text-zinc-500">
                      +{mod.symbols.length - 3} more
                    </span>
                  ) : null}
                </div>
                {mod.limitations?.length ? (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-400">
                    <AlertTriangle className="h-3 w-3" /> Audit note
                  </span>
                ) : null}
              </div>
            </button>
          ))}
        </div>
      )}

      <Drawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ''}
        subtitle={selected?.sourcePath}
      >
        {selected ? (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap gap-2">
              <Badge variant="neutral">{selected.category}</Badge>
              <Badge
                variant={selected.status === 'implemented' ? 'emerald' : 'amber'}
              >
                {selected.status}
              </Badge>
            </div>

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Description
              </h4>
              <p className="mt-1.5 leading-relaxed text-zinc-200">
                {selected.description}
              </p>
            </div>

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Responsibilities
              </h4>
              <ul className="mt-1.5 space-y-1.5 text-zinc-300">
                {selected.responsibilities.map((item) => (
                  <li key={item} className="leading-relaxed">
                    • {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Exported Symbols
              </h4>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {selected.symbols.map((sym) => (
                  <code
                    key={sym}
                    className="rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-emerald-300"
                  >
                    {sym}
                  </code>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  Dependencies
                </h4>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selected.dependencies.length === 0 ? (
                    <span className="text-zinc-500">None</span>
                  ) : (
                    selected.dependencies.map((dep) => (
                      <Badge key={dep} variant="neutral">
                        {dep}
                      </Badge>
                    ))
                  )}
                </div>
              </div>
              <div>
                <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  Related Modules
                </h4>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selected.relatedModules.map((relId) => {
                    const rel = CORE_MODULES.find((m) => m.id === relId)
                    return (
                      <button
                        key={relId}
                        type="button"
                        onClick={() => rel && setSelected(rel.id)}
                        className="rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-300"
                      >
                        {rel?.name ?? relId}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {selected.codeSnippet ? (
              <CodeBlock
                code={selected.codeSnippet}
                language="python"
                title="Verified Usage"
              />
            ) : null}

            {selected.limitations?.length ? (
              <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-amber-200">
                <div className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
                  Known Limitations
                </div>
                <ul className="mt-1 space-y-1">
                  {selected.limitations.map((lim) => (
                    <li key={lim}>• {lim}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </Drawer>
    </div>
  )
}
