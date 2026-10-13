# Phase 00: Specification and Setup Readiness --- Learning Notes

**Phase:** Phase 00  
**Status:** Completed  
**Last Updated:** 2026-10-13  
**Associated Roadmap Milestone:** `phases.md` (Section 4)

---

## 1. Concepts Learned

*Foundational engineering, security, and computer science concepts applied during Phase 0.*

- **Abstract Syntax Trees (AST):**
  - *What is it?* When code is written as plain text, a programming language parser breaks it down into a hierarchical tree structure representing its syntactic grammar. Each node in the tree represents a construct (e.g., a function definition, an import statement, or an expression).
  - *Why do we use it in RepoQuest?* RepoQuest uses Python's standard library `ast` module to statically inspect code files. This allows us to discover `import` and `from ... import` statements without running, importing, or installing the repository's code.

- **Static Analysis vs. Runtime Execution:**
  - *What is it?* Static analysis inspects code without executing it. Runtime execution runs the code in an interpreter or process.
  - *Why do we use it in RepoQuest?* Security rule R-14 strictly prohibits executing code from analyzed repositories. Untrusted open-source code can contain malicious scripts, dangerous side effects, or resource-exhausting loops. Static parsing is completely safe because code is treated purely as data.

- **Directed Graph Edge Semantics (`Source -> Target`):**
  - *What is it?* In a directed graph, edges have an explicit arrow from a source node to a target node.
  - *Why do we use it in RepoQuest?* To ensure consistency across the file explorer, graph canvas, AI explanations, and exported reports, RepoQuest establishes a strict convention (R-22):  
    **`source = importing file` → `target = imported project file`**  
    (e.g., if `main.py` imports `utils.py`, the edge is `main.py -> utils.py`).

- **Git Ignore Negation Pitfalls:**
  - *What is it?* In `.gitignore`, prefixing a pattern with `!` negates (un-ignores) matching files.
  - *Why do we use it in RepoQuest?* When configuring `.gitignore`, a blanket negation pattern like `!learning-notes/**` inadvertently overrides ignore rules like `__pycache__/` inside that folder. To keep documentation tracked while ignoring bytecode, ignore rules must be applied cleanly without conflicting directory un-ignore patterns.

- **Environment Variable Segregation:**
  - *What is it?* Separating configuration and credentials from source code using environment variables.
  - *Why do we use it in RepoQuest?* Secrets like `GITHUB_TOKEN` and AI API keys must never be committed to Git or embedded in frontend bundles. `.env.example` provides a template of variable names and safe defaults without committing real secrets.

---

## 2. Important Files and Functions

*Key files created during Phase 0 and their roles.*

| File Path | Role / Responsibility | Key Functions / Classes | What They Do |
| :--- | :--- | :--- | :--- |
| `tests/test_ast_fixture.py` | Test runner validating AST parsing | `ImportExtractor.visit_Import()`, `visit_ImportFrom()` | AST visitor extracting module names, import levels, and aliases without code execution |
| `tests/fixtures/python_ast/expected_manifest.json` | Ground truth test oracle | N/A (JSON schema) | Declares expected imports, relative levels, and canonical edges for fixture modules |
| `.env.example` | Environment configuration template | N/A (Config file) | Documents required and optional variables, API token placeholders, and resource limits |
| `.gitignore` | Version control exclusion rules | N/A (Ignore file) | Excludes `.env`, virtualenvs, Python bytecode (`__pycache__`), and frontend build outputs |
| `README.md` | Project entry point | N/A (Documentation) | Introduces RepoQuest, tech stack, prerequisites, setup instructions, and roadmap |
| `learning-notes/sync_notes.py` | Local notes sync client | `main()`, `sanitize_message()` | Validates and sends phase notes via HTTP POST to Google Apps Script with token redaction |

### Detailed Function Breakdown
- **`tests/test_ast_fixture.py` -> `ImportExtractor`**:
  - **Inputs:** An `ast.Module` tree produced by `ast.parse()`.
  - **Outputs:** A structured list of dictionaries recording import names, whether it is a `from ... import`, relative level (`0` for absolute, `1` for `.`, `2` for `..`), and imported symbols.
  - **Core Logic:** Traverses the syntax tree using `ast.NodeVisitor`, visiting `ast.Import` and `ast.ImportFrom` nodes while skipping all executable bodies.

---

## 3. Code Flow & Data Flow

*Tracing the Phase 0 AST verification pipeline:*

```text
[Fixture Source File (.py)]
            │
            ▼ (1. Read as text: Path.read_text(encoding="utf-8"))
   [Raw Python Source]
            │
            ▼ (2. Parse statically: ast.parse(source, filename=...))
     [ast.Module Tree] ─────────► [SyntaxError Trap] (Logs invalid syntax)
            │
            ▼ (3. Traverse tree: ImportExtractor().visit(tree))
 [Extracted Import Descriptors]
            │
            ▼ (4. Compare assertions against expected_manifest.json)
    [Test Verification PASS]
```

1. **Step 1 (Source Loading):** Test runner reads the fixture file from disk as plain UTF-8 text.
2. **Step 2 (AST Parsing):** `ast.parse()` builds a syntax tree. If the file has invalid Python syntax (e.g., `syntax_error_module.py`), `SyntaxError` is raised and verified.
3. **Step 3 (Node Traversal):** `ImportExtractor` inspects only `ast.Import` and `ast.ImportFrom` nodes.
4. **Step 4 (Assertion):** Extracted imports are verified against `expected_manifest.json` ground truth.

---

## 4. Technical Decisions & Trade-Offs

*Architectural choices resolved during Phase 0:*

- **Decision 1: Static AST Parsing over Runtime Inspection (`importlib`)**
  - **Choice Made:** Use Python's built-in `ast` module.
  - **Alternatives Considered:** Dynamic inspection using `importlib`, `dir()`, or running setup scripts.
  - **Rationale & Trade-off:** Running untrusted code is an unacceptable security hazard. While static parsing cannot resolve dynamic `importlib.import_module()` calls at runtime, it guarantees 100% safety and zero execution risk.

- **Decision 2: GitHub REST API (Trees Endpoint) for Ingestion**
  - **Choice Made:** Fetch repository file trees via `GET /repos/{owner}/{repo}/git/trees/{sha}?recursive=1`.
  - **Alternatives Considered:** Full Git clone via CLI (`git clone`), ZIP archive download.
  - **Rationale & Trade-off:** Cloning consumes heavy disk space and bandwidth. The GitHub Trees API retrieves repository structure in a single lightweight JSON payload, allowing strict file-count and file-size filtering before downloading any file content.

- **Decision 3: In-Memory Analysis Lifecycle with TTL (No Database in MVP)**
  - **Choice Made:** Retain analysis results in an in-memory session cache with a 30-minute time-to-live (TTL).
  - **Alternatives Considered:** PostgreSQL, SQLite, Redis.
  - **Rationale & Trade-off:** Avoiding a database keeps the MVP lightweight, zero-dependency, and immediately deployable. The trade-off is that server restarts clear cached analysis, requiring re-analysis upon reopen.

- **Decision 4: Pluggable AI Adapter with Mock Fallback**
  - **Choice Made:** Implement a backend provider adapter with a built-in `"mock"` adapter when `AI_API_KEY` is omitted.
  - **Alternatives Considered:** Requiring paid API keys to run unit tests and local development.
  - **Rationale & Trade-off:** Allows local development and testing to run 100% offline without costs or credential leaks.

---

## 5. Errors Encountered & Solutions

- **Issue 1: Git Negation Pattern Override Leaking Bytecode**
  - **Root Cause:** In `.gitignore`, adding `!learning-notes/**` un-ignored everything inside `learning-notes/`, which caused `learning-notes/__pycache__/` to be tracked as an untracked Git file.
  - **How It Was Diagnosed:** `git status -u` showed `learning-notes/__pycache__/sync_notes.cpython-312.pyc`.
  - **Fix Applied:** Removed the blanket `!learning-notes/**` rule since `learning-notes/` was never ignored in the first place, allowing `__pycache__/` and `*.pyc` rules to take effect globally.
  - **Lesson Learned:** Be cautious with Git negation rules (`!`). Directory un-ignores take precedence over specific file-ignore rules inside that directory.

- **Issue 2: Google Apps Script Web App Login Redirection False-Positive**
  - **Root Cause:** When an Apps Script web app is set to "Only myself", Google returns a 302 redirect to `accounts.google.com` (HTML sign-in page with HTTP 200). `sync_notes.py` previously caught the JSON decode error and reported HTTP 200 as success.
  - **How It Was Diagnosed:** Simulated HTML response and `response.geturl()` in unit tests.
  - **Fix Applied:** Added checks for `accounts.google.com` in final URL and `<html` in response body to fail fast with diagnostic guidance.
  - **Lesson Learned:** A successful HTTP 200 response from a redirected endpoint does not guarantee an API success when third-party auth proxies are involved.

---

## 6. Key Takeaways & Interview Talking Points

- **Key Takeaway 1:** Never execute code to analyze it. Static AST analysis provides deterministic, safe extraction of imports and packages.
- **Key Takeaway 2:** Consistency across the domain model is essential: the file explorer, visual graph, AI context, and export reports all consume the exact same canonical analysis model.
- **Key Takeaway 3:** The dependency edge convention is always `source = importing file -> target = imported project file`.
- **Interview Hook:** *"In RepoQuest, we architected a zero-execution analysis pipeline using Python's AST parser. This allowed us to safely map dependencies in untrusted public repositories without needing sandboxed container runtimes or risk of remote code execution."*

---

## 7. Self-Test Questions (Active Recall)

1. **Q: Why does RepoQuest parse Python code with the `ast` module instead of importing it with `importlib`?**  
   **A:** Importing or executing code from arbitrary public repositories poses severe security risks (arbitrary code execution, SSRF, disk destruction). Python's `ast` parser inspects the code's grammar tree purely as static text data without executing a single instruction.

2. **Q: What is the canonical edge direction in RepoQuest's dependency graph?**  
   **A:** `source = importing file` → `target = imported project file` (e.g., `entry.py -> module.py`).

3. **Q: What happens if a Python file contains syntax errors during analysis?**  
   **A:** `ast.parse()` raises `SyntaxError`. RepoQuest catches this error, flags the file status as `syntax_error`, records the line and column, and excludes it from valid dependency resolution while clearly reporting the issue in the analysis coverage.

4. **Q: Why does RepoQuest avoid adding a database in Version 1.0?**  
   **A:** The MVP is strictly focused on single-session codebase exploration. Adding a database introduces schema migrations, connection pooling, and infrastructure overhead without user accounts. Analysis results live in an in-memory session store with a 30-minute TTL, keeping the system simple and portable.
