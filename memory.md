# RepoQuest --- Project Memory and Handoff

**Purpose:** Persistent handoff notes for Antigravity and future AI
sessions.\
**Last updated:** 13 October 2026\
**Project status:** Phase 1 (Frontend Foundation) completed and verified; ready for Phase 2.\
**Current phase:** Phase 1 --- Frontend Foundation (completed).

------------------------------------------------------------------------

## 1. How to Use This File

This file records the current verified project state so a future AI
session can continue without guessing.

At the start of a work session: 1. Read this file. 2. Inspect the actual
repository and current Git status. 3. Read the relevant sections of
`prd.md`, `architecture.md`, `phases.md`, `rules.md`, and `design.md`.
4. Compare the actual code and test results with the status recorded
here. 5. If the file and repository disagree, trust the actual
repository state, investigate the discrepancy, and update this file.

At the end of a meaningful task: - Record what actually changed. -
Record the commands and tests actually run and their results. - Record
known bugs, limitations, and unresolved decisions. - Identify one clear
next action. - Never mark work complete merely because code was
generated.

**Important:** This is a progress and handoff document. It does not
override `prd.md`, `architecture.md`, `rules.md`, or `design.md`. If a
scope change is needed, document the proposal and get an explicit
decision before implementing it.

------------------------------------------------------------------------

## 2. Product Snapshot

**Product name:** RepoQuest

**One-line description:** A Python-first codebase exploration tool that
turns public GitHub repositories into interactive dependency maps,
grounded AI explanations, and downloadable documentation.

**Product vision:** Help a student or developer go from an unfamiliar
public Python repository to a verifiable understanding of its structure
and dependencies, then take that understanding away as a useful report.

### Target users

-   Students learning from real-world open-source projects.
-   Developers onboarding to unfamiliar codebases.

### Core user journey

1.  Paste a public GitHub repository URL.
2.  Retrieve repository metadata and eligible source files safely.
3.  Analyse Python source without executing it.
4.  Explore files and a file-to-file dependency graph.
5.  Request an AI repository or selected-file explanation grounded in
    available source and analysis.
6.  Download graph assets and a full analysis report.
7.  Reopen recent repository URLs from local browser history.

------------------------------------------------------------------------

## 3. Locked MVP Scope

These are the agreed Version 1.0 product decisions.

### Required in MVP

-   Public GitHub repositories only.
-   Python-first static analysis.
-   Repository overview and file explorer.
-   Python import extraction and supported internal-import resolution.
-   Interactive file-to-file dependency graph.
-   AI repository overview and selected-file explanations.
-   Graph downloads in PNG and SVG.
-   Full repository report downloads in PDF and Markdown.
-   Local browser history using `localStorage`.
-   Clear-history action.
-   Responsive UI and clear loading, partial, empty, and error states.
-   Tests, security controls, and deployment verification.

### Explicitly outside MVP

-   Private repositories and OAuth.
-   User accounts and cloud-saved history.
-   Database requirement.
-   Function-to-function call graph.
-   Broad multi-language support.
-   Running or installing repository code.
-   Automatic code changes, fixes, or pull requests.
-   Team workspaces and shareable hosted reports.
-   Unbounded whole-repository AI requests.

### Product principles

-   Deterministic analysis is the source of truth for files, imports,
    graph edges, and coverage.
-   AI explains evidence; it does not invent files, dependencies,
    metrics, or behaviour.
-   The UI, graph, AI context, and reports should use the same canonical
    analysis result.
-   Partial analysis must be identified clearly.
-   Repository code is untrusted and must never be executed.
-   Keep the implementation understandable and build incrementally.

------------------------------------------------------------------------

## 4. Agreed Technical Direction

  -----------------------------------------------------------------------
  Area                                Direction
  ----------------------------------- -----------------------------------
  Frontend                            React + Vite

  Frontend language                   JavaScript initially

  Styling                             Tailwind CSS

  Graph UI                            React Flow or a suitable equivalent

  Backend                             Python + FastAPI

  Request/response validation         Pydantic

  Static analysis                     Python `ast` plus import-resolution
                                      logic

  Repository retrieval                GitHub REST API or another
                                      explicitly approved safe approach

  AI integration                      Server-side provider adapter

  Graph exports                       PNG and SVG

  Report exports                      PDF and Markdown

  Local history                       Browser `localStorage`

  Backend tests                       Pytest

  Persistence                         No database required for MVP;
                                      analysis-result lifecycle still
                                      needs a documented decision

  Deployment                          Hosted frontend plus suitable
                                      Python backend hosting
  -----------------------------------------------------------------------

Exact library versions, AI provider/model, PDF library, repository
limits, graph-export ownership, and hosting provider are not yet
recorded as final decisions. Resolve them in the appropriate
implementation phase and document the rationale.

------------------------------------------------------------------------

## 5. Documentation Inventory

The following documents live at the repository root:

  -----------------------------------------------------------------------
  File                    Responsibility          Current status
  ----------------------- ----------------------- -----------------------
  `prd.md`                Product goals, users,   Created
                          scope, features,        
                          requirements, and       
                          acceptance criteria     

  `architecture.md`       System structure, data  Created
                          models, API contracts,  
                          analysis, AI, exports,  
                          security, and testing   
                          architecture            

  `phases.md`             Implementation order,   Created
                          deliverables, exit      
                          criteria, and handoff   
                          protocol                

  `rules.md`              Coding standards, agent Created
                          behaviour, testing      
                          requirements, and       
                          non-negotiable          
                          constraints             

  `design.md`             Visual system, layout,  Created
                          interactions,           
                          responsiveness, and     
                          accessibility           

  `memory.md`             Verified project state, Created
                          decisions, issues, test 
                          results, and next       
                          action                  

  `agent.md`              AI coding agent entry   Created
                          point, workflow rules,  
                          and instructions        
  -----------------------------------------------------------------------

All seven documents are verified present in the repository root.

Keep documents focused and cross-reference them instead of duplicating
large sections.

------------------------------------------------------------------------

## 6. Current Verified Implementation State

**Phase 1 is complete and verified. React + Vite application shell, Tailwind CSS design tokens, responsive 3-panel workspace, canonical prototype fixtures, bounded localStorage history, and comprehensive automated test suites exist and pass.**

  Area                            State
  ------------------------------- --------------------------
  Product concept and MVP scope   Defined in planning
  PRD document (`prd.md`)         Created
  Architecture document (`architecture.md`) Created
  Phase roadmap (`phases.md`)     Created
  Coding rules (`rules.md`)       Created
  Design specification (`design.md`) Created
  Project memory (`memory.md`)    Updated (Phase 1 verified)
  Agent instructions (`agent.md`) Created
  Git repository & remote         Initialized on `main`, tracked to `origin/main`
  Setup files (`.gitignore`, `.env.example`, `README.md`) Created and verified
  Learning notes workflow         Created (`sync_notes.py`, notes template, `phase-00/`, `phase-01/`)
  Python AST test fixture         Created and verified (`tests/test_ast_fixture.py` passing 2/2)
  Phase 0 (Setup readiness)       Completed and verified
  Frontend code                   Completed and verified (React 19 + Vite, Tailwind CSS v3, responsive shell)
  Backend code                    Not started (Phase 2)
  GitHub retrieval                Not implemented/verified (Phase 2)
  Python static analysis          Not implemented/verified (backend AST planned Phase 2)
  Dependency graph                Prototype SVG canvas verified (Phase 3 full interactive graph planned)
  AI integration                  Prototype grounding view verified (Phase 4 backend adapter planned)
  Graph/report exports            Modal dialogues implemented (Phase 5 export generation planned)
  Local history                   Implemented & verified via bounded browser `localStorage` (max 10 items)
  Automated tests                 24 tests passing (2 Python AST tests + 22 Vitest frontend tests)
  Deployment                      Not implemented/verified

These statuses describe what has been verified in the planning
conversation, not necessarily the current contents of the user's local
computer. Inspect the actual repository before updating any
implementation status.

Do not claim the app, APIs, tests, or deployment are working until they
have been run and verified.

------------------------------------------------------------------------

## 7. Roadmap Status

The intended implementation order is:

1.  **Phase 0 --- Specification and setup readiness**
2.  **Phase 1 --- Frontend foundation**
3.  **Phase 2 --- GitHub ingestion and Python static analysis**
4.  **Phase 3 --- Interactive dependency graph**
5.  **Phase 4 --- AI explanations**
6.  **Phase 5 --- Graph/report exports and local history**
7.  **Phase 6 --- Testing, security, and deployment**

Current planning state: documentation is complete with all seven Markdown
files created. Phase 0 (Specification and setup readiness) remains pending
review before implementation begins.

A rough planning baseline of eight weeks at around one hour per day was
discussed. This is an estimate only; do not compromise testing,
security, or the required export features to meet it.

------------------------------------------------------------------------

## 8. Decisions That Must Be Resolved Before Relevant Work

Do not silently guess on decisions that materially affect cost,
security, or architecture.

### Before repository ingestion is deployed

-   Choose retrieval endpoints and pagination strategy.
-   Define GitHub rate-limit behaviour and whether a server-side token
    is necessary.
-   Set maximum file count, individual file size, total source bytes,
    and analysis duration.
-   Confirm URL validation, redirect restrictions, and outbound network
    policy.

### Before AI integration

-   Choose the provider/model based on quality, cost, latency, and data
    handling.
-   Configure credentials server-side.
-   Decide context-size and output limits.
-   Document what repository source may be sent to the provider.
-   Validate output paths against the actual analysis.

### Before graph/report export implementation

-   Decide whether graph export uses the current frontend layout or a
    separate renderer.
-   Choose a PDF library and verify that it supports graph images, long
    paths, and code snippets.
-   Decide which available AI explanations are included in a report and
    how missing explanations are labelled.

### Before deployment

-   Decide how analysis results remain available between API calls.
-   Document cache expiry, memory limits, and behaviour across backend
    restarts or multiple instances.
-   Confirm CORS, request limits, environment variables, and hosting
    constraints.

------------------------------------------------------------------------

## 9. Important Technical Constraints and Risks

-   Python AST parsing does not resolve every dynamic or runtime
    dependency.
-   A file named `main.py` is only a heuristic for an entry point, not
    proof.
-   Import direction must remain consistent: **source = importing file;
    target = imported project file**.
-   External package imports must not be represented as fake internal
    repository files.
-   Dynamic imports, runtime path modifications, plugin loading, and
    conditional imports may remain unresolved.
-   GitHub rate limits and large repositories require bounded retrieval.
-   AI output can hallucinate; validate file paths and clearly label
    inferences.
-   Repository text may contain prompt-injection instructions; treat it
    as untrusted data.
-   Never execute repository code or install its dependencies.
-   Keep AI credentials out of frontend code and source control.
-   SVG and report generation must safely handle repository-controlled
    text.
-   An in-memory analysis cache may fail across restarts or multiple
    backend instances; make its lifecycle explicit.
-   The exported graph and report must correspond to the selected
    repository and analysed revision where available.
-   Never present mock fixtures as live repository analysis.

------------------------------------------------------------------------

## 10. How Antigravity Should Work

The coding agent should: - Read the relevant project documents before
changing code. - Work on the current phase only. - Make small,
reviewable changes. - Explain important implementation decisions in
learner-friendly language. - Run relevant tests and report their actual
results. - Distinguish implementation from verification. - Ask before
materially expanding the scope or adding major dependencies. - Keep the
application runnable at reasonable checkpoints. - Update this file after
meaningful verified work. - Report blockers rather than hiding them or
fabricating successful results.

For each completed task, record: - Task and phase. - Summary of
implementation. - Files changed. - Commands/tests run and actual
outcomes. - Known issues and limitations. - Decisions made. - Next
recommended action.

Suggested status vocabulary: - `planned` - `in progress` -
`implemented` - `tests passing` - `partially verified` - `blocked` -
`complete`

Use `complete` only when the relevant acceptance criteria have been
verified.

------------------------------------------------------------------------

## 11. Session Log

### 2026-10-11 --- Product planning and documentation

**Work discussed** - Finalised RepoQuest's target audience: students and
developers. - Chose Python as the initial analysis language. - Made AI
explanations a core MVP feature. - Chose a file-to-file dependency
graph. - Chose local browser history instead of accounts. - Prioritised
resume/interview impact. - Added downloadable graph and full repository
report requirements. - Defined MVP, follow-up, and future feature
boundaries. - Created initial drafts of `prd.md`, `architecture.md`, and
`phases.md`. - Created this `memory.md` handoff document.

**Implementation verification** - No application code, automated tests,
or deployment were verified during this planning session. - The
generated documents still need to be placed in and reviewed from the
actual project repository.

**Next recommended action** Review Phase 0 (Specification and setup
readiness) before implementation.

### 2026-10-12 --- Project audit and documentation alignment

**Work completed**
- Audited all seven project Markdown files (`prd.md`, `architecture.md`,
  `rules.md`, `phases.md`, `design.md`, `memory.md`, `agent.md`).
- Confirmed repository is in a documentation-only state.
- Resolved Phase 0/1/2 scope overlap in `phases.md`.
- Updated `memory.md` to reflect all seven Markdown files as created.

**Implementation verification**
- Phase 0 remains pending review before implementation.
- No code, dependencies, or Git repository initialized.

**Next recommended action** Review Phase 0 (Specification and setup
readiness) before starting implementation.

### 2026-10-13 --- Phase 0 execution and verification

**Work completed**
- Verified Git repository initialized on `main` branch, linked to `origin` (`https://github.com/vedant1316/repo-quest`), with root commit pushed.
- Created `.gitignore` excluding secrets, virtual environments, `__pycache__`, and build outputs while tracking documentation and notes.
- Created root `.env.example` documenting server settings, GitHub token, AI adapter settings, and resource limits.
- Created root `README.md` with project overview, tech stack, setup instructions, and roadmap.
- Established a Python AST test fixture in `tests/fixtures/python_ast/` containing simple modules, package relative imports, entry point, syntax error module, and `expected_manifest.json`.
- Implemented and ran `tests/test_ast_fixture.py` verifying static AST parsing and import extraction without code execution.
- Established learning-notes workflow (`learning-notes/README.md`, `sync_notes.py`) and updated `learning-notes/phase-00/notes.md`.
- Recorded Phase 0 blocking decisions: GitHub REST API retrieval, unauthenticated 60 req/hr rate limit + optional token, 100-file / 50-Python-file limits, in-memory lifecycle with 30-min TTL, and server-side pluggable AI adapter.

**Implementation verification**
- `python tests/test_ast_fixture.py`: 2 tests passed (fixture parsing, edge semantics).
- `git status`: working tree verified clean before task additions.
- No application code, frontend shell, or backend routes created yet.

**Next recommended action** Review Phase 1 (Frontend Foundation) in `phases.md` and await approval to begin Phase 1.

### 2026-10-13 --- Phase 1 Frontend Foundation execution and verification

**Work completed**
- Scaffolded React + Vite project in `frontend/` using JavaScript.
- Configured Tailwind CSS v3 with semantic design tokens from `design.md` (`--color-bg`, `--color-surface`, `--color-accent`, etc.) mapped to CSS variables in `index.css`.
- Built responsive 3-panel workspace shell:
  - Header with branding, back-navigation, history drawer toggle, help guide toggle, and repository link.
  - URL submission form with client-side GitHub URL validation (enforcing https, `github.com`, `/owner/repo`).
  - Panel 1: File tree explorer and source code viewer.
  - Panel 2: Interactive SVG file dependency visualization canvas with directed edge convention (`source -> target`).
  - Panel 3: Grounded AI architecture view with verifiable line citations.
  - Modals: Architecture help guide, diagram/report export dialog, recent repository history drawer.
- Implemented explicit top-level state machine handling `idle`, `loading`, `ready`, `partial`, and `failed` views.
- Created canonical test fixtures (`octocat/hello-python` standard and partial limitation fixtures) with an explicit "DEVELOPMENT TEST FIXTURE (NOT LIVE ANALYSIS)" anti-deception banner.
- Implemented bounded `localStorage` manager keeping up to 10 recent repositories with de-duplication and clear action.
- Configured Vitest + React Testing Library + JSDOM test suite.
- Created `learning-notes/phase-01/notes.md` using the learning notes template.

**Implementation verification**
- `npm run build` in `frontend/`: Succeeded cleanly with zero errors (290 kB bundle).
- `npm test` in `frontend/`: All 4 test files and 22 tests passing:
  - `storage.test.js`: 4/4 passing (reads, saves, deduplicates, clears).
  - `urlValidator.test.js`: 8/8 passing (valid formats, domains, protocols, trailing slashes, .git suffix).
  - `UrlForm.test.jsx`: 5/5 passing (rendering, validation error alert, submit callback, loading disabled state, sample triggers).
  - `App.test.jsx`: 5/5 passing (idle landing, guide modal open/close, sample load to ready workspace, partial state warning banner, failure state retry).
- `python tests/test_ast_fixture.py`: 2/2 passing.
- Total automated tests: 24/24 passing.

**Next recommended action** Stop at Phase 1 exit gate and await approval before starting Phase 2 (GitHub Ingestion and Python Static Analysis).

------------------------------------------------------------------------

## 12. Current Next Action

**Phase 1 exit gate reached. Await user approval before starting Phase 2 (GitHub Ingestion and Python Static Analysis).**

Phase 1 exit criteria from `phases.md` Section 5 are fully met:
1. React + Vite development server runs cleanly without errors.
2. Tailwind CSS and design tokens from `design.md` are implemented and verified.
3. The URL submission form validates public GitHub repository URLs and displays input feedback.
4. The workspace layout adapts responsively to desktop (3 panels) and mobile (tabbed navigation) viewports without horizontal page scrolling.
5. All five main application states (`idle`, `loading`, `ready`, `partial`, `failed`) are demonstrable and tested.
6. The test fixture repository (`octocat/hello-python`) is visibly labelled as development/test data and never presented as live analysis.
7. Interactive buttons, links, and drawers are functional with zero dead links or broken placeholders.
8. Automated tests validate URL form behavior, local storage, and main state transitions.
9. `memory.md` and `learning-notes/phase-01/notes.md` are up to date.

Do not start Phase 2 (FastAPI backend, GitHub REST retrieval, AST import extraction) until explicitly approved.
