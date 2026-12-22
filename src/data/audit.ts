import type { AuditFinding } from '@/types/organon'

export const AUDIT_FINDINGS: AuditFinding[] = [
  {
    id: 'AUD-001',
    title: 'BM25 sparse index lacks persistence, startup recovery, and old-version cleanup',
    severity: 'Critical',
    domain: 'Reliability',
    status: 'Open',
    affectedFiles: [
      'Organon/core/retrieval/bm25.py',
      'Organon/core/application.py',
      'Organon/core/ingestion/pipeline.py',
    ],
    symbols: ['BM25Retriever', 'Organon.initialize', 'IngestionPipeline._store_chunks'],
    evidence:
      'Organon.initialize() instantiates a fresh empty BM25Retriever() in process memory whenever retrieval.mode == "hybrid". Re-ingesting a document appends new {version_id}:{index} entries without removing prior versions.',
    impact:
      'Every restart wipes the BM25 index (causing HybridRetriever to silently return dense-only results), and repeated re-ingestion pollutes BM25 corpus statistics (num_docs, avg_dl, IDF) with superseded versions.',
    remediation:
      'Persist sparse postings or rehydrate active version chunks from PostgreSQL/VectorStore on startup, and purge previous version chunk IDs from BM25 upon activate_version().',
    roadmapId: 'RM-001',
  },
  {
    id: 'AUD-002',
    title: 'Hybrid RRF score scale mismatch against min_relevance_score thresholds',
    severity: 'High',
    domain: 'Implementation',
    status: 'Open',
    affectedFiles: [
      'Organon/core/retrieval/hybrid.py',
      'Organon/core/retrieval/fusion.py',
      'Organon/core/retrieval/context.py',
      'Organon/core/retrieval/rerankers/providers/lexical.py',
    ],
    symbols: ['HybridRetriever.retrieve', 'reciprocal_rank_fusion', 'ContextBuilder.build', 'LexicalOverlapReranker.rerank'],
    evidence:
      'reciprocal_rank_fusion(k=60) produces maximum scores around 2/(60+1) ≈ 0.0328 when BM25 matches, whereas dense-only fallback returns cosine similarity (0.0–1.0). ContextBuilder compares raw scores directly against min_relevance_score (e.g. 0.25 in config.local.yaml). Meanwhile LexicalOverlapReranker min-max normalizes span > 0 to norm_base=1.0.',
    impact:
      'Without a reranker, hybrid queries with BM25 matches can fail min_relevance_score gates (false insufficient_context=False). With LexicalOverlapReranker, weak candidates can be inflated to 1.0 base score.',
    remediation:
      'Normalize RRF scores (e.g., against theoretical max 2/(k+1)) or introduce separate pre-rerank/post-rerank score calibration and document score semantics.',
    roadmapId: 'RM-002',
  },
  {
    id: 'AUD-003',
    title: 'Health & readiness endpoints perform shallow in-memory checks only',
    severity: 'High',
    domain: 'Production Readiness',
    status: 'Open',
    affectedFiles: [
      'Organon/core/application.py',
      'Organon/core/api/service.py',
    ],
    symbols: ['Organon.health_check', 'OrganonAPIService.health', 'OrganonAPIService.ready'],
    evidence:
      'Organon.health_check() evaluates only self._closed, self._initialized, self.engine is not None, and {"provider": "ready" if provider is not None else "missing"}.',
    impact:
      '/ready continues returning HTTP 200 even if PostgreSQL, ChromaDB, Redis, or upstream LLM endpoints become unreachable after startup.',
    remediation:
      'Add bounded-timeout dependency probes (SELECT 1 on PostgreSQL, heartbeat on Chroma/VectorStore, PING on Redis) to /ready while keeping /health lightweight.',
    roadmapId: 'RM-003',
  },
  {
    id: 'AUD-004',
    title: 'Reranking parameters (rerank_depth, reranker_top_n) dropped by Orchestrator & API',
    severity: 'High',
    domain: 'Implementation',
    status: 'Open',
    affectedFiles: [
      'Organon/core/api/schemas.py',
      'Organon/core/api/service.py',
      'Organon/core/engine/orchestrator.py',
    ],
    symbols: ['QueryRequest', 'OrganonAPIService.query', 'OrganonAPIService.stream_query_sse', 'PipelineOrchestrator.ask', 'PipelineOrchestrator.stream_ask'],
    evidence:
      'QueryRequest validates rerank_depth and reranker_top_n and OrganonEngine.query()/stream_query() accept them, but PipelineOrchestrator.ask()/stream_ask() omit those parameters and OrganonAPIService never forwards them.',
    impact:
      'Per-request rerank_depth and reranker_top_n overrides sent to /v1/query or /v1/query/stream are silently ignored.',
    remediation:
      'Add rerank_depth and reranker_top_n parameters to PipelineOrchestrator.ask()/stream_ask() and pass payload fields from OrganonAPIService.',
    roadmapId: 'RM-004',
  },
  {
    id: 'AUD-005',
    title: 'SecurityConfig.require_tls validation has blind spots across providers & DB URLs',
    severity: 'High',
    domain: 'Security',
    status: 'Open',
    affectedFiles: [
      'Organon/core/config/schema.py',
      'Organon/core/vectorstores/providers/chroma.py',
      'Organon/core/cli/main.py',
    ],
    symbols: ['OrganonConfig._validate_tls_endpoints', 'ChromaVectorStore.connect', 'serve_command'],
    evidence:
      '_validate_tls_endpoints() only inspects ("url", "base_url", "index_host") on vector_store, embedding, llm, cache; ignores Chroma host/port (ChromaVectorStore lacks SSL support), ignores reranker/observability/security endpoints, and accepts "sslmode=disable" because it only checks substring "sslmode=" in database_url.',
    impact:
      'Production configs with require_tls: true can silently run plaintext Chroma traffic or unencrypted PostgreSQL connections (sslmode=disable).',
    remediation:
      'Parse database_url query parameters explicitly (reject disable/allow/prefer), add SSL support to ChromaVectorStore, inspect observability/reranker URLs, and add TLS flags to organon serve.',
    roadmapId: 'RM-005',
  },
  {
    id: 'AUD-006',
    title: 'SemanticCache tenant top_k mismatch, epoch TTL expiration, & store_documents bypass',
    severity: 'Medium',
    domain: 'Performance',
    status: 'Open',
    affectedFiles: [
      'Organon/core/engine/engine.py',
      'Organon/core/cache/semantic.py',
      'Organon/core/cache/providers/in_memory.py',
      'Organon/core/cache/providers/redis.py',
    ],
    symbols: ['OrganonEngine.query', 'OrganonEngine.store_documents', 'SemanticCache.invalidate_tenant', 'SemanticCache.store'],
    evidence:
      'query() computes effective_top_k before reading tenant_cfg.default_top_k; SemanticCache.invalidate_tenant() calls cache_provider.set("semcache:epoch", ..., ttl_seconds=None) which falls back to default_ttl_seconds (300s); SemanticCache.store() performs an unlocked get-modify-set; store_documents() skips invalidate_tenant().',
    impact:
      'Tenant-overridden default_top_k queries miss cache alignment; epoch counter can expire after 300s resetting to 0; concurrent writes can overwrite bucket entries.',
    remediation:
      'Resolve tenant_cfg.default_top_k prior to cache lookup, support persistent/no-TTL keys for semcache:epoch, include generation params in cache scope, and invalidate in store_documents().',
    roadmapId: 'RM-006',
  },
  {
    id: 'AUD-007',
    title: 'No document deletion endpoint and no old-version vector/BM25 cleanup',
    severity: 'High',
    domain: 'Technical Debt',
    status: 'Open',
    affectedFiles: [
      'Organon/core/ingestion/pipeline.py',
      'Organon/core/engine/engine.py',
      'Organon/core/api/app.py',
    ],
    symbols: ['IngestionPipeline.ingest_document', 'OrganonEngine.store_documents'],
    evidence:
      'Re-ingesting a document archives its old version in PostgreSQL without deleting superseded chunks from VectorStore or BM25. Additionally, if activate_version() fails after version_ready=True, vector cleanup is skipped. No DELETE /v1/documents/{id} route exists.',
    impact:
      'Vector indexes grow unbounded with stale versions, oversample_factor can starve active chunks, and users cannot remove documents via API.',
    remediation:
      'Implement delete_document() end-to-end (API + Engine + MetadataStore + VectorStore + BM25) and schedule cleanup of archived version chunks.',
    roadmapId: 'RM-007',
  },
  {
    id: 'AUD-008',
    title: 'Streaming (/v1/query/stream) lacks feature & guardrail parity with /v1/query',
    severity: 'Medium',
    domain: 'Architecture',
    status: 'Open',
    affectedFiles: [
      'Organon/core/engine/engine.py',
      'Organon/core/generation/output_validator.py',
      'Organon/core/api/service.py',
    ],
    symbols: ['OrganonEngine.stream_query', 'StreamingTextSanitizer', 'OrganonAPIService.stream_query_sse'],
    evidence:
      'stream_query() skips SemanticCache, skips OutputValidator.validate() citation stripping (emitting all context citations instead of only referenced ones), omits EvaluationSuite, and skips latency/token/cost metrics and _record_security_signal().',
    impact:
      'Streamed responses can contain ungrounded [99] citation markers and produce inconsistent telemetry/caching compared to non-streaming queries.',
    remediation:
      'Add streaming telemetry/cost recording, optional semantic cache lookup, and citation verification metadata on terminal SSE frames.',
    roadmapId: 'RM-008',
  },
  {
    id: 'AUD-009',
    title: 'Process-local in-memory state breaks horizontal multi-worker scaling',
    severity: 'High',
    domain: 'Architecture',
    status: 'Open',
    affectedFiles: [
      'Organon/core/retrieval/bm25.py',
      'Organon/core/evaluation/feedback.py',
      'Organon/core/cache/providers/in_memory.py',
      'Organon/core/observability/telemetry.py',
      'Organon/core/observability/metrics/providers/standard.py',
    ],
    symbols: ['BM25Retriever', 'InMemoryFeedbackStore', 'InMemoryCacheProvider', 'SecurityAnomalyDetector', 'StandardMetricsProvider'],
    evidence:
      'All five components store state in Python dicts/deques inside a single worker process without external backing.',
    impact:
      'Running Uvicorn/Gunicorn with workers > 1 causes divergent BM25 indexes, split feedback records, isolated rate/anomaly windows, and inconsistent metrics.',
    remediation:
      'Back feedback and BM25 state with PostgreSQL/Redis and expose Prometheus/OTLP metrics instead of worker-local memory.',
    roadmapId: 'RM-009',
  },
  {
    id: 'AUD-010',
    title: 'Optional provider live integration testing & CORS/doc drift gaps',
    severity: 'Medium',
    domain: 'Testing',
    status: 'Open',
    affectedFiles: [
      'Organon/tests/test_provider_abstraction_layer.py',
      'Organon/core/api/app.py',
      'Organon/core/security/providers/jwt.py',
      'Organon/core/observability/tracing/providers/langfuse.py',
    ],
    symbols: ['create_fastapi_app', 'JWTAuthenticationProvider', 'LangfuseTracer', 'ArizePhoenixTracer'],
    evidence:
      'Only PostgreSQL (12) and ChromaDB (10) have live integration tests; Qdrant, Pinecone, Weaviate, Redis, OpenAI, Anthropic, Ollama, Mistral, Langfuse, and Arize Phoenix are tested solely with mocks. FastAPI app has no CORS middleware. JWTAuthenticationProvider supports HS256 only while docs cite HS384/HS512. Langfuse/Phoenix tracers buffer until flush()/close().',
    impact:
      'Protocol regressions against third-party cloud APIs are not caught by CI; browser UIs require a proxy without CORS; tracing spans may be lost if process exits abruptly.',
    remediation:
      'Add opt-in live integration smoke tests, configurable CORS origins on FastAPI, periodic/async span flushing, and align security docs with HS256.',
    roadmapId: 'RM-010',
  },
]
