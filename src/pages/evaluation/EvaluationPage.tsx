import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CheckCircle2, Compass, Database } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card, CardHeader } from '@/components/ui/Card'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { FilterPills } from '@/components/ui/FilterPills'
import { EVALUATION_METRICS, TEST_SUITE_RECORDS } from '@/data/evaluation'
import type { EvaluationCategory } from '@/types/organon'

const CATEGORIES: ('All' | EvaluationCategory)[] = [
  'All',
  'Retrieval Quality',
  'Generation Quality',
  'Security',
  'Performance',
  'Reliability',
  'Provider Integration',
]

const EVALUATION_CASE_SCHEMA = `from core.evaluation.models import EvaluationCase

case = EvaluationCase(
    query="How does ORGANON isolate tenant data?",
    answer=query_result.answer,
    retrieved_chunks=query_result.retrieved_chunks,
    citations=query_result.citations,
    expected_answer=None,          # Optional ground-truth string
    expected_document_ids=("doc-1",),  # Enables recall component in RetrievalRelevanceEvaluator
)`

export function EvaluationPage() {
  const [category, setCategory] = useState<'All' | EvaluationCategory>('All')

  const filtered =
    category === 'All'
      ? EVALUATION_METRICS
      : EVALUATION_METRICS.filter((m) => m.category === category)

  const chartData = TEST_SUITE_RECORDS.map((t) => ({
    name: t.suite.replace(' Suite', ''),
    passed: t.passed,
  }))

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
            Evaluation Centre
          </h1>
          <Badge variant="neutral">Honest Baseline Inventory</Badge>
        </div>
        <p className="mt-1 text-xs text-zinc-400">
          Verified automated evaluators in{' '}
          <code className="text-zinc-300">Organon/core/evaluation/</code> and recorded pytest
          suites. Metrics without recorded benchmark runs are explicitly marked{' '}
          <strong className="text-zinc-200">Not measured</strong>.
        </p>
      </div>

      {/* Category Filter */}
      <FilterPills<'All' | EvaluationCategory>
        value={category}
        onChange={setCategory}
        options={CATEGORIES.map((c) => ({
          value: c,
          label: c,
          count:
            c === 'All'
              ? EVALUATION_METRICS.length
              : EVALUATION_METRICS.filter((m) => m.category === c).length,
        }))}
      />

      {/* Metrics Table */}
      <Card>
        <CardHeader
          title="Evaluation & Quality Metrics Registry"
          description="Distinguishes runtime EvaluationSuite scorers from unmeasured offline benchmark metrics"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 bg-zinc-900/60 font-mono text-[10px] uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Metric</th>
                <th className="px-4 py-2.5">Category</th>
                <th className="px-4 py-2.5">Status / Recorded Value</th>
                <th className="px-4 py-2.5">Details &amp; Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {filtered.map((metric) => (
                <tr key={metric.id} className="hover:bg-zinc-900/40">
                  <td className="px-4 py-3 font-mono font-semibold text-zinc-100">
                    {metric.name}
                    {metric.threshold ? (
                      <div className="mt-0.5 text-[10px] font-normal text-zinc-500">
                        {metric.threshold}
                      </div>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="neutral">{metric.category}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        metric.valueLabel === 'Not measured'
                          ? 'amber'
                          : metric.measured
                            ? 'emerald'
                            : 'sky'
                      }
                    >
                      {metric.valueLabel}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-zinc-400">
                    <p>{metric.notes}</p>
                    {metric.source ? (
                      <code className="mt-1 block font-mono text-[10px] text-zinc-500">
                        {metric.source}
                      </code>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Verified Test Suites + Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Verified Test Suites (docs/development/testing.md)"
            description="507 total tests recorded across 55 test files in Organon/tests/"
          />
          <div className="divide-y divide-zinc-800/70 text-xs">
            {TEST_SUITE_RECORDS.map((row) => (
              <div key={row.suite} className="space-y-1.5 px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-semibold text-zinc-100">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    {row.suite}
                  </span>
                  <Badge variant="emerald">{row.passed} passed</Badge>
                </div>
                <p className="text-zinc-400">{row.scope}</p>
                <code className="block overflow-x-auto rounded bg-zinc-950 px-2.5 py-1.5 font-mono text-[11px] text-zinc-300">
                  {row.command}
                </code>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Recorded Test Distribution"
            description="Offline unit vs local embedding vs live container tests"
          />
          <div className="h-64 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#a1a1aa', fontSize: 11 }}
                  axisLine={{ stroke: '#27272a' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#a1a1aa', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#09090b',
                    borderColor: '#27272a',
                    fontSize: '12px',
                    color: '#f4f4f5',
                  }}
                />
                <Bar dataKey="passed" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Future Benchmark Datasets Area */}
      <Card>
        <CardHeader
          title="Future Benchmark Datasets & Evaluation Runs"
          description="Prepared integration surface using Organon/core/evaluation/models.py"
          action={<Badge variant="neutral">Awaiting Dataset</Badge>}
        />
        <div className="grid gap-5 p-5 lg:grid-cols-2">
          <div className="space-y-3 text-xs text-zinc-300">
            <div className="flex items-center gap-2 font-semibold text-zinc-100">
              <Database className="h-4 w-4 text-emerald-400" />
              <span>Benchmark Harness Readiness</span>
            </div>
            <p className="leading-relaxed text-zinc-400">
              No golden Q&amp;A dataset or CI benchmark output is currently committed in{' '}
              <code className="text-zinc-300">/home/midhun/Projects/ORGANON</code>. Once a labeled
              JSONL corpus of <code className="text-zinc-300">EvaluationCase</code> records is
              added, <code className="text-zinc-300">EvaluationSuite</code> and future ranking
              evaluators (Precision@K, Recall@K, MRR, nDCG) can populate historical trend runs here.
            </p>
            <div className="flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-950 p-3 font-mono text-[11px] text-zinc-400">
              <Compass className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                InMemoryFeedbackStore (POST /v1/feedback) is also process-local and currently has
                no REST GET summary endpoint.
              </span>
            </div>
          </div>

          <CodeBlock
            code={EVALUATION_CASE_SCHEMA}
            language="python"
            title="Organon/core/evaluation/models.py"
          />
        </div>
      </Card>
    </div>
  )
}
