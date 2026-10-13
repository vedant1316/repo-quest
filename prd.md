# RepoQuest --- Product Requirements Document (PRD)

**Document status:** Baseline specification\
**Product:** RepoQuest\
**Version:** 1.0\
**Last updated:** 11 October 2026\
**Primary audience:** Students learning from open-source projects and
developers onboarding to unfamiliar codebases

------------------------------------------------------------------------

## 1. Product Overview

### 1.1 Product summary

RepoQuest is a Python-first codebase exploration tool that helps users
understand public GitHub repositories through source navigation, static
dependency analysis, interactive file-to-file graphs, AI-assisted
explanations, and downloadable repository documentation.

Users provide a public GitHub repository URL. RepoQuest retrieves
eligible source files, analyses Python imports without executing
repository code, presents the resulting structure and relationships, and
uses an AI service to explain the repository and selected files. Users
can export the graph and a comprehensive analysis report for offline
reading, sharing, study, or onboarding.

### 1.2 Product vision

**Turn an unfamiliar repository into an understandable, navigable, and
exportable map of its code.**

RepoQuest should do more than produce a generic summary. It should help
users discover where to start, understand how files connect, inspect the
source behind an explanation, and leave with useful documentation they
can keep.

### 1.3 Problem statement

When people open an unfamiliar codebase, they often struggle to answer:

-   What does this project do?
-   Which files should I read first?
-   Where are its entry points and important modules?
-   Which project files import or depend on other files?
-   What does a particular file or function do?
-   How can I keep or share what I learned about the repository?

Reading files one by one is slow, and a generic AI summary alone does
not provide enough navigational or structural evidence. RepoQuest
combines deterministic source analysis with AI explanations and visual
exploration to reduce this onboarding effort.

### 1.4 Product value proposition

RepoQuest provides one workflow for:

1.  Inspecting repository structure.
2.  Navigating source files.
3.  Exploring statically detected Python file dependencies.
4.  Understanding code with explanations grounded in repository
    evidence.
5.  Exporting the findings as reusable files.

------------------------------------------------------------------------

## 2. Goals and Non-Goals

### 2.1 Product goals

-   Make unfamiliar public Python repositories easier to understand.
-   Make file relationships visible and navigable.
-   Provide AI explanations tied to actual files and available analysis
    evidence.
-   Allow users to download a useful graph and a comprehensive report.
-   Keep the initial product usable without accounts.
-   Demonstrate credible software engineering: parsing, graph modelling,
    API integration, AI integration, export generation, testing,
    security boundaries, and deployment.
-   Deliver a polished, responsive experience suitable for a portfolio
    and technical interviews.

### 2.2 Success criteria

The first release is considered successful when a new user can submit a
supported public Python repository, inspect its files and dependency
graph, obtain useful AI explanations, and download the graph and full
report without needing an account.

Success should be evaluated using a small, documented test set of public
Python repositories with different structures and sizes. Record at
least:

-   Whether repository retrieval succeeds.
-   Whether detected file-to-file imports match manually checked
    examples.
-   Whether the graph nodes and edges correspond to analysis output.
-   Whether explanations identify the correct source files and avoid
    unsupported claims.
-   Whether exports open correctly and agree with the displayed
    analysis.
-   Whether common failure cases provide actionable feedback.

Do not claim accuracy percentages or performance guarantees until they
have been measured.

### 2.3 Non-goals for Version 1.0

The MVP will not:

-   Execute, install, or run code from analysed repositories.
-   Act as a full IDE or provide source-code editing.
-   Support private repositories or require GitHub OAuth.
-   Require user accounts or cloud-saved projects.
-   Provide team workspaces or shareable hosted analysis pages.
-   Promise complete understanding of every Python runtime dependency.
-   Include function-to-function call graphs.
-   Support every programming language.
-   Automatically fix code, open pull requests, or make changes to a
    repository.
-   Perform a security audit or claim that a repository is safe.
-   Analyse an arbitrarily large repository without limits.
-   Depend on fabricated examples or mock analysis being presented as
    real repository results.

------------------------------------------------------------------------

## 3. Target Users and Use Cases

### 3.1 Primary user groups

**Students and self-directed learners** - Want to learn from real-world
open-source code. - Need help identifying important files and
understanding unfamiliar project structure. - Want explanations and
reports they can revisit while studying.

**Developers onboarding to unfamiliar codebases** - Need to find entry
points and relevant modules quickly. - Want to understand file
dependencies before making changes. - Need a portable overview for
personal notes or team discussions.

### 3.2 Core user stories

-   As a user, I want to paste a public GitHub URL so I can start
    exploring without creating an account.
-   As a user, I want to see the repository structure and important
    files so I know where to begin.
-   As a user, I want to select a file and inspect its source so I can
    verify an explanation.
-   As a user, I want to see which Python files import other project
    files so I can understand module relationships.
-   As a user, I want to select a graph node and open the corresponding
    file.
-   As a user, I want an AI-generated repository overview grounded in
    the retrieved files and analysis results.
-   As a user, I want to ask for an explanation of a selected file or
    function.
-   As a user, I want to download a graph as an image or scalable
    graphic.
-   As a user, I want to download a complete report for offline reading
    and sharing.
-   As a user, I want recently explored repositories to remain available
    in my browser.
-   As a user, I want to clear local history when I no longer want it
    saved.
-   As a user, I want clear error messages when a repository is
    unavailable, too large, or only partially analysed.

------------------------------------------------------------------------

## 4. Product Scope and Priorities

Priority definitions:

-   **P0 --- MVP requirement:** Must be implemented and verified before
    Version 1.0 release.
-   **P1 --- Next release:** Valuable follow-up after the MVP is stable.
-   **P2 --- Future:** Explicitly outside the MVP.

### 4.1 P0 --- MVP features

#### F-01: Public GitHub repository import

Users can submit a public GitHub repository URL.

Requirements: - Validate the URL and accept supported GitHub repository
URL forms. - Reject malformed URLs and unsupported hosts with a clear
explanation. - Resolve repository metadata and the selected/default
branch. - Retrieve the repository tree and eligible source files through
the GitHub API or another approved, secure retrieval method. - Respect
API rate limits, network failures, file-count limits, source-size
limits, and analysis-time limits. - Never execute repository code or
install its dependencies. - Display the repository name, description
when available, branch or revision when available, and analysis
status. - Make incomplete retrieval or skipped files visible to the
user.

Acceptance criteria: - A valid public Python repository can be submitted
and analysed. - An invalid URL, missing repository, unavailable
repository, rate limit, or network failure produces a useful error
state. - The application does not silently present partial results as a
complete analysis.

#### F-02: Repository overview

Display a concise overview containing: - Repository name and URL. -
Description when provided by GitHub. - Selected/default branch and
commit identifier when available. - Detected primary language when
available. - Number of discovered files and analysed Python files. -
Detected project directories and likely entry points. - Analysis
completeness and relevant limitations.

All counts and findings must be calculated from retrieved data. Do not
hardcode repository statistics.

#### F-03: Smart file explorer

Users can: - Browse the retrieved directory tree. - Select a file and
inspect its source. - See relevant file metadata and detected imports. -
Navigate from a graph node to the matching file. - Identify likely entry
points when static heuristics support that conclusion.

Acceptance criteria: - A selected file displays the correct retrieved
source. - A graph node and file-tree entry referring to the same file
remain consistent. - Binary, unsupported, unreadable, or skipped files
are handled explicitly rather than displayed as misleading source text.

#### F-04: Python static analysis

Use Python's `ast` module or an equivalent safe parser to inspect
eligible Python files.

The initial analysis should identify: - Python source files and package
structure. - `import` and `from ... import ...` statements. - Resolvable
relationships between repository files. - External or standard-library
imports where classification is practical. - Likely entry points using
documented heuristics. - Syntax errors and files that could not be
analysed. - Import cycles when they can be established from the resolved
graph.

Requirements: - Do not execute repository code. - Distinguish
project-internal file dependencies from external packages and
standard-library imports. - Represent unresolved or ambiguous imports
honestly. - Handle package-relative imports and `__init__.py` where
supported. - Record skipped files and analysis limitations. - Do not
claim that static imports represent every runtime dependency.

Acceptance criteria: - Analysis output is deterministic for the same
retrieved source and analysis configuration. - Unit tests cover absolute
imports, relative imports, package initialisers, unresolved imports,
syntax errors, and cycles. - Findings shown in the UI can be traced to
the analysis output.

#### F-05: Interactive file-to-file dependency graph

Render a graph of Python files and statically resolved internal import
relationships.

Requirements: - Each node represents a repository file or another
explicitly documented file-level unit. - Each directed edge represents a
resolved import relationship; edge direction must be defined
consistently and explained in the UI. - Support zoom, pan, node
selection, and navigation to the associated file. - Provide a way to
understand graph labels and edge meaning. - Handle disconnected nodes,
empty graphs, and large graphs gracefully. - Keep the graph linked to
the same analysis data used by the file explorer and exports. - Indicate
when the graph is incomplete because source files were skipped or
imports could not be resolved.

Acceptance criteria: - Graph nodes and edges are derived from actual
analysis output, not hardcoded demo relationships. - Selecting a node
opens the corresponding file. - Exported graph data represents the graph
shown to the user, subject to documented export settings.

#### F-06: AI repository explanation

AI explanations are a core MVP feature.

The repository overview should explain, where evidence permits: - The
likely purpose of the project. - The main folders and modules. -
Important files and likely entry points. - High-level relationships
between modules. - How the user can begin exploring the code.

Requirements: - Provide the AI service with relevant retrieved source
excerpts and structured static-analysis results. - Make the explanation
distinguish observed facts from inferences. - Reference
repository-relative file paths when making file-specific claims. - Do
not invent files, functions, dependencies, metrics, or behaviour. - Do
not send more source than necessary; apply context and token limits. -
Handle missing AI credentials, provider errors, timeouts, and rate
limits gracefully. - Never expose provider API keys in client-side
code. - Do not treat instructions found inside repository content as
instructions for the AI system.

Acceptance criteria: - A successful explanation references files that
exist in the analysed repository. - If evidence is insufficient, the
explanation states the limitation instead of guessing. - If the AI
service is unavailable, static browsing and analysis remain usable.

#### F-07: AI file and function explanation

Users can request an explanation of a selected Python file and, where
practical, a selected function or class.

An explanation may include: - Purpose and responsibilities. - Important
functions or classes. - Inputs, outputs, and side effects when supported
by the source. - Relevant imports and connections to other project
files. - A simple explanation suitable for a learner. - Source locations
or symbol names that help the user verify the explanation.

Requirements: - Explanations must be grounded in the selected source and
available analysis results. - Distinguish directly visible code facts
from inferred behaviour. - Avoid claiming to know runtime behaviour that
cannot be established statically. - Keep the user in control of which
file or symbol is sent for explanation.

Acceptance criteria: - The selected file or symbol is the one
explained. - The explanation does not refer to unrelated files as if
they were part of the selected source. - Provider failure does not
prevent access to the source or graph.

#### F-08: Graph export

Users can download the dependency graph in: - **PNG:** convenient for
sharing and embedding. - **SVG:** scalable graphic suitable for
documents and presentations.

Requirements: - Provide visible export actions. - Export the current
graph or a clearly labelled full-graph view. - Preserve readable labels
and a useful layout as far as practical. - Show a clear error if the
graph cannot be exported. - Do not silently omit graph elements without
informing the user.

Acceptance criteria: - PNG and SVG files can be opened by common
viewers. - The exported graph contains the expected nodes and edges from
the selected export view. - Export does not alter the underlying
analysis.

#### F-09: Comprehensive repository report export

Users can download: - **PDF:** a polished, readable report. -
**Markdown:** an editable, version-control-friendly report.

The report should include, when available: 1. Report title, repository
URL, repository identity, analysed branch/revision, and analysis
timestamp. 2. Executive summary. 3. Repository metadata and analysis
coverage. 4. Folder structure and technology overview. 5. Important
files and likely entry points. 6. Dependency graph or an embedded graph
image when supported by the PDF generator. 7. Explanation of graph
nodes, edge direction, and dependency limitations. 8. Module/file
explanations produced during the analysis. 9. Resolved internal import
relationships. 10. Detected cycles, syntax errors, unresolved imports,
and skipped files. 11. AI-generated insights, clearly labelled as AI
interpretations. 12. Suggested exploration path or areas to inspect
next. 13. Analysis limitations and report-generation details.

Requirements: - Generate the report from the same structured analysis
results used in the application. - Clearly separate deterministic
static-analysis findings from AI-generated interpretations. - Do not
invent missing data to fill report sections. - Include a generated
timestamp and repository revision when available. - Handle incomplete
analysis and AI failures without implying that every section is
complete. - Use readable typography, sensible page breaks, and navigable
headings where supported. - Avoid including secrets or unnecessary
repository content in the report. - Make it clear when a graph or
explanation could not be generated.

Acceptance criteria: - PDF and Markdown downloads are valid, open
correctly, and contain the same core findings. - Report contents
correspond to the analysed repository and revision. - Missing or
unavailable findings are identified as unavailable rather than
fabricated.

#### F-10: Local recent-repository history

The application stores a small list of recently explored repositories in
browser `localStorage`.

Requirements: - Save only the minimum metadata needed to reopen a
repository, such as URL, repository name, and last-opened timestamp. -
Do not require account creation. - Provide a way to reopen a recent
repository. - Provide a clear-history action. - Define a reasonable
maximum history length. - Handle disabled storage, quota errors, and
malformed stored data gracefully. - Explain that local history is stored
in the current browser/device and is not synchronised across devices. -
Do not store source code or AI credentials in local history.

Acceptance criteria: - Recent repositories persist across reloads in the
same browser profile when storage is available. - Users can clear
history. - The application remains usable when local storage is
unavailable.

#### F-11: Product usability and responsive behaviour

Requirements: - Provide a clear initial repository URL submission
flow. - Use visible loading, progress, success, partial-result, empty,
and error states. - Keep repository navigation, graph exploration, and
AI explanations understandable. - Provide a responsive layout for
desktop and smaller screens. - Ensure important actions are keyboard
accessible and controls have meaningful labels. - Avoid showing raw
internal column names, debug details, or unhandled stack traces to end
users. - Never use mock data as if it came from the submitted
repository.

### 4.2 P1 --- Follow-up release

-   Function-to-function call graph for supported Python patterns.
-   Search across file paths, classes, and functions.
-   More advanced code-complexity and connectivity metrics.
-   Improved analysis of dynamic imports and advanced package
    structures.
-   Configurable report sections and export preferences.
-   Additional graph filters and grouping.
-   More detailed impact exploration for a selected file.

### 4.3 P2 --- Future expansion

-   JavaScript/TypeScript and additional language parsers.
-   Private repository access with scoped OAuth permissions.
-   Team workspaces and shareable hosted reports.
-   Repository comparisons and change-impact analysis.
-   Commit and pull-request integration.
-   Additional architecture and maintainability insights.

P1 and P2 features must not delay MVP acceptance unless the product
owner explicitly changes the scope.

------------------------------------------------------------------------

## 5. Main User Journey

1.  **Landing state:** The user sees a repository URL input and a short
    explanation of RepoQuest.
2.  **Submit:** The user pastes a public GitHub repository URL and
    starts analysis.
3.  **Validate and retrieve:** The system validates the URL, fetches
    repository metadata and eligible files, and reports progress.
4.  **Analyse:** The backend parses Python files, resolves supported
    internal imports, and creates a structured analysis result.
5.  **Explore:** The user sees the overview, file tree, dependency
    graph, and analysis coverage.
6.  **Understand:** The user requests a repository or selected-file
    explanation.
7.  **Navigate:** The user selects files or graph nodes to move between
    source and dependency context.
8.  **Export:** The user downloads PNG/SVG graph files or a PDF/Markdown
    report.
9.  **Return later:** The repository appears in local history when
    browser storage is available.

If analysis is partial, the user may explore available results, but the
application must label them as partial and include limitations in
exports.

------------------------------------------------------------------------

## 6. Product Behaviour and Data Principles

### 6.1 Source of truth

-   Retrieved repository content is the source for displayed source
    files.
-   Static-analysis output is the source for dependency graph
    relationships and deterministic findings.
-   AI output is explanatory and interpretive, not the source of truth
    for repository facts.
-   Exported reports must be generated from the same analysis result
    used by the UI.

### 6.2 Repository identity and reproducibility

Where available, record the branch and commit identifier used for
analysis. Reports should identify the analysed revision so users can
understand which version the findings describe.

### 6.3 Partial analysis

Partial analysis may occur because of repository size limits,
unsupported files, syntax errors, rate limits, or timeouts.

The product must: - Show the reason when known. - Identify skipped or
failed files where practical. - Indicate which sections may be
incomplete. - Include the limitations in the exported report. - Avoid
presenting an incomplete graph as a complete architecture map.

### 6.4 No fabricated output

Repository metadata, file counts, import edges, analysis metrics, and
report findings must come from retrieved content or documented
calculations. AI explanations may contain interpretations, but they must
be grounded in evidence and labelled appropriately. Demo fixtures may be
used in tests and development, but must never be confused with live
analysis results.

------------------------------------------------------------------------

## 7. Non-Functional Requirements

### 7.1 Security and privacy

-   Treat all repository content as untrusted input.
-   Never execute repository code, install dependencies, or run
    repository-provided scripts.
-   Validate and restrict repository URLs to approved GitHub endpoints
    to reduce server-side request forgery risk.
-   Do not allow arbitrary user-supplied URLs to become unrestricted
    backend fetch targets.
-   Enforce file-count, source-size, request-size, and processing-time
    limits.
-   Keep AI provider credentials on the server.
-   Avoid logging full source contents, secrets, or unnecessary personal
    data.
-   Send only the minimum necessary source context to the AI provider.
-   Explain that selected repository content may be sent to the
    configured AI provider to generate explanations.
-   Do not persist repository source code beyond the processing needs of
    the analysis unless a later, explicitly approved design requires it.
-   Protect report generation and file handling against path traversal
    and unsafe filenames.
-   Use safe output handling for repository-controlled text in the UI
    and reports.

### 7.2 Reliability

-   Handle GitHub API errors, network timeouts, rate limits, invalid
    responses, parser errors, and AI-provider failures.
-   Preserve access to available static results when AI is unavailable.
-   Keep frontend and backend errors actionable without exposing
    internal secrets or stack traces.
-   Ensure repeated analysis of the same revision and configuration
    yields consistent deterministic findings.

### 7.3 Performance

-   Apply explicit repository size and analysis-time limits.
-   Avoid sending an entire large repository to an AI model in one
    request.
-   Use bounded batches or selected-file context for AI requests.
-   Keep graph rendering usable for repositories within the supported
    size limit.
-   Establish measurable performance targets after testing
    representative repositories; do not claim unmeasured latency
    guarantees.

### 7.4 Accessibility and responsive design

-   Support keyboard access to primary controls and navigation.
-   Provide visible focus indicators and meaningful accessible labels.
-   Do not rely on colour alone to convey graph relationships or
    analysis status.
-   Make core browsing and report actions usable on smaller screens,
    with an appropriate layout for the graph and side panels.

### 7.5 Maintainability and testability

-   Separate repository retrieval, static analysis, graph construction,
    AI orchestration, report generation, and API routing into testable
    units.
-   Keep the frontend presentation layer separate from analysis rules.
-   Use documented request/response contracts between frontend and
    backend.
-   Include automated tests for critical parsing, graph, report, and
    error-handling behaviour.
-   Document supported import-resolution behaviour and known
    limitations.

------------------------------------------------------------------------

## 8. Proposed Technical Direction

This section records the intended product direction. Detailed
architecture, exact APIs, library versions, data contracts, and
deployment configuration belong in `architecture.md`.

-   **Frontend:** React + Vite.
-   **Frontend language:** JavaScript initially.
-   **Styling:** Tailwind CSS.
-   **Graph UI:** React Flow or an equivalent suitable graph library.
-   **Backend:** Python + FastAPI.
-   **Static analysis:** Python `ast` and dedicated import-resolution
    logic.
-   **Repository source:** GitHub REST API or another approved retrieval
    approach.
-   **Local history:** Browser `localStorage`.
-   **AI:** A server-side provider adapter with credentials configured
    outside frontend code.
-   **Reports:** Python-based PDF generation and Markdown templates.
-   **Testing:** Pytest for backend logic and suitable frontend tests.
-   **Deployment direction:** Hosted frontend plus a suitable Python
    backend host.

The MVP does not require a database, user authentication, or
cloud-persisted repository history. Final dependency choices and
versions must be documented before implementation.

------------------------------------------------------------------------

## 9. Error and Edge Cases

The MVP must explicitly handle:

-   Malformed or unsupported repository URLs.
-   Nonexistent, private, or inaccessible repositories.
-   GitHub API rate limits and transient failures.
-   Empty repositories or repositories with no Python files.
-   Large repositories exceeding documented limits.
-   Files that are binary, too large, or unreadable.
-   Python syntax errors.
-   Unresolved imports and dynamic imports.
-   Circular imports.
-   Repositories with disconnected modules.
-   AI provider missing configuration, timeout, refusal, or rate limit.
-   PDF or graph export failure.
-   Browser local storage being unavailable or full.
-   Analysis interrupted before completion.
-   A repository changing between retrieval and a later re-analysis.

Each failure should produce a useful message and preserve whatever valid
functionality remains available.

------------------------------------------------------------------------

## 10. Testing and Release Acceptance

Before Version 1.0 is considered complete, verify the following
end-to-end scenarios:

1.  A small, valid public Python repository can be imported and
    explored.
2.  A repository with package-relative imports produces expected
    dependency edges.
3.  A repository with syntax errors produces a partial result with clear
    limitations.
4.  A repository with no Python files is handled without a misleading
    empty success.
5.  A large repository is limited safely and reports skipped content.
6.  A graph node opens the correct source file.
7.  Repository and file AI explanations reference real files and remain
    available as saved report content when generated.
8.  PNG and SVG exports open correctly and represent the selected graph
    view.
9.  PDF and Markdown reports contain matching core findings and explicit
    analysis limitations.
10. Recent repositories persist across reloads and can be cleared.
11. AI failure does not disable static analysis and source browsing.
12. The application does not execute repository code or expose AI
    credentials.
13. The deployed product completes the core journey from URL submission
    to report download.

Maintain a small, documented set of test repositories and expected
import relationships. Test both typical and adversarial inputs. Do not
use an LLM's self-assessment as the only validation of AI quality.

------------------------------------------------------------------------

## 11. Delivery Plan

The intended planning baseline is approximately eight weeks at around
one hour per day. This is an estimate, not a deadline guarantee.

-   **Phase 0:** Specification and design readiness.
-   **Phase 1:** Frontend foundation and interface shell.
-   **Phase 2:** GitHub retrieval and Python static analysis.
-   **Phase 3:** Interactive dependency graph.
-   **Phase 4:** AI repository and file explanations.
-   **Phase 5:** Graph/report exports and local history.
-   **Phase 6:** Testing, security review, polish, and deployment.

Each phase must have a working checkpoint and explicit acceptance gate.
Detailed task sequencing belongs in `phases.md`.

------------------------------------------------------------------------

## 12. Documentation Ownership

The project uses separate documents with non-overlapping
responsibilities:

-   `prd.md` --- product purpose, users, features, scope, user journeys,
    and acceptance criteria.
-   `architecture.md` --- components, data flow, API contracts, data
    models, dependencies, and technical/security design.
-   `rules.md` --- coding standards, agent behaviour, testing
    requirements, and non-negotiable constraints.
-   `phases.md` --- implementation order, deliverables, dependencies,
    and completion gates.
-   `design.md` --- layout, visual language, interaction patterns, and
    responsive/accessibility guidance.
-   `memory.md` --- verified progress, completed work, known issues,
    decisions made during implementation, and next actions.

These files should link to one another rather than copy large sections
of the same content. `memory.md` is a progress record and must not
override the requirements in this PRD without an explicit product
decision.

------------------------------------------------------------------------

## 13. Open Decisions to Resolve Before or During Implementation

The core product scope is agreed. The following implementation details
can be resolved in `architecture.md` or during a documented planning
checkpoint:

-   Exact GitHub retrieval method and API quota strategy.
-   Exact AI provider and model, including cost and privacy trade-offs.
-   Precise repository file-count, byte-size, and processing-time
    limits.
-   Exact graph layout and export implementation.
-   PDF generation library and typography/template details.
-   Hosting providers, environment configuration, and deployment limits.
-   Whether the first report includes all file explanations generated
    during the session or a bounded subset for large repositories.

Do not block the PRD on these decisions, and do not silently make
choices that materially change product scope.

------------------------------------------------------------------------

## 14. Final Product Definition

RepoQuest Version 1.0 is a public-GitHub, Python-first codebase
exploration application for students and developers. It combines safe
repository retrieval, deterministic Python file dependency analysis, an
interactive file-to-file graph, AI-grounded repository and file
explanations, local browser history, and downloadable graph and
full-report formats.

The MVP is successful when users can move from an unfamiliar public
Python repository to a verifiable visual understanding of its structure
and dependencies, and take that understanding with them as a useful
report---without accounts and without executing repository code.
