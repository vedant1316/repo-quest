#!/usr/bin/env python3
"""
Phase 0 Test Runner: Validates Python AST parsing and import extraction statically.

Rules Enforced:
- NEVER executes or imports fixture files (rules.md R-14).
- Uses Python's built-in ast module (rules.md R-21).
- Compares extracted imports against expected_manifest.json ground truth.
"""

import ast
import json
import os
import sys
import unittest
from pathlib import Path

FIXTURES_DIR = Path(__file__).resolve().parent / "fixtures" / "python_ast"
MANIFEST_PATH = FIXTURES_DIR / "expected_manifest.json"


class ImportExtractor(ast.NodeVisitor):
    """AST Visitor that extracts import and from-import statements."""

    def __init__(self):
        self.imports = []

    def visit_Import(self, node: ast.Import):
        for alias in node.names:
            self.imports.append({
                "name": alias.name,
                "is_from": False,
                "level": 0,
            })
        self.generic_visit(node)

    def visit_ImportFrom(self, node: ast.ImportFrom):
        module_name = node.module or ""
        imported_names = [alias.name for alias in node.names]
        self.imports.append({
            "name": module_name,
            "is_from": True,
            "level": node.level,
            "imported_names": imported_names,
        })
        self.generic_visit(node)


class TestASTFixture(unittest.TestCase):
    """Validates AST extraction on known fixtures without code execution."""

    @classmethod
    def setUpClass(cls):
        with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
            cls.manifest = json.load(f)

    def test_fixture_parsing_and_extraction(self):
        files_manifest = self.manifest["files"]

        for rel_path, expected in files_manifest.items():
            full_path = FIXTURES_DIR / rel_path
            self.assertTrue(full_path.exists(), f"Fixture file missing: {rel_path}")

            content = full_path.read_text(encoding="utf-8")

            if not expected.get("syntax_valid", True):
                # Verify that syntax error is caught properly
                with self.assertRaises(SyntaxError, msg=f"Expected SyntaxError for {rel_path}"):
                    ast.parse(content, filename=str(full_path))
                continue

            # Parse statically
            tree = ast.parse(content, filename=str(full_path))
            self.assertIsInstance(tree, ast.Module, f"Parsed tree should be ast.Module for {rel_path}")

            # Extract imports
            extractor = ImportExtractor()
            extractor.visit(tree)

            # Compare extracted imports with expected
            expected_imports = expected.get("imports", [])
            self.assertEqual(
                len(extractor.imports),
                len(expected_imports),
                f"Import count mismatch for {rel_path}: got {extractor.imports}, expected {expected_imports}",
            )

            for actual_imp, exp_imp in zip(extractor.imports, expected_imports):
                self.assertEqual(actual_imp["name"], exp_imp["name"])
                self.assertEqual(actual_imp["is_from"], exp_imp["is_from"])
                self.assertEqual(actual_imp["level"], exp_imp["level"])
                if "imported_names" in exp_imp:
                    self.assertEqual(actual_imp.get("imported_names"), exp_imp["imported_names"])

    def test_canonical_edge_semantics(self):
        """Verifies that edges follow: source = importing file, target = imported project file (R-22)."""
        edges = self.manifest.get("canonical_edges", [])
        self.assertTrue(len(edges) >= 4, "Should have at least 4 canonical edges in fixture")

        for edge in edges:
            self.assertIn("source", edge)
            self.assertIn("target", edge)
            self.assertEqual(edge["kind"], "internal_import")
            # Verify that both source and target files exist in the fixture
            self.assertTrue((FIXTURES_DIR / edge["source"]).exists())
            self.assertTrue((FIXTURES_DIR / edge["target"]).exists())


if __name__ == "__main__":
    unittest.main()
