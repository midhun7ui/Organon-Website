import { useMemo } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  ReactFlowProvider,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react'
import type { PipelineExecutionType, PipelineStage } from '@/types/organon'
import { cn } from '@/utils/cn'

interface StageNodePayload extends Record<string, unknown> {
  stage: PipelineStage
  selected: boolean
}

const EXEC_STYLES: Record<
  PipelineExecutionType,
  { border: string; badge: string; badgeText: string; label: string }
> = {
  always: {
    border: 'border-zinc-700',
    badge: 'border-emerald-500/30 bg-emerald-500/10',
    badgeText: 'text-emerald-300',
    label: 'Always',
  },
  conditional: {
    border: 'border-dashed border-amber-500/50',
    badge: 'border-amber-500/30 bg-amber-500/10',
    badgeText: 'text-amber-300',
    label: 'Conditional',
  },
  'short-circuit': {
    border: 'border-rose-500/50',
    badge: 'border-rose-500/30 bg-rose-500/10',
    badgeText: 'text-rose-300',
    label: 'Gate / Short-Circuit',
  },
}

function getExecStyle(type: PipelineExecutionType) {
  return EXEC_STYLES[type]
}

function StageNode({ data }: NodeProps<Node<StageNodePayload>>) {
  const { stage, selected } = data
  const st = getExecStyle(stage.executionType)

  return (
    <div
      className={cn(
        'w-[215px] rounded-lg border bg-[#111114] px-3 py-2.5 shadow transition-all',
        selected ? 'border-emerald-400 ring-2 ring-emerald-500/30' : st.border,
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border-zinc-700 !bg-zinc-400"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] text-zinc-500">
          STEP {String(stage.step).padStart(2, '0')}
        </span>
        <span
          className={cn(
            'rounded border px-1.5 py-0.2 font-mono text-[9px] uppercase',
            st.badge,
            st.badgeText,
          )}
        >
          {st.label}
        </span>
      </div>
      <div className="mt-1 truncate text-xs font-semibold text-zinc-100">
        {stage.title}
      </div>
      <div className="mt-0.5 truncate font-mono text-[10px] text-zinc-500">
        {stage.symbols[0] ?? stage.sourceModule}
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border-zinc-700 !bg-zinc-400"
      />
    </div>
  )
}

const nodeTypes = {
  stageNode: StageNode,
}

interface PipelineFlowProps {
  stages: PipelineStage[]
  selectedStageId: string
  onSelectStage: (stageId: string) => void
}

function PipelineFlowInner({
  stages,
  selectedStageId,
  onSelectStage,
}: PipelineFlowProps) {
  const cols = 4

  const nodes: Node<StageNodePayload>[] = useMemo(() => {
    return stages.map((stage, idx) => {
      const row = Math.floor(idx / cols)
      const colInRow = idx % cols
      // Snake layout for compact readability left-to-right, then right-to-left
      const col = row % 2 === 0 ? colInRow : cols - 1 - colInRow
      return {
        id: stage.id,
        type: 'stageNode',
        position: { x: col * 260, y: row * 125 },
        data: {
          stage,
          selected: stage.id === selectedStageId,
        },
      }
    })
  }, [stages, selectedStageId])

  const edges: Edge[] = useMemo(() => {
    return stages.slice(0, -1).map((stage, idx) => {
      const next = stages[idx + 1]
      const isConditional = next.executionType !== 'always'
      return {
        id: `e-${stage.id}-${next.id}`,
        source: stage.id,
        target: next.id,
        type: 'smoothstep',
        animated: next.id === selectedStageId || stage.id === selectedStageId,
        style: {
          stroke:
            next.executionType === 'short-circuit'
              ? '#fb7185'
              : isConditional
                ? '#f59e0b'
                : '#10b981',
          strokeWidth: 1.5,
          strokeDasharray: isConditional ? '5 4' : undefined,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color:
            next.executionType === 'short-circuit'
              ? '#fb7185'
              : isConditional
                ? '#f59e0b'
                : '#10b981',
          width: 14,
          height: 14,
        },
      }
    })
  }, [stages, selectedStageId])

  return (
    <div className="h-[460px] overflow-hidden rounded-lg border border-zinc-800/90 bg-zinc-950">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => onSelectStage(node.id)}
        fitView
        fitViewOptions={{ padding: 0.24 }}
        minZoom={0.35}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={18}
          size={1}
          color="#27272a"
        />
        <Controls position="top-right" showInteractive={false} />
      </ReactFlow>
    </div>
  )
}

export function PipelineFlow(props: PipelineFlowProps) {
  return (
    <ReactFlowProvider>
      <PipelineFlowInner {...props} />
    </ReactFlowProvider>
  )
}
