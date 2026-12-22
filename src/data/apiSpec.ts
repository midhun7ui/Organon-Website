import type { ApiEndpointSpec } from '@/types/organon'

export const API_ERROR_MAPPINGS = [
  { code: 400, exception: 'ValidationError, IngestionError (or malformed JSON in ASGI)', detail: 'Invalid query/ingestion payload or empty extracted content' },
  { code: 401, exception: 'AuthenticationError / missing credentials', detail: 'Missing X-API-Key/Authorization header, invalid key, or expired JWT' },
  { code: 403, exception: 'AuthorizationError, SecurityError', detail: 'Insufficient permissions, denied Resource ACL, cross-tenant attempt, or guardrail violation' },
  { code: 404, exception: 'DocumentNotFoundError / unmatched route', detail: 'Document or version record not found for tenant' },
  { code: 422, exception: 'PydanticValidationError', detail: 'Request JSON failed schema field constraints (e.g., min_length, ge=1)' },
  { code: 502, exception: 'RetrievalError, GenerationError, ProviderError', detail: 'Upstream LLM/embedding/vector store timeout or provider failure' },
  { code: 503, exception: 'ConfigurationError / unready /ready', detail: 'Application not initialized, closed, or missing required LLM/MetadataStore' },
  { code: 500, exception: 'Unhandled Exception', detail: 'Generic internal server error without leaking stack trace' },
]

export const CLI_COMMANDS = [
  {
    command: 'organon ingest',
    flags: '--source / -s, --document-id / -d, --config / -c, --loader, --chunker, --api-key, --token, --json',
    purpose: 'Ingest a single file or URL into the configured pipeline',
  },
  {
    command: 'organon query',
    flags: '--query / -q, --config / -c, --top-k / -k, --stream, --evaluate, --api-key, --token, --json',
    purpose: 'Run retrieval + generation with optional streaming and EvaluationSuite report',
  },
  {
    command: 'organon serve',
    flags: '--config / -c (config.yaml), --host (127.0.0.1), --port (8080)',
    purpose: 'Start Uvicorn serving FastAPI (or OrganonASGIApp fallback)',
  },
  {
    command: 'organon migrate',
    flags: '--revision / -r (head), --alembic-ini (alembic.ini), --downgrade, --env-file (organon.env)',
    purpose: 'Run Alembic PostgreSQL metadata migrations',
  },
  {
    command: 'organon health',
    flags: '--config / -c (config.yaml)',
    purpose: 'Initialize providers and print health_check() JSON',
  },
]

export const API_ENDPOINTS: ApiEndpointSpec[] = [
  {
    id: 'api-health',
    method: 'GET',
    path: '/health',
    summary: 'Application lifecycle & initialized provider map',
    description:
      'Returns the in-memory lifecycle status ("healthy", "uninitialized", or "closed") and initialized provider references. Always returns HTTP 200.',
    authRequired: false,
    statusCodes: [{ code: 200, meaning: 'Lifecycle JSON returned' }],
    requestFields: [],
    responseFields: [
      { name: 'status', type: 'string', required: true, description: '"healthy" | "uninitialized" | "closed"' },
      { name: 'initialized', type: 'boolean', required: true, description: 'True after Organon.initialize() completes' },
      { name: 'closed', type: 'boolean', required: true, description: 'True after Organon.close() completes' },
      { name: 'providers', type: 'Record<string, string>', required: true, description: 'Map of configured provider keys to "ready" or "missing"' },
    ],
    exampleResponse: `{
  "status": "healthy",
  "initialized": true,
  "closed": false,
  "providers": {
    "metadata_store": "ready",
    "vector_store": "ready",
    "embedding": "ready",
    "reranker": "ready",
    "llm": "ready",
    "cache": "ready",
    "observability": "ready"
  }
}`,
    curlExample: `curl -s http://127.0.0.1:8080/health`,
    notes: [
      'Inspects in-memory lifecycle flags and object existence only; does not probe PostgreSQL, Chroma, Redis, or LLM endpoints.',
    ],
  },
  {
    id: 'api-ready',
    method: 'GET',
    path: '/ready',
    summary: 'Readiness probe (200 healthy, 503 otherwise)',
    description:
      'Kubernetes/Docker readiness probe backed by Organon.health_check(). Returns 200 only when status == "healthy"; raises 503 otherwise.',
    authRequired: false,
    statusCodes: [
      { code: 200, meaning: 'Application initialized and ready' },
      { code: 503, meaning: 'Application uninitialized or closed' },
    ],
    requestFields: [],
    responseFields: [
      { name: 'status', type: 'string', required: true, description: '"healthy"' },
      { name: 'initialized', type: 'boolean', required: true, description: 'True when ready' },
      { name: 'closed', type: 'boolean', required: true, description: 'False when ready' },
      { name: 'providers', type: 'Record<string, string>', required: true, description: 'Initialized provider references' },
    ],
    exampleResponse: `{
  "status": "healthy",
  "initialized": true,
  "closed": false,
  "providers": {
    "metadata_store": "ready",
    "vector_store": "ready",
    "embedding": "ready",
    "observability": "ready"
  }
}`,
    curlExample: `curl -i http://127.0.0.1:8080/ready`,
  },
  {
    id: 'api-ingest',
    method: 'POST',
    path: '/v1/ingest',
    summary: 'Ingest and index a single document version',
    description:
      'Loads a file path or HTTP/HTTPS URL, runs preprocessors, chunks, embeds, upserts vectors & BM25, and atomically activates the new PostgreSQL document version.',
    authRequired: true,
    requiredAction: 'document:write (+ Resource ACL)',
    statusCodes: [
      { code: 200, meaning: 'Document ingested and activated' },
      { code: 400, meaning: 'ValidationError or IngestionError' },
      { code: 401, meaning: 'Missing or invalid credentials' },
      { code: 403, meaning: 'Missing document:write, Resource ACL denial, or reserved metadata' },
      { code: 502, meaning: 'Embedding or vector store provider failure' },
      { code: 503, meaning: 'MetadataStore not configured' },
    ],
    requestFields: [
      { name: 'source', type: 'string', required: true, constraints: 'min_length=1', description: 'Server-accessible file path or http/https URL' },
      { name: 'document_id', type: 'string', required: true, constraints: 'min_length=1', description: 'Logical document identifier scoped to tenant' },
      { name: 'loader', type: 'string | null', required: false, description: 'Optional explicit loader (text, markdown, pdf, docx, web)' },
      { name: 'chunker', type: 'string | null', required: false, description: 'Optional explicit chunker (fixed_size, recursive, structure_aware, semantic)' },
      { name: 'metadata', type: 'Record<string, any> | null', required: false, description: 'Optional caller metadata (reserved keys rejected)' },
    ],
    responseFields: [
      { name: 'document_id', type: 'string', required: true, description: 'Logical document ID' },
      { name: 'tenant_id', type: 'string', required: true, description: 'Authenticated caller tenant_id' },
      { name: 'version_id', type: 'string | null', required: false, description: 'PostgreSQL UUID of created version' },
      { name: 'version_number', type: 'integer | null', required: false, description: 'Monotonic integer version number' },
      { name: 'status', type: 'string', required: true, description: 'Version status ("active" on success)' },
      { name: 'chunk_count', type: 'integer', required: true, description: 'Number of stored chunks' },
      { name: 'content_hash', type: 'string | null', required: false, description: 'SHA-256 hash computed by text_normalizer' },
      { name: 'redacted_count', type: 'integer', required: true, description: 'Count of PII/secret redactions performed' },
      { name: 'security_flagged', type: 'boolean', required: true, description: 'True if security_scanner flagged content' },
      { name: 'error', type: 'string | null', required: false, description: 'Error detail if failed' },
    ],
    exampleRequest: `{
  "source": "./docs/Architecture/overview.md",
  "document_id": "arch-overview",
  "loader": "markdown",
  "metadata": {
    "domain": "architecture"
  }
}`,
    exampleResponse: `{
  "document_id": "arch-overview",
  "tenant_id": "default",
  "version_id": "7f3c9b2e-1a4f-4d91-9b5a-2e6c8f10a112",
  "version_number": 1,
  "status": "active",
  "chunk_count": 4,
  "content_hash": "e3b0c44298fc1c149afbf4c8996fb924...",
  "redacted_count": 0,
  "security_flagged": false,
  "error": null
}`,
    curlExample: `curl -X POST http://127.0.0.1:8080/v1/ingest \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -d '{
    "source": "./docs/Architecture/overview.md",
    "document_id": "arch-overview"
  }'`,
  },
  {
    id: 'api-ingest-batch',
    method: 'POST',
    path: '/v1/ingest/batch',
    summary: 'Bounded-concurrency batch document ingestion',
    description:
      'Authorizes write access for all item document_ids upfront, then processes items concurrently bounded by max_concurrency with per-item error isolation.',
    authRequired: true,
    requiredAction: 'document:write (+ Resource ACL for every item)',
    statusCodes: [
      { code: 200, meaning: 'Batch finished (check succeeded/failed counts and per-item status)' },
      { code: 400, meaning: 'Empty items or invalid max_concurrency' },
      { code: 401, meaning: 'Missing or invalid credentials' },
      { code: 403, meaning: 'Resource ACL denial on any document_id' },
    ],
    requestFields: [
      { name: 'items', type: 'IngestBatchItemRequest[]', required: true, constraints: 'min_length=1', description: 'Array of { source, document_id, metadata? }' },
      { name: 'loader', type: 'string | null', required: false, description: 'Optional shared loader override' },
      { name: 'chunker', type: 'string | null', required: false, description: 'Optional shared chunker override' },
      { name: 'max_concurrency', type: 'integer | null', required: false, constraints: 'ge=1', description: 'Semaphore bound (defaults to ingestion.max_concurrency=4)' },
    ],
    responseFields: [
      { name: 'total', type: 'integer', required: true, description: 'Total requested items' },
      { name: 'succeeded', type: 'integer', required: true, description: 'Count of active ingested items' },
      { code: undefined, name: 'failed', type: 'integer', required: true, description: 'Count of failed items' } as never,
      { name: 'results', type: 'IngestResponse[]', required: true, description: 'Ordered per-item outcomes' },
    ].map((f) => ({ name: f.name, type: f.type, required: f.required, description: f.description })),
    exampleRequest: `{
  "items": [
    { "source": "./doc1.md", "document_id": "doc-1" },
    { "source": "./doc2.md", "document_id": "doc-2" }
  ],
  "max_concurrency": 2
}`,
    exampleResponse: `{
  "total": 2,
  "succeeded": 2,
  "failed": 0,
  "results": [
    {
      "document_id": "doc-1",
      "tenant_id": "default",
      "version_id": "0a1b2c3d-...",
      "version_number": 1,
      "status": "active",
      "chunk_count": 3,
      "content_hash": "...",
      "redacted_count": 0,
      "security_flagged": false,
      "error": null
    }
  ]
}`,
    curlExample: `curl -X POST http://127.0.0.1:8080/v1/ingest/batch \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -d '{
    "items": [
      {"source": "./doc1.md", "document_id": "doc-1"},
      {"source": "./doc2.md", "document_id": "doc-2"}
    ],
    "max_concurrency": 2
  }'`,
  },
  {
    id: 'api-query',
    method: 'POST',
    path: '/v1/query',
    summary: 'Execute RAG retrieval, sufficiency check, and LLM generation',
    description:
      'Runs QueryGuardrail, optional SemanticCache lookup, dense/hybrid retrieval, active-version & ACL filtering, reranking, ContextBuilder sufficiency gating, LLM generation, OutputValidator, and optional EvaluationSuite.',
    authRequired: true,
    requiredAction: 'document:read (+ Resource ACL filter)',
    statusCodes: [
      { code: 200, meaning: 'QueryResponse returned (including sufficient_context=false safe fallback)' },
      { code: 400, meaning: 'ValidationError' },
      { code: 401, meaning: 'AuthenticationError' },
      { code: 403, meaning: 'AuthorizationError or strict prompt-injection SecurityError' },
      { code: 502, meaning: 'RetrievalError, GenerationError, or ProviderError' },
      { code: 503, meaning: 'LLMProvider not configured' },
    ],
    requestFields: [
      { name: 'query', type: 'string', required: true, constraints: 'min_length=1', description: 'User question' },
      { name: 'top_k', type: 'integer | null', required: false, constraints: 'ge=1', description: 'Chunks to keep for context' },
      { name: 'filters', type: 'Record<string, any> | null', required: false, description: 'Metadata filter clauses' },
      { name: 'system_prompt', type: 'string | null', required: false, description: 'Custom prompt override (bypasses SemanticCache)' },
      { name: 'temperature', type: 'number | null', required: false, constraints: '0.0 <= t <= 2.0', description: 'LLM sampling temperature' },
      { name: 'max_tokens', type: 'integer | null', required: false, constraints: 'ge=1', description: 'LLM max completion tokens' },
      { name: 'rerank_depth', type: 'integer | null', required: false, constraints: 'ge=1', description: 'Schema field (audit note: currently not forwarded by OrganonAPIService)' },
      { name: 'reranker_top_n', type: 'integer | null', required: false, constraints: 'ge=1', description: 'Schema field (audit note: currently not forwarded by OrganonAPIService)' },
      { name: 'evaluate', type: 'boolean | null', required: false, description: 'Run EvaluationSuite on the response' },
    ],
    responseFields: [
      { name: 'answer', type: 'string', required: true, description: 'Validated answer or insufficient_context_message' },
      { name: 'citations', type: 'CitationResponse[]', required: true, description: 'Grounded citations ([index], document_id, score, version_id, chunk_index, source, section_title)' },
      { name: 'sufficient_context', type: 'boolean', required: true, description: 'False when LLM was short-circuited due to low relevance or empty hits' },
      { name: 'model', type: 'string | null', required: false, description: 'Model identifier returned by LLM provider' },
      { name: 'usage', type: 'TokenUsageResponse | null', required: false, description: 'prompt_tokens, completion_tokens, total_tokens' },
      { name: 'warnings', type: 'string[]', required: true, description: 'OutputValidator or insufficiency warnings' },
      { name: 'insufficiency_reason', type: 'string | null', required: false, description: 'Reason when sufficient_context=false' },
      { name: 'retrieval_count', type: 'integer', required: true, description: 'Candidate count entering ContextBuilder' },
      { name: 'top_score', type: 'number', required: true, description: 'Highest retrieved score' },
      { name: 'latency_ms', type: 'number | null', required: false, description: 'Server-measured query latency in ms' },
      { name: 'estimated_cost_usd', type: 'number | null', required: false, description: 'Estimated cost from CostEstimator' },
      { name: 'evaluation', type: 'EvaluationReportResponse | null', required: false, description: 'overall_score, passed, metrics[] when evaluated' },
    ],
    exampleRequest: `{
  "query": "How does ORGANON isolate tenant data?",
  "top_k": 5,
  "evaluate": true
}`,
    exampleResponse: `{
  "answer": "ORGANON scopes vector filters, PostgreSQL metadata queries, caches, and ACL checks to SecurityContext.tenant_id [1].",
  "citations": [
    {
      "index": 1,
      "document_id": "security-multi-tenancy",
      "score": 0.87,
      "version_id": "7f3c9b2e-...",
      "chunk_index": 0,
      "source": "docs/security/multi-tenancy.md",
      "section_title": "Tenant Isolation Guarantees"
    }
  ],
  "sufficient_context": true,
  "model": "llama3.2",
  "usage": { "prompt_tokens": 312, "completion_tokens": 28, "total_tokens": 340 },
  "warnings": [],
  "insufficiency_reason": null,
  "retrieval_count": 3,
  "top_score": 0.87,
  "latency_ms": 245.6,
  "estimated_cost_usd": 0.0,
  "evaluation": {
    "overall_score": 0.91,
    "passed": true,
    "metrics": [
      { "name": "retrieval_relevance", "score": 0.82, "passed": true, "details": "mean_score=0.820" },
      { "name": "groundedness", "score": 0.91, "passed": true, "details": "10/11 content tokens grounded." },
      { "name": "citation_accuracy", "score": 1.0, "passed": true, "details": "1/1 inline citations valid." }
    ]
  }
}`,
    curlExample: `curl -X POST http://127.0.0.1:8080/v1/query \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -d '{
    "query": "How does ORGANON isolate tenant data?",
    "top_k": 5,
    "evaluate": true
  }'`,
    notes: [
      'Audit note: QueryRequest includes rerank_depth and reranker_top_n, but OrganonAPIService.query() currently omits passing them to PipelineOrchestrator.ask().',
    ],
  },
  {
    id: 'api-query-stream',
    method: 'POST',
    path: '/v1/query/stream',
    summary: 'Stream grounded RAG response via Server-Sent Events (SSE)',
    description:
      'Uses the same QueryRequest schema and emits text/event-stream frames sanitized incrementally by StreamingTextSanitizer, ending with citations/usage and data: [DONE].',
    authRequired: true,
    requiredAction: 'document:read (+ Resource ACL filter)',
    statusCodes: [
      { code: 200, meaning: 'SSE stream opened; runtime exceptions emit event: error frames' },
    ],
    requestFields: [
      { name: 'query', type: 'string', required: true, constraints: 'min_length=1', description: 'User question' },
      { name: 'top_k', type: 'integer | null', required: false, constraints: 'ge=1', description: 'Chunks to retrieve' },
      { name: 'filters', type: 'Record<string, any> | null', required: false, description: 'Metadata filter clauses' },
      { name: 'system_prompt', type: 'string | null', required: false, description: 'Custom system prompt' },
      { name: 'temperature', type: 'number | null', required: false, constraints: '0.0 <= t <= 2.0', description: 'LLM sampling temperature' },
      { name: 'max_tokens', type: 'integer | null', required: false, constraints: 'ge=1', description: 'Max completion tokens' },
    ],
    responseFields: [
      { name: 'delta', type: 'string', required: true, description: 'Sanitized text delta' },
      { name: 'finish_reason', type: 'string | null', required: false, description: '"stop", "insufficient_context", or null' },
      { name: 'usage', type: 'TokenUsageResponse', required: false, description: 'Included on terminal chunk when provider emits usage' },
      { name: 'citations', type: 'CitationResponse[]', required: false, description: 'Emitted on terminal chunk' },
    ],
    exampleRequest: `{
  "query": "Summarize ORGANON architecture.",
  "top_k": 5
}`,
    exampleResponse: `data: {"delta": "ORGANON uses a ", "finish_reason": null}

data: {"delta": "layered registry architecture [1].", "finish_reason": "stop", "citations": [{"index": 1, "document_id": "arch-overview", "score": 0.89}]}

data: [DONE]`,
    curlExample: `curl -N -X POST http://127.0.0.1:8080/v1/query/stream \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -d '{
    "query": "Summarize ORGANON architecture.",
    "top_k": 5
  }'`,
    notes: [
      'Audit note: streaming bypasses SemanticCache, EvaluationSuite, and OutputValidator citation stripping.',
    ],
  },
  {
    id: 'api-feedback',
    method: 'POST',
    path: '/v1/feedback',
    summary: 'Record tenant-scoped user feedback on an answer',
    description:
      'Stores rating (-1 for thumbs down, or 1..5 scale) and optional comment in InMemoryFeedbackStore bound to SecurityContext.tenant_id and user_id.',
    authRequired: true,
    requiredAction: 'document:read',
    statusCodes: [
      { code: 201, meaning: 'Feedback recorded' },
      { code: 400, meaning: 'ValidationError (rating outside {-1, 1, 2, 3, 4, 5})' },
      { code: 401, meaning: 'AuthenticationError' },
      { code: 403, meaning: 'AuthorizationError' },
    ],
    requestFields: [
      { name: 'query', type: 'string', required: true, constraints: 'min_length=1', description: 'Original user query' },
      { name: 'answer', type: 'string', required: true, constraints: 'min_length=1', description: 'Generated answer being rated' },
      { name: 'rating', type: 'integer', required: true, constraints: 'allowed: -1, 1, 2, 3, 4, 5', description: 'Feedback rating validated by UserFeedback model' },
      { name: 'comment', type: 'string | null', required: false, description: 'Optional qualitative comment' },
    ],
    responseFields: [
      { name: 'feedback_id', type: 'string', required: true, description: 'Generated UUID' },
      { name: 'tenant_id', type: 'string', required: true, description: 'Authenticated tenant_id' },
      { name: 'user_id', type: 'string', required: true, description: 'Authenticated user_id' },
      { name: 'rating', type: 'integer', required: true, description: 'Recorded rating' },
      { name: 'comment', type: 'string | null', required: false, description: 'Optional comment' },
      { name: 'created_at', type: 'string', required: true, description: 'ISO-8601 UTC timestamp' },
    ],
    exampleRequest: `{
  "query": "How does ORGANON isolate tenant data?",
  "answer": "ORGANON scopes vector filters and metadata queries by tenant_id [1].",
  "rating": 5,
  "comment": "Accurate citation."
}`,
    exampleResponse: `{
  "feedback_id": "2c8d1f7a-...",
  "tenant_id": "default",
  "user_id": "local-dev",
  "rating": 5,
  "comment": "Accurate citation.",
  "created_at": "2026-12-22T09:30:00+00:00"
}`,
    curlExample: `curl -X POST http://127.0.0.1:8080/v1/feedback \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -d '{
    "query": "How does ORGANON isolate tenant data?",
    "answer": "ORGANON scopes vector filters by tenant_id.",
    "rating": 5
  }'`,
    notes: [
      'Stored in InMemoryFeedbackStore (volatile across restarts and not shared across workers).',
    ],
  },
]
