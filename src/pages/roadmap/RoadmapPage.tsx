import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Clock, CircleDashed, OctagonAlert } from 'lucide-react'
import { Badge, type BadgeVariant } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { FilterPills } from '@/components/ui/FilterPills'
import { ROADMAP_ITEMS } from '@/data/roadmap'
import type { RoadmapPriority, RoadmapStatus } from '@/types/organon'
import { cn } from '@/utils/cn'

const STATUSES: ('All' | RoadmapStatus)[] = [
  'All',
  'Completed',
  'In Progress',
  'Planned',
  'Blocked',
]

const PRIORITIES: ('All' | RoadmapPriority)[] = [
  'All',
  'Persistence & Recovery',
  'Security Hardening',
  'Reliability',
  'Performance',
  'Observability',
  'Evaluation',
  'Provider Integration',
]

function statusBadge(status: RoadmapStatus): {
  variant: BadgeVariant
  icon: typeof CheckCircle2
} {
  switch (status) {
    case 'Completed':
      return { variant: 'emerald', icon: CheckCircle2 }
    case 'In Progress':
      return { variant: 'sky', icon: Clock }
    case 'Planned':
      return { variant: 'amber', icon: CircleDashed }
    case 'Blocked':
      return { variant: 'rose', icon: OctagonAlert }
  }
}

export function RoadmapPage() {
  const [searchParams] = useSearchParams()
  const highlightedId = searchParams.get('id')
  const [statusFilter, setStatusFilter] = useState<'All' | RoadmapStatus>('All')
  const [priorityFilter, setPriorityFilter] = useState<'All' | RoadmapPriority>('All')

  const filtered = useMemo(() => {
    return ROADMAP_ITEMS.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false
      if (priorityFilter !== 'All' && item.priority !== priorityFilter) return false
      return true
    })
  }, [statusFilter, priorityFilter])

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
            Engineering Roadmap
          </h1>
          <Badge variant="neutral">Sourced from src/data/roadmap.ts</Badge>
        </div>
        <p className="mt-1 text-xs text-zinc-400">
          Prioritized remediation and feature roadmap derived from verified v0.1.0 baseline and
          technical audit findings.
        </p>
      </div>

      {/* Status Counts */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(['Completed', 'In Progress', 'Planned', 'Blocked'] as RoadmapStatus[]).map(
          (st) => {
            const count = ROADMAP_ITEMS.filter((i) => i.status === st).length
            const meta = statusBadge(st)
            const Icon = meta.icon
            return (
              <Card key={st} className="p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    {st}
                  </span>
                  <Icon className="h-4 w-4 text-zinc-400" />
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-2xl font-semibold text-zinc-100">
                    {count}
                  </span>
                  <Badge variant={meta.variant}>{st}</Badge>
                </div>
              </Card>
            )
          },
        )}
      </div>

      {/* Filters */}
      <div className="space-y-2.5">
        <FilterPills<'All' | RoadmapStatus>
          value={statusFilter}
          onChange={setStatusFilter}
          options={STATUSES.map((st) => ({
            value: st,
            label: st,
            count:
              st === 'All'
                ? ROADMAP_ITEMS.length
                : ROADMAP_ITEMS.filter((i) => i.status === st).length,
          }))}
        />
        <FilterPills<'All' | RoadmapPriority>
          value={priorityFilter}
          onChange={setPriorityFilter}
          options={PRIORITIES.map((pr) => ({
            value: pr,
            label: pr,
            count:
              pr === 'All'
                ? ROADMAP_ITEMS.length
                : ROADMAP_ITEMS.filter((i) => i.priority === pr).length,
          }))}
        />
      </div>

      {/* Roadmap Cards */}
      {filtered.length === 0 ? (
        <Card className="p-8 text-center text-xs text-zinc-500">
          No roadmap items match the active filters.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const meta = statusBadge(item.status)
            const Icon = meta.icon
            const isHighlighted = item.id === highlightedId
            return (
              <Card
                key={item.id}
                className={cn(
                  'flex flex-col justify-between p-4 transition',
                  isHighlighted ? 'border-emerald-400 ring-1 ring-emerald-500/40' : '',
                )}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500">
                      <span>{item.id}</span>
                      <span>·</span>
                      <Badge variant="neutral">{item.priority}</Badge>
                    </div>
                    <Badge variant={meta.variant}>
                      <Icon className="h-3 w-3" />
                      {item.status}
                    </Badge>
                  </div>

                  <h3 className="mt-2.5 text-sm font-semibold text-zinc-100">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 space-y-2 border-t border-zinc-800/70 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {item.targetFiles.map((file) => (
                      <code
                        key={file}
                        className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300"
                      >
                        {file}
                      </code>
                    ))}
                  </div>
                  {item.relatedAuditIds.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {item.relatedAuditIds.map((audId) => (
                        <Link
                          key={audId}
                          to={`/audit?id=${audId}`}
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-300 hover:underline"
                        >
                          Audit {audId} <ArrowRight className="h-3 w-3" />
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
