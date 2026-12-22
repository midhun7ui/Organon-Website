import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertOctagon, ArrowRight, FileWarning, Wrench } from 'lucide-react'
import { Badge, type BadgeVariant } from '@/components/ui/Badge'
import { Card, CardHeader } from '@/components/ui/Card'
import { FilterPills } from '@/components/ui/FilterPills'
import { AUDIT_FINDINGS } from '@/data/audit'
import type { AuditDomain, AuditSeverity } from '@/types/organon'

const SEVERITIES: ('All' | AuditSeverity)[] = [
  'All',
  'Critical',
  'High',
  'Medium',
  'Low',
]

const DOMAINS: ('All' | AuditDomain)[] = [
  'All',
  'Architecture',
  'Implementation',
  'Technical Debt',
  'Security',
  'Performance',
  'Reliability',
  'Testing',
  'Production Readiness',
]

function severityVariant(sev: AuditSeverity): BadgeVariant {
  switch (sev) {
    case 'Critical':
    case 'High':
      return 'rose'
    case 'Medium':
      return 'amber'
    case 'Low':
      return 'neutral'
  }
}

export function AuditPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [severity, setSeverity] = useState<'All' | AuditSeverity>('All')
  const [domain, setDomain] = useState<'All' | AuditDomain>('All')
  const selectedId = searchParams.get('id') ?? AUDIT_FINDINGS[0].id
  const setSelectedId = (id: string) => setSearchParams({ id })

  const filtered = useMemo(() => {
    return AUDIT_FINDINGS.filter((item) => {
      if (severity !== 'All' && item.severity !== severity) return false
      if (domain !== 'All' && item.domain !== domain) return false
      return true
    })
  }, [severity, domain])

  const selected =
    filtered.find((f) => f.id === selectedId) ?? filtered[0] ?? null

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
            Technical Audit
          </h1>
          <Badge variant="amber">
            {AUDIT_FINDINGS.length} Open Findings (Verified in Code)
          </Badge>
        </div>
        <p className="mt-1 text-xs text-zinc-400">
          Code-verified architectural, reliability, security, performance, and testing gaps in{' '}
          <code className="text-zinc-300">/home/midhun/Projects/ORGANON</code>. Issues are marked{' '}
          <strong className="text-zinc-200">Open</strong> until fixed in the repository.
        </p>
      </div>

      {/* Production Readiness Summary */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(['Critical', 'High', 'Medium', 'Low'] as AuditSeverity[]).map((sev) => {
          const count = AUDIT_FINDINGS.filter((f) => f.severity === sev).length
          return (
            <Card key={sev} className="p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  {sev} Severity
                </span>
                <Badge variant={severityVariant(sev)}>{sev}</Badge>
              </div>
              <div className="mt-2 text-2xl font-semibold text-zinc-100">
                {count}
              </div>
            </Card>
          )
        })}
      </div>

      <Card className="border-amber-500/25 bg-amber-500/[0.03] p-4 text-xs">
        <div className="flex items-start gap-2.5">
          <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <div className="font-semibold text-amber-300">
              Production Readiness Assessment: Hardening Required Before Multi-Worker / Production Cutover
            </div>
            <p className="mt-1 leading-relaxed text-zinc-300">
              Core single-instance ingestion, PostgreSQL versioning, dense retrieval, ContextBuilder
              guardrails, and fail-closed security boundaries are implemented and backed by 507
              recorded tests. However, production readiness requires addressing BM25 restart
              persistence, deep <code className="text-zinc-200">/ready</code> dependency probes,
              rerank parameter propagation, TLS validation blind spots, old-version vector cleanup,
              and multi-worker shared state.
            </p>
          </div>
        </div>
      </Card>

      {/* Filters */}
      <div className="space-y-2.5">
        <FilterPills<'All' | AuditSeverity>
          value={severity}
          onChange={setSeverity}
          options={SEVERITIES.map((s) => ({
            value: s,
            label: s,
            count:
              s === 'All'
                ? AUDIT_FINDINGS.length
                : AUDIT_FINDINGS.filter((f) => f.severity === s).length,
          }))}
        />
        <FilterPills<'All' | AuditDomain>
          value={domain}
          onChange={setDomain}
          options={DOMAINS.map((d) => ({
            value: d,
            label: d,
            count:
              d === 'All'
                ? AUDIT_FINDINGS.length
                : AUDIT_FINDINGS.filter((f) => f.domain === d).length,
          }))}
        />
      </div>

      {/* Findings List + Detail */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader
            title="Audit Findings"
            description="Select a finding to view code evidence & remediation"
          />
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-zinc-500">
              No findings match the selected severity and domain.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/70">
              {filtered.map((item) => {
                const isSelected = selected?.id === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full px-4 py-3 text-left transition ${
                      isSelected ? 'bg-emerald-500/10' : 'hover:bg-zinc-900/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-zinc-500">
                        {item.id} · {item.domain}
                      </span>
                      <Badge variant={severityVariant(item.severity)}>
                        {item.severity}
                      </Badge>
                    </div>
                    <div className="mt-1 text-xs font-semibold text-zinc-100">
                      {item.title}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-7">
          {selected ? (
            <>
              <CardHeader
                title={`${selected.id}: ${selected.title}`}
                description={`${selected.domain} · Status: ${selected.status}`}
                action={
                  <Badge variant={severityVariant(selected.severity)}>
                    {selected.severity}
                  </Badge>
                }
              />
              <div className="space-y-4 p-5 text-xs">
                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    Verified Evidence in Source
                  </h4>
                  <p className="mt-1.5 leading-relaxed text-zinc-200">
                    {selected.evidence}
                  </p>
                </div>

                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    Production Impact
                  </h4>
                  <p className="mt-1.5 leading-relaxed text-zinc-300">
                    {selected.impact}
                  </p>
                </div>

                <div className="rounded-md border border-emerald-500/25 bg-emerald-500/[0.04] p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-emerald-400">
                    <Wrench className="h-3.5 w-3.5" /> Recommended Remediation
                  </div>
                  <p className="mt-1 leading-relaxed text-zinc-200">
                    {selected.remediation}
                  </p>
                  {selected.roadmapId ? (
                    <Link
                      to={`/roadmap?id=${selected.roadmapId}`}
                      className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400 hover:underline"
                    >
                      View in Roadmap ({selected.roadmapId}) <ArrowRight className="h-3 w-3" />
                    </Link>
                  ) : null}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                      Affected Files
                    </h4>
                    <ul className="mt-1.5 space-y-1 font-mono text-[11px] text-zinc-300">
                      {selected.affectedFiles.map((file) => (
                        <li key={file} className="flex items-center gap-1.5">
                          <FileWarning className="h-3 w-3 shrink-0 text-amber-400" />
                          <span className="truncate">{file}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                      Symbols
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
                </div>
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-xs text-zinc-500">
              Select a finding to inspect details.
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
