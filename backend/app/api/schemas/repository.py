"""
Pydantic schemas for repository ingestion, metadata, and files.
Follows architecture.md Section 6.1, 6.2 and rules.md R-10, R-18.
"""

from typing import List, Optional
from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    """Incoming request to analyze a public GitHub repository."""

    repository_url: str = Field(description="Public GitHub repository URL (e.g. https://github.com/owner/repo)")
    revision: Optional[str] = Field(default=None, description="Optional branch, tag, or commit SHA")


class RepositoryMetadata(BaseModel):
    """Canonical repository identity and metadata (architecture.md 6.1)."""

    repository_id: str = Field(description="Unique repository identifier in owner/name format")
    owner: str = Field(description="Repository owner/organization")
    name: str = Field(description="Repository name")
    html_url: str = Field(description="Web URL for the GitHub repository")
    description: Optional[str] = Field(default=None, description="Repository description")
    default_branch: str = Field(default="main", description="Default branch name")
    analysed_revision: str = Field(description="Resolved commit SHA analyzed")
    primary_language: Optional[str] = Field(default="Python", description="Primary repository language")


class DiscoveredFile(BaseModel):
    """Metadata and content for an eligible source file (architecture.md 6.2)."""

    path: str = Field(description="Repository-relative POSIX file path")
    size_bytes: int = Field(description="File size in bytes")
    sha: str = Field(description="Git object SHA")
    kind: str = Field(default="python", description="File type classification")
    status: str = Field(default="discovered", description="Ingestion status (eligible, skipped_oversized, skipped_limit)")
    content: Optional[str] = Field(default=None, description="Raw source content if fetched; None if metadata only")


class IngestionResult(BaseModel):
    """Output of the GitHub repository retrieval stage."""

    repository: RepositoryMetadata
    files: List[DiscoveredFile] = Field(default_factory=list)
    total_files_discovered: int = Field(default=0, description="Total files in repository tree")
    python_files_count: int = Field(default=0, description="Eligible Python files discovered")
    is_truncated: bool = Field(default=False, description="True if GitHub tree was truncated due to repository size")
    warnings: List[str] = Field(default_factory=list, description="Ingestion warnings and limit advisories")
