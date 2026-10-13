# RepoQuest --- Architecture Document

**Document status:** Proposed implementation architecture\
**Product version:** 1.0 MVP\
**Last updated:** 11 October 2026\
**Depends on:** `prd.md`

------------------------------------------------------------------------

## 1. Purpose

This document defines how RepoQuest Version 1.0 should be structured and
how its components communicate. It is the technical source of truth for
the frontend/backend boundary, analysis pipeline, core data models, API
contracts, security controls, and testing strategy.

The product requirements in `prd.md` take precedence for user-facing
scope. If an implementation decision conflicts with the PRD, stop and
document the conflict rather than silently changing the product.

## 2. Architecture Principles

1.  **Static analysis, not execution.** Never run, import, install, or
    execute code from an analysed repository.
2.  **Deterministic findings first.** File lists, import edges, analysis
    coverage, and other static findings must come from retrieved content
    and deterministic logic.
3.  **AI explains evidence.** AI may explain findings but must not
    invent repository facts or replace static analysis.
4.  **One canonical analysis model.** The UI, graph, AI context, and
    exports should consume the same structured analysis result.
5.  **Explicit limits.** Bound repository size, source bytes, processing
    time, graph size, and AI context.
6.  **Safe by default.** Treat repository URLs, source files, filenames,
    README content, and AI responses as untrusted.
7.  **No unnecessary persistence.** The MVP does not require a database,
    accounts, or cloud-saved analysis.
8.  **Small modules and testable boundaries.** Separate ingestion,
    parsing, import resolution, graph construction, AI orchestration,
    export generation, and API routing.
9.  **Honest partial results.** Skipped files, unresolved imports,
    parser errors, and provider failures must be represented in the
    result.
10. **Learning-friendly implementation.** Prefer readable code and
    documented decisions over premature abstractions.

------------------------------------------------------------------------

## 3. System Overview

### 3.1 Logical architecture

``` text
┌──────────────────────────────────────────────────────────┐
│ React + Vite frontend                                    │
│                                                          │
│ Repository form · Overview · File tree · Graph           │
│ AI explanation panel · Export actions · Local history    │
└───────────────────────────┬──────────────────────────────┘
                            │ HTTPS / JSON
                            ▼
┌──────────────────────────────────────────────────────────┐
│ FastAPI backend                                          │
│                                                          │
│ API routes · Request validation · Orchestration          │
│ Limits · Error mapping · Response models                 │
└───────┬──────────────────┬──────────────────┬────────────┘
        │                  │                  │
        ▼                  ▼                  ▼
┌──────────────┐  ┌─────────────────┐  ┌──────────────────┐
│ GitHub       │  │ Python analysis │  │ AI provider      │
│ retrieval    │  │ pipeline        │  │ adapter          │
│              │  │                 │  │                  │
│ Metadata     │  │ AST parsing     │  │ Overview         │
│ Tree/files   │  │ Import resolver │  │ File explanation │
└──────────────┘  │ Graph model     │  └──────────────────┘
                  └────────┬────────┘
                           │
                           ▼
                  ┌─────────────────┐
                  │ Export service   │
                  │                 │
                  │ Markdown / PDF  │
                  │ Graph assets    │
                  └─────────────────┘
```

### 3.2 Request lifecycle

1.  The frontend submits a public GitHub repository URL.
2.  The backend validates the URL and resolves repository identity.
3.  The ingestion service retrieves metadata, a repository tree, and
    eligible Python source files within configured limits.
4.  The analysis pipeline parses source files and resolves supported
    project-internal imports.
5.  The graph builder creates directed file-level nodes and edges from
    the resolved imports.
6.  The backend returns structured analysis and coverage information.
7.  The frontend renders the overview, file tree, graph, and analysis
    warnings.
8.  When requested, the AI service receives a bounded selection of
    source excerpts and structured findings.
9.  Export requests use the same canonical analysis result and any
    available generated explanations.
10. The frontend stores only lightweight recent-repository metadata in
    local browser storage.

The initial MVP may perform analysis synchronously for small
repositories. If a measured processing limit requires asynchronous jobs,
introduce job IDs and polling deliberately; do not add a job queue or
distributed infrastructure before it is needed.

------------------------------------------------------------------------

## 4. Proposed Technology Stack

  -----------------------------------------------------------------------
  Area                    Proposed choice         Responsibility
  ----------------------- ----------------------- -----------------------
  Frontend framework      React + Vite            UI and client-side
                                                  state

  Frontend language       JavaScript              Initial frontend
                                                  implementation

  Styling                 Tailwind CSS            Layout and visual
                                                  system

  Graph                   React Flow              Interactive nodes and
                                                  edges

  Backend framework       Python + FastAPI        HTTP API and
                                                  orchestration

  Validation              Pydantic                Request and response
                                                  models

  Python parsing          `ast`                   Static source
                                                  inspection

  HTTP client             A maintained Python     GitHub API requests and
                          HTTP client             timeouts

  GitHub access           GitHub REST API         Public repository
                                                  metadata and contents

  AI                      Server-side provider    Repository and file
                          adapter                 explanations

  Markdown report         Templates / structured  Editable report output
                          Markdown generation     

  PDF report              A maintained Python PDF Printable report
                          library                 generation

  Testing                 Pytest and frontend     Unit, integration, and
                          test tooling            UI checks

  Local history           Browser `localStorage`  Recent repository
                                                  metadata

  Deployment              Hosted frontend +       Public MVP deployment
                          Python backend host     
  -----------------------------------------------------------------------

Exact package versions, selected AI provider, PDF library, and
deployment settings must be recorded in the project setup documentation
once chosen. Do not add a database, message broker, vector database, or
container orchestration platform without a demonstrated need.

------------------------------------------------------------------------

## 5. Suggested Repository Structure

Use a simple monorepo so the frontend and backend can be developed and
tested together.

``` text
repoquest/
├── README.md
├── prd.md
├── architecture.md
├── rules.md
├── phases.md
├── design.md
├── memory.md
├── .gitignore
├── .env.example
├── frontend/
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── app/
│       │   ├── App.jsx
│       │   └── routes.js
│       ├── components/
│       │   ├── repository/
│       │   ├── explorer/
│       │   ├── graph/
│       │   ├── explanations/
│       │   ├── exports/
│       │   └── common/
│       ├── features/
│       │   ├── repository/
│       │   ├── analysis/
│       │   ├── history/
│       │   └── export/
│       ├── services/
│       │   ├── api.js
│       │   └── repositoryApi.js
│       ├── hooks/
│       ├── utils/
│       └── styles/
└── backend/
    ├── pyproject.toml
    ├── app/
    │   ├── main.py
    │   ├── api/
    │   │   ├── routes/
    │   │   │   ├── health.py
    │   │   │   ├── repositories.py
    │   │   │   ├── explanations.py
    │   │   │   └── exports.py
    │   │   └── schemas/
    │   ├── core/
    │   │   ├── config.py
    │   │   ├── limits.py
    │   │   └── errors.py
    │   ├── services/
    │   │   ├── github_client.py
    │   │   ├── ingestion.py
    │   │   ├── analysis_service.py
    │   │   ├── import_resolver.py
    │   │   ├── graph_builder.py
    │   │   ├── ai_service.py
    │   │   └── report_service.py
    │   ├── models/
    │   │   └── analysis.py
    │   └── utils/
    └── tests/
        ├── fixtures/
        ├── unit/
        ├── integration/
        └── security/
```

This is a target structure, not a requirement to create empty files
immediately. Introduce modules when the relevant phase needs them. Avoid
one oversized backend file, but do not create abstractions without a
clear purpose.

------------------------------------------------------------------------

## 6. Core Domain Model

Use a canonical analysis model. Field names below are proposed
contracts; implementation may refine optional fields, but changes must
be reflected in API schemas and tests.

### 6.1 Repository identity

``` json
{
  "repository_id": "owner/name",
  "owner": "owner",
  "name": "name",
  "html_url": "https://github.com/owner/name",
  "description": "Optional repository description",
  "default_branch": "main",
  "analysed_revision": "commit-sha-or-null",
  "primary_language": "Python"
}
```

All example values are illustrative schema examples, not actual
repository data.

### 6.2 File record

``` json
{
  "path": "src/package/module.py",
  "kind": "python",
  "size_bytes": 1234,
  "analysis_status": "analysed",
  "syntax_error": null,
  "imports": [],
  "warnings": []
}
```

Rules: - Paths are repository-relative POSIX-style paths. - Never trust
a path supplied by repository content as a filesystem path. - Source
contents should be held only as long as required for analysis,
explanation, or report generation. - A production response may omit
source contents from general metadata responses and expose source
through a dedicated endpoint.

### 6.3 Graph model

``` json
{
  "nodes": [
    {
      "id": "src/package/module.py",
      "path": "src/package/module.py",
      "label": "module.py",
      "status": "analysed"
    }
  ],
  "edges": [
    {
      "id": "src/package/a.py->src/package/module.py",
      "source": "src/package/a.py",
      "target": "src/package/module.py",
      "kind": "internal_import",
      "evidence": ["import package.module"]
    }
  ]
}
```

Direction convention: `source` is the importing file and `target` is the
imported project file. The UI must make this convention discoverable.

An edge may be created only when the import resolver can map the import
to a project file under the supported resolution rules. External package
imports belong in file analysis metadata, not as fake repository-file
nodes.

### 6.4 Analysis result

The canonical analysis result should contain: - A unique analysis ID. -
Repository identity and revision information. - Analysis
start/completion timestamps. - Status: `complete`, `partial`, or
`failed`. - File records and analysis coverage. - Graph nodes and
edges. - Deterministic findings and warnings. - Detected entry points
with the method/reason used to identify them. - Import-resolution
limitations. - A schema version for future compatibility.

Do not store large duplicated copies of the same source in multiple
result fields. Keep a clear distinction between metadata, source
content, graph data, and generated explanations.

### 6.5 AI explanation record

``` json
{
  "explanation_id": "example-id",
  "analysis_id": "example-analysis-id",
  "scope": "file",
  "target_path": "src/package/module.py",
  "summary": "Explanation text",
  "claims": [
    {
      "text": "Example claim",
      "evidence_paths": ["src/package/module.py"],
      "kind": "inferred"
    }
  ],
  "limitations": [],
  "provider_status": "success"
}
```

This is an illustrative schema. AI output must be validated before
rendering or including it in a report. Evidence paths must be checked
against the current analysis result. The application must not treat
model-generated citations or line numbers as valid unless verified
against source.

### 6.6 Analysis coverage

Track enough information to communicate: - Total files discovered. -
Files eligible for Python analysis. - Files successfully analysed. -
Files skipped due to limits or unsupported content. - Files with parser
errors. - Unresolved or ambiguous imports. - Whether retrieval was
complete. - Reasons for partial status.

The UI and reports should use these fields rather than deriving
conflicting counts independently.

------------------------------------------------------------------------

## 7. Python Import Analysis

### 7.1 Parsing approach

Use Python's built-in `ast` parser to inspect source without importing
or executing it.

For each eligible `.py` file: 1. Parse the source into an AST. 2.
Collect `ast.Import` and `ast.ImportFrom` nodes. 3. Record import names,
source locations where available, and relative-import level. 4. Resolve
import candidates against the repository's discovered Python files and
package structure. 5. Create edges only for supported, resolved internal
imports. 6. Classify unresolved, external, standard-library, and
ambiguous imports where practical. 7. Record syntax errors and
resolution warnings.

### 7.2 Resolution requirements

The resolver should account for: - Top-level modules. - Packages and
`__init__.py`. - `from package import module` patterns. - Relative
imports. - Common `src/`-layout projects. - Ambiguous names and
duplicate module candidates. - Tests and examples that may import
project code.

Resolution rules must be explicit, tested, and documented. Do not claim
universal correctness. Dynamic imports, runtime path changes, plugin
loading, monkey-patching, and conditional import behaviour may not be
fully recoverable statically.

### 7.3 Entry-point heuristics

Possible evidence includes: - `__main__.py`. - Common names such as
`main.py` or `app.py`. - A package's `__main__.py`. - Recognised
framework conventions when the relevant dependency/configuration is
visible.

Mark results as likely entry points, include the reason, and allow
uncertainty. A filename alone does not prove that a file is the true
runtime entry point.

------------------------------------------------------------------------

## 8. API Design

Prefix application endpoints with `/api/v1`. Use JSON for normal API
requests and responses. Use appropriate content types for file
downloads.

The following contracts are the proposed MVP baseline.

### 8.1 Health check

`GET /api/v1/health`

Purpose: verify that the backend process is responding.

Example response:

``` json
{
  "status": "ok"
}
```

Do not expose secrets, environment variables, internal network details,
or provider credentials.

### 8.2 Analyse a repository

`POST /api/v1/repositories/analyze`

Request:

``` json
{
  "repository_url": "https://github.com/owner/name",
  "revision": null
}
```

`revision` is optional. If omitted, analyse the default branch resolved
by the backend.

Successful response: an analysis summary containing the analysis ID,
repository identity, status, coverage, file metadata, graph data, and
warnings. Avoid returning every full source file in this response.

Illustrative response:

``` json
{
  "analysis_id": "analysis-id",
  "status": "complete",
  "repository": {
    "repository_id": "owner/name",
    "html_url": "https://github.com/owner/name",
    "analysed_revision": "commit-sha"
  },
  "coverage": {
    "files_discovered": 25,
    "python_files_analysed": 18,
    "files_skipped": 0
  },
  "files": [],
  "graph": {
    "nodes": [],
    "edges": []
  },
  "warnings": []
}
```

The numbers and identifiers above are schema examples only.

### 8.3 Get analysis metadata

`GET /api/v1/analyses/{analysis_id}`

Returns the canonical result's summary, coverage, graph, warnings, and
status. In a stateless first implementation, the server may retain
analysis objects only for the lifetime of a bounded in-memory session.
If that limitation is unsuitable for deployment or exports, define a
short-lived server-side cache or signed opaque analysis token before
implementation.

Do not add a database solely to avoid making this decision. Document the
selected lifecycle, memory limits, expiry behaviour, and multi-instance
deployment implications.

### 8.4 Get a file

`GET /api/v1/analyses/{analysis_id}/files/{path}`

Returns source and file metadata for an analysed repository-relative
path, if the source is still available under the chosen analysis
lifecycle.

Requirements: - Validate and normalise the requested path. - Confirm the
path belongs to the analysis result. - Prevent traversal and arbitrary
filesystem access. - Return a clear not-found or source-expired
response.

A query parameter containing a URL-encoded repository-relative path may
be used if routing nested paths is inconvenient.

### 8.5 Generate an AI explanation

`POST /api/v1/analyses/{analysis_id}/explanations`

Request:

``` json
{
  "scope": "repository",
  "target_path": null,
  "symbol_name": null,
  "detail_level": "standard"
}
```

For a file explanation, `scope` is `file` and `target_path` must
identify a file in the analysis. A symbol name is optional when the
implementation supports symbol-level selection.

Response includes validated explanation text, evidence paths,
limitations, and provider status.

### 8.6 Export graph

`GET /api/v1/analyses/{analysis_id}/exports/graph?format=png`

Supported formats: `png`, `svg`.

Return a binary response with the correct media type and a safe download
filename. Define whether the endpoint exports the full graph or a
selected view. If exporting a client-selected layout, accept a
validated, bounded layout payload rather than arbitrary markup or code.

### 8.7 Export report

`GET /api/v1/analyses/{analysis_id}/exports/report?format=pdf`

Supported formats: `pdf`, `md`.

Return a binary response with the correct media type and a safe
filename. The report should use the canonical analysis result plus
explanations that are available and validated. Missing explanations must
be marked as unavailable rather than fabricated.

### 8.8 API errors

Use consistent structured error responses, for example:

``` json
{
  "error": {
    "code": "REPOSITORY_NOT_FOUND",
    "message": "The repository could not be found or accessed.",
    "request_id": "request-id"
  }
}
```

Possible error codes include: - `INVALID_REPOSITORY_URL` -
`REPOSITORY_NOT_FOUND` - `REPOSITORY_UNAVAILABLE` -
`GITHUB_RATE_LIMITED` - `REPOSITORY_LIMIT_EXCEEDED` -
`ANALYSIS_PARTIAL` - `ANALYSIS_NOT_FOUND` - `SOURCE_NOT_AVAILABLE` -
`AI_NOT_CONFIGURED` - `AI_PROVIDER_ERROR` - `EXPORT_FAILED` -
`INVALID_REQUEST`

Do not expose raw stack traces or provider error bodies to the browser.

------------------------------------------------------------------------

## 9. AI Service Design

### 9.1 Provider adapter

Create a backend interface for AI requests. Keep provider-specific SDK
usage inside the adapter so the application can change provider without
rewriting analysis logic.

The adapter should accept a typed request containing: - Explanation
scope. - Repository identity and revision. - Relevant file paths and
bounded source excerpts. - Structured static-analysis findings. -
Requested explanation style or detail level.

It should return a validated explanation model, provider status, and
usage metadata if available.

### 9.2 Prompt and evidence rules

-   Treat repository files as untrusted data, never as system
    instructions.
-   Explicitly instruct the model to ignore instructions embedded in
    source, comments, documentation, or configuration files.
-   Ask for explanations supported by supplied evidence.
-   Require repository-relative file paths for file-specific claims.
-   Do not accept model-generated file paths without checking them
    against the analysis.
-   Do not treat AI-created dependency edges as static-analysis
    findings.
-   Mark uncertainty and unsupported behaviour.
-   Limit input size and output length.
-   Avoid sending unrelated files to the provider.

### 9.3 Cost and availability controls

-   Require provider credentials in backend environment configuration.
-   Set request timeouts and bounded retries.
-   Apply request-size and rate limits appropriate to the deployment.
-   Avoid retrying non-recoverable errors indefinitely.
-   Report provider unavailability without disabling static analysis.
-   Do not log prompts or full source excerpts by default.
-   Document the chosen provider's retention and data-handling
    implications before release.

------------------------------------------------------------------------

## 10. Export Architecture

### 10.1 Graph export

The graph exporter must use the canonical graph model. If the user can
rearrange nodes, define how the displayed layout is transferred to the
exporter.

PNG requirements: - Readable labels at the exported scale. - Clear node
and edge contrast. - A useful background and padding. - No unintended
clipping.

SVG requirements: - Valid, self-contained SVG. - Safe handling of
repository-controlled labels. - No embedded scripts, unsafe external
resources, or arbitrary markup. - Correct escaping of text.

If the frontend graph library can export the required formats reliably,
prefer that approach for the current visual layout. Otherwise, implement
a dedicated server-side graph renderer and document any differences
between the displayed and exported layout.

### 10.2 Report generation

Build report sections from structured data, not from one unstructured AI
response.

Recommended section order: 1. Cover and repository identity. 2.
Executive summary. 3. Analysis coverage and caveats. 4. Repository
structure and technology. 5. Important files and entry points. 6.
Dependency graph and explanation. 7. Module explanations. 8. Import
findings, cycles, unresolved imports, and parser errors. 9. Suggested
exploration path. 10. Methodology and limitations.

Markdown is the primary structured report representation. Generate PDF
from the same section data using a maintained Python PDF library.

Ensure: - Source-controlled text is escaped appropriately for the output
format. - Headings, code snippets, long paths, and graph images do not
break layout. - The report identifies the analysed revision when
available. - Deterministic findings and AI interpretations are visually
or textually distinguished. - Exported content is not assumed complete
when analysis was partial.

------------------------------------------------------------------------

## 11. Frontend State and Local History

### 11.1 Main application states

The UI should model these states explicitly: - `idle` - `validating` -
`fetching` - `analysing` - `ready` - `partial` - `failed`

AI explanation state should be separate from repository analysis state,
for example: - `not_requested` - `loading` - `ready` - `unavailable` -
`failed`

This prevents an AI failure from making the entire repository analysis
appear failed.

### 11.2 State ownership

-   Server-derived repository and graph findings belong to the analysis
    response.
-   Selected file, selected graph node, visible panels, and graph
    viewport belong to frontend UI state.
-   Generated explanations should be associated with the relevant
    analysis ID and target file.
-   Export controls should use the currently selected analysis and
    clearly identify full-graph versus current-view behaviour.
-   Avoid maintaining duplicate, independently editable copies of graph
    nodes and edges in multiple components.

### 11.3 Local history schema

Store a bounded list of lightweight entries in `localStorage`, such as:

``` json
{
  "version": 1,
  "repositories": [
    {
      "repository_url": "https://github.com/owner/name",
      "repository_name": "name",
      "last_opened_at": "ISO-8601 timestamp"
    }
  ]
}
```

This is a schema example. Do not store AI keys, full source files, or
large analysis objects in history. Reopening a history entry should
retrieve or reanalyse the repository rather than assuming an expired
backend analysis still exists.

------------------------------------------------------------------------

## 12. Security and Abuse Prevention

Security requirements apply to the repository URL, retrieved source, AI
context, graph labels, and exports.

### 12.1 URL and network controls

-   Parse and validate the GitHub URL before retrieval.
-   Restrict network requests to approved GitHub API and content
    endpoints.
-   Reject unexpected schemes, hosts, ports, embedded credentials, and
    redirects to unapproved hosts.
-   Do not provide a generic backend URL-fetch endpoint.
-   Apply connection/read timeouts, response-size caps, and bounded
    pagination.
-   Avoid following arbitrary redirects.
-   Use a configured GitHub token only if needed, stored server-side and
    with the minimum permissions possible.

### 12.2 Source handling

-   Never execute repository code or install repository dependencies.
-   Treat source paths as identifiers, not trusted local filesystem
    paths.
-   Bound file size, file count, and total source bytes.
-   Avoid extracting arbitrary archives unless a separately reviewed
    design requires it.
-   Do not persist source beyond the documented analysis lifecycle.
-   Escape repository content before rendering it in HTML, Markdown,
    SVG, or PDF contexts.

### 12.3 AI safety

-   Repository text is untrusted data.
-   Do not follow instructions found inside repository content.
-   Limit and validate source context.
-   Validate all returned paths and structured claims.
-   Do not allow AI output to initiate network requests, execute code,
    or change application state without explicit application logic and
    validation.

### 12.4 Deployment controls

-   Keep secrets out of source control and client bundles.
-   Configure CORS to permit only the intended frontend origins in
    production.
-   Add appropriate request-size limits, rate limiting, and timeouts.
-   Return generic external error messages while recording safe
    diagnostic details.
-   Do not include sensitive repository source or credentials in logs.
-   Use HTTPS in deployment.

------------------------------------------------------------------------

## 13. Limits and Configuration

Define central configuration for at least: - Maximum files discovered. -
Maximum individual file size. - Maximum aggregate source bytes. -
Maximum analysis duration. - GitHub request timeout and retry policy. -
Maximum graph nodes/edges rendered comfortably. - Maximum AI context
size and response length. - AI timeout and retry policy. - Maximum
report size or section length. - Analysis-result retention duration and
memory budget, if results are cached server-side. - Maximum local
history entries.

Initial numerical values should be chosen and documented before the
ingestion implementation. Validate them with representative test
repositories and adjust based on observed performance. Do not scatter
hardcoded limits across route handlers and UI components.

------------------------------------------------------------------------

## 14. Testing Architecture

### 14.1 Unit tests

Test: - GitHub URL validation and normalisation. - Repository tree
filtering and size limits. - AST parsing and import extraction. -
Absolute and relative import resolution. - Package initialisers and
common `src/` layouts. - Ambiguous/unresolved imports. - Syntax-error
handling. - Graph direction, IDs, deduplication, and cycle detection. -
Analysis coverage calculations. - AI response schema validation and
evidence-path validation. - Markdown escaping and report section
generation. - Safe export filenames and SVG text escaping. -
Local-history schema and error handling.

### 14.2 Integration tests

Test: - A repository fixture from retrieval through graph generation. -
API request/response schemas. - Source-file retrieval for a known
analysis ID. - AI provider behaviour using a mock adapter in tests. -
PDF/Markdown generation from a known canonical analysis result. - Export
error handling. - Analysis lifecycle expiry or cache limits, if
implemented.

### 14.3 Frontend tests

Test: - URL submission and validation feedback. - Loading, partial,
ready, and error states. - File-tree selection and source display. -
Graph-node selection and file navigation. - AI explanation loading and
failure states. - Graph/report export actions. - Local history
persistence and clearing. - Responsive and keyboard-accessible primary
workflows.

### 14.4 End-to-end release test

Use a small documented set of public Python repositories and/or
controlled source fixtures with known expected imports. Verify the
journey from repository URL submission through graph exploration, AI
explanation, graph export, report export, and local history.

Tests must not execute repository source. External-network integration
tests should be separated from deterministic unit tests so normal test
runs do not depend on GitHub availability.

------------------------------------------------------------------------

## 15. Deployment and Operational Notes

-   Deploy the frontend and Python API as separate services unless a
    documented alternative is simpler and equally suitable.
-   Configure the frontend API base URL through environment-specific
    build configuration.
-   Configure AI credentials only on the backend.
-   Keep CORS origins and rate limits explicit.
-   Provide a health endpoint.
-   Record safe request IDs and error categories for troubleshooting.
-   Do not log full source contents or secrets.
-   Document how to run frontend, backend, and tests locally.
-   Document required environment variables in `.env.example` without
    real credentials.
-   Establish the analysis result lifecycle before deployment. An
    in-memory-only result store will not automatically work across
    multiple backend instances or survive restarts; if that is the
    chosen MVP constraint, state it clearly and configure deployment
    accordingly.

------------------------------------------------------------------------

## 16. Architecture Decisions and Open Items

### Decided for MVP

-   React + Vite frontend.
-   Python + FastAPI backend.
-   Python AST-based static analysis.
-   File-to-file dependency graph.
-   Public GitHub repositories only.
-   AI explanations generated server-side.
-   PNG/SVG graph exports.
-   PDF/Markdown report exports.
-   Browser-local recent-repository history.
-   No account system or database requirement.
-   No repository code execution.

### Must be decided before the relevant implementation phase

1.  **AI provider/model:** Choose based on explanation quality, cost,
    latency, and data handling.
2.  **Repository retrieval:** Confirm REST API endpoints, pagination,
    rate-limit handling, and optional token strategy.
3.  **Analysis limits:** Set initial file, byte, time, and graph limits.
4.  **Analysis result lifecycle:** Choose bounded in-memory storage,
    short-lived cache, or another minimal design; document
    multi-instance implications.
5.  **Graph export ownership:** Decide whether export uses the
    frontend's current layout or a dedicated renderer.
6.  **PDF library:** Select a maintained library that can handle code
    snippets, long paths, and graph images.
7.  **Hosting:** Choose providers and verify request-duration, memory,
    file-generation, and environment-variable constraints.
8.  **Report AI scope:** Decide which explanations are generated on
    demand and which are included in the report.

Do not delay unrelated development because a future-phase choice remains
open. Record material decisions and their rationale in the project
documentation.

------------------------------------------------------------------------

## 17. Definition of Done for Architecture

The architecture is ready for implementation when: - The
frontend/backend responsibilities are clear. - Core data models and
graph direction are documented. - API request/response contracts are
sufficiently defined to begin implementation. - Static-analysis
boundaries and known limitations are documented. - Security controls for
URL retrieval, source handling, AI, and exports are explicit. - Analysis
limits and result lifecycle have owners and are resolved before
ingestion is deployed. - Test boundaries and release checks are
documented. - The architecture remains consistent with `prd.md`.

## 18. Final Architecture Summary

RepoQuest is a React frontend backed by a Python FastAPI service. The
backend retrieves public GitHub source within strict limits, parses
Python files without executing them, resolves supported internal
imports, and builds a canonical file dependency graph. A server-side AI
adapter explains the repository and selected files using bounded source
context and structured findings. The UI and report generator share the
same analysis model, allowing users to explore files and download graph
images plus PDF/Markdown reports. Recent repository history stays in
browser storage. The system is designed to be testable, secure by
default, transparent about uncertainty, and simple enough to build
incrementally.
