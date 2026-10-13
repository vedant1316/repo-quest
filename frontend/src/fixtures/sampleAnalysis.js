/**
 * Canonical test fixture for Phase 1 frontend development and demonstration.
 * Visibly marked as test data in compliance with rules.md R-08 and phases.md Phase 1 exit criteria.
 */

export const SAMPLE_ANALYSIS = {
  is_test_fixture: true,
  fixture_label: 'DEVELOPMENT TEST FIXTURE (Phase 1 Frontend Prototype)',
  analysis_id: 'test-fixture-uuid-001',
  status: 'ready', // 'ready', 'partial', or 'failed'
  repository: {
    repository_id: 'octocat/hello-python',
    owner: 'octocat',
    name: 'hello-python',
    html_url: 'https://github.com/octocat/hello-python',
    description: 'A structured Python CLI application demonstrating modular package design and dependency routing.',
    default_branch: 'main',
    analysed_revision: '7f9a2c1b4e6d8',
    primary_language: 'Python',
    stars: 1240,
    forks: 310,
  },
  coverage: {
    files_discovered: 12,
    python_files_analysed: 7,
    files_skipped: 1,
    syntax_errors: 0,
    total_source_bytes: 8420,
    analysis_duration_ms: 420,
  },
  files: [
    {
      path: 'main.py',
      name: 'main.py',
      kind: 'python',
      size_bytes: 980,
      analysis_status: 'analysed',
      is_entry_point: true,
      entry_point_reason: 'Top-level script with if __name__ == "__main__" block',
      imports: [
        { name: 'config', is_from: false, level: 0 },
        { name: 'core.engine', is_from: false, level: 0 },
      ],
      source: `#!/usr/bin/env python3
"""Main CLI entry point for the Hello Python application."""

import sys
import config
from core.engine import WorkflowEngine


def main():
    print(f"Starting {config.APP_NAME} v{config.VERSION}...")
    engine = WorkflowEngine(debug=config.DEBUG_MODE)
    result = engine.run_pipeline("sample_input.txt")
    print(f"Pipeline finished with status: {result}")


if __name__ == "__main__":
    main()
`,
    },
    {
      path: 'config.py',
      name: 'config.py',
      kind: 'python',
      size_bytes: 420,
      analysis_status: 'analysed',
      is_entry_point: false,
      imports: [
        { name: 'os', is_from: false, level: 0 },
      ],
      source: `"""Application configuration settings."""

import os

APP_NAME = "HelloPython"
VERSION = "1.0.0"
DEBUG_MODE = os.getenv("DEBUG", "false").lower() == "true"
MAX_WORKERS = int(os.getenv("MAX_WORKERS", "4"))
`,
    },
    {
      path: 'core/__init__.py',
      name: '__init__.py',
      kind: 'python',
      size_bytes: 140,
      analysis_status: 'analysed',
      is_entry_point: false,
      imports: [
        { name: '.engine', is_from: true, level: 1 },
      ],
      source: `"""Core package initialization."""

from .engine import WorkflowEngine

__all__ = ["WorkflowEngine"]
`,
    },
    {
      path: 'core/engine.py',
      name: 'engine.py',
      kind: 'python',
      size_bytes: 1450,
      analysis_status: 'analysed',
      is_entry_point: false,
      imports: [
        { name: '.parser', is_from: true, level: 1 },
        { name: 'utils.helpers', is_from: false, level: 0 },
      ],
      source: `"""Workflow execution engine orchestrating parser and helpers."""

from .parser import InputParser
from utils.helpers import sanitize_text, calculate_digest


class WorkflowEngine:
    def __init__(self, debug=False):
        self.debug = debug
        self.parser = InputParser()

    def run_pipeline(self, filepath):
        if self.debug:
            print(f"[DEBUG] Parsing file: {filepath}")
        raw_data = self.parser.load(filepath)
        clean = sanitize_text(raw_data)
        digest = calculate_digest(clean)
        return {"status": "SUCCESS", "digest": digest}
`,
    },
    {
      path: 'core/parser.py',
      name: 'parser.py',
      kind: 'python',
      size_bytes: 820,
      analysis_status: 'analysed',
      is_entry_point: false,
      imports: [
        { name: 'json', is_from: false, level: 0 },
        { name: 'utils.helpers', is_from: false, level: 0 },
      ],
      source: `"""Input parsing and structural verification."""

import json
from utils.helpers import format_log


class InputParser:
    def load(self, source_path):
        format_log(f"Loading data from {source_path}")
        return '{"records": [1, 2, 3], "status": "active"}'
`,
    },
    {
      path: 'utils/__init__.py',
      name: '__init__.py',
      kind: 'python',
      size_bytes: 120,
      analysis_status: 'analysed',
      is_entry_point: false,
      imports: [],
      source: `"""Utilities package initializer."""
`,
    },
    {
      path: 'utils/helpers.py',
      name: 'helpers.py',
      kind: 'python',
      size_bytes: 940,
      analysis_status: 'analysed',
      is_entry_point: false,
      imports: [
        { name: 'hashlib', is_from: false, level: 0 },
      ],
      source: `"""String sanitization, cryptographic digests, and logger utilities."""

import hashlib


def sanitize_text(text: str) -> str:
    """Trim whitespace and strip control characters."""
    return text.strip()


def calculate_digest(text: str) -> str:
    """Compute sha256 checksum."""
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:12]


def format_log(msg: str) -> None:
    """Format diagnostic message."""
    print(f"[REPOQUEST-LOG] {msg}")
`,
    },
  ],
  graph: {
    nodes: [
      { id: 'main.py', path: 'main.py', label: 'main.py', kind: 'entry_point', status: 'analysed' },
      { id: 'config.py', path: 'config.py', label: 'config.py', kind: 'module', status: 'analysed' },
      { id: 'core/__init__.py', path: 'core/__init__.py', label: 'core/__init__.py', kind: 'package', status: 'analysed' },
      { id: 'core/engine.py', path: 'core/engine.py', label: 'core/engine.py', kind: 'module', status: 'analysed' },
      { id: 'core/parser.py', path: 'core/parser.py', label: 'core/parser.py', kind: 'module', status: 'analysed' },
      { id: 'utils/__init__.py', path: 'utils/__init__.py', label: 'utils/__init__.py', kind: 'package', status: 'analysed' },
      { id: 'utils/helpers.py', path: 'utils/helpers.py', label: 'utils/helpers.py', kind: 'module', status: 'analysed' },
    ],
    edges: [
      {
        id: 'main.py->config.py',
        source: 'main.py',
        target: 'config.py',
        kind: 'internal_import',
        evidence: ['import config'],
      },
      {
        id: 'main.py->core/engine.py',
        source: 'main.py',
        target: 'core/engine.py',
        kind: 'internal_import',
        evidence: ['from core.engine import WorkflowEngine'],
      },
      {
        id: 'core/__init__.py->core/engine.py',
        source: 'core/__init__.py',
        target: 'core/engine.py',
        kind: 'internal_import',
        evidence: ['from .engine import WorkflowEngine'],
      },
      {
        id: 'core/engine.py->core/parser.py',
        source: 'core/engine.py',
        target: 'core/parser.py',
        kind: 'internal_import',
        evidence: ['from .parser import InputParser'],
      },
      {
        id: 'core/engine.py->utils/helpers.py',
        source: 'core/engine.py',
        target: 'utils/helpers.py',
        kind: 'internal_import',
        evidence: ['from utils.helpers import sanitize_text, calculate_digest'],
      },
      {
        id: 'core/parser.py->utils/helpers.py',
        source: 'core/parser.py',
        target: 'utils/helpers.py',
        kind: 'internal_import',
        evidence: ['from utils.helpers import format_log'],
      },
    ],
  },
  ai_explanation: {
    scope: 'repository',
    summary: 'The repository represents a modular Python pipeline CLI application. Execution originates in main.py, which initializes configuration from config.py and triggers the WorkflowEngine in core/engine.py. Data parsing is delegated to core/parser.py, while cryptographic digests and string sanitization are handled by reusable utility helpers in utils/helpers.py.',
    architecture_overview: [
      { component: 'Entry & Configuration', files: ['main.py', 'config.py'], description: 'Initializes runtime environment and parses command-line arguments.' },
      { component: 'Execution Core', files: ['core/engine.py', 'core/parser.py'], description: 'Drives pipeline flow and transforms input payloads.' },
      { component: 'Support Utilities', files: ['utils/helpers.py'], description: 'Provides pure helper functions for hashing, sanitization, and logging.' },
    ],
    grounding_citations: ['main.py:L7-L14', 'core/engine.py:L11-L18', 'utils/helpers.py:L6-L16'],
    provider_status: 'mock_ready',
    model: 'Grounded AST Model (Development Mode)',
  },
  warnings: [
    'Static imports represent discovered internal project dependencies; dynamic runtime paths are not simulated.',
    '1 non-Python file was skipped from static dependency parsing.',
  ],
};

export const PARTIAL_SAMPLE_ANALYSIS = {
  ...SAMPLE_ANALYSIS,
  analysis_id: 'test-fixture-partial-002',
  status: 'partial',
  coverage: {
    ...SAMPLE_ANALYSIS.coverage,
    files_skipped: 3,
    syntax_errors: 1,
  },
  warnings: [
    'Warning: 1 file contained syntax errors and could not be parsed: legacy/broken_parser.py.',
    'Warning: 3 files exceeded maximum individual source size limit (50 KB) and were skipped.',
    'Analysis completed partially with 7/10 Python files mapped.',
  ],
};
