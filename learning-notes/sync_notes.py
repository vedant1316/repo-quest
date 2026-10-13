#!/usr/bin/env python3
"""
RepoQuest - Learning Notes Sync Client
Sends an approved phase's Markdown notes to a Google Apps Script web app endpoint.

Requirements & Safeguards:
- Uses only the Python standard library (no external dependencies).
- Reads NOTES_SYNC_URL and NOTES_SYNC_TOKEN from environment variables.
- Enforces HTTPS for NOTES_SYNC_URL to prevent plaintext token transmission.
- Requires explicit manual execution (never runs automatically).
- Validates the target file is inside the 'learning-notes/' directory.
- Enforces a 200 KB maximum file size limit.
- Safely handles Google Apps Script 302 redirects without re-posting the body or token.
- Detects Google account sign-in redirections, HTML error pages, and JSON failure payloads.
- Sanitizes logs and error output to never leak secret tokens (raw or URL-encoded).
"""

import argparse
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

MAX_FILE_SIZE_BYTES = 200 * 1024  # 200 KB
TIMEOUT_SECONDS = 30


def sanitize_message(message: str, token: str) -> str:
    """Mask the secret token if present in any string (raw or URL-encoded)."""
    if not token or not message:
        return str(message) if message is not None else ""
    clean = str(message).replace(token, "[REDACTED]")
    try:
        quoted = urllib.parse.quote(token)
        if quoted and quoted != token:
            clean = clean.replace(quoted, "[REDACTED]")
    except Exception:
        pass
    return clean


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Sync RepoQuest learning notes to Google Drive via Google Apps Script web app."
    )
    parser.add_argument(
        "--phase",
        dest="phase",
        help="Phase identifier (e.g., phase-00, phase-01)",
    )
    parser.add_argument(
        "--file",
        dest="file_path",
        help="Path to the Markdown notes file (e.g., learning-notes/phase-00/notes.md)",
    )
    parser.add_argument(
        "pos_phase",
        nargs="?",
        help="Positional phase identifier (optional fallback if --phase is omitted)",
    )
    parser.add_argument(
        "pos_file",
        nargs="?",
        help="Positional notes file path (optional fallback if --file is omitted)",
    )

    args = parser.parse_args()
    phase = (args.phase or args.pos_phase or "").strip()
    file_arg = (args.file_path or args.pos_file or "").strip()

    if not phase or not file_arg:
        print(
            "Error: Both a phase identifier and a notes file path are required.\n"
            "Usage: python learning-notes/sync_notes.py --phase <phase-id> --file <path/to/notes.md>",
            file=sys.stderr,
        )
        return 1

    # Retrieve and validate environment variables
    sync_url = os.environ.get("NOTES_SYNC_URL", "").strip()
    sync_token = os.environ.get("NOTES_SYNC_TOKEN", "").strip()

    if not sync_url:
        print(
            "Error: Environment variable 'NOTES_SYNC_URL' is not set.\n"
            "Please set NOTES_SYNC_URL to your Google Apps Script web app URL.",
            file=sys.stderr,
        )
        return 1

    if not sync_url.startswith("https://"):
        print(
            "Security Error: 'NOTES_SYNC_URL' must use HTTPS (e.g. 'https://script.google.com/...').\n"
            "Transmitting sync tokens over unencrypted HTTP is prohibited.",
            file=sys.stderr,
        )
        return 1

    if not sync_token:
        print(
            "Error: Environment variable 'NOTES_SYNC_TOKEN' is not set.\n"
            "Please set NOTES_SYNC_TOKEN to your authorization token.",
            file=sys.stderr,
        )
        return 1

    # Validate directory boundaries
    script_dir = Path(__file__).resolve().parent
    target_path = Path(file_arg).resolve()

    if not target_path.exists():
        print(f"Error: Notes file not found: {file_arg}", file=sys.stderr)
        return 1

    if not target_path.is_file():
        print(f"Error: Target path is not a file: {file_arg}", file=sys.stderr)
        return 1

    try:
        target_path.relative_to(script_dir)
    except ValueError:
        print(
            f"Security Error: Notes file must be located inside the 'learning-notes/' directory.\n"
            f"Target path resolved to: {target_path}",
            file=sys.stderr,
        )
        return 1

    # Validate file size
    try:
        file_size = target_path.stat().st_size
    except OSError as e:
        print(f"Error accessing file: {e}", file=sys.stderr)
        return 1

    if file_size > MAX_FILE_SIZE_BYTES:
        print(
            f"Error: File size ({file_size} bytes) exceeds the maximum allowed limit of "
            f"200 KB ({MAX_FILE_SIZE_BYTES} bytes).",
            file=sys.stderr,
        )
        return 1

    # Read notes content
    try:
        with open(target_path, "r", encoding="utf-8") as f:
            content = f.read()
    except Exception as e:
        print(f"Error reading file {target_path.name}: {e}", file=sys.stderr)
        return 1

    # Prepare HTTP POST request
    payload = {
        "token": sync_token,
        "phase": phase,
        "content": content,
    }

    try:
        data_bytes = json.dumps(payload).encode("utf-8")
    except Exception as e:
        print(f"Error encoding payload: {e}", file=sys.stderr)
        return 1

    req = urllib.request.Request(
        sync_url,
        data=data_bytes,
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "User-Agent": "RepoQuest-NotesSync/1.0",
        },
        method="POST",
    )

    print(f"Syncing notes for '{phase}' from '{target_path.name}' ({file_size} bytes)...")

    # Dispatch request with redirection handling, response validation, and token masking
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT_SECONDS) as response:
            status_code = response.status
            final_url = response.geturl()
            raw_response = response.read().decode("utf-8", errors="replace")

            # 1. Detect redirection to Google Sign-In or HTML error pages
            if "accounts.google.com" in final_url or "<html" in raw_response.lower():
                print(
                    "Sync failed: Received Google login or HTML error page instead of API response.\n"
                    "Please ensure your Google Apps Script Web App is deployed with:\n"
                    "  - Execute as: 'Me'\n"
                    "  - Who has access: 'Anyone'",
                    file=sys.stderr,
                )
                return 1

            # 2. Parse and evaluate JSON response
            try:
                resp_json = json.loads(raw_response)
                if isinstance(resp_json, dict):
                    # Check for explicit failure flags
                    is_error = False
                    if resp_json.get("status") in ("error", "failed", "unauthorized"):
                        is_error = True
                    elif resp_json.get("success") is False or resp_json.get("ok") is False:
                        is_error = True
                    elif resp_json.get("result") in ("error", "failed"):
                        is_error = True
                    elif "error" in resp_json and resp_json.get("error"):
                        is_error = True

                    if is_error:
                        err_msg = (
                            resp_json.get("error")
                            or resp_json.get("message")
                            or resp_json.get("details")
                            or "Sync rejected by endpoint"
                        )
                        clean_err = sanitize_message(str(err_msg), sync_token)
                        print(f"Sync rejected by endpoint: {clean_err}", file=sys.stderr)
                        return 1

                    # Successful JSON response
                    success_msg = resp_json.get("message") or resp_json.get("result") or "Notes synced successfully."
                    clean_msg = sanitize_message(str(success_msg), sync_token)
                    print(f"Success: {clean_msg}")
                    return 0

                # JSON primitive or list response
                clean_resp = sanitize_message(str(resp_json), sync_token)
                print(f"Success: {clean_resp}")
                return 0

            except json.JSONDecodeError:
                # 3. Handle non-JSON responses
                stripped = raw_response.strip()
                if stripped.upper() in ("OK", "SUCCESS"):
                    print(f"Success: {stripped}")
                    return 0

                # Unexpected non-JSON response is considered unsuccessful
                clean_snippet = sanitize_message(stripped[:300], sync_token)
                print(
                    f"Sync failed: Expected JSON response from Google Apps Script, got:\n{clean_snippet}",
                    file=sys.stderr,
                )
                return 1

    except urllib.error.HTTPError as e:
        try:
            body = e.read().decode("utf-8", errors="replace")
            clean_body = sanitize_message(body[:500], sync_token)
        except Exception:
            clean_body = ""
        print(f"HTTP Error {e.code}: {e.reason}", file=sys.stderr)
        if clean_body:
            print(f"Response details: {clean_body}", file=sys.stderr)
        return 1

    except urllib.error.URLError as e:
        clean_reason = sanitize_message(str(e.reason), sync_token)
        print(f"Network error communicating with sync endpoint: {clean_reason}", file=sys.stderr)
        return 1

    except TimeoutError:
        print(
            f"Error: Request timed out after {TIMEOUT_SECONDS} seconds while contacting sync endpoint.",
            file=sys.stderr,
        )
        return 1

    except Exception as e:
        clean_err = sanitize_message(str(e), sync_token)
        print(f"Unexpected error during sync: {clean_err}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
