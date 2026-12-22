import {
  Boxes,
  Compass,
  Cpu,
  FileWarning,
  GitBranch,
  Layers,
  LayoutDashboard,
  Map,
  ShieldCheck,
  Terminal,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  path: string
  icon: LucideIcon
  group: 'Architecture' | 'Reference' | 'Quality & Governance'
  description: string
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Overview',
    path: '/',
    icon: LayoutDashboard,
    group: 'Architecture',
    description: 'Framework summary, verified inventory, and architecture overview',
  },
  {
    label: 'Architecture',
    path: '/architecture',
    icon: Layers,
    group: 'Architecture',
    description: 'Interactive React Flow layer and module topology',
  },
  {
    label: 'Data Flow',
    path: '/data-flow',
    icon: GitBranch,
    group: 'Architecture',
    description: 'Ingestion (11-stage) and Query (16-stage) pipelines',
  },
  {
    label: 'Core Modules',
    path: '/modules',
    icon: Cpu,
    group: 'Reference',
    description: 'Searchable Python module directory under Organon/core/',
  },
  {
    label: 'Providers',
    path: '/providers',
    icon: Boxes,
    group: 'Reference',
    description: 'Registry matrix across 16 provider categories',
  },
  {
    label: 'Security',
    path: '/security',
    icon: ShieldCheck,
    group: 'Reference',
    description: 'Fail-closed auth, tenant ACLs, guardrails, and PII redaction',
  },
  {
    label: 'API Reference',
    path: '/api',
    icon: Terminal,
    group: 'Reference',
    description: 'REST & SSE endpoint schemas, curl examples, and CLI reference',
  },
  {
    label: 'Evaluation',
    path: '/evaluation',
    icon: Compass,
    group: 'Quality & Governance',
    description: 'EvaluationSuite metrics, test suite records, and benchmarks',
  },
  {
    label: 'Technical Audit',
    path: '/audit',
    icon: FileWarning,
    group: 'Quality & Governance',
    description: 'Code-verified findings, severity levels, and remediation',
  },
  {
    label: 'Roadmap',
    path: '/roadmap',
    icon: Map,
    group: 'Quality & Governance',
    description: 'Prioritized engineering work across persistence and hardening',
  },
]
