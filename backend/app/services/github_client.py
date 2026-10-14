"""
Safe GitHub Ingestion Service for RepoQuest.
Implements Phase 2 Step 2.2:
- Public GitHub URL validation & normalization (R-15).
- Recursive Git Trees ingestion (GET /repos/{owner}/{repo}/git/trees/{sha}?recursive=1).
- Bounded resource enforcement (R-16).
- Safe base64 blob decoding without code execution (R-14, R-18).
- Fail-safe error normalization (R-20).
"""

import base64
import re
from typing import List, Optional, Tuple
from urllib.parse import urlsplit

import httpx

from ..api.schemas.repository import DiscoveredFile, IngestionResult, RepositoryMetadata
from ..core import limits
from ..core.config import settings
from ..core.errors import (
    GitHubAPIError,
    InvalidRepositoryURLError,
    NetworkTimeoutError,
    RateLimitExceededError,
    RepositoryNotFoundError,
    ResourceLimitExceededError,
)

# Valid GitHub identifier pattern (letters, numbers, underscores, hyphens, periods)
GITHUB_IDENTIFIER_PATTERN = re.compile(r"^[a-zA-Z0-9_.-]+$")

# Common directories to skip from Python analysis (caches, virtualenvs, version control)
EXCLUDED_DIR_PATTERNS = {
    ".git",
    ".github",
    ".venv",
    "venv",
    "env",
    "ENV",
    "__pycache__",
    "node_modules",
    ".pytest_cache",
    ".mypy_cache",
    ".ruff_cache",
}


def parse_github_url(url: str) -> Tuple[str, str]:
    """
    Validate and extract (owner, repo) from a public GitHub URL.
    Enforces rules.md R-15:
    - Uses standard URL parsing (urlsplit).
    - Requires http or https scheme.
    - Requires github.com host (rejects SSRF, internal IPs, alternative hosts).
    - Rejects embedded userinfo/credentials (user:pass@).
    - Strips optional trailing slash and .git suffix.
    - Rejects path traversal or invalid identifiers.
    """
    if not url or not isinstance(url, str):
        raise InvalidRepositoryURLError("Repository URL must be a non-empty string.")

    cleaned_url = url.strip()
    try:
        parsed = urlsplit(cleaned_url)
    except Exception as exc:
        raise InvalidRepositoryURLError(f"Malformed URL: {exc}") from exc

    # Validate scheme
    if parsed.scheme.lower() not in {"http", "https"}:
        raise InvalidRepositoryURLError(
            f"Unsupported URL scheme '{parsed.scheme}'. Only 'https' GitHub URLs are supported."
        )

    # Validate host (SSRF prevention)
    hostname = (parsed.hostname or "").lower()
    if hostname not in {"github.com", "www.github.com"}:
        raise InvalidRepositoryURLError(
            f"Unsupported host '{hostname}'. RepoQuest only supports public GitHub repositories at 'github.com'."
        )

    # Reject embedded userinfo (credentials in URL)
    if parsed.username or parsed.password:
        raise InvalidRepositoryURLError("URLs with embedded credentials are not permitted.")

    # Reject unexpected ports
    if parsed.port and parsed.port not in {80, 443}:
        raise InvalidRepositoryURLError(f"Non-standard port '{parsed.port}' is not permitted.")

    # Parse and normalize path segments
    path_segments = [seg for seg in parsed.path.strip("/").split("/") if seg]
    if len(path_segments) != 2:
        raise InvalidRepositoryURLError(
            "Invalid GitHub URL structure. Expected 'https://github.com/owner/repository'."
        )

    owner, repo = path_segments[0], path_segments[1]

    # Normalize .git suffix
    if repo.endswith(".git"):
        repo = repo[:-4]

    # Validate owner and repo identifiers against path traversal and special characters
    if not GITHUB_IDENTIFIER_PATTERN.match(owner) or owner in {".", ".."}:
        raise InvalidRepositoryURLError(f"Invalid repository owner identifier: '{owner}'.")

    if not GITHUB_IDENTIFIER_PATTERN.match(repo) or repo in {".", ".."}:
        raise InvalidRepositoryURLError(f"Invalid repository name identifier: '{repo}'.")

    return owner, repo


class GitHubClient:
    """
    Asynchronous client for safe, bounded interaction with the GitHub REST API.
    Enforces rules.md R-14 (zero code execution), R-16 (resource limits), and R-17 (secrets).
    """

    def __init__(
        self,
        client: Optional[httpx.AsyncClient] = None,
        base_url: str = settings.GITHUB_API_BASE_URL,
        token: Optional[str] = settings.GITHUB_TOKEN,
    ):
        self._client = client
        self.base_url = base_url.rstrip("/")
        self.token = token

    def _get_headers(self) -> dict:
        """Construct secure request headers without leaking secrets in logs."""
        headers = {
            "Accept": "application/vnd.github.v3+json",
            "User-Agent": "RepoQuest-Analysis-Engine/1.0",
        }
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        return headers

    async def _request(self, endpoint: str, params: Optional[dict] = None) -> httpx.Response:
        """
        Execute an HTTP GET request against the approved GitHub API endpoint.
        Handles rate limits, timeouts, not-found, and server errors safely.
        """
        url = f"{self.base_url}/{endpoint.lstrip('/')}"
        headers = self._get_headers()
        timeout = httpx.Timeout(limits.REQUEST_TIMEOUT_SECONDS, connect=10.0)

        should_close_client = False
        client = self._client
        if client is None:
            client = httpx.AsyncClient(timeout=timeout)
            should_close_client = True

        try:
            response = await client.get(url, headers=headers, params=params)

            # Check for unexpected redirects (R-15: do not follow to arbitrary hosts)
            if response.status_code in {301, 302, 307, 308}:
                raise GitHubAPIError(
                    f"GitHub API returned unexpected redirect HTTP {response.status_code}. Redirects are rejected for security."
                )

            # Check status codes
            if response.status_code == 404:
                raise RepositoryNotFoundError("Repository not found, is private, or revision does not exist.")

            if response.status_code in {403, 429}:
                # Check for rate limit exhaustion
                remaining = response.headers.get("x-ratelimit-remaining")
                if remaining == "0" or "rate limit" in response.text.lower():
                    raise RateLimitExceededError("GitHub API rate limit exceeded. Please configure GITHUB_TOKEN or wait.")
                raise GitHubAPIError(f"GitHub API access forbidden: HTTP {response.status_code}")

            if response.status_code >= 400:
                raise GitHubAPIError(f"GitHub API request failed with status HTTP {response.status_code}")

            return response

        except httpx.TimeoutException as exc:
            raise NetworkTimeoutError("GitHub API request timed out.") from exc
        except httpx.NetworkError as exc:
            raise GitHubAPIError(f"Network error communicating with GitHub API: {exc}") from exc
        finally:
            if should_close_client:
                await client.aclose()

    def _parse_json_dict(self, response: httpx.Response, context: str = "GitHub API response") -> dict:
        """
        Safely parse response JSON and verify it is a dictionary object.
        Normalizes invalid JSON or unexpected payload types into GitHubAPIError without leaking internals.
        """
        try:
            data = response.json()
        except Exception as exc:
            raise GitHubAPIError(f"Malformed or non-JSON response received from GitHub API for {context}.") from exc

        if not isinstance(data, dict):
            raise GitHubAPIError(f"Unexpected payload type received from GitHub API for {context}. Expected JSON object.")

        return data

    async def get_repository_metadata(self, owner: str, repo: str) -> RepositoryMetadata:
        """
        Fetch repository identity, default branch, description, and language.
        Endpoint: GET /repos/{owner}/{repo}
        """
        response = await self._request(f"repos/{owner}/{repo}")
        data = self._parse_json_dict(response, "repository metadata")

        return RepositoryMetadata(
            repository_id=f"{owner}/{repo}",
            owner=data.get("owner", {}).get("login", owner) if isinstance(data.get("owner"), dict) else owner,
            name=data.get("name", repo),
            html_url=data.get("html_url", f"https://github.com/{owner}/{repo}"),
            description=data.get("description"),
            default_branch=data.get("default_branch", "main"),
            analysed_revision="",  # Set after commit SHA resolution
            primary_language=data.get("language") or "Python",
        )

    async def resolve_commit_sha(self, owner: str, repo: str, revision: Optional[str] = None) -> str:
        """
        Resolve a branch, tag, or HEAD to a specific Git commit SHA.
        Endpoint: GET /repos/{owner}/{repo}/commits/{ref}
        """
        ref = revision or "HEAD"
        response = await self._request(f"repos/{owner}/{repo}/commits/{ref}")
        data = self._parse_json_dict(response, "commit resolution")
        sha = data.get("sha")
        if not sha:
            raise GitHubAPIError("Failed to resolve commit SHA from GitHub response.")
        return sha

    async def get_recursive_tree(self, owner: str, repo: str, commit_sha: str) -> Tuple[List[dict], bool]:
        """
        Fetch the full repository file tree recursively.
        Endpoint: GET /repos/{owner}/{repo}/git/trees/{commit_sha}?recursive=1
        """
        response = await self._request(f"repos/{owner}/{repo}/git/trees/{commit_sha}", params={"recursive": "1"})
        data = self._parse_json_dict(response, "git tree")
        tree_items = data.get("tree", [])
        if not isinstance(tree_items, list):
            raise GitHubAPIError("Unexpected tree payload: expected a list of tree entries.")
        is_truncated = bool(data.get("truncated", False))
        return tree_items, is_truncated

    def select_eligible_files(self, tree_items: List[dict]) -> Tuple[List[DiscoveredFile], int, List[str]]:
        """
        Filter tree items to select eligible Python source files and enforce limits (R-16).
        - Excludes non-Python files and hidden/virtualenv directories.
        - Enforces MAX_FILE_BYTES (500 KB per file).
        - Enforces MAX_TOTAL_BYTES (5 MB cumulative).
        - Enforces MAX_FILES (100 files cap).
        """
        eligible_files: List[DiscoveredFile] = []
        warnings: List[str] = []
        cumulative_bytes = 0
        total_python_discovered = 0

        for item in tree_items:
            # We only analyze blobs (files), not trees (directories)
            if item.get("type") != "blob":
                continue

            path = item.get("path", "")
            size = item.get("size", 0)
            sha = item.get("sha", "")

            # Filter for Python files
            if not path.endswith(".py"):
                continue

            # Check if file resides in an excluded directory
            parts = path.split("/")
            if any(part in EXCLUDED_DIR_PATTERNS or part.startswith(".") for part in parts[:-1]):
                continue

            total_python_discovered += 1

            # Limit 1: Per-file size limit (500 KB)
            if size > limits.MAX_FILE_BYTES:
                eligible_files.append(
                    DiscoveredFile(
                        path=path,
                        size_bytes=size,
                        sha=sha,
                        kind="python",
                        status="skipped_oversized",
                    )
                )
                warnings.append(
                    f"File '{path}' ({size:,} bytes) exceeds the single-file limit of {limits.MAX_FILE_BYTES:,} bytes and was skipped."
                )
                continue

            # Limit 2: Total file count limit (100 files)
            if len([f for f in eligible_files if f.status == "eligible"]) >= limits.MAX_FILES:
                eligible_files.append(
                    DiscoveredFile(
                        path=path,
                        size_bytes=size,
                        sha=sha,
                        kind="python",
                        status="skipped_limit",
                    )
                )
                warnings.append(
                    f"Repository exceeds the maximum limit of {limits.MAX_FILES} Python files. Remaining files were skipped."
                )
                continue

            # Limit 3: Aggregate byte limit (5 MB)
            if cumulative_bytes + size > limits.MAX_TOTAL_BYTES:
                eligible_files.append(
                    DiscoveredFile(
                        path=path,
                        size_bytes=size,
                        sha=sha,
                        kind="python",
                        status="skipped_limit",
                    )
                )
                warnings.append(
                    f"Aggregate source budget ({limits.MAX_TOTAL_BYTES:,} bytes) reached. Remaining files were skipped."
                )
                continue

            # File is eligible for ingestion
            cumulative_bytes += size
            eligible_files.append(
                DiscoveredFile(
                    path=path,
                    size_bytes=size,
                    sha=sha,
                    kind="python",
                    status="eligible",
                )
            )

        return eligible_files, total_python_discovered, warnings

    async def fetch_blob_content(self, owner: str, repo: str, sha: str, expected_size: Optional[int] = None) -> str:
        """
        Download and safely decode blob content as UTF-8 text (R-14: zero code execution).
        Validates actual decoded byte size against MAX_FILE_BYTES to protect against oversized content.
        Endpoint: GET /repos/{owner}/{repo}/git/blobs/{sha}
        """
        response = await self._request(f"repos/{owner}/{repo}/git/blobs/{sha}")
        data = self._parse_json_dict(response, "git blob")
        encoding = data.get("encoding", "")
        raw_content = data.get("content", "")

        if encoding == "base64":
            try:
                decoded_bytes = base64.b64decode(raw_content)
            except Exception as exc:
                raise GitHubAPIError(f"Failed to decode base64 content for blob {sha}: {exc}") from exc
        else:
            decoded_bytes = str(raw_content).encode("utf-8")

        actual_size = len(decoded_bytes)

        # Enforce actual decoded size limit (Item 1 & 2)
        if actual_size > limits.MAX_FILE_BYTES:
            raise ResourceLimitExceededError(
                f"Decoded file content ({actual_size:,} bytes) exceeds single-file limit of {limits.MAX_FILE_BYTES:,} bytes."
            )

        return decoded_bytes.decode("utf-8", errors="replace")

    async def ingest_repository(
        self,
        repository_url: str,
        revision: Optional[str] = None,
        fetch_contents: bool = True,
    ) -> IngestionResult:
        """
        Execute full repository ingestion pipeline:
        1. Validate URL & extract owner/repo.
        2. Retrieve metadata.
        3. Resolve commit SHA.
        4. Fetch recursive tree.
        5. Filter eligible Python files with resource limits.
        6. Fetch blob contents for eligible files up to budget.
        """
        owner, repo = parse_github_url(repository_url)
        metadata = await self.get_repository_metadata(owner, repo)

        target_ref = revision or metadata.default_branch
        commit_sha = await self.resolve_commit_sha(owner, repo, target_ref)
        metadata.analysed_revision = commit_sha

        tree_items, is_truncated = await self.get_recursive_tree(owner, repo, commit_sha)
        files, total_python, warnings = self.select_eligible_files(tree_items)

        if is_truncated:
            warnings.append(
                "GitHub reported a truncated tree (exceeded 100,000 objects). Analysis covers available files only."
            )

        # Download contents for eligible files
        if fetch_contents:
            for file_item in files:
                if file_item.status == "eligible" and file_item.sha:
                    try:
                        file_item.content = await self.fetch_blob_content(
                            owner, repo, file_item.sha, expected_size=file_item.size_bytes
                        )
                    except ResourceLimitExceededError as exc:
                        # Deceptive tree metadata or size explosion detected on download
                        file_item.status = "skipped_oversized"
                        file_item.content = None
                        warnings.append(
                            f"File '{file_item.path}' was skipped after download: actual decoded size exceeds {limits.MAX_FILE_BYTES:,} bytes."
                        )

        return IngestionResult(
            repository=metadata,
            files=files,
            total_files_discovered=len(tree_items),
            python_files_count=total_python,
            is_truncated=is_truncated,
            warnings=warnings,
        )
