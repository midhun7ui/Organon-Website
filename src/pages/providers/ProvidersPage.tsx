import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Boxes, CheckCircle2, FlaskConical, Search } from 'lucide-react'
import { Badge, type BadgeVariant } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { Drawer } from '@/components/ui/Drawer'
import { FilterPills } from '@/components/ui/FilterPills'
import { PROVIDERS } from '@/data/providers'
import type {
  ImplementationStatus,
  ProviderCategory,
  TestCoverageLevel,
} from '@/types/organon'
import { cn } from '@/utils/cn'

const PROVIDER_CATEGORIES: ('All' | ProviderCategory)[] = [
  'All',
  'Document Loaders',
  'Preprocessors',
  'Chunkers',
  'Embeddings',
  'Vector Databases',
  'Metadata Stores',
  'Retrievers',
  'Rerankers',
  'LLM Providers',
  'Cache',
  'Security',
  'Observability',
]

function statusBadge(status: ImplementationStatus): {
  variant: BadgeVariant
  label: string
} {
  switch (status) {
    case 'implemented':
      return { variant: 'emerald', label: 'Implemented' }
    case 'optional-extra':
      return { variant: 'sky', label: 'Implemented (Optional Extra)' }
    case 'partial':
      return { variant: 'amber', label: 'Partial / Local-Only' }
    case 'planned':
      return { variant: 'neutral', label: 'Planned' }
  }
}

function coverageBadge(level: TestCoverageLevel): {
  variant: BadgeVariant
  label: string
} {
  switch (level) {
    case 'live-integration':
      return { variant: 'emerald', label: 'Live Container Tests' }
    case 'local-model':
      return { variant: 'sky', label: 'Local Model Tests' }
    case 'mocked-unit':
      return { variant: 'neutral', label: 'Mocked / Unit Tested' }
    case 'none':
      return { variant: 'rose', label: 'Untested' }
  }
}

export function ProvidersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [category, setCategory] = useState<'All' | ProviderCategory>('All')
  const [statusFilter, setStatusFilter] = useState<'all' | ImplementationStatus>('all')
  const [query, setQuery] = useState('')
  const selectedId = searchParams.get('id')
  const selected = useMemo(
    () => PROVIDERS.find((p) => p.id === selectedId) ?? null,
    [selectedId],
  )
  const setSelected = (provId: string | null) => {
    if (provId) setSearchParams({ id: provId })
    else setSearchParams({})
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PROVIDERS.filter((prov) => {
      if (category !== 'All' && prov.category !== category) return false
      if (statusFilter !== 'all' && prov.status !== statusFilter) return false
      if (!q) return true
      return (
        prov.name.toLowerCase().includes(q) ||
        prov.className.toLowerCase().includes(q) ||
        prov.registryCategory.toLowerCase().includes(q) ||
        prov.registryNames.some((n) => n.toLowerCase().includes(q))
      )
    })
  }, [category, statusFilter, query])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
              Provider Hub
            </h1>
            <Badge variant="emerald">{PROVIDERS.length} Registered Providers</Badge>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            All built-in provider implementations registered in{' '}
            <code className="text-zinc-300">Organon/core/registry.py</code>, distinguishing live
            container testing from mocked unit coverage.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search provider, class, registry..."
            aria-label="Search providers"
            className="w-full rounded-md border border-zinc-800 bg-[#111114] py-1.5 pl-8 pr-3 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      {/* Status Filter */}
      <FilterPills<'all' | ImplementationStatus>
        value={statusFilter}
        onChange={setStatusFilter}
        options={[
          { value: 'all', label: 'All Statuses', count: PROVIDERS.length },
          {
            value: 'implemented',
            label: 'Implemented',
            count: PROVIDERS.filter((p) => p.status === 'implemented').length,
          },
          {
            value: 'optional-extra',
            label: 'Optional Extra',
            count: PROVIDERS.filter((p) => p.status === 'optional-extra').length,
          },
          {
            value: 'partial',
            label: 'Partial / Local-Only',
            count: PROVIDERS.filter((p) => p.status === 'partial').length,
          },
        ]}
      />

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {PROVIDER_CATEGORIES.map((cat) => {
          const count =
            cat === 'All'
              ? PROVIDERS.length
              : PROVIDERS.filter((p) => p.category === cat).length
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

      {/* Providers Grid */}
      {filtered.length === 0 ? (
        <Card className="p-8 text-center text-xs text-zinc-400">
          No providers match the current filters.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((prov) => {
            const st = statusBadge(prov.status)
            const cov = coverageBadge(prov.testCoverage)
            return (
              <button
                key={prov.id}
                type="button"
                onClick={() => setSelected(prov.id)}
                className="surface-panel group flex flex-col justify-between rounded-lg border border-zinc-800/90 bg-[#111114] p-4 text-left transition hover:border-emerald-500/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Boxes className="h-4 w-4 shrink-0 text-emerald-400" />
                      <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-emerald-300">
                        {prov.name}
                      </h3>
                    </div>
                    <Badge variant={st.variant}>{st.label}</Badge>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                    <span className="rounded bg-zinc-900 px-1.5 py-0.5 text-zinc-300">
                      {prov.registryCategory}
                    </span>
                    <span className="text-zinc-600">→</span>
                    {prov.registryNames.map((rn) => (
                      <span
                        key={rn}
                        className="rounded border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-emerald-300"
                      >
                        {rn}
                      </span>
                    ))}
                  </div>

                  <div className="mt-2 truncate font-mono text-[11px] text-zinc-400">
                    {prov.className} · {prov.sourcePath}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/70 pt-3">
                  <Badge variant={cov.variant}>
                    {prov.testCoverage === 'live-integration' ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <FlaskConical className="h-3 w-3" />
                    )}
                    {cov.label}
                  </Badge>
                  <span className="font-mono text-[10px] text-zinc-500">
                    Inspect config →
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      )}

      <Drawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ''}
        subtitle={selected ? `${selected.className} (${selected.sourcePath})` : undefined}
      >
        {selected ? (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap gap-2">
              <Badge variant="neutral">{selected.category}</Badge>
              <Badge variant={statusBadge(selected.status).variant}>
                {statusBadge(selected.status).label}
              </Badge>
              <Badge variant={coverageBadge(selected.testCoverage).variant}>
                {coverageBadge(selected.testCoverage).label}
              </Badge>
            </div>

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Registry Keys
              </h4>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono">
                <span className="text-zinc-400">category:</span>
                <code className="rounded bg-zinc-900 px-2 py-0.5 text-zinc-200">
                  {selected.registryCategory}
                </code>
                <span className="text-zinc-400">names:</span>
                {selected.registryNames.map((n) => (
                  <code
                    key={n}
                    className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300"
                  >
                    {n}
                  </code>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                YAML Configuration Example
              </h4>
              <div className="mt-1.5">
                <CodeBlock
                  code={selected.configExample}
                  language="yaml"
                  title="config.yaml"
                />
              </div>
            </div>

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Dependencies
              </h4>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {selected.dependencies.map((dep) => (
                  <Badge key={dep} variant="neutral">
                    {dep}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Testing Evidence
              </h4>
              <p className="mt-1 leading-relaxed text-zinc-300">
                {selected.testSummary}
              </p>
            </div>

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
          </div>
        ) : null}
      </Drawer>
    </div>
  )
}
