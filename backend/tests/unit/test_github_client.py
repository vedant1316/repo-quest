"""
Unit tests for safe GitHub Ingestion Client.
Tests URL parsing, SSRF prevention, limit enforcement, and mocked HTTP responses.
Follows rules.md R-14, R-15, R-16, R-17, R-18, R-20.
"""

import base64
import json
import sys
import unittest
from pathlib import Path

# Add repo root to sys.path
REPO_ROOT = Path(__file__).resolve().parent.parent.parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

import httpx

from backend.app.core import limits
from backend.app.core.errors import (
    GitHubAPIError,
    InvalidRepositoryURLError,
    NetworkTimeoutError,
    RateLimitExceededError,
    RepositoryNotFoundError,
    ResourceLimitExceededError,
)
from backend.app.services.github_client import GitHubClient, parse_github_url


class TestGitHubUrlParsing(unittest.TestCase):
    """Verifies that public GitHub repository URLs are strictly validated and normalized (R-15)."""

    def test_valid_standard_url(self):
        owner, repo = parse_github_url("https://github.com/octocat/hello-python")
        self.assertEqual(owner, "octocat")
        self.assertEqual(repo, "hello-python")

    def test_valid_url_with_git_suffix(self):
        owner, repo = parse_github_url("https://github.com/pallets/flask.git")
        self.assertEqual(owner, "pallets")
        self.assertEqual(repo, "flask")

    def test_valid_url_with_trailing_slash(self):
        owner, repo = parse_github_url("https://github.com/django/django/")
        self.assertEqual(owner, "django")
        self.assertEqual(repo, "django")

    def test_valid_url_with_http_scheme(self):
        owner, repo = parse_github_url("http://github.com/psf/requests")
        self.assertEqual(owner, "psf")
        self.assertEqual(repo, "requests")

    def test_valid_url_with_www_subdomain(self):
        owner, repo = parse_github_url("https://www.github.com/fastapi/fastapi")
        self.assertEqual(owner, "fastapi")
        self.assertEqual(repo, "fastapi")

    def test_reject_empty_or_whitespace(self):
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("")
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("   ")

    def test_reject_unsupported_schemes(self):
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("ftp://github.com/owner/repo")
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("file:///etc/passwd")
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("git@github.com:owner/repo.git")

    def test_reject_non_github_hosts_ssrf_prevention(self):
        """Reject non-GitHub hosts to prevent SSRF vulnerabilities."""
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("https://gitlab.com/owner/repo")
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("https://127.0.0.1/owner/repo")
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("https://169.254.169.254/latest/meta-data")
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("https://evil-github.com/owner/repo")

    def test_reject_embedded_credentials(self):
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("https://user:password@github.com/owner/repo")

    def test_reject_non_standard_ports(self):
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("https://github.com:8080/owner/repo")

    def test_reject_path_traversal_and_invalid_identifiers(self):
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("https://github.com/../repo")
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("https://github.com/owner/..")
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("https://github.com/owner/repo/extra/path")
        with self.assertRaises(InvalidRepositoryURLError):
            parse_github_url("https://github.com/owner")

    def test_reject_url_encoded_path_traversal(self):
        """Ensure URL-encoded traversal characters (%2e%2e, %2f) are rejected (R-15)."""
        traversal_urls = [
            "https://github.com/owner/%2e%2e",
            "https://github.com/%2e%2e/repo",
            "https://github.com/owner/repo%2f%2e%2e",
            "https://github.com/owner%2f%2e%2e/repo",
            "https://github.com/owner/%2e%2e%2fetc%2fpasswd",
        ]
        for url in traversal_urls:
            with self.subTest(url=url):
                with self.assertRaises(InvalidRepositoryURLError):
                    parse_github_url(url)


class TestGitHubClientMocked(unittest.IsolatedAsyncioTestCase):
    """Verifies GitHub API interaction, response parsing, and error normalization using MockTransport."""

    async def test_get_repository_metadata_success(self):
        def handler(request: httpx.Request):
            self.assertEqual(request.url.path, "/repos/octocat/hello-python")
            return httpx.Response(
                200,
                json={
                    "name": "hello-python",
                    "owner": {"login": "octocat"},
                    "html_url": "https://github.com/octocat/hello-python",
                    "description": "A demo Python repository",
                    "default_branch": "main",
                    "language": "Python",
                },
            )

        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport) as mock_client:
            client = GitHubClient(client=mock_client)
            metadata = await client.get_repository_metadata("octocat", "hello-python")

            self.assertEqual(metadata.repository_id, "octocat/hello-python")
            self.assertEqual(metadata.name, "hello-python")
            self.assertEqual(metadata.owner, "octocat")
            self.assertEqual(metadata.default_branch, "main")
            self.assertEqual(metadata.primary_language, "Python")

    async def test_repository_not_found_raises_404(self):
        def handler(_: httpx.Request):
            return httpx.Response(404, json={"message": "Not Found"})

        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport) as mock_client:
            client = GitHubClient(client=mock_client)
            with self.assertRaises(RepositoryNotFoundError):
                await client.get_repository_metadata("octocat", "nonexistent-repo")

    async def test_rate_limit_exceeded_raises_error(self):
        def handler(_: httpx.Request):
            return httpx.Response(
                403,
                headers={"x-ratelimit-remaining": "0"},
                json={"message": "API rate limit exceeded for 127.0.0.1"},
            )

        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport) as mock_client:
            client = GitHubClient(client=mock_client)
            with self.assertRaises(RateLimitExceededError):
                await client.get_repository_metadata("octocat", "hello-python")

    async def test_redirect_responses_rejected_safely(self):
        """Reject 301, 302, 307, 308 redirect responses rather than following them or mistaking for 404."""
        for status_code in (301, 302, 307, 308):
            with self.subTest(status_code=status_code):
                def handler(_: httpx.Request):
                    return httpx.Response(status_code, headers={"Location": "https://evil.com/redirect"})

                transport = httpx.MockTransport(handler)
                async with httpx.AsyncClient(transport=transport) as mock_client:
                    client = GitHubClient(client=mock_client)
                    with self.assertRaises(GitHubAPIError) as ctx:
                        await client.get_repository_metadata("octocat", "hello-python")
                    self.assertIn("unexpected redirect", str(ctx.exception).lower())

    async def test_network_timeout_maps_to_network_timeout_error(self):
        """Network timeouts during HTTP calls normalize to NetworkTimeoutError."""
        def handler(_: httpx.Request):
            raise httpx.ReadTimeout("Connection timed out")

        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport) as mock_client:
            client = GitHubClient(client=mock_client)
            with self.assertRaises(NetworkTimeoutError):
                await client.get_repository_metadata("octocat", "hello-python")

    async def test_malformed_json_response_raises_normalized_error(self):
        """Malformed or HTML response bodies raise normalized GitHubAPIError without leaking internals."""
        def handler(_: httpx.Request):
            return httpx.Response(200, content=b"<html>502 Bad Gateway</html>", headers={"Content-Type": "text/html"})

        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport) as mock_client:
            client = GitHubClient(client=mock_client)
            with self.assertRaises(GitHubAPIError) as ctx:
                await client.get_repository_metadata("octocat", "hello-python")
            self.assertIn("malformed or non-json response", str(ctx.exception).lower())

    async def test_unexpected_json_payload_type_raises_normalized_error(self):
        """Non-dictionary JSON responses (e.g. JSON list) raise normalized GitHubAPIError."""
        def handler(_: httpx.Request):
            return httpx.Response(200, json=["unexpected", "list", "payload"])

        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport) as mock_client:
            client = GitHubClient(client=mock_client)
            with self.assertRaises(GitHubAPIError) as ctx:
                await client.get_repository_metadata("octocat", "hello-python")
            self.assertIn("unexpected payload type", str(ctx.exception).lower())

    async def test_resolve_commit_sha_success(self):
        def handler(request: httpx.Request):
            self.assertEqual(request.url.path, "/repos/octocat/hello-python/commits/main")
            return httpx.Response(200, json={"sha": "abc123def456"})

        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport) as mock_client:
            client = GitHubClient(client=mock_client)
            sha = await client.resolve_commit_sha("octocat", "hello-python", "main")
            self.assertEqual(sha, "abc123def456")

    async def test_get_recursive_tree_success(self):
        def handler(request: httpx.Request):
            self.assertEqual(request.url.path, "/repos/octocat/hello-python/git/trees/abc123def456")
            self.assertEqual(request.url.params.get("recursive"), "1")
            return httpx.Response(
                200,
                json={
                    "sha": "abc123def456",
                    "truncated": False,
                    "tree": [
                        {"path": "main.py", "type": "blob", "size": 500, "sha": "sha1"},
                        {"path": "README.md", "type": "blob", "size": 1000, "sha": "sha2"},
                    ],
                },
            )

        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport) as mock_client:
            client = GitHubClient(client=mock_client)
            tree_items, is_truncated = await client.get_recursive_tree("octocat", "hello-python", "abc123def456")
            self.assertEqual(len(tree_items), 2)
            self.assertFalse(is_truncated)

    def test_select_eligible_files_and_filtering(self):
        """Verifies Python filtering and excluded directory skipping."""
        client = GitHubClient()
        items = [
            {"path": "main.py", "type": "blob", "size": 500, "sha": "sha_main"},
            {"path": "package/module.py", "type": "blob", "size": 1200, "sha": "sha_mod"},
            {"path": "README.md", "type": "blob", "size": 300, "sha": "sha_readme"},  # Not python
            {"path": ".venv/lib.py", "type": "blob", "size": 400, "sha": "sha_venv"},   # Excluded dir
            {"path": "tests/__pycache__/cache.py", "type": "blob", "size": 100, "sha": "sha_cache"},  # Excluded
            {"path": "src", "type": "tree", "sha": "sha_tree"},                        # Tree, not blob
        ]

        files, count, warnings = client.select_eligible_files(items)
        self.assertEqual(count, 2)
        eligible_paths = [f.path for f in files if f.status == "eligible"]
        self.assertEqual(eligible_paths, ["main.py", "package/module.py"])

    def test_single_file_size_limit_enforcement(self):
        """Files exceeding MAX_FILE_BYTES (500 KB) are marked skipped_oversized."""
        client = GitHubClient()
        items = [
            {"path": "small.py", "type": "blob", "size": 1024, "sha": "sha_small"},
            {"path": "giant.py", "type": "blob", "size": limits.MAX_FILE_BYTES + 10, "sha": "sha_giant"},
        ]

        files, count, warnings = client.select_eligible_files(items)
        self.assertEqual(count, 2)
        self.assertEqual(files[0].status, "eligible")
        self.assertEqual(files[1].status, "skipped_oversized")
        self.assertTrue(any("exceeds the single-file limit" in w for w in warnings))

    def test_max_file_count_limit_enforcement(self):
        """Repositories with more than MAX_FILES (100) Python files are capped at 100."""
        client = GitHubClient()
        items = [
            {"path": f"module_{i}.py", "type": "blob", "size": 100, "sha": f"sha_{i}"}
            for i in range(120)
        ]

        files, count, warnings = client.select_eligible_files(items)
        self.assertEqual(count, 120)
        eligible = [f for f in files if f.status == "eligible"]
        skipped = [f for f in files if f.status == "skipped_limit"]
        self.assertEqual(len(eligible), limits.MAX_FILES)
        self.assertEqual(len(skipped), 20)
        self.assertTrue(any("maximum limit of 100" in w for w in warnings))

    def test_aggregate_total_bytes_limit_enforcement(self):
        """Enforces MAX_TOTAL_BYTES (5 MB cumulative budget)."""
        client = GitHubClient()
        # 12 files of MAX_FILE_BYTES (500 KB) each -> 10 * 500 KB = 5,000 KB <= 5 MB; 11th & 12th exceed 5 MB limit
        file_size = limits.MAX_FILE_BYTES
        items = [
            {"path": f"module_{i}.py", "type": "blob", "size": file_size, "sha": f"sha_{i}"}
            for i in range(12)
        ]

        files, count, warnings = client.select_eligible_files(items)
        self.assertEqual(count, 12)
        eligible = [f for f in files if f.status == "eligible"]
        skipped = [f for f in files if f.status == "skipped_limit"]
        self.assertEqual(len(eligible), 10)
        self.assertEqual(len(skipped), 2)
        self.assertEqual(skipped[0].path, "module_10.py")
        self.assertEqual(skipped[1].path, "module_11.py")
        self.assertTrue(any("Aggregate source budget" in w for w in warnings))

    async def test_fetch_blob_content_safe_decoding(self):
        """Verifies safe base64 decoding of source code without execution (R-14)."""
        raw_code = "def hello():\n    return 'world'\n"
        b64_content = base64.b64encode(raw_code.encode("utf-8")).decode("utf-8")

        def handler(request: httpx.Request):
            self.assertEqual(request.url.path, "/repos/octocat/hello-python/git/blobs/sha123")
            return httpx.Response(
                200,
                json={"sha": "sha123", "encoding": "base64", "content": b64_content},
            )

        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport) as mock_client:
            client = GitHubClient(client=mock_client)
            content = await client.fetch_blob_content("octocat", "hello-python", "sha123")
            self.assertEqual(content, raw_code)

    async def test_decoded_blob_exceeding_max_file_bytes_raises_error(self):
        """Decoded blob content exceeding MAX_FILE_BYTES (500 KB) raises ResourceLimitExceededError."""
        oversized_data = b"A" * (limits.MAX_FILE_BYTES + 1024)
        b64_content = base64.b64encode(oversized_data).decode("utf-8")

        def handler(_: httpx.Request):
            return httpx.Response(
                200,
                json={"sha": "sha_huge", "encoding": "base64", "content": b64_content},
            )

        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport) as mock_client:
            client = GitHubClient(client=mock_client)
            with self.assertRaises(ResourceLimitExceededError):
                await client.fetch_blob_content("octocat", "hello-python", "sha_huge")

    async def test_end_to_end_ingest_pipeline(self):
        """Verifies the complete ingestion pipeline with mocked GitHub API endpoints."""
        code_str = "import math\nprint(math.pi)\n"
        b64_code = base64.b64encode(code_str.encode("utf-8")).decode("utf-8")

        def handler(request: httpx.Request):
            path = request.url.path
            if path == "/repos/octocat/hello-python":
                return httpx.Response(
                    200,
                    json={
                        "name": "hello-python",
                        "owner": {"login": "octocat"},
                        "html_url": "https://github.com/octocat/hello-python",
                        "description": "Demo repo",
                        "default_branch": "main",
                        "language": "Python",
                    },
                )
            elif path == "/repos/octocat/hello-python/commits/main":
                return httpx.Response(200, json={"sha": "commit_sha_123"})
            elif path == "/repos/octocat/hello-python/git/trees/commit_sha_123":
                return httpx.Response(
                    200,
                    json={
                        "sha": "commit_sha_123",
                        "truncated": False,
                        "tree": [
                            {"path": "app.py", "type": "blob", "size": len(code_str), "sha": "blob_sha_1"},
                        ],
                    },
                )
            elif path == "/repos/octocat/hello-python/git/blobs/blob_sha_1":
                return httpx.Response(
                    200,
                    json={"sha": "blob_sha_1", "encoding": "base64", "content": b64_code},
                )
            return httpx.Response(404)

        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport) as mock_client:
            client = GitHubClient(client=mock_client)
            result = await client.ingest_repository("https://github.com/octocat/hello-python")

            self.assertEqual(result.repository.repository_id, "octocat/hello-python")
            self.assertEqual(result.repository.analysed_revision, "commit_sha_123")
            self.assertEqual(len(result.files), 1)
            self.assertEqual(result.files[0].path, "app.py")
            self.assertEqual(result.files[0].content, code_str)
            self.assertEqual(result.python_files_count, 1)

    async def test_truncated_tree_sets_flag_and_warning(self):
        """Truncated Git tree responses set is_truncated flag and append an advisory warning."""
        def handler(request: httpx.Request):
            path = request.url.path
            if path == "/repos/octocat/large-repo":
                return httpx.Response(200, json={"name": "large-repo", "owner": {"login": "octocat"}, "default_branch": "main"})
            elif path == "/repos/octocat/large-repo/commits/main":
                return httpx.Response(200, json={"sha": "sha_trunk"})
            elif path == "/repos/octocat/large-repo/git/trees/sha_trunk":
                return httpx.Response(
                    200,
                    json={
                        "sha": "sha_trunk",
                        "truncated": True,
                        "tree": [
                            {"path": "sample.py", "type": "blob", "size": 10, "sha": "blob1"},
                        ],
                    },
                )
            elif path == "/repos/octocat/large-repo/git/blobs/blob1":
                b64_content = base64.b64encode(b"x = 1\n").decode("utf-8")
                return httpx.Response(200, json={"sha": "blob1", "encoding": "base64", "content": b64_content})
            return httpx.Response(404)

        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport) as mock_client:
            client = GitHubClient(client=mock_client)
            result = await client.ingest_repository("https://github.com/octocat/large-repo")
            self.assertTrue(result.is_truncated)
            self.assertTrue(any("truncated tree" in w for w in result.warnings))

    async def test_declared_size_mismatch_and_oversized_blob_during_ingest(self):
        """Mismatched tree item (declared small, actual oversized) is caught, marked skipped, and warned."""
        oversized_data = b"B" * (limits.MAX_FILE_BYTES + 2048)
        b64_content = base64.b64encode(oversized_data).decode("utf-8")

        def handler(request: httpx.Request):
            path = request.url.path
            if path == "/repos/octocat/mismatch-repo":
                return httpx.Response(200, json={"name": "mismatch-repo", "owner": {"login": "octocat"}, "default_branch": "main"})
            elif path == "/repos/octocat/mismatch-repo/commits/main":
                return httpx.Response(200, json={"sha": "sha_head"})
            elif path == "/repos/octocat/mismatch-repo/git/trees/sha_head":
                return httpx.Response(
                    200,
                    json={
                        "sha": "sha_head",
                        "truncated": False,
                        "tree": [
                            # Tree metadata claims 100 bytes (passes pre-flight check)
                            {"path": "deceptive.py", "type": "blob", "size": 100, "sha": "sha_deceptive"},
                        ],
                    },
                )
            elif path == "/repos/octocat/mismatch-repo/git/blobs/sha_deceptive":
                return httpx.Response(200, json={"sha": "sha_deceptive", "encoding": "base64", "content": b64_content})
            return httpx.Response(404)

        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport) as mock_client:
            client = GitHubClient(client=mock_client)
            result = await client.ingest_repository("https://github.com/octocat/mismatch-repo")
            self.assertEqual(len(result.files), 1)
            self.assertEqual(result.files[0].path, "deceptive.py")
            self.assertEqual(result.files[0].status, "skipped_oversized")
            self.assertIsNone(result.files[0].content)
            self.assertTrue(any("actual decoded size exceeds" in w for w in result.warnings))


if __name__ == "__main__":
    unittest.main()

