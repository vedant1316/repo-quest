# Phase 01: Frontend Foundation --- Learning Notes

**Phase:** Phase 01  
**Status:** Completed  
**Last Updated:** 2026-10-13  
**Associated Roadmap Milestone:** `phases.md` (Section 5)

---

## 1. Concepts Learned

- **Design System & Semantic Tokenization:**
  - *What is it?* Instead of hardcoding hex colors (like `#38bdf8`) or ad-hoc margins, we define central semantic design tokens (`--color-bg`, `--color-surface`, `--color-accent`, `--color-border`) mapped into Tailwind CSS configuration (`tailwind.config.js`).
  - *Why do we use it in RepoQuest?* Guarantees a cohesive dark-mode developer experience aligned with `design.md`. When the theme changes or high-contrast mode is activated, changing a single CSS variable instantly updates all buttons, panels, graphs, and borders across the entire app.

- **Explicit Application State Machine (`idle`, `loading`, `ready`, `partial`, `failed`):**
  - *What is it?* An architectural pattern where the application UI can only exist in one of a discrete set of clearly defined top-level states, rather than relying on multiple conflicting boolean flags (like `isLoading && !hasData && error`).
  - *Why do we use it in RepoQuest?* Codebase exploration involves multi-step asynchronous processing (metadata retrieval, tree fetching, static parsing). Representing `appState` as an explicit enum ensures mutually exclusive rendering: the idle hero screen disappears when loading starts, error screens cleanly isolate failures, and partial analysis results are explicitly badged with limitation warnings.

- **Bounded Client-Side Storage (`localStorage`):**
  - *What is it?* Persisting lightweight user history locally in the browser without requiring a database, authentication backend, or cookies.
  - *Why do we use it in RepoQuest?* Meets the MVP requirement for quick reopening of recent repositories while strictly respecting privacy and offline capability. Enforcing an array cap (maximum 10 items) and JSON schema versioning prevents unbounded storage growth and quota crashes.

- **Deterministic Test Fixtures & Anti-Deception Labeling:**
  - *What is it?* Providing canonical, real-world mock data (`octocat/hello-python`) that exercises the complete data model (`analysis_id`, `files`, `graph`, `ai_explanation`, `coverage`) while developing frontend components prior to backend completion.
  - *Why do we use it in RepoQuest?* Per `rules.md` (Rule R-17), mock data must never deceive the user into believing live analysis occurred. We implemented a persistent "DEVELOPMENT TEST FIXTURE (NOT LIVE ANALYSIS)" prototype banner across the workspace header.

- **Component Composition & Separation of Concerns:**
  - *What is it?* Breaking a complex 3-panel interface into isolated, single-responsibility components (e.g. `FileTree` handles file navigation, `SourceViewer` displays syntax lines, `GraphCanvas` renders visual node relationships, `AiPanel` shows architectural summaries).
  - *Why do we use it in RepoQuest?* Keeps code modular, beginner-friendly, and maintainable. Each component receives only the data props it needs and notifies parent components via callback functions (`onSelectFile`, `onReset`).

---

## 2. Important Files and Functions

| File Path | Role / Responsibility | Key Functions / Classes | What They Do |
| :--- | :--- | :--- | :--- |
| `frontend/src/app/App.jsx` | Top-level container & state coordinator | `App()`, `handleAnalyze()`, `handleResetToHome()` | Manages application state (`idle`, `loading`, `ready`, `partial`, `failed`), controls modal visibility, and coordinates active selected file across panels. |
| `frontend/src/utils/urlValidator.js` | GitHub URL format and host validation | `validateGitHubUrl(rawUrl)` | Validates that user input is a valid public `github.com` repository URL, extracts `owner` and `repo`, and normalizes trailing slashes and `.git` extensions. |
| `frontend/src/utils/storage.js` | Local browser history manager | `getRecentRepositories()`, `saveRecentRepository()`, `clearRecentRepositories()` | Safely reads, deduplicates, bounds (max 10), and clears recent repository URLs in `localStorage`. |
| `frontend/src/fixtures/sampleAnalysis.js` | Canonical test fixture data | `SAMPLE_ANALYSIS`, `PARTIAL_SAMPLE_ANALYSIS` | Provides full standard analysis payload and partial analysis payload with realistic Python AST modules and dependency edges. |
| `frontend/src/components/repository/UrlForm.jsx` | URL input & state trigger form | `UrlForm({ onSubmit, loading })` | Captures GitHub URL, provides real-time validation feedback, and provides one-click prototype state buttons. |
| `frontend/src/components/repository/RepoHeader.jsx` | Repository identity and meta strip | `RepoHeader({ analysis, onReset, onOpenExport })` | Displays repository owner/name, status badge, branch, commit SHA, file count, and prototype fixture banner. |
| `frontend/src/components/explorer/FileTree.jsx` | Hierarchical file tree browser | `FileTree({ files, selectedFilePath, onSelectFile })` | Lists repository files with entry-point badges, file sizes, and selection state. |
| `frontend/src/components/explorer/SourceViewer.jsx` | Static source code viewer | `SourceViewer({ file })` | Renders file source code with line numbers, AST import tags, and read-only status. |
| `frontend/src/components/graph/GraphCanvas.jsx` | Visual dependency graph | `GraphCanvas({ graph, selectedFilePath, onSelectFile })` | Renders internal module nodes and directed import edges via declarative SVG with node selection and minimap stats. |
| `frontend/src/components/explanations/AiPanel.jsx` | Grounded AI architecture view | `AiPanel({ explanation, selectedFile, onSelectFile })` | Displays high-level repository summary, component architecture breakdown, and verifiable line citations. |
| `frontend/src/components/exports/ExportModal.jsx` | Diagram and report export dialogue | `ExportModal({ isOpen, onClose, repositoryName })` | Modal offering PNG/SVG graph exports and Markdown/PDF architecture report downloads. |

---

## 3. Code Flow & Data Flow

```text
[User enters URL or clicks Sample]
                │
                ▼
      [validateGitHubUrl()] ──(Invalid)──> Displays inline error alert
                │
            (Valid)
                ▼
        [App: handleAnalyze()]
                │
                ├──> Sets appState = 'loading'
                ├──> Displays step-by-step progress spinner
                ▼
    [repositoryApi.analyze()] (Phase 1: Resolves sample fixture)
                │
                ├──> Sets appState = 'ready' (or 'partial' / 'failed')
                ├──> Saves repository to localStorage (max 10 items)
                ├──> Selects default file (e.g. entry-point 'main.py')
                ▼
   [Synchronized 3-Panel Workspace Shell]
  ┌──────────────────┬──────────────────┬──────────────────┐
  │ Panel 1: Tree    │ Panel 2: Graph   │ Panel 3: AI      │
  │ File list & code │ SVG nodes/edges  │ Modular overview │
  │ viewer           │ Directed arrows  │ & citations      │
  └──────────────────┴──────────────────┴──────────────────┘
```

1. **Submission:** The user enters a repository URL into `UrlForm` or selects one of the prototype sample buttons (Standard, Partial, Failure).
2. **Validation:** `validateGitHubUrl` validates HTTPS protocol, `github.com` hostname, and `/owner/repo` path segments.
3. **Transition to Loading:** `handleAnalyze` flips `appState` to `'loading'`, rendering a progress bar and step indicator.
4. **Resolution:** In Phase 1, `repositoryApi.analyze` returns the canonical test fixture matching the selected prototype state.
5. **State Transition to Workspace:** The application sets `appState` to `'ready'` (or `'partial'`), populates recent history in `localStorage`, and highlights the primary entry point (`main.py`).
6. **Cross-Panel Synchronization:** Clicking a file in the `FileTree` updates `selectedFilePath`, which simultaneously highlights the node in `GraphCanvas`, updates the code in `SourceViewer`, and shows focused file imports in `AiPanel`.

---

## 4. Technical Decisions & Trade-Offs

- **Decision 1: Tailwind CSS v3 Configuration with CSS Variables**
  - **Choice Made:** Configured Tailwind v3 using custom CSS variables (`--color-bg`, `--color-surface`, `--color-accent`) defined in `src/index.css` and mapped in `tailwind.config.js`.
  - **Alternatives Considered:** Hardcoded Tailwind classes (`bg-slate-900`) or Tailwind v4 alpha.
  - **Rationale & Trade-off:** User explicitly approved Tailwind CSS v3. Custom CSS variables provide strict fidelity to `design.md` token specifications and effortless theme switching.

- **Decision 2: Declarative SVG Dependency Graph for Phase 1**
  - **Choice Made:** Built a lightweight, clean SVG component (`GraphCanvas.jsx`) rendering nodes, directed bezier curves, and entry-point indicators.
  - **Alternatives Considered:** Full React Flow integration or D3 canvas library in Phase 1.
  - **Rationale & Trade-off:** Phase 1 requires a fast, responsive workspace shell with zero dead buttons or broken layouts. Implementing custom declarative SVG in Phase 1 provides instant visual feedback without introducing complex React Flow dependencies before the backend graph model is finalized in Phase 2/3.

- **Decision 3: Dedicated Development Test Fixture Banner**
  - **Choice Made:** Implemented an explicit banner across the workspace header: `"DEVELOPMENT TEST FIXTURE (NOT LIVE ANALYSIS)"`.
  - **Alternatives Considered:** Showing the fixture without a label, or mocking backend network calls invisibly.
  - **Rationale & Trade-off:** Complies with Rule R-17 and PRD F-08. Prevents deceptive presentation of sample data and clarifies to anyone testing the prototype that backend analysis is not yet connected.

---

## 5. Errors Encountered & Solutions

- **Issue 1: Missing Icon Export in `lucide-react`**
  - **Root Cause:** Attempted to import `Github` from `lucide-react`. The icon was deprecated or removed in newer releases of `lucide-react`.
  - **How It Was Diagnosed:** `npm run build` failed during Vite rollup transformation with `"'Github' is not exported by 'node_modules/lucide-react/dist/lucide-react.js'"`.
  - **Fix Applied:** Created a dedicated, lightweight inline SVG component `GithubIcon` in `Navbar.jsx`.
  - **Lesson Learned:** Always check package exports when upgrading icon libraries; for brand icons (GitHub, Twitter/X), inline SVGs ensure zero breaking changes across library major version bumps.

- **Issue 2: Vitest / React Testing Library Multiple Elements Error**
  - **Root Cause:** Testing `expect(screen.getByText('main.py')).toBeInTheDocument()` failed because `main.py` appeared simultaneously in the file tree, the source viewer, the graph node text, and the AI panel citation button.
  - **How It Was Diagnosed:** Vitest reported `TestingLibraryElementError: Found multiple elements with the text: main.py`.
  - **Fix Applied:** Switched to `screen.getAllByText('main.py')` and asserted that matches were rendered across the workspace panels.
  - **Lesson Learned:** In integrated dashboard views where multiple panels present synchronized views of the same entity (file path), use `getAllByText` or scope queries to specific container test IDs or ARIA roles.

---

## 6. Key Takeaways & Interview Talking Points

- **Explicit State Machines Prevent Impossible UI States:** Handling `idle`, `loading`, `ready`, `partial`, and `failed` as mutually exclusive states guarantees clean transitions and eliminates UI jitter or flashing.
- **Fail-Safe Client Storage:** Using bounded arrays (max 10 items) and defensive `try/catch` wrapping around `localStorage` prevents storage quota crashes in incognito or restricted browser modes.
- **Design Token Discipline:** Decoupling semantic tokens from concrete CSS frameworks allows rapid styling adjustments without rewriting component code.
- **Interview Hook:** *"In Phase 1 of RepoQuest, we established a strict frontend foundation with a responsive 3-panel workspace shell. We prioritized user clarity by modeling application states as an explicit state machine, ensuring seamless responsiveness across desktop and mobile, and enforcing anti-deception standards so test fixtures are never confused with live analysis."*

---

## 7. Self-Test Questions (Active Recall)

1. **Q: Why does RepoQuest use an explicit state machine (`idle`, `loading`, `ready`, `partial`, `failed`) rather than separate boolean flags (`isLoading`, `isError`)?**  
   **A:** Separate boolean flags can lead to impossible or conflicting UI states (such as `isLoading=true` while `isError=true` and `data!=null` simultaneously). An explicit state variable guarantees that only one screen state is active at any time.

2. **Q: What is the directed edge convention used in RepoQuest's dependency graph?**  
   **A:** Source = importing file (`main.py`) → Target = imported project file (`core/engine.py`). The arrow points in the direction of the dependency.

3. **Q: How does `storage.js` ensure that `localStorage` does not grow without bound?**  
   **A:** It enforces a `MAX_HISTORY_ITEMS = 10` ceiling by slicing the array `[newEntry, ...filtered].slice(0, 10)`, and deduplicates existing repository URLs before prepending the latest entry.

4. **Q: How does RepoQuest handle mobile viewport widths (< 1024px) for its 3-panel workspace?**  
   **A:** On desktop (`lg:` screens), all three panels (Files/Source, Graph, AI) sit side-by-side. On mobile viewports, the layout transitions to a tab-gated navigation bar allowing users to switch between "Files & Code", "Graph View", and "AI Insights" without horizontal overflow.
