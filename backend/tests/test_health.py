"""
Unit and integration tests for FastAPI backend foundation, health check endpoint,
and monorepo package startup resolution.
Verifies architecture.md Section 8.1 and rules.md R-17, R-20.
"""

import importlib
import os
import sys
import unittest
from pathlib import Path

# Ensure repository root is on sys.path so backend is imported as a package
REPO_ROOT = Path(__file__).resolve().parent.parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from fastapi import FastAPI
from fastapi.testclient import TestClient
from uvicorn.importer import import_from_string

from backend.app.main import create_app
from backend.app.core.config import settings


class TestHealthEndpoint(unittest.TestCase):
    """Verifies that the FastAPI backend foundation and health route function correctly."""

    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.client = TestClient(cls.app)

    def test_uvicorn_import_string_resolves_reliably(self):
        """Verifies uvicorn backend.app.main:app command string imports the app object correctly."""
        loaded_app = import_from_string("backend.app.main:app")
        self.assertIsInstance(loaded_app, FastAPI)

    def test_package_import_from_repository_root(self):
        """Verifies backend.app.main module imports with correct relative child references."""
        module = importlib.import_module("backend.app.main")
        self.assertTrue(hasattr(module, "app"))
        self.assertTrue(hasattr(module, "create_app"))

    def test_health_check_returns_200_ok(self):
        """GET /api/v1/health should return HTTP 200 with status='ok'."""
        response = self.client.get(f"{settings.API_V1_PREFIX}/health")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data, {"status": "ok"})

    def test_health_check_does_not_leak_secrets_or_internals(self):
        """Verifies health response never leaks environment keys, filepaths, or tokens (R-17)."""
        response = self.client.get(f"{settings.API_V1_PREFIX}/health")
        payload_str = response.text.lower()
        self.assertNotIn("token", payload_str)
        self.assertNotIn("secret", payload_str)
        self.assertNotIn("path", payload_str)
        self.assertNotIn("c:\\", payload_str)
        self.assertNotIn("/home", payload_str)

    def test_nonexistent_route_returns_standard_error_format(self):
        """Requesting an invalid endpoint returns normalized JSON 404 error (R-20)."""
        response = self.client.get(f"{settings.API_V1_PREFIX}/nonexistent-route-for-testing")
        self.assertEqual(response.status_code, 404)
        data = response.json()
        self.assertIn("error", data)
        self.assertEqual(data["error"]["code"], "NOT_FOUND")
        self.assertIn("message", data["error"])

    def test_cors_preflight_for_allowed_origin(self):
        """OPTIONS request from approved frontend origin receives proper CORS headers."""
        headers = {
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        }
        response = self.client.options(f"{settings.API_V1_PREFIX}/health", headers=headers)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers.get("access-control-allow-origin"), "http://localhost:5173")


if __name__ == "__main__":
    unittest.main()
