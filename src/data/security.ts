import type { SecurityControl } from '@/types/organon'

export const SECURITY_CONTROLS: SecurityControl[] = [
  {
    id: 'sec-authn-apikey',
    title: 'API Key Authentication',
    layer: '1. Identity & Credentials',
    sourcePath: 'Organon/core/security/providers/api_key.py',
    symbols: ['APIKeyAuthenticationProvider', 'UserContext'],
    summary:
      'Hashes all configured API keys with SHA-256 at initialization into an immutable MappingProxyType and compares candidate digests with hmac.compare_digest().',
    guarantees: [
      'Supports X-API-Key, api_key, token, and Authorization: Bearer <key> extraction.',
      'Rejects empty key maps and duplicate key digests at startup.',
      'Returns a fresh defensive copy of UserContext on every authentication.',
    ],
    limitations: [
      'Static key map loaded from configuration; no runtime revocation or rotation API.',
    ],
    configSnippet: `security:
  authentication:
    provider: api_key
    config:
      keys:
        "\${ORGANON_API_KEY}":
          user_id: service-user
          tenant_id: default
          permissions: ["document:read", "document:write"]
          roles: ["admin"]`,
  },
  {
    id: 'sec-authn-jwt',
    title: 'JWT Authentication',
    layer: '1. Identity & Credentials',
    sourcePath: 'Organon/core/security/providers/jwt.py',
    symbols: ['JWTAuthenticationProvider', 'sign_hs256_jwt'],
    summary:
      'Zero-dependency HS256 JWT verifier validating signature, algorithm allowlist, exp, nbf, iss, and aud before extracting user_id, tenant_id, roles, and permissions.',
    guarantees: [
      'Constant-time HMAC-SHA256 signature verification.',
      'Requires exp claim by default (require_exp=True) and enforces configurable leeway_seconds.',
      'Rejects alg=none or unexpected algorithms.',
    ],
    limitations: [
      'Only HS256 is supported (_SUPPORTED_ALGORITHMS = {"HS256"}); HS384, HS512, and asymmetric RS256/JWKS are not implemented.',
    ],
    configSnippet: `security:
  authentication:
    provider: jwt
    config:
      secret_key: "\${ORGANON_JWT_SECRET}"
      issuer: "organon-auth"
      audience: "organon-api"
      require_exp: true`,
  },
  {
    id: 'sec-authz-rbac',
    title: 'Permissions & RBAC Authorization',
    layer: '2. Action Authorization',
    sourcePath: 'Organon/core/security/permissions.py & rbac.py',
    symbols: ['PermissionBasedAuthorization', 'RoleBasedAuthorization', 'Role', 'Permission'],
    summary:
      'Enforces action-level gates ("document:write" on ingestion, "document:read" on retrieval/query/stream/feedback) fail-closed via SecurityManager._check_global_authorization().',
    guarantees: [
      'Any non-True return or provider exception raises AuthorizationError (HTTP 403).',
      'RoleBasedAuthorization stores an immutable MappingProxyType of validated Role definitions and denies unknown roles.',
    ],
    limitations: [
      'RoleBasedAuthorization expects Role dataclass objects and is not directly deserializable from plain YAML dicts.',
    ],
  },
  {
    id: 'sec-resource-acl',
    title: 'Fail-Closed Resource ACLs',
    layer: '3. Document Resource ACL',
    sourcePath: 'Organon/core/security/resource_acl.py & manager.py',
    symbols: ['SecurityManager.authorize_resources', 'SecurityManager.filter_authorized_resources', 'InMemoryResourceACLProvider', 'TenantScopedResourceACLProvider'],
    summary:
      'Requires explicit ResourceAuthorizationProvider enforcement on document writes and filters retrieved chunks before context construction.',
    guarantees: [
      'Missing ResourceAuthorizationProvider fails closed on authorize_resource() and authorize_resources() (ingestion).',
      'Cross-tenant access (user.tenant_id != resource.tenant_id) is unconditionally denied even for wildcard tenant_id="*" rules.',
      'SemanticCache hits re-run filter_authorized_resources() for every cited document_id before serving.',
    ],
    limitations: [
      'Engine retrieve/query calls allow retrieval when resource_authorization is None if SecurityManager was constructed programmatically without one.',
      'TenantScopedResourceACLProvider evaluates static YAML rules; no dynamic per-document sharing table in PostgreSQL.',
    ],
  },
  {
    id: 'sec-tenant-isolation',
    title: 'Multi-Tenant Data Isolation',
    layer: '4. Storage & Cache Isolation',
    sourcePath: 'Organon/core/vectorstores/validation.py & metadata/providers/postgresql/store.py',
    symbols: ['prepare_secured_metadatas', 'validate_tenant_id', '_RESERVED_CALLER_METADATA', 'SemanticCache.build_principal_scope'],
    summary:
      'Scopes every vector search/upsert/delete, PostgreSQL row query, Redis/in-memory cache key, and SemanticCache bucket by the authenticated SecurityContext.tenant_id.',
    guarantees: [
      'Blocks caller-supplied tenant_id, organon_document_id, document_id, version_id, and chunk_index in ingestion metadata.',
      'PostgreSQL queries always join and filter on DocumentORM.tenant_id.',
      'Vector store IDs and Redis cache keys length-prefix tenant_id to avoid delimiter collisions.',
    ],
    limitations: [
      'InMemoryCacheProvider and BM25Retriever keep tenant dictionaries in process memory.',
    ],
  },
  {
    id: 'sec-guardrails-injection',
    title: 'Query Guardrails & Prompt Injection Defense',
    layer: '5. Input & Context Defense',
    sourcePath: 'Organon/core/retrieval/guardrails.py & context.py',
    symbols: ['QueryGuardrail', 'ContextBuilder._TAG_BREAKOUT_RE', 'SecurityScannerPreprocessor'],
    summary:
      'Combines input length/control-character checks, prompt-injection pattern detection, and XML delimiter escaping around retrieved chunks.',
    guarantees: [
      'Rejects queries > 4000 chars, null bytes, and disallowed control characters.',
      'Escapes <retrieved_context> and </retrieved_context> tags inside retrieved chunks to resist tag-breakout prompt injection.',
      'ContextBuilder short-circuits LLM generation entirely when sufficient_context=False.',
    ],
    limitations: [
      'Prompt injection detection relies on 3 regex heuristics and blocks only when strict_prompt_injection=True.',
    ],
  },
  {
    id: 'sec-pii-secrets',
    title: 'PII Detection, Redaction & Secret Scrubbing',
    layer: '6. Data & Output Sanitization',
    sourcePath: 'Organon/core/ingestion/preprocessors/pii.py & generation/output_validator.py',
    symbols: ['PIIRedactionPreprocessor', 'OutputValidator', 'StreamingTextSanitizer'],
    summary:
      'Applies regex-based scrubbing at three points: document ingestion (pii_redaction), incoming queries (QueryGuardrail), and generated answers/SSE streams.',
    guarantees: [
      'Redacts PEM private keys, AWS AKIA keys, OpenAI/GitHub/Slack tokens, email addresses, SSNs, and phone numbers.',
      'StreamingTextSanitizer maintains a 64-char sliding tail window to detect sensitive tokens split across SSE chunks.',
    ],
    limitations: [
      'Regex-based detection may miss non-US phone formats or custom secret prefixes.',
      'Streaming mode does not run OutputValidator citation hallucination stripping.',
    ],
  },
  {
    id: 'sec-audit-anomaly',
    title: 'Audit Logging & Anomaly Detection',
    layer: '7. Audit & Telemetry',
    sourcePath: 'Organon/core/security/audit.py & observability/telemetry.py',
    symbols: ['SecurityAuditLogger', 'SecurityAuditEvent', 'SecurityAnomalyDetector'],
    summary:
      'Emits structured allow/deny/error audit events without raw document content and tracks sliding-window failure bursts.',
    guarantees: [
      'Logs authentication denials, action authorization failures, and resource ACL filter allow/deny sets.',
      'SecurityAnomalyDetector triggers security.anomaly_detected warnings when bursts cross window thresholds.',
    ],
    limitations: [
      'SecurityAuditLogger writes to the configured Logger; there is no dedicated immutable audit database table.',
    ],
  },
  {
    id: 'sec-tls',
    title: 'Startup TLS Endpoint Validation',
    layer: '8. Transport Security',
    sourcePath: 'Organon/core/config/schema.py',
    symbols: ['SecurityConfig.require_tls', 'OrganonConfig._validate_tls_endpoints'],
    summary:
      'When security.require_tls=True, rejects plaintext http:// and redis:// URLs on vector_store, embedding, llm, cache, and unencrypted database_url strings.',
    guarantees: [
      'Fails fast during OrganonConfig.validate() before application startup.',
    ],
    limitations: [
      'Does not validate Chroma host/port (ChromaVectorStore has no SSL parameter in connect()).',
      'Checks database_url for substring "ssl=" or "sslmode=", which accepts "sslmode=disable".',
      'Ignores reranker, observability, and security provider URLs; uvicorn CLI has no TLS flags.',
    ],
  },
]
