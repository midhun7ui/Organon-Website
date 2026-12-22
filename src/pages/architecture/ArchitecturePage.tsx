import { useSearchParams } from 'react-router-dom'
import { ArchitectureFlow } from '@/components/diagrams/ArchitectureFlow'
import { Badge } from '@/components/ui/Badge'

export function ArchitecturePage() {
  const [searchParams] = useSearchParams()
  const focusNode = searchParams.get('node')

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
              Interactive Architecture Explorer
            </h1>
            <Badge variant="emerald">Verified Topology</Badge>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Explore ORGANON&apos;s Interface, Core, and Provider layers from{' '}
            <code className="text-zinc-300">Organon/core/</code>. Click any node to highlight
            dependencies and inspect responsibilities, Python paths, and implementation notes.
          </p>
        </div>
      </div>

      <ArchitectureFlow key={focusNode ?? 'default'} initialSelectedNodeId={focusNode} />
    </div>
  )
}
