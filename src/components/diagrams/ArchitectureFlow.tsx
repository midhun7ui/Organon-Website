import { useCallback, useMemo, useState } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react'
import { RotateCcw } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Drawer } from '@/components/ui/Drawer'
import { FilterPills } from '@/components/ui/FilterPills'
import { ARCHITECTURE_EDGES, ARCHITECTURE_NODES } from '@/data/architecture'
import type { ArchitectureLayer, ArchitectureNodeData } from '@/types/organon'
import { cn } from '@/utils/cn'

type LayerFilter = 'all' | ArchitectureLayer
type ViewMode = 'overview' | 'detailed'

interface FlowNodePayload extends Record<string, unknown> {
  archNode: ArchitectureNodeData
  dimmed: boolean
  selected: boolean
}

const LAYER_STYLES: Record<
  ArchitectureLayer,
  { border: string; pill: 'sky' | 'emerald' | 'violet'; tag: string }
> = {
  interface: {
    border: 'border-sky-500/40',
    pill: 'sky',
    tag: 'Interface',
  },
  core: {
    border: 'border-emerald-500/40',
    pill: 'emerald',
    tag: 'Core',
  },
  provider: {
    border: 'border-violet-500/40',
    pill: 'violet',
    tag: 'Provider',
  },
}

function ArchFlowNode({ data }: NodeProps<Node<FlowNodePayload>>) {
  const { archNode, dimmed, selected } = data
  const style = LAYER_STYLES[archNode.layer]

  return (
    <div
      className={cn(
        'w-[210px] rounded-lg border bg-[#111114] px-3 py-2.5 shadow-lg transition-all',
        selected
          ? 'border-emerald-400 ring-2 ring-emerald-500/30'
          : style.border,
        dimmed ? 'opacity-25' : 'opacity-100',
      )}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border-zinc-700 !bg-zinc-400"
      />
      <div className="flex items-center justify-between gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
          {style.tag}
        </span>
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            archNode.status === 'implemented'
              ? 'bg-emerald-400'
              : archNode.status === 'partial'
                ? 'bg-amber-400'
                : 'bg-sky-400',
          )}
          title={archNode.status}
        />
      </div>
      <div className="mt-1 truncate text-xs font-semibold text-zinc-100">
        {archNode.label}
      </div>
      <div className="mt-0.5 truncate font-mono text-[10px] text-zinc-400">
        {archNode.category}
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-zinc-700 !bg-zinc-400"
      />
    </div>
  )
}

const nodeTypes = {
  archNode: ArchFlowNode,
}

const OVERVIEW_POSITIONS: Record<string, { x: number; y: number }> = {
  cfg: { x: 40, y: 20 },
  cli: { x: 290, y: 20 },
  api: { x: 540, y: 20 },
  orchestrator: { x: 790, y: 20 },

  app: { x: 80, y: 175 },
  security: { x: 350, y: 175 },
  engine: { x: 620, y: 175 },
  observability: { x: 890, y: 175 },

  ingestion: { x: 160, y: 330 },
  retrieval: { x: 460, y: 330 },
  generation: { x: 760, y: 330 },
  evaluation: { x: 1020, y: 330 },

  'prov-loaders': { x: 20, y: 490 },
  'prov-chunkers': { x: 250, y: 490 },
  'prov-embeddings': { x: 480, y: 490 },
  'prov-vectorstores': { x: 710, y: 490 },
  'prov-metadata': { x: 940, y: 490 },
  'prov-llms': { x: 1170, y: 490 },
  'prov-cache': { x: 480, y: 615 },
}

const DETAILED_POSITIONS: Record<string, { x: number; y: number }> = {
  cfg: { x: 80, y: 20 },
  cli: { x: 360, y: 20 },
  api: { x: 640, y: 20 },
  orchestrator: { x: 920, y: 20 },

  app: { x: 120, y: 175 },
  security: { x: 410, y: 175 },
  engine: { x: 700, y: 175 },
  observability: { x: 990, y: 175 },
  evaluation: { x: 1260, y: 175 },

  ingestion: { x: 220, y: 340 },
  retrieval: { x: 660, y: 340 },
  generation: { x: 1100, y: 340 },

  'prov-loaders': { x: 0, y: 520 },
  'prov-preprocessors': { x: 230, y: 520 },
  'prov-chunkers': { x: 460, y: 520 },
  'prov-embeddings': { x: 690, y: 520 },
  'prov-vectorstores': { x: 920, y: 520 },
  'prov-metadata': { x: 1150, y: 520 },
  'prov-retrievers': { x: 230, y: 650 },
  'prov-rerankers': { x: 460, y: 650 },
  'prov-llms': { x: 690, y: 650 },
  'prov-cache': { x: 920, y: 650 },
  'prov-security': { x: 1150, y: 650 },
  'prov-observability': { x: 1380, y: 650 },
}

const EDGE_COLORS: Record<string, string> = {
  orchestrates: '#10b981',
  configures: '#38bdf8',
  security: '#f59e0b',
  storage: '#a78bfa',
  observes: '#64748b',
  feeds: '#71717a',
}

interface ArchitectureFlowInnerProps {
  compact?: boolean
  initialSelectedNodeId?: string | null
}

function ArchitectureFlowInner({
  compact = false,
  initialSelectedNodeId = null,
}: ArchitectureFlowInnerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>(
    initialSelectedNodeId ? 'detailed' : compact ? 'overview' : 'detailed',
  )
  const [layerFilter, setLayerFilter] = useState<LayerFilter>('all')
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedNodeId)
  const { fitView } = useReactFlow()

  const visibleArchNodes = useMemo(() => {
    return ARCHITECTURE_NODES.filter((node) => {
      if (viewMode === 'overview' && !node.overviewIncluded) return false
      if (layerFilter !== 'all' && node.layer !== layerFilter) return false
      return true
    })
  }, [viewMode, layerFilter])

  const visibleIds = useMemo(
    () => new Set(visibleArchNodes.map((n) => n.id)),
    [visibleArchNodes],
  )

  const connectedIds = useMemo(() => {
    if (!selectedId) return new Set<string>()
    const connected = new Set<string>([selectedId])
    for (const edge of ARCHITECTURE_EDGES) {
      if (edge.source === selectedId && visibleIds.has(edge.target)) {
        connected.add(edge.target)
      }
      if (edge.target === selectedId && visibleIds.has(edge.source)) {
        connected.add(edge.source)
      }
    }
    return connected
  }, [selectedId, visibleIds])

  const nodes: Node<FlowNodePayload>[] = useMemo(() => {
    const posMap = viewMode === 'overview' ? OVERVIEW_POSITIONS : DETAILED_POSITIONS
    return visibleArchNodes.map((archNode, index) => {
      const fallback = {
        x: (index % 5) * 240,
        y: Math.floor(index / 5) * 150,
      }
      return {
        id: archNode.id,
        type: 'archNode',
        position: posMap[archNode.id] ?? fallback,
        data: {
          archNode,
          selected: selectedId === archNode.id,
          dimmed: Boolean(selectedId && !connectedIds.has(archNode.id)),
        },
      }
    })
  }, [visibleArchNodes, viewMode, selectedId, connectedIds])

  const edges: Edge[] = useMemo(() => {
    return ARCHITECTURE_EDGES.filter(
      (e) =>
        (viewMode === 'detailed' || e.overviewIncluded) &&
        visibleIds.has(e.source) &&
        visibleIds.has(e.target),
    ).map((edge) => {
      const isHighlighted =
        selectedId !== null &&
        (edge.source === selectedId || edge.target === selectedId)
      const isDimmed = selectedId !== null && !isHighlighted
      const stroke = EDGE_COLORS[edge.kind] ?? '#71717a'

      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: isHighlighted || viewMode === 'overview' ? edge.label : undefined,
        animated: isHighlighted,
        style: {
          stroke,
          strokeWidth: isHighlighted ? 2.2 : 1.2,
          opacity: isDimmed ? 0.15 : isHighlighted ? 1 : 0.65,
        },
        labelStyle: {
          fill: '#d4d4d8',
          fontSize: 10,
          fontFamily: 'JetBrains Mono, monospace',
        },
        labelBgStyle: {
          fill: '#09090b',
          fillOpacity: 0.85,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: stroke,
          width: 14,
          height: 14,
        },
      }
    })
  }, [viewMode, visibleIds, selectedId])

  const selectedNode = useMemo(
    () => ARCHITECTURE_NODES.find((n) => n.id === selectedId) ?? null,
    [selectedId],
  )

  const handleResetView = useCallback(() => {
    setSelectedId(null)
    setLayerFilter('all')
    setTimeout(() => {
      fitView({ padding: 0.16, duration: 250 })
    }, 30)
  }, [fitView])

  return (
    <div className="space-y-3">
      {!compact ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800/90 bg-[#111114] px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <FilterPills<ViewMode>
              value={viewMode}
              onChange={(next) => {
                setViewMode(next)
                setTimeout(() => fitView({ padding: 0.16, duration: 250 }), 30)
              }}
              options={[
                { value: 'overview', label: 'Overview View' },
                { value: 'detailed', label: 'Detailed View' },
              ]}
            />
            <div className="h-4 w-px bg-zinc-800" />
            <FilterPills<LayerFilter>
              value={layerFilter}
              onChange={(next) => {
                setLayerFilter(next)
                setTimeout(() => fitView({ padding: 0.16, duration: 250 }), 30)
              }}
              options={[
                { value: 'all', label: 'All Layers', count: ARCHITECTURE_NODES.length },
                {
                  value: 'interface',
                  label: 'Interface',
                  count: ARCHITECTURE_NODES.filter((n) => n.layer === 'interface').length,
                },
                {
                  value: 'core',
                  label: 'Core',
                  count: ARCHITECTURE_NODES.filter((n) => n.layer === 'core').length,
                },
                {
                  value: 'provider',
                  label: 'Providers',
                  count: ARCHITECTURE_NODES.filter((n) => n.layer === 'provider').length,
                },
              ]}
            />
          </div>

          <button
            type="button"
            onClick={handleResetView}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset View
          </button>
        </div>
      ) : null}

      <div
        className={cn(
          'relative overflow-hidden rounded-lg border border-zinc-800/90 bg-zinc-950',
          compact ? 'h-[400px]' : 'h-[620px]',
        )}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={(_, node) =>
            setSelectedId((prev) => (prev === node.id ? null : node.id))
          }
          onPaneClick={() => setSelectedId(null)}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.3}
          maxZoom={1.7}
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={18}
            size={1}
            color="#27272a"
          />
          <Controls position="top-right" showInteractive={false} />
          {!compact ? (
            <MiniMap
              nodeColor={(n) => {
                const layer = (n.data as FlowNodePayload).archNode.layer
                return layer === 'interface'
                  ? '#0284c7'
                  : layer === 'core'
                    ? '#10b981'
                    : '#8b5cf6'
              }}
              maskColor="rgba(9, 9, 11, 0.72)"
            />
          ) : null}
        </ReactFlow>

        {/* Legend overlay */}
        <div className="pointer-events-none absolute bottom-3 left-14 hidden flex-wrap items-center gap-3 rounded-md border border-zinc-800/90 bg-zinc-950/90 px-3 py-1.5 font-mono text-[10px] text-zinc-400 md:flex">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-sky-400" /> Interface Layer
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Core Layer
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-violet-400" /> Provider Layer
          </span>
          <span className="text-zinc-600">· Click node to inspect &amp; highlight edges</span>
        </div>
      </div>

      <Drawer
        open={selectedNode !== null}
        onClose={() => setSelectedId(null)}
        title={selectedNode?.label ?? ''}
        subtitle={selectedNode?.sourcePath}
      >
        {selectedNode ? (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={LAYER_STYLES[selectedNode.layer].pill}>
                {LAYER_STYLES[selectedNode.layer].tag} Layer
              </Badge>
              <Badge variant="neutral">{selectedNode.category}</Badge>
              <Badge
                variant={
                  selectedNode.status === 'implemented'
                    ? 'emerald'
                    : selectedNode.status === 'partial'
                      ? 'amber'
                      : 'sky'
                }
              >
                {selectedNode.status}
              </Badge>
              {selectedNode.registryCategory ? (
                <Badge variant="neutral">
                  registry: {selectedNode.registryCategory}
                </Badge>
              ) : null}
            </div>

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Responsibility
              </h4>
              <p className="mt-1.5 leading-relaxed text-zinc-200">
                {selectedNode.responsibility}
              </p>
            </div>

            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Verified Symbols
              </h4>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {selectedNode.symbols.map((sym) => (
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
                  Depends On ({selectedNode.dependencies.length})
                </h4>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selectedNode.dependencies.length === 0 ? (
                    <span className="text-zinc-500">None</span>
                  ) : (
                    selectedNode.dependencies.map((depId) => {
                      const dep = ARCHITECTURE_NODES.find((n) => n.id === depId)
                      return (
                        <button
                          key={depId}
                          type="button"
                          onClick={() => setSelectedId(depId)}
                          className="rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-300"
                        >
                          {dep?.label ?? depId}
                        </button>
                      )
                    })
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  Used By ({selectedNode.dependents.length})
                </h4>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selectedNode.dependents.length === 0 ? (
                    <span className="text-zinc-500">Top-level entry</span>
                  ) : (
                    selectedNode.dependents.map((depId) => {
                      const dep = ARCHITECTURE_NODES.find((n) => n.id === depId)
                      return (
                        <button
                          key={depId}
                          type="button"
                          onClick={() => setSelectedId(depId)}
                          className="rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-300"
                        >
                          {dep?.label ?? depId}
                        </button>
                      )
                    })
                  )}
                </div>
              </div>
            </div>

            {selectedNode.notes ? (
              <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-amber-200/90">
                <div className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
                  Implementation &amp; Audit Note
                </div>
                <p className="mt-1 leading-relaxed">{selectedNode.notes}</p>
              </div>
            ) : null}
          </div>
        ) : null}
      </Drawer>
    </div>
  )
}

export function ArchitectureFlow(props: ArchitectureFlowInnerProps) {
  return (
    <ReactFlowProvider>
      <ArchitectureFlowInner {...props} />
    </ReactFlowProvider>
  )
}
