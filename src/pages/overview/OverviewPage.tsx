import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  Compass,
  Cpu,
  FileWarning,
  GitBranch,
  Layers,
  Map,
  ShieldCheck,
  Terminal,
} from 'lucide-react'
import { ArchitectureFlow } from '@/components/diagrams/ArchitectureFlow'
import { Badge } from '@/components/ui/Badge'
import { Card, CardHeader } from '@/components/ui/Card'
import { GitHubLink } from '@/components/ui/GitHubLink'
import { AUDIT_FINDINGS } from '@/data/audit'
import { TEST_SUITE_RECORDS } from '@/data/evaluation'
import { CORE_MODULES } from '@/data/modules'
import { PROVIDERS } from '@/data/providers'

const CAPABILITIES = [
  {
    title: 'Versioned Ingestion Pipeline',
    detail:
      'Loads TXT, Markdown, PDF, DOCX, and SSRF-guarded Web pages; scans for injection, redacts PII/secrets, chunks (fixed, recursive, structure-aware, semantic), embeds in parallel batches, and activates PostgreSQL versions atomically.',
    route: '/data-flow',
  },
  {
    title: 'Hybrid Retrieval & Sufficiency Guardrail',
    detail:
      'Supports dense vector search, in-memory BM25Okapi sparse search, and Reciprocal Rank Fusion (RRF), plus active-version filtering, Resource ACL pruning, reranking, and deterministic sufficient_context=False LLM short-circuiting.',
    route: '/data-flow',
  },
  {
    title: 'Fail-Closed Multi-Tenant Security',
    detail:
      'Requires explicit authentication (api_key / HS256 JWT), action permissions/RBAC, and Resource ACL enforcement (in_memory_acl / tenant_acl). Reserved metadata collisions and cross-tenant reads are rejected.',
    route: '/security',
  },
  {
    title: 'Registry-Driven Provider Swapping',
    detail:
      '16 Registry categories decouple OrganonEngine from Chroma, Qdrant, Pinecone, Weaviate, FAISS, PostgreSQL, Redis, SentenceTransformers, OpenAI-compatible, Ollama, Mistral, Anthropic, and OpenTelemetry/Langfuse/Arize Phoenix.',
    route: '/providers',
  },
]

const SHORTCUTS = [
  { label: 'Architecture Explorer', path: '/architecture', icon: Layers },
  { label: 'Ingestion & Query Flows', path: '/data-flow', icon: GitBranch },
  { label: 'Core Modules Directory', path: '/modules', icon: Cpu },
  { label: 'Provider Registry Hub', path: '/providers', icon: Boxes },
  { label: 'Security Centre', path: '/security', icon: ShieldCheck },
  { label: 'REST & SSE API Reference', path: '/api', icon: Terminal },
  { label: 'Evaluation Centre', path: '/evaluation', icon: Compass },
  { label: 'Technical Audit', path: '/audit', icon: FileWarning },
  { label: 'Engineering Roadmap', path: '/roadmap', icon: Map },
]

export function OverviewPage() {
  const totalTests = TEST_SUITE_RECORDS.reduce((acc, row) => acc + row.passed, 0)
  const uniqueRegistryCategories = new Set(PROVIDERS.map((p) => p.registryCategory)).size
  const criticalOrHighAudit = AUDIT_FINDINGS.filter(
    (f) => f.severity === 'Critical' || f.severity === 'High',
  ).length

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <section className="rounded-lg border border-zinc-800/90 bg-[#111114] p-6">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-3xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="emerald">v0.1.0 Implemented</Badge>
              <Badge variant="neutral">Python 3.11+</Badge>
              <Badge variant="neutral">MIT License</Badge>
              <Badge variant="neutral">Fail-Closed Multi-Tenant RAG</Badge>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl">
              ORGANON — The Modular RAG Framework
            </h1>
            <p className="text-sm leading-relaxed text-zinc-400">
              An open-source, provider-agnostic Retrieval-Augmented Generation infrastructure
              framework unifying document loading, preprocessing, chunking, embeddings, vector
              databases, transactional PostgreSQL metadata versioning, hybrid retrieval, reranking,
              LLM generation/SSE streaming, fail-closed security, and observability behind 16
              registry-backed interfaces.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <GitHubLink variant="hero" />
              <Link
                to="/architecture"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100"
              >
                Explore Architecture <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="w-full rounded-lg border border-zinc-800 bg-zinc-950/90 p-4 font-mono text-[11px] sm:w-auto sm:min-w-[260px]">
            <div className="text-[10px] uppercase tracking-wider text-zinc-500">
              Framework Specification
            </div>
            <div className="mt-2.5 space-y-1.5 text-zinc-400">
              <div className="flex justify-between gap-4">
                <span>Core Package</span>
                <span className="text-emerald-400">Organon/core/</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>HTTP &amp; CLI</span>
                <span className="text-zinc-200">7 Routes · 5 Commands</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Metadata Store</span>
                <span className="text-zinc-200">PostgreSQL + Alembic</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Security Model</span>
                <span className="text-zinc-200">Fail-Closed Tenant ACL</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Inventory Metrics */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            Documented Modules
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-zinc-100">
              {CORE_MODULES.length}
            </span>
            <Link to="/modules" className="font-mono text-xs text-emerald-400 hover:underline">
              Browse →
            </Link>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Verified across <code className="text-zinc-300">Organon/core/</code> packages
          </p>
        </Card>

        <Card className="p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            Provider Registry
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-zinc-100">
              {PROVIDERS.length}
            </span>
            <Link to="/providers" className="font-mono text-xs text-emerald-400 hover:underline">
              16 Categories →
            </Link>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            {uniqueRegistryCategories} registry slots · 2 live DB/vector suites
          </p>
        </Card>

        <Card className="p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            Recorded Test Suite
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-zinc-100">
              {totalTests}
            </span>
            <Link to="/evaluation" className="font-mono text-xs text-emerald-400 hover:underline">
              55 Files →
            </Link>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            473 unit + 12 embedding + 22 live Postgres/Chroma
          </p>
        </Card>

        <Card className="p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            Technical Audit Findings
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-amber-300">
              {AUDIT_FINDINGS.length}
            </span>
            <Link to="/audit" className="font-mono text-xs text-amber-300 hover:underline">
              {criticalOrHighAudit} Crit/High →
            </Link>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Verified open issues before production hardening
          </p>
        </Card>
      </section>

      {/* Architecture Overview Preview + Quick Shortcuts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Framework Architecture Preview"
            description="Interactive 3-tier topology (Interface, Core, Provider). Click any node to inspect or open full explorer."
            action={
              <Link
                to="/architecture"
                className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:border-emerald-500/40"
              >
                Full Explorer <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="p-3">
            <ArchitectureFlow compact />
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Explore Documentation"
              description="Jump directly to interactive system views"
            />
            <div className="grid grid-cols-1 gap-1.5 p-3">
              {SHORTCUTS.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="flex items-center justify-between rounded-md border border-zinc-800/70 bg-zinc-950/60 px-3 py-2 text-xs text-zinc-300 transition hover:border-emerald-500/40 hover:text-zinc-100"
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5 text-emerald-400" />
                      {item.label}
                    </span>
                    <ArrowRight className="h-3 w-3 text-zinc-500" />
                  </Link>
                )
              })}
            </div>
          </Card>

          <Card className="border-amber-500/25 bg-amber-500/[0.03]">
            <div className="p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Known Technical Limitations</span>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs text-zinc-300">
                <li>• BM25 sparse index is in-memory only and wiped on restart.</li>
                <li>• <code className="text-zinc-200">/health</code> &amp; <code className="text-zinc-200">/ready</code> check object initialization, not live DB/vector probes.</li>
                <li>• <code className="text-zinc-200">rerank_depth</code> / <code className="text-zinc-200">reranker_top_n</code> are dropped by the REST service layer.</li>
                <li>• No document deletion endpoint or old-version vector cleanup yet.</li>
              </ul>
              <Link
                to="/audit"
                className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] text-amber-300 hover:underline"
              >
                Inspect all 10 audit findings →
              </Link>
            </div>
          </Card>
        </div>
      </div>

      {/* Core Capabilities */}
      <section className="grid gap-4 md:grid-cols-2">
        {CAPABILITIES.map((cap) => (
          <Card key={cap.title} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold text-zinc-100">{cap.title}</h3>
              <Link
                to={cap.route}
                className="font-mono text-[11px] text-emerald-400 hover:underline"
              >
                Explore →
              </Link>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              {cap.detail}
            </p>
          </Card>
        ))}
      </section>
    </div>
  )
}
