import type { RoadmapItem } from '@/types/organon'

/**
 * Central editable source of truth for ORGANON engineering roadmap status.
 * Keep statuses aligned strictly with verified repository state.
 */
export const ROADMAP_ITEMS: RoadmapItem[] = [
  // Completed (Verified v0.1.0 baseline)
  {
    id: 'RM-000A',
    title: 'Core Modular RAG Pipeline, Registry & Fail-Closed Security Baseline',
    priority: 'Security Hardening',
    status: 'Completed',
    description:
      '16 registry categories, PostgreSQL transactional document versioning, ChromaDB/Qdrant/Pinecone/Weaviate/FAISS adapters, QueryGuardrail, ContextBuilder tag escaping, OutputValidator, FastAPI + ASGI fallback, and Typer CLI.',
    targetFiles: ['Organon/core/application.py', 'Organon/core/engine/engine.py', 'Organon/core/security/manager.py'],
    relatedAuditIds: [],
  },
  {
    id: 'RM-000B',
    title: 'Offline Unit Suite (473) + SentenceTransformer (12) + Live Postgres/Chroma Integration (22)',
    priority: 'Evaluation',
    status: 'Completed',
    description:
      'Verified 507 tests across unit mocks, local CPU embedding verification, and Dockerized PostgreSQL + ChromaDB integration checks.',
    targetFiles: ['Organon/tests/', 'docs/development/testing.md'],
    relatedAuditIds: [],
  },

  // Planned / Remediation Items (from Technical Audit)
  {
    id: 'RM-001',
    title: 'BM25 Persistence, Startup Hydration & Version Pruning',
    priority: 'Persistence & Recovery',
    status: 'Planned',
    description:
      'Hydrate active-version chunks into BM25Retriever on startup or persist sparse postings, and delete archived version chunk IDs on re-ingestion.',
    targetFiles: ['Organon/core/retrieval/bm25.py', 'Organon/core/application.py', 'Organon/core/ingestion/pipeline.py'],
    relatedAuditIds: ['AUD-001'],
  },
  {
    id: 'RM-007',
    title: 'Document Deletion API & Superseded Vector Cleanup',
    priority: 'Persistence & Recovery',
    status: 'Planned',
    description:
      'Add DELETE /v1/documents/{document_id} with Resource ACL authorization, metadata archival/deletion, and asynchronous cleanup of old version chunks in VectorStore.',
    targetFiles: ['Organon/core/api/app.py', 'Organon/core/engine/engine.py', 'Organon/core/ingestion/pipeline.py'],
    relatedAuditIds: ['AUD-007'],
  },
  {
    id: 'RM-005',
    title: 'Strict TLS Validation & Chroma SSL Support',
    priority: 'Security Hardening',
    status: 'Planned',
    description:
      'Reject sslmode=disable in database_url, validate Chroma/reranker/observability URLs under require_tls: true, add SSL client options to ChromaVectorStore, and support TLS flags in organon serve.',
    targetFiles: ['Organon/core/config/schema.py', 'Organon/core/vectorstores/providers/chroma.py', 'Organon/core/cli/main.py'],
    relatedAuditIds: ['AUD-005'],
  },
  {
    id: 'RM-003',
    title: 'Deep Dependency Probes in /ready Endpoint',
    priority: 'Reliability',
    status: 'Planned',
    description:
      'Execute bounded-timeout active checks against PostgreSQL (SELECT 1), VectorStore heartbeat, and Redis PING inside readiness evaluation.',
    targetFiles: ['Organon/core/application.py', 'Organon/core/api/service.py'],
    relatedAuditIds: ['AUD-003'],
  },
  {
    id: 'RM-004',
    title: 'Propagate rerank_depth & reranker_top_n Through Orchestrator & REST API',
    priority: 'Reliability',
    status: 'Planned',
    description:
      'Forward QueryRequest.rerank_depth and reranker_top_n through OrganonAPIService and PipelineOrchestrator.ask()/stream_ask() into OrganonEngine.',
    targetFiles: ['Organon/core/api/service.py', 'Organon/core/engine/orchestrator.py'],
    relatedAuditIds: ['AUD-004'],
  },
  {
    id: 'RM-002',
    title: 'Hybrid RRF Score Calibration & Lexical Reranker Guardrails',
    priority: 'Reliability',
    status: 'Planned',
    description:
      'Normalize RRF scores relative to theoretical bounds or decouple hybrid fusion rank thresholds from dense cosine min_relevance_score.',
    targetFiles: ['Organon/core/retrieval/hybrid.py', 'Organon/core/retrieval/fusion.py', 'Organon/core/retrieval/rerankers/providers/lexical.py'],
    relatedAuditIds: ['AUD-002'],
  },
  {
    id: 'RM-008',
    title: 'Streaming (/v1/query/stream) Telemetry, Cache & Citation Parity',
    priority: 'Observability',
    status: 'Planned',
    description:
      'Record query latency, token/cost metrics, and optional EvaluationSuite / SemanticCache parity on SSE streaming responses.',
    targetFiles: ['Organon/core/engine/engine.py', 'Organon/core/generation/output_validator.py'],
    relatedAuditIds: ['AUD-008'],
  },
  {
    id: 'RM-006',
    title: 'SemanticCache Tenant top_k Fix, Persistent Epoch & Atomic Updates',
    priority: 'Performance',
    status: 'Planned',
    description:
      'Resolve tenant_cfg.default_top_k before SemanticCache bucket lookup, exempt semcache:epoch from default_ttl_seconds expiration, and invalidate cache in store_documents().',
    targetFiles: ['Organon/core/engine/engine.py', 'Organon/core/cache/semantic.py', 'Organon/core/cache/providers/redis.py'],
    relatedAuditIds: ['AUD-006'],
  },
  {
    id: 'RM-009',
    title: 'Shared Multi-Worker State (PostgreSQL Feedback, Redis Metrics/Anomaly Windows)',
    priority: 'Performance',
    status: 'Blocked',
    description:
      'Blocked on persistence schema decisions: migrate InMemoryFeedbackStore, SecurityAnomalyDetector, and metrics export away from worker-local memory.',
    targetFiles: ['Organon/core/evaluation/feedback.py', 'Organon/core/observability/telemetry.py'],
    relatedAuditIds: ['AUD-009'],
  },
  {
    id: 'RM-011',
    title: 'Benchmark Dataset Runner (Precision@K, Recall@K, MRR, nDCG, P50/P95)',
    priority: 'Evaluation',
    status: 'Planned',
    description:
      'Add reproducible offline benchmark datasets and percentile latency/ranking evaluators on top of EvaluationCase.',
    targetFiles: ['Organon/core/evaluation/evaluators.py', 'Organon/core/evaluation/models.py'],
    relatedAuditIds: [],
  },
  {
    id: 'RM-010',
    title: 'Live Integration Tests for Optional Providers & Background Tracing Flush',
    priority: 'Provider Integration',
    status: 'Planned',
    description:
      'Add opt-in live test suites for Qdrant/Redis/LLM providers, configurable CORS in FastAPI, and background batch flushing for Langfuse/Arize Phoenix.',
    targetFiles: ['Organon/tests/', 'Organon/core/api/app.py', 'Organon/core/observability/tracing/providers/'],
    relatedAuditIds: ['AUD-010'],
  },
]
