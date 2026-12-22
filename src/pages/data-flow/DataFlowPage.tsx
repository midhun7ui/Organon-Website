import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowRight, CheckCircle2, GitBranch, Split } from 'lucide-react'
import { PipelineFlow } from '@/components/diagrams/PipelineFlow'
import { Badge } from '@/components/ui/Badge'
import { Card, CardHeader } from '@/components/ui/Card'
import { FilterPills } from '@/components/ui/FilterPills'
import { INGESTION_STAGES, QUERY_STAGES } from '@/data/dataFlow'
import type { PipelineExecutionType } from '@/types/organon'
import { cn } from '@/utils/cn'

type PipelineTab = 'ingestion' | 'query'
type ExecFilter = 'all' | PipelineExecutionType

export function DataFlowPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab: PipelineTab =
    searchParams.get('pipeline') === 'query' ? 'query' : 'ingestion'
  const [execFilter, setExecFilter] = useState<ExecFilter>('all')

  const allStages = activeTab === 'ingestion' ? INGESTION_STAGES : QUERY_STAGES
  const requestedStage = searchParams.get('stage')
  const selectedStage =
    allStages.find((s) => s.id === requestedStage) ?? allStages[0]

  const filteredStages = useMemo(() => {
    if (execFilter === 'all') return allStages
    return allStages.filter((stage) => stage.executionType === execFilter)
  }, [allStages, execFilter])

  const selectStage = (stageId: string) => {
    setSearchParams({ pipeline: activeTab, stage: stageId })
  }

  const switchPipeline = (tab: PipelineTab) => {
    setExecFilter('all')
    const nextList = tab === 'ingestion' ? INGESTION_STAGES : QUERY_STAGES
    setSearchParams({ pipeline: tab, stage: nextList[0].id })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
              Data Flow Explorer
            </h1>
            <Badge variant="emerald">
              {activeTab === 'ingestion' ? '11 Ingestion Stages' : '16 Query Stages'}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Interactive execution maps distinguishing stages that always run from conditional and
            short-circuit branches in{' '}
            <code className="text-zinc-300">OrganonEngine</code> and{' '}
            <code className="text-zinc-300">IngestionPipeline</code>.
          </p>
        </div>

        <FilterPills<PipelineTab>
          value={activeTab}
          onChange={switchPipeline}
          options={[
            {
              value: 'ingestion',
              label: 'A. Ingestion Pipeline',
              count: INGESTION_STAGES.length,
            },
            {
              value: 'query',
              label: 'B. Query Pipeline',
              count: QUERY_STAGES.length,
            },
          ]}
        />
      </div>

      {/* Execution type legend + filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800/90 bg-[#111114] px-4 py-2.5">
        <FilterPills<ExecFilter>
          value={execFilter}
          onChange={setExecFilter}
          options={[
            { value: 'all', label: 'All Stages', count: allStages.length },
            {
              value: 'always',
              label: 'Always Runs',
              count: allStages.filter((s) => s.executionType === 'always').length,
            },
            {
              value: 'conditional',
              label: 'Conditional',
              count: allStages.filter((s) => s.executionType === 'conditional').length,
            },
            ...(activeTab === 'query'
              ? [
                  {
                    value: 'short-circuit' as ExecFilter,
                    label: 'Short-Circuit Gate',
                    count: allStages.filter((s) => s.executionType === 'short-circuit')
                      .length,
                  },
                ]
              : []),
          ]}
        />

        <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Always executes
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> Config / runtime conditional
          </span>
          {activeTab === 'query' ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-400" /> Skips LLM if insufficient
            </span>
          ) : null}
        </div>
      </div>

      {/* Interactive Flow Diagram */}
      <PipelineFlow
        stages={allStages}
        selectedStageId={selectedStage.id}
        onSelectStage={selectStage}
      />

      {/* Stage List + Inspector Detail */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader
            title="Pipeline Stages"
            description="Select any stage to inspect inputs, outputs, and failure modes"
          />
          <div className="max-h-[520px] divide-y divide-zinc-800/70 overflow-y-auto">
            {filteredStages.map((stage) => {
              const active = stage.id === selectedStage.id
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => selectStage(stage.id)}
                  className={cn(
                    'flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition',
                    active ? 'bg-emerald-500/10' : 'hover:bg-zinc-900/70',
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-zinc-500">
                        {String(stage.step).padStart(2, '0')}
                      </span>
                      <span
                        className={cn(
                          'truncate text-xs font-semibold',
                          active ? 'text-emerald-300' : 'text-zinc-200',
                        )}
                      >
                        {stage.title}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-zinc-400">
                      {stage.purpose}
                    </p>
                  </div>
                  <Badge
                    variant={
                      stage.executionType === 'always'
                        ? 'emerald'
                        : stage.executionType === 'conditional'
                          ? 'amber'
                          : 'rose'
                    }
                    className="shrink-0"
                  >
                    {stage.executionType === 'always'
                      ? 'Always'
                      : stage.executionType === 'conditional'
                        ? 'Cond'
                        : 'Gate'}
                  </Badge>
                </button>
              )
            })}
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader
            title={`Step ${selectedStage.step}: ${selectedStage.title}`}
            description={selectedStage.sourceModule}
            action={
              <Badge
                variant={
                  selectedStage.executionType === 'always'
                    ? 'emerald'
                    : selectedStage.executionType === 'conditional'
                      ? 'amber'
                      : 'rose'
                }
              >
                {selectedStage.executionType === 'always'
                  ? 'Always Executes'
                  : selectedStage.executionType === 'conditional'
                    ? 'Conditional Stage'
                    : 'Short-Circuit Gate'}
              </Badge>
            }
          />
          <div className="space-y-4 p-5 text-xs">
            {selectedStage.condition ? (
              <div className="flex items-start gap-2.5 rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-amber-200">
                <Split className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
                    Execution Condition
                  </div>
                  <p className="mt-0.5 leading-relaxed">{selectedStage.condition}</p>
                </div>
              </div>
            ) : null}

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Purpose
              </h4>
              <p className="mt-1 leading-relaxed text-zinc-200">
                {selectedStage.purpose}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-zinc-800 bg-zinc-950/80 p-3">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  <GitBranch className="h-3 w-3 text-sky-400" /> Input
                </div>
                <p className="mt-1.5 leading-relaxed text-zinc-300">
                  {selectedStage.input}
                </p>
              </div>
              <div className="rounded-md border border-zinc-800 bg-zinc-950/80 p-3">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  <ArrowRight className="h-3 w-3 text-emerald-400" /> Output
                </div>
                <p className="mt-1.5 leading-relaxed text-zinc-300">
                  {selectedStage.output}
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Source Symbols
              </h4>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {selectedStage.symbols.map((sym) => (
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
                Implementation Details
              </h4>
              <ul className="mt-1.5 space-y-1.5 text-zinc-300">
                {selectedStage.implementationDetails.map((detail) => (
                  <li key={detail} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span className="leading-relaxed">{detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Documented Failure Conditions
              </h4>
              <ul className="mt-1.5 space-y-1.5 text-zinc-300">
                {selectedStage.failureConditions.map((fail) => (
                  <li key={fail} className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    <span className="leading-relaxed">{fail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
