# Phase 02: GitHub Ingestion and Python Static Analysis --- Learning Notes

**Phase:** Phase 02  
**Status:** In Progress (Step 2.1: Backend Setup & Step 2.2: GitHub Ingestion Client completed and hardened)  
**Last Updated:** 2026-10-14  
**Associated Roadmap Milestone:** `phases.md` (Section 6)

---

## 1. Concepts Learned

*Foundational engineering, security, and networking concepts applied during Phase 2.*

- **FastAPI & ASGI (Asynchronous Server Gateway Interface):**
  - *What is it?* Traditional Python web applications used synchronous WSGI where each incoming request blocks an entire operating system thread. ASGI allows non-blocking asynchronous event loops (`async`/`await`). When waiting on network I/O (such as querying GitHub's API), Python yields control to handle other tasks concurrently.
  - *Why do we use it in RepoQuest?* Ingestion involves multiple network requests (metadata, commit resolution, trees, and blob downloads). Non-blocking async I/O ensures the server handles concurrent users smoothly without thread starvation.

- **Server-Side Request Forgery (SSRF) Prevention & Domain Pinning:**
  - *What is it?* SSRF is a severe vulnerability where an attacker tricks a backend server into making HTTP requests to internal networks, cloud metadata endpoints (`http://169.254.169.254`), or private intranet hosts.
  - *Why do we use it in RepoQuest?* Rule R-15 mandates that RepoQuest only accepts public GitHub URLs. `parse_github_url()` uses Python's standard `urllib.parse.urlsplit` to validate that the scheme is `http`/`https`, the domain strictly matches `github.com` or `www.github.com`, embedded credentials (`user:pass@`) and non-standard ports are rejected, URL-encoded path traversal (`%2e%2e`, `%2f`) is rejected, and outbound network requests are hardcoded to `https://api.github.com`.

- **Recursive Git Trees API vs. Git Clone CLI:**
  - *What is it?* Git repositories store their structure as a directed acyclic graph of tree objects (directories) pointing to blob objects (files). GitHub's REST endpoint `GET /repos/{owner}/{repo}/git/trees/{sha}?recursive=1` returns the complete file hierarchy in a single JSON payload.
  - *Why do we use it in RepoQuest?* Running `git clone` consumes massive bandwidth, disk I/O, and CPU, and requires local temporary directory management. The Trees API lets us inspect the entire repository tree, count files, and check individual file sizes *before* downloading a single byte of source code.

- **Pre-Flight Bounded Resource Budgeting (Anti-Denial-of-Service):**
  - *What is it?* Enforcing resource quotas before performing expensive operations rather than attempting to download everything and failing midway.
  - *Why do we use it in RepoQuest?* In accordance with rule R-16, `select_eligible_files()` checks file size against `MAX_FILE_BYTES` (500 KB), cumulative bytes against `MAX_TOTAL_BYTES` (5 MB), and file count against `MAX_FILES` (100). Excess files are flagged as `skipped_oversized` or `skipped_limit` with descriptive warnings, preserving system stability.

- **Untrusted Source Code Ingestion & Zero Execution (Rule R-14 & R-18):**
  - *What is it?* Treating all incoming repository data strictly as passive UTF-8 text strings, never as executable code.
  - *Why do we use it in RepoQuest?* Public repositories can contain malicious setup scripts, harmful imports, or infinite loops. Ingestion decodes Git blobs via base64 directly into plain text strings. No repository code is ever imported, executed, evaluated, or installed.

- **Actual Decoded Content Verification (Decompression Bomb Protection):**
  - *What is it?* A malicious or deceptive Git tree entry can declare a tiny file size (e.g. 100 bytes) in the tree metadata to pass pre-flight checks, but serve an oversized payload when downloaded.
  - *Why do we use it in RepoQuest?* `fetch_blob_content()` verifies the actual length of decoded bytes (`actual_size = len(decoded_bytes)`) against `MAX_FILE_BYTES` (500 KB) immediately after base64 decoding. If oversized, it raises `ResourceLimitExceededError` before retaining or analyzing the content. `ingest_repository()` catches this, sets the file status to `skipped_oversized`, sets `file.content = None`, and logs an advisory warning.

- **Strict HTTP Redirect Rejection & Safe JSON Normalization:**
  - *What is it?* Preventing the HTTP client from silently following redirects (HTTP 301, 302, 307, 308) to untrusted or internal hosts, and preventing malformed responses or non-dictionary payloads from exposing internal stack traces or tokens.
  - *Why do we use it in RepoQuest?* `_request()` explicitly catches 3xx redirect status codes and raises a normalized `GitHubAPIError`. `_parse_json_dict()` safely parses JSON responses, catches JSON decode errors, confirms that the payload is a JSON dictionary, and normalizes errors without leaking raw response bodies or sensitive credentials.

---

## 2. Important Files and Functions

*Key files created or modified during Phase 2.*

| File Path | Role / Responsibility | Key Functions / Classes | What They Do |
| :--- | :--- | :--- | :--- |
| `backend/__init__.py` | Root backend package marker | N/A | Enables top-level monorepo package imports (`backend.app.main`) |
| `backend/app/main.py` | FastAPI application entry point | `create_app()` | Factory that initializes FastAPI, applies CORS middleware, registers error handlers, and mounts routes |
| `backend/app/core/config.py` | Application configuration & environment settings | `Settings` | Pydantic BaseSettings loading CORS origins, API prefixes, and optional GitHub token safely from environment |
| `backend/app/core/limits.py` | Central resource limits | `MAX_FILES`, `MAX_FILE_BYTES`, `MAX_TOTAL_BYTES`, `REQUEST_TIMEOUT_SECONDS` | Authoritative single source of truth for resource budgets and timeouts (R-16) |
| `backend/app/core/errors.py` | Error hierarchy & exception handlers | `RepoQuestError`, `InvalidRepositoryURLError`, `RateLimitExceededError`, `NetworkTimeoutError`, `RepositoryNotFoundError`, `ResourceLimitExceededError`, `GitHubAPIError` | Custom domain exceptions and global FastAPI exception handlers producing normalized JSON error responses |
| `backend/app/api/schemas/common.py` | Shared API request/response schemas | `HealthResponse`, `ErrorResponse` | Pydantic schemas for health status and structured error responses |
| `backend/app/api/schemas/repository.py` | Repository and file domain schemas | `RepositoryMetadata`, `DiscoveredFile`, `IngestionResult` | Pydantic data contracts for repository identity, eligible files, and ingestion output |
| `backend/app/services/github_client.py` | GitHub Ingestion Service | `parse_github_url()`, `GitHubClient._parse_json_dict()`, `GitHubClient.fetch_blob_content()`, `GitHubClient.ingest_repository()` | Validates URLs, rejects redirects, safely parses JSON, queries GitHub Trees API, enforces limits, and safely downloads file blobs |
| `backend/tests/test_health.py` | Backend automated test suite | `TestHealthEndpoint` | Verifies health route status, secret isolation, CORS headers, 404 normalization, and uvicorn string import resolution (6 tests) |
| `backend/tests/unit/test_github_client.py` | GitHub Ingestion test suite | `TestGitHubUrlParsing`, `TestGitHubClientMocked` | 30 unit tests validating URL parsing, SSRF prevention, URL-encoded path traversal, redirects, malformed JSON, timeouts, tree truncation, decoded size limits, declared size mismatches, and aggregate limits |

### Detailed Function Breakdown
- **`backend/app/services/github_client.py` -> `parse_github_url(url: str)`**:
  - **Inputs:** Raw repository URL string.
  - **Outputs:** `Tuple[str, str]` containing `(owner, repo)`.
  - **Core Logic:** Uses `urlsplit` to check protocol, pins host to `github.com`, strips trailing slashes and `.git`, rejects credential embedding, non-standard ports, and URL-encoded path traversal (`%2e%2e`, `%2f`), and validates identifiers against regex `^[a-zA-Z0-9_.-]+$`.

- **`backend/app/services/github_client.py` -> `GitHubClient._parse_json_dict(response: httpx.Response, context: str)`**:
  - **Inputs:** HTTP response object and context description.
  - **Outputs:** Parsed JSON dictionary.
  - **Core Logic:** Safely calls `response.json()`, catches JSON decode errors, confirms dictionary type, and raises `GitHubAPIError` with normalized messages that never expose raw tokens or internal call stacks.

- **`backend/app/services/github_client.py` -> `GitHubClient.fetch_blob_content(owner, repo, sha, ...)`**:
  - **Inputs:** Owner, repository name, blob SHA, optional expected size.
  - **Outputs:** UTF-8 decoded source code string.
  - **Core Logic:** Decodes base64 content, verifies `len(decoded_bytes) <= MAX_FILE_BYTES` (500 KB), and raises `ResourceLimitExceededError` if oversized before returning text decoded with `errors="replace"`.

- **`backend/app/services/github_client.py` -> `GitHubClient.select_eligible_files(tree_items: List[dict])`**:
  - **Inputs:** Raw list of Git tree dictionaries from GitHub API.
  - **Outputs:** `Tuple[List[DiscoveredFile], int, List[str]]` containing filtered files, total Python file count, and warning messages.
  - **Core Logic:** Filters for `type == 'blob'` and `.py` extension, skips excluded directories (`.git/`, `.venv/`, `__pycache__/`), caps individual files at 500 KB, caps total files at 100, and caps total bytes at 5 MB.

- **`backend/app/services/github_client.py` -> `GitHubClient.ingest_repository(url: str, ...)`**:
  - **Inputs:** GitHub URL, optional revision ref, boolean `fetch_contents`.
  - **Outputs:** Validated `IngestionResult` Pydantic model.
  - **Core Logic:** Coordinates URL validation -> metadata retrieval -> commit resolution -> recursive tree fetch (with truncation detection) -> limit selection -> safe base64 blob downloading (with post-decode size check).

---

## 3. Code Flow & Data Flow

*Tracing the Step 2.2 GitHub Ingestion pipeline:*

```text
[User / API Request: "https://github.com/octocat/hello-python"]
                           │
                           ▼
              [parse_github_url()]
              ├── Scheme: https?  Host: github.com?  Port: 80/443?
              ├── SSRF check: reject IP hosts, user:pass@, %2e%2e
              └── Extracted: owner="octocat", repo="hello-python"
                           │
                           ▼
              [GET /repos/octocat/hello-python]
              ├── Reject 3xx redirects (301, 302, 307, 308)
              ├── Safe _parse_json_dict()
              └── RepositoryMetadata (default_branch="main", etc.)
                           │
                           ▼
          [GET /repos/octocat/hello-python/commits/main]
          └── Resolved commit SHA: "abc123def456"
                           │
                           ▼
    [GET /repos/octocat/hello-python/git/trees/abc123def456?recursive=1]
    ├── Check "truncated": true flag -> add advisory warning
    └── Raw Tree (100,000 objects max)
                           │
                           ▼
               [select_eligible_files()]
               ├── Filter: path.endswith(".py") & not in .venv/
               ├── Check: size <= 500 KB (MAX_FILE_BYTES)
               ├── Check: count <= 100 (MAX_FILES)
               └── Check: cumulative bytes <= 5 MB (MAX_TOTAL_BYTES)
                           │
                           ▼
        [GET /repos/octocat/hello-python/git/blobs/{sha}]
        ├── base64.b64decode()
        ├── Validate len(decoded_bytes) <= 500 KB (actual size check)
        └── If oversized -> mark file "skipped_oversized", clear content, add warning
                           │
                           ▼
                   [IngestionResult]
    └── repository, files (with content), total counts, is_truncated, warnings
```

---

## 4. Technical Decisions & Trade-Offs

*Architectural choices resolved during Step 2.2:*

- **Decision 1: GitHub Recursive Trees API over Git Clone CLI**
  - **Choice Made:** Query `GET /git/trees/{sha}?recursive=1`.
  - **Alternatives Considered:** Executing `git clone --depth 1` into temporary directories.
  - **Rationale & Trade-off:** `git clone` requires disk writes, temporary directory cleanup, subprocess execution, and wastes massive bandwidth on large repos. The Trees API retrieves the entire tree in a single JSON call, enabling pre-flight limit checks before fetching any source files.

- **Decision 2: HTTPX MockTransport for Deterministic Testing**
  - **Choice Made:** Use `httpx.MockTransport` in `test_github_client.py` to simulate GitHub API responses.
  - **Alternatives Considered:** Monkeypatching `requests` or hitting live GitHub during tests.
  - **Rationale & Trade-off:** Hitting live GitHub causes flaky tests, network delays, and consumes GitHub's strict 60 req/hr unauthenticated rate limit. MockTransport tests exact network payloads, headers, redirects, and status codes in < 0.3 seconds with 100% determinism.

- **Decision 3: Post-Download Actual Decoded Size Validation**
  - **Choice Made:** Validate `len(decoded_bytes)` against `MAX_FILE_BYTES` inside `fetch_blob_content()` and catch `ResourceLimitExceededError` in `ingest_repository()`.
  - **Alternatives Considered:** Relying exclusively on GitHub's declared `size` in tree items.
  - **Rationale & Trade-off:** Declared sizes in tree entries can be inaccurate, spoofed, or manipulated in git trees to stage decompression bomb attacks. Validating decoded byte length before retaining content prevents memory exhaustion.

- **Decision 4: Explicit 3xx Redirect Rejection**
  - **Choice Made:** Intercept HTTP status codes `{301, 302, 307, 308}` and raise `GitHubAPIError`.
  - **Alternatives Considered:** Following redirects automatically (`follow_redirects=True`).
  - **Rationale & Trade-off:** Following redirects could lead to untrusted third-party hosts or internal endpoints (SSRF). In RepoQuest, API queries are pinned strictly to approved GitHub REST endpoints.

---

## 5. Errors Encountered & Solutions

- **Issue 1: Permission Lock on Windows System Python when Installing Pytest CLI**
  - **Root Cause:** Running `pip install pytest` on the host system Python (`C:\Python312`) encountered Windows file locking on `pygmentize.exe.deleteme`.
  - **How It Was Diagnosed:** Pip output threw `[WinError 2] The system cannot find the file specified`.
  - **Fix Applied:** Utilized `starlette.testclient.TestClient` inside Python's built-in `unittest` runner, which ran in 0.025s with zero dependencies on global executable shims.
  - **Lesson Learned:** Standard library test harness patterns guarantee consistent testability across platforms.

- **Issue 2: ModuleNotFoundError: No module named 'app' on Uvicorn Startup from Repository Root**
  - **Root Cause:** Running `python -m uvicorn backend.app.main:app --reload` from repository root set `sys.path` to the root folder, where the directory is `backend`, not `app`. Hardcoded `from app...` failed.
  - **How It Was Diagnosed:** Uvicorn crashed immediately on line 9 of `backend/app/main.py`.
  - **Fix Applied:** Created `backend/__init__.py` and converted internal application imports to package-relative syntax (`from .api.routes import health`).
  - **Lesson Learned:** In a monorepo, always use package-relative imports inside subpackages.

- **Issue 3: Test Failure on Aggregate Byte Limit Due to Single-File Size Overshoot**
  - **Root Cause:** In `test_aggregate_total_bytes_limit_enforcement`, dummy files were configured with `size = 1 MB`. Because `MAX_FILE_BYTES` is 500 KB, all files were marked `skipped_oversized` at Limit 1 before reaching Limit 3 (aggregate budget).
  - **How It Was Diagnosed:** `AssertionError: 0 != 5` in test run.
  - **Fix Applied:** Configured test files with `size = limits.MAX_FILE_BYTES` (500 KB) each so the first 10 files (5,000 KB) are eligible and the 11th and 12th files trigger the 5 MB aggregate limit.
  - **Lesson Learned:** Ensure multi-tier limit tests explicitly account for tier ordering.

---

## 6. Key Takeaways & Interview Talking Points

- **Key Takeaway 1:** SSRF protection requires strict URL parsing and domain pinning. Never rely on naive regex checks like `if "github.com" in url:` because an attacker can supply `https://github.com.attacker.com` or `https://attacker.com?url=github.com`.
- **Key Takeaway 2:** Tree inspection before content download prevents Denial-of-Service attacks from repository bombs (e.g., millions of files or multi-gigabyte files).
- **Key Takeaway 3:** Never trust external metadata for safety boundaries. Even if the Git tree claims a file is 100 bytes, verify the actual decoded payload size before allocating memory or passing content to the AST parser.
- **Interview Hook:** "In RepoQuest, we designed our GitHub ingestion pipeline using the recursive Git Trees API combined with two-tier pre-flight and post-decode budgeting. We inspect file counts and sizes in a single lightweight JSON tree payload before downloading source blobs, and then validate decoded blob byte sizes to protect against deceptive tree metadata and decompression bombs."

---

## 7. Self-Test Questions (Active Recall)

1. **Q: Why does `parse_github_url` reject `https://127.0.0.1/owner/repo` even though it looks like an IP?**  
   **A:** To prevent Server-Side Request Forgery (SSRF) where malicious users supply internal network addresses to access local services or cloud metadata.

2. **Q: Why is fetching the recursive Git Tree preferred over running `git clone`?**  
   **A:** It avoids disk writes, temporary directory management, and subprocess overhead, and allows inspecting all file sizes to enforce resource budgets *before* downloading file contents.

3. **Q: How does base64 blob decoding uphold security rule R-14?**  
   **A:** Blobs are decoded strictly into Python UTF-8 strings. The code is never imported, evaluated, or executed, treating untrusted repository code entirely as passive data.

4. **Q: Why must actual decoded blob size be checked if the tree already declared the file size?**  
   **A:** Tree metadata can be inaccurate or malicious (e.g. declaring a 100-byte file that actually decodes to hundreds of megabytes). Checking decoded length prevents decompression bomb memory exhaustion.
