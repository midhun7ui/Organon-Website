import { useSearchParams } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Lock, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card, CardHeader } from '@/components/ui/Card'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { SECURITY_CONTROLS } from '@/data/security'
import { cn } from '@/utils/cn'

export function SecurityPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const focusId = searchParams.get('id')
  const active =
    SECURITY_CONTROLS.find((c) => c.id === focusId) ?? SECURITY_CONTROLS[0]
  const setActiveId = (id: string) => setSearchParams({ id })

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
            Security Centre
          </h1>
          <Badge variant="emerald">Fail-Closed Architecture</Badge>
        </div>
        <p className="mt-1 text-xs text-zinc-400">
          Cross-cutting security controls implemented across{' '}
          <code className="text-zinc-300">Organon/core/security/</code>,{' '}
          <code className="text-zinc-300">retrieval/guardrails.py</code>,{' '}
          <code className="text-zinc-300">generation/output_validator.py</code>, and{' '}
          <code className="text-zinc-300">config/schema.py</code>.
        </p>
      </div>

      {/* Security Defense-in-Depth Flow Diagram */}
      <Card>
        <CardHeader
          title="Defense-in-Depth Request Boundary"
          description="Click any security layer below to inspect implementation guarantees and audited limitations"
        />
        <div className="grid gap-2 p-4 sm:grid-cols-3 lg:grid-cols-9">
          {SECURITY_CONTROLS.map((ctrl, idx) => {
            const isSelected = ctrl.id === active.id
            return (
              <button
                key={ctrl.id}
                type="button"
                onClick={() => setActiveId(ctrl.id)}
                className={cn(
                  'flex flex-col justify-between rounded-md border p-2.5 text-left transition',
                  isSelected
                    ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                    : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200',
                )}
              >
                <span className="font-mono text-[10px] text-zinc-500">
                  L{idx + 1}
                </span>
                <span className="mt-1 text-[11px] font-semibold leading-snug">
                  {ctrl.title}
                </span>
              </button>
            )
          })}
        </div>
      </Card>

      {/* Selected Security Layer Detail */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title={active.title}
            description={active.sourcePath}
            action={<Badge variant="emerald">{active.layer}</Badge>}
          />
          <div className="space-y-4 p-5 text-xs">
            <p className="leading-relaxed text-zinc-200">{active.summary}</p>

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Source Symbols
              </h4>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {active.symbols.map((sym) => (
                  <code
                    key={sym}
                    className="rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-emerald-300"
                  >
                    {sym}
                  </code>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Verified Guarantees
              </h4>
              <ul className="mt-1.5 space-y-1.5 text-zinc-300">
                {active.guarantees.map((g) => (
                  <li key={g} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span className="leading-relaxed">{g}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-amber-200">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5" /> Audited Limitations
              </div>
              <ul className="mt-1.5 space-y-1">
                {active.limitations.map((lim) => (
                  <li key={lim}>• {lim}</li>
                ))}
              </ul>
            </div>

            {active.configSnippet ? (
              <CodeBlock
                code={active.configSnippet}
                language="yaml"
                title="Safe Configuration Template (Placeholders Only)"
              />
            ) : null}
          </div>
        </Card>

        {/* Cross-Cutting Security Checklist & Audit Summary */}
        <div className="space-y-4 lg:col-span-5">
          <Card>
            <CardHeader
              title="Security Posture Matrix"
              description="Verified implementation status across core boundaries"
            />
            <div className="divide-y divide-zinc-800/70 text-xs">
              {[
                { label: 'API Key Auth (SHA-256 + hmac.compare_digest)', state: 'Implemented' },
                { label: 'JWT Auth (HS256, exp/nbf/iss/aud)', state: 'HS256 Only' },
                { label: 'Action AuthZ (permissions / rbac)', state: 'Implemented' },
                { label: 'Resource ACL (in_memory_acl / tenant_acl)', state: 'Fail-Closed' },
                { label: 'Tenant Metadata Reservation Guards', state: 'Enforced' },
                { label: 'QueryGuardrail & Context Tag Escaping', state: 'Implemented' },
                { label: 'PII & Secret Scrubbing (Ingest / Query / Stream)', state: 'Regex-Based' },
                { label: 'SecurityAuditLogger & AnomalyDetector', state: 'Log / In-Memory' },
                { label: 'Startup TLS Validation (require_tls)', state: 'Partial Gaps' },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <span className="flex items-center gap-2 text-zinc-300">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    {row.label}
                  </span>
                  <Badge
                    variant={
                      row.state === 'Partial Gaps' || row.state === 'HS256 Only'
                        ? 'amber'
                        : 'emerald'
                    }
                  >
                    {row.state}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="border-rose-500/25 bg-rose-500/[0.03] p-4 text-xs">
            <div className="flex items-center gap-2 font-semibold text-rose-300">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>Critical Security Audit Highlights</span>
            </div>
            <ul className="mt-2 space-y-1.5 text-zinc-300">
              <li>
                • <strong className="text-zinc-100">TLS validation blind spots:</strong>{' '}
                <code className="text-zinc-200">require_tls: true</code> accepts{' '}
                <code className="text-zinc-200">sslmode=disable</code> in{' '}
                <code className="text-zinc-200">database_url</code> and does not enforce TLS on{' '}
                <code className="text-zinc-200">ChromaVectorStore</code>.
              </li>
              <li>
                • <strong className="text-zinc-100">Streaming citation validation:</strong>{' '}
                <code className="text-zinc-200">stream_query()</code> redacts PII/secrets via{' '}
                <code className="text-zinc-200">StreamingTextSanitizer</code>, but skips{' '}
                <code className="text-zinc-200">OutputValidator</code> citation stripping.
              </li>
              <li>
                • <strong className="text-zinc-100">JWT algorithms:</strong> Docs cite HS384/HS512,
                but <code className="text-zinc-200">JWTAuthenticationProvider</code> allows{' '}
                <code className="text-zinc-200">HS256</code> only.
              </li>
            </ul>
            <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              No real credentials or deployment secrets are stored or exposed in ORGANON Explorer.
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
