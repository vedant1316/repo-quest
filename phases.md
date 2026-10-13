# RepoQuest --- Development Phases

**Document status:** Implementation roadmap\
**Product version:** 1.0 MVP\
**Last updated:** 11 October 2026\
**Depends on:** `prd.md`, `architecture.md`, `rules.md`, `design.md`

------------------------------------------------------------------------

## 1. Purpose

This document defines the implementation order for RepoQuest, including
deliverables, dependencies, validation steps, and phase exit criteria.
It is the roadmap for Antigravity and the developer.

The roadmap is organised around **working, verifiable checkpoints**, not
just files created or tasks marked complete. A phase is complete only
when its exit criteria have been tested and the result has been recorded
in `memory.md`.

## 2. Delivery Principles

1.  Implement only the current phase unless a dependency requires a
    small, documented change.
2.  Prefer an end-to-end working slice over building many disconnected
    components.
3.  Do not build later-phase features early.
4.  Use mock fixtures only for UI development and tests; never present
    mock results as real repository analysis.
5.  Keep the application runnable at each reasonable checkpoint.
6.  Run relevant tests before claiming completion.
7.  Explain important code and design decisions so the developer learns
    the implementation.
8.  Update `memory.md` after each verified checkpoint.
9.  If a requirement conflicts with `prd.md` or `architecture.md`, stop
    and ask for a decision rather than silently changing scope.
10. Do not claim a phase is complete based only on generated code or a
    successful build.

------------------------------------------------------------------------

## 3. Roadmap Overview

The planning baseline is approximately eight weeks at around one hour
per day. This is an estimate, not a deadline guarantee; integration,
learning, and debugging may take longer.

  -----------------------------------------------------------------------
  Phase             Focus             Primary outcome   Dependency
  ----------------- ----------------- ----------------- -----------------
  0                 Specification and Consistent        None
                    setup readiness   documentation,    
                                      setup files, and  
                                      AST fixtures      

  1                 Frontend          Polished          Phase 0
                    foundation        interface shell   
                                      with clear UI     
                                      states            

  2                 GitHub ingestion  Real repository   Phases 0--1
                    and Python        data and tested   
                    analysis          static analysis   

  3                 Interactive       Graph built from  Phase 2
                    dependency graph  verified analysis 
                                      output            

  4                 AI explanations   Grounded          Phase 2;
                                      repository and    integrates with
                                      file explanations Phase 3
                                                        
  5                 Exports and local Downloadable      Phases 2--4
                    history           graph/report and  
                                      recent            
                                      repositories      

  6                 Quality,          Verified          Phases 1--5
                    security, and     end-to-end MVP    
                    deployment                          
  -----------------------------------------------------------------------

The schedule is flexible. The order and exit criteria matter more than
the number of days assigned.

------------------------------------------------------------------------

## 4. Phase 0 --- Specification and Setup Readiness

### Goal

Make the project sufficiently defined that implementation can proceed
without contradictory instructions or major missing decisions.

### Tasks

-   Review `prd.md` and confirm the MVP scope.
-   Review `architecture.md` and confirm frontend/backend
    responsibilities and core data contracts.
-   Review and align `rules.md` and `design.md`.
-   Initialize Git repository.
-   Confirm the initial repository structure and development commands.
-   Decide the initial repository retrieval method and API quota
    approach.
-   Choose the AI provider/model or define a provider adapter and a
    documented placeholder strategy until credentials are available.
-   Choose initial repository/file/source-size/time limits.
-   Decide how analysis results will be retained during the MVP request
    lifecycle.
-   Choose the graph export approach and PDF generation library.
-   Create `.env.example` without real secrets.
-   Create a minimal README with setup instructions.
-   Create `.gitignore` excluding secrets, virtual environments,
    generated files, and local build output.
-   Establish a small test fixture with known Python imports to safely
    validate AST parsing.

### Deliverables

-   Consistent project documentation.
-   Project setup files (`.gitignore`, `.env.example`, `README.md`) and
    Git repository initialization.
-   Documented setup and environment variables.
-   A small known-good Python analysis fixture.
-   Recorded decisions for implementation-blocking questions.

### Exit criteria

-   Documentation files agree on the MVP scope.
-   Git repository is initialized with proper `.gitignore` and
    `.env.example`.
-   No real API keys or secrets are committed.
-   A Python AST test fixture and expected dependency relationships
    exist.
-   `memory.md` records the current state and next action.

### Do not build yet

-   Frontend application shell (deferred to Phase 1).
-   FastAPI backend and API routes (deferred to Phase 2).
-   Full repository analysis.
-   AI explanation workflows.
-   Advanced graph interactions.
-   Accounts, databases, or multi-language support.

------------------------------------------------------------------------

## 5. Phase 1 --- Frontend Foundation

### Goal

Build a polished, responsive application shell and validate the main
user experience before connecting real repository analysis.

### Tasks

-   Initialise React + Vite.
-   Configure Tailwind CSS and the approved design tokens.
-   Implement the landing state with the public GitHub URL input.
-   Implement the main workspace layout:
    -   repository header and overview area;
    -   file explorer panel;
    -   graph canvas;
    -   AI explanation panel;
    -   export action area.
-   Add explicit UI states: idle, validating, loading, ready, partial,
    and failed.
-   Add reusable loading indicators, alerts, empty states, tooltips, and
    confirmation patterns where needed.
-   Implement basic responsive behaviour for narrower screens.
-   Add keyboard focus styles and meaningful labels for primary
    controls.
-   Use a clearly labelled test fixture to develop and test the
    interface.
-   Keep the API client in a separate service module.
-   Add frontend tests for URL form validation and key state
    transitions.

### Deliverables

-   Runnable frontend.
-   Consistent visual system.
-   Main workspace layout.
-   Reusable UI states and components.
-   Frontend test baseline.

### Exit criteria

-   The application launches locally.
-   The URL submission form validates obvious malformed input.
-   The layout adapts to desktop and narrower viewports.
-   Empty, loading, partial, and error states are demonstrable.
-   Test fixture data is visibly identified as development/test data and
    is never presented as live analysis.
-   Relevant frontend tests pass.

### Do not build yet

-   Production repository ingestion.
-   Final dependency analysis.
-   Real AI integration.
-   Private repositories or user accounts.

------------------------------------------------------------------------

## 6. Phase 2 --- GitHub Ingestion and Python Static Analysis

### Goal

Turn a public GitHub URL into a bounded, structured, testable analysis
result.

### Tasks

#### 2A. Backend foundation

-   Initialise Python backend and FastAPI.
-   Add configuration loading and Pydantic request/response models.
-   Implement health endpoint and consistent error responses.
-   Add central configuration for request timeouts and resource limits.
-   Add safe logging and request IDs without logging secrets or full
    source contents.

#### 2B. Repository retrieval

-   Validate supported public GitHub repository URL forms.
-   Restrict network requests to approved GitHub endpoints.
-   Retrieve repository metadata and selected/default revision.
-   Retrieve and paginate the repository tree.
-   Select eligible Python files within file-count, per-file-size,
    aggregate-byte, and time limits.
-   Handle rate limits, missing repositories, network failures, and
    partial retrieval.
-   Avoid following redirects to unapproved hosts.
-   Never execute source code or install dependencies.

#### 2C. Static analysis

-   Parse source using Python `ast`.
-   Extract absolute and relative imports.
-   Resolve supported imports to repository files.
-   Recognise package structure and `__init__.py` where supported.
-   Classify external, standard-library, unresolved, and ambiguous
    imports where practical.
-   Record syntax errors and skipped files.
-   Detect import cycles from the resolved graph.
-   Detect likely entry points using documented heuristics.
-   Build the canonical analysis result and graph model.

#### 2D. Validation and integration

-   Add unit tests for import extraction, resolution, coverage, and
    graph construction.
-   Add fixtures for simple modules, packages, relative imports, `src/`
    layouts, syntax errors, ambiguous imports, and cycles.
-   Connect the frontend URL submission to the backend API.
-   Render real repository metadata and the initial file tree.
-   Display analysis coverage and partial-result warnings.

### Deliverables

-   Working FastAPI backend.
-   Safe public-repository retrieval.
-   Deterministic Python analysis service.
-   Canonical analysis model and API contract.
-   Frontend connected to real analysis responses.

### Exit criteria

-   A supported public Python repository can be analysed end to end.
-   Internal dependency edges are derived from actual imports.
-   Tested import patterns resolve as expected.
-   Syntax errors and unsupported cases are reported clearly.
-   Resource limits are enforced.
-   No repository code is executed.
-   Backend tests pass and the frontend renders the real response.
-   `memory.md` records known limitations and test results.

### Do not build yet

-   Function call graphs.
-   Private repository access.
-   Database persistence.
-   Unbounded whole-repository AI requests.
-   Security auditing claims.

------------------------------------------------------------------------

## 7. Phase 3 --- Interactive Dependency Graph

### Goal

Make the verified static-analysis graph useful for exploration and
navigation.

### Tasks

-   Integrate React Flow or the approved graph library.
-   Convert the canonical graph model into graph-library nodes and
    edges.
-   Implement a readable initial layout.
-   Add zoom, pan, node selection, and navigation to the corresponding
    source file.
-   Define and expose edge direction: importing file → imported project
    file.
-   Visually distinguish node status where useful, without relying only
    on colour.
-   Handle isolated nodes, disconnected groups, empty graphs, and large
    graphs.
-   Keep graph state separate from canonical analysis findings.
-   Display graph coverage or warnings when the analysis is partial.
-   Add graph component tests and a small end-to-end navigation test.

### Deliverables

-   Interactive file-to-file dependency graph.
-   Graph-to-file navigation.
-   Clear edge semantics and graph empty/partial states.

### Exit criteria

-   Every graph node corresponds to a known file in the analysis result.
-   Every edge corresponds to a resolved internal import.
-   Selecting a node opens the correct source file.
-   The graph remains usable for repositories within the supported
    limits.
-   Partial analysis is communicated honestly.
-   Relevant graph tests pass.

### Do not build yet

-   Function-to-function call graph.
-   Advanced graph analytics.
-   Repository comparison.
-   AI-generated edges.

------------------------------------------------------------------------

## 8. Phase 4 --- AI Explanations

### Goal

Add useful AI explanations while keeping static analysis as the source
of truth for repository structure and dependencies.

### Tasks

-   Implement a server-side AI provider adapter.
-   Configure provider credentials through environment variables.
-   Define bounded request and response models.
-   Build repository-overview prompts using repository metadata and
    structured analysis.
-   Build selected-file and, where supported, function/class explanation
    prompts.
-   Include only relevant source excerpts and findings.
-   Require repository-relative file paths for file-specific claims.
-   Validate AI response shape and evidence paths.
-   Label inferences and limitations.
-   Handle missing credentials, provider errors, timeouts, and rate
    limits.
-   Keep static browsing and graph functionality usable if AI is
    unavailable.
-   Add tests using a mock AI adapter; normal unit tests must not
    require live provider credentials.
-   Review representative explanations against the source manually.

### Deliverables

-   Repository overview explanation.
-   Selected-file explanation.
-   Clear AI loading, success, unavailable, and failure states.
-   Documented provider configuration and data-handling behaviour.

### Exit criteria

-   Explanations refer to real files in the current analysis.
-   Unsupported claims and unverified paths are rejected or clearly
    qualified.
-   Source content is treated as untrusted data, not instructions.
-   Provider credentials remain server-side.
-   AI failure does not break static analysis.
-   Mocked tests pass and representative live outputs have been reviewed
    when credentials are available.

### Do not build yet

-   Autonomous agents that modify repositories.
-   Automatic code fixes.
-   Whole-repository context dumps.
-   Persistent vector databases or retrieval infrastructure without
    demonstrated need.

------------------------------------------------------------------------

## 9. Phase 5 --- Exports and Local History

### Goal

Let users take their analysis out of RepoQuest and reopen recently
explored repositories.

### Tasks

#### 5A. Graph export

-   Implement PNG export.
-   Implement SVG export with safe text handling.
-   Define whether exports represent the current graph layout or the
    full graph.
-   Ensure labels, edges, and graph boundaries remain readable.
-   Test files in common viewers and verify graph contents.

#### 5B. Report export

-   Create a structured report model based on the canonical analysis
    result and available validated explanations.
-   Generate Markdown from structured sections.
-   Generate PDF from the same section data.
-   Include repository identity/revision, summary, coverage, folder
    structure, entry points, graph, findings, AI explanations, and
    limitations when available.
-   Clearly separate deterministic findings from AI interpretations.
-   Include skipped files, unresolved imports, syntax errors, and
    partial-analysis warnings.
-   Escape untrusted source-controlled text and use safe filenames.
-   Verify PDF pagination, code blocks, long paths, and graph inclusion.

#### 5C. Local history

-   Implement bounded browser `localStorage` history.
-   Save only lightweight repository metadata and last-opened time.
-   Allow users to reopen entries and clear history.
-   Handle storage being disabled, malformed, or full.
-   Reanalyse or retrieve the repository when reopened; do not assume
    server-side analysis is permanent.

#### 5D. Integration

-   Add visible export actions in the workspace.
-   Ensure exports use the currently selected analysis.
-   Show clear success/failure feedback.
-   Add tests for exports, local history, and error paths.

### Deliverables

-   PNG and SVG graph downloads.
-   PDF and Markdown full-report downloads.
-   Local recent-repository history with clear-history action.

### Exit criteria

-   All four primary export formats open correctly.
-   Graph exports reflect the intended graph view.
-   PDF and Markdown contain consistent core findings.
-   Reports never fabricate missing analysis or explanations.
-   Local history persists across reloads where storage is available and
    can be cleared.
-   Export and history tests pass.

### Do not build yet

-   Cloud-saved history.
-   Shareable hosted reports.
-   Team collaboration.
-   Paid export tiers.

------------------------------------------------------------------------

## 10. Phase 6 --- Quality, Security, and Deployment

### Goal

Verify the complete user journey and prepare a safe, reliable public
MVP.

### Tasks

#### 6A. Functional verification

-   Run the core user journey from URL submission through report
    download.
-   Test representative small, medium, and limit-exceeding repositories.
-   Test repositories with no Python files, syntax errors, unresolved
    imports, and relative imports.
-   Test AI success and failure.
-   Test graph and report exports.
-   Test local history persistence and clearing.
-   Verify that the report identifies the analysed revision where
    available.

#### 6B. Security review

-   Review URL validation and outbound network restrictions.
-   Verify that redirects cannot reach unapproved hosts.
-   Verify repository code is never executed or installed.
-   Check file-count, byte-size, and time limits.
-   Review path handling and output escaping.
-   Confirm AI credentials are not in the frontend bundle or repository.
-   Check CORS, rate limiting, request-size limits, and safe error
    responses.
-   Review logs for accidental source or secret exposure.
-   Verify AI prompts treat repository content as untrusted input.

#### 6C. UX and accessibility

-   Review loading, partial, empty, and error states.
-   Test the main flow on desktop and narrow screens.
-   Check keyboard navigation, focus states, labels, and graph status
    communication.
-   Fix high-impact usability issues.
-   Remove unused development-only code and misleading demo content.

#### 6D. Deployment

-   Configure frontend and backend environments.
-   Set production API base URL and CORS origins.
-   Configure backend AI credentials securely.
-   Confirm analysis-result lifecycle works with the chosen hosting
    topology.
-   Deploy frontend and backend.
-   Verify health endpoint and the production end-to-end journey.
-   Document deployment and known limitations.

### Deliverables

-   Deployed MVP.
-   Test results and documented limitations.
-   Setup and deployment instructions.
-   Final `memory.md` checkpoint with release status.

### Exit criteria

All Version 1.0 acceptance criteria in `prd.md` pass. Any unresolved
critical issue blocks release; lower-priority limitations must be
documented and must not be represented as completed functionality.

------------------------------------------------------------------------

## 11. Suggested Weekly Rhythm

This is a flexible guide for approximately one hour per day, not a
promise that each phase fits exactly.

-   **Week 1:** Phase 0 and Phase 1 foundations.
-   **Weeks 2--3:** Phase 2 repository ingestion and static analysis.
-   **Week 4:** Phase 3 dependency graph.
-   **Week 5:** Phase 4 AI explanations.
-   **Week 6:** Phase 5 graph/report exports and local history.
-   **Weeks 7--8:** Phase 6 integration, testing, polish, and
    deployment.

If analysis or integration takes longer, move the schedule rather than
cutting security, testing, or the core export requirements. A smaller
reliable MVP is preferable to a larger unfinished one.

------------------------------------------------------------------------

## 12. Checkpoint and Handoff Protocol

At the end of each work session or meaningful task, the developer/agent
must record in `memory.md`:

-   Current phase and task.
-   What was implemented.
-   Files created or changed.
-   Commands and tests actually run.
-   Results, including failures.
-   Known bugs and limitations.
-   Decisions made and their rationale.
-   The single recommended next action.

Do not write "complete" if only code generation or a build was
performed. Use accurate states such as `implemented`, `tests passing`,
`partially verified`, or `blocked`.

Before beginning a new phase: 1. Review the relevant PRD requirements.
2. Review the architecture contracts. 3. Check the previous phase's exit
criteria. 4. Run the relevant regression tests. 5. Confirm the current
repository state from `memory.md` and the actual code.

------------------------------------------------------------------------

## 13. Definition of Done for Any Task

A task is done only when all applicable checks are satisfied:

-   Requirements are clear and the implementation stays in scope.
-   Code is readable and follows `rules.md`.
-   Relevant automated tests have been added or updated.
-   Tests and build commands have actually been run.
-   Errors and edge cases are handled appropriately.
-   No secrets or unsafe repository execution have been introduced.
-   The implementation works with adjacent features.
-   The agent explains important code decisions in learner-friendly
    language.
-   `memory.md` is updated with verified results and the next action.

------------------------------------------------------------------------

## 14. Final Roadmap Rule

The order of implementation is:

**Specification → UI foundation → Real Python analysis → Interactive
graph → AI explanations → Exports and local history → Security, testing,
and deployment.**

The MVP is not complete until a user can analyse a real public Python
repository, inspect real file dependencies, receive grounded AI
explanations, download the graph and full report, and revisit the
repository through local history---without an account and without
executing repository code.
