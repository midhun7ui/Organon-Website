export type ImplementationStatus =
  | 'implemented'
  | 'optional-extra'
  | 'partial'
  | 'planned'

export type ArchitectureLayer = 'interface' | 'core' | 'provider'

export interface ArchitectureNodeData {
  id: string
  label: string
  layer: ArchitectureLayer
  category: string
  sourcePath: string
  responsibility: string
  symbols: string[]
  dependencies: string[]
  dependents: string[]
  status: ImplementationStatus
  registryCategory?: string
  notes?: string
  overviewIncluded: boolean
}

export interface ArchitectureEdgeData {
  id: string
  source: string
  target: string
  label: string
  kind: 'orchestrates' | 'configures' | 'security' | 'storage' | 'observes' | 'feeds'
  overviewIncluded: boolean
}

export type PipelineExecutionType = 'always' | 'conditional' | 'short-circuit'

export interface PipelineStage {
  id: string
  step: number
  title: string
  pipeline: 'ingestion' | 'query'
  executionType: PipelineExecutionType
  condition?: string
  purpose: string
  input: string
  output: string
  sourceModule: string
  symbols: string[]
  implementationDetails: string[]
  failureConditions: string[]
}

export type ModuleCategory =
  | 'Ingestion'
  | 'Preprocessing'
  | 'Chunking'
  | 'Embeddings'
  | 'Vector Stores'
  | 'Metadata'
  | 'Retrieval'
  | 'Reranking'
  | 'Context'
  | 'Generation'
  | 'Security'
  | 'Caching'
  | 'Observability'
  | 'Evaluation'
  | 'Application & Engine'
  | 'Configuration'
  | 'API & CLI'

export interface CoreModule {
  id: string
  name: string
  category: ModuleCategory
  sourcePath: string
  symbols: string[]
  description: string
  responsibilities: string[]
  dependencies: string[]
  relatedModules: string[]
  status: ImplementationStatus
  codeSnippet?: string
  limitations?: string[]
}

export type ProviderCategory =
  | 'Document Loaders'
  | 'Preprocessors'
  | 'Chunkers'
  | 'Embeddings'
  | 'Vector Databases'
  | 'Metadata Stores'
  | 'Retrievers'
  | 'Rerankers'
  | 'LLM Providers'
  | 'Cache'
  | 'Security'
  | 'Observability'

export type TestCoverageLevel =
  | 'live-integration'
  | 'local-model'
  | 'mocked-unit'
  | 'none'

export interface ProviderEntry {
  id: string
  name: string
  registryNames: string[]
  registryCategory: string
  category: ProviderCategory
  className: string
  sourcePath: string
  status: ImplementationStatus
  testCoverage: TestCoverageLevel
  testSummary: string
  dependencies: string[]
  configExample: string
  limitations: string[]
}

export interface SecurityControl {
  id: string
  title: string
  layer: string
  sourcePath: string
  symbols: string[]
  summary: string
  guarantees: string[]
  limitations: string[]
  configSnippet?: string
}

export interface ApiField {
  name: string
  type: string
  required: boolean
  constraints?: string
  description: string
}

export interface ApiEndpointSpec {
  id: string
  method: 'GET' | 'POST'
  path: string
  summary: string
  description: string
  authRequired: boolean
  requiredAction?: string
  statusCodes: { code: number; meaning: string }[]
  requestFields: ApiField[]
  responseFields: ApiField[]
  exampleRequest?: string
  exampleResponse: string
  curlExample: string
  notes?: string[]
}

export type EvaluationCategory =
  | 'Retrieval Quality'
  | 'Generation Quality'
  | 'Security'
  | 'Performance'
  | 'Reliability'
  | 'Provider Integration'

export interface EvaluationMetricSpec {
  id: string
  name: string
  category: EvaluationCategory
  measured: boolean
  valueLabel: string
  threshold?: string
  source?: string
  notes: string
}

export type AuditSeverity = 'Critical' | 'High' | 'Medium' | 'Low'

export type AuditDomain =
  | 'Architecture'
  | 'Implementation'
  | 'Technical Debt'
  | 'Security'
  | 'Performance'
  | 'Reliability'
  | 'Testing'
  | 'Production Readiness'

export interface AuditFinding {
  id: string
  title: string
  severity: AuditSeverity
  domain: AuditDomain
  status: 'Open' | 'Partial'
  affectedFiles: string[]
  symbols: string[]
  evidence: string
  impact: string
  remediation: string
  roadmapId?: string
}

export type RoadmapStatus = 'Completed' | 'In Progress' | 'Planned' | 'Blocked'

export type RoadmapPriority =
  | 'Persistence & Recovery'
  | 'Security Hardening'
  | 'Reliability'
  | 'Performance'
  | 'Observability'
  | 'Evaluation'
  | 'Provider Integration'

export interface RoadmapItem {
  id: string
  title: string
  priority: RoadmapPriority
  status: RoadmapStatus
  description: string
  targetFiles: string[]
  relatedAuditIds: string[]
}

export interface SearchDocument {
  id: string
  title: string
  subtitle: string
  category:
    | 'Architecture'
    | 'Data Flow'
    | 'Module'
    | 'Provider'
    | 'Security'
    | 'API'
    | 'Audit'
    | 'Roadmap'
  route: string
  keywords: string[]
}
