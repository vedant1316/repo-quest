# RepoQuest

> A Python-first codebase exploration tool that turns public GitHub repositories into interactive dependency maps, grounded AI explanations, and downloadable documentation.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python: 3.12+](https://img.shields.io/badge/Python-3.12%2B-blue.svg)](https://www.python.org/)
[![Node: 20+](https://img.shields.io/badge/Node-20%2B-green.svg)](https://nodejs.org/)

---

## 1. Overview

RepoQuest helps students and onboarding developers quickly understand unfamiliar open-source Python repositories without running untrusted code. By combining safe static analysis (`ast`), interactive visual graphs (`React Flow`), and bounded AI explanations, RepoQuest provides a clear starting point for code navigation.

### Key Capabilities (MVP Scope)
- **Public GitHub Import:** Safe repository retrieval using GitHub REST API.
- **Python Static Analysis:** Deterministic import resolution via Python's built-in `ast` parser (no code execution).
- **Interactive Dependency Graph:** Visual file-to-file relationships with explicit edge semantics (`importing file -> imported project file`).
- **Grounded AI Explanations:** Explanations of repository architecture and selected files based strictly on retrieved source and analysis evidence.
- **Documentation Exports:** Downloadable dependency graph (PNG, SVG) and comprehensive analysis reports (PDF, Markdown).
- **Local Browser History:** Lightweight recent-repository tracking stored in `localStorage` (no accounts or database required).

---

## 2. Project Specifications & Architecture

RepoQuest follows a strict phase-gated engineering methodology. Documentation lives in the repository root:

| Document | Purpose |
| :--- | :--- |
| [`prd.md`](prd.md) | Product scope, user personas, MVP requirements, and acceptance criteria. |
| [`architecture.md`](architecture.md) | Technical stack, data contracts, module boundaries, security, and API shapes. |
| [`rules.md`](rules.md) | Mandatory coding standards, security constraints, and testing rules. |
| [`phases.md`](phases.md) | Phase roadmap (Phase 0 through Phase 6) and checkpoint exit gates. |
| [`design.md`](design.md) | Visual design tokens, dark theme, UI states, and accessibility standards. |
| [`memory.md`](memory.md) | Verified implementation progress, technical decisions, and next actions. |
| [`agent.md`](agent.md) | AI coding agent operational instructions and workflow rules. |

---

## 3. Technology Stack

- **Frontend:** React + Vite, Tailwind CSS, React Flow (interactive graphs).
- **Backend:** Python 3.12+, FastAPI, Pydantic, Python `ast` (static parsing).
- **Testing:** Pytest (backend), Vitest/React Testing Library (frontend).
- **Storage:** Browser `localStorage` for recent repositories (stateless backend; no database in MVP).

---

## 4. Prerequisites & Setup

### Prerequisites
- **Python:** 3.12 or newer
- **Node.js:** v20 or newer (npm v10+)
- **Git:** 2.40 or newer

### Local Environment Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/vedant1316/repo-quest.git
   cd repo-quest
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` to configure optional API keys (`GITHUB_TOKEN`, `AI_API_KEY`).

3. **Verify Python AST Parsing (Phase 0 Fixture):**
   ```bash
   python tests/test_ast_fixture.py
   ```

---

## 5. Learning Notes Workflow

RepoQuest includes a companion learning workflow to document architectural insights and prepare for technical discussions:

- **Documentation & Template:** See [`learning-notes/README.md`](learning-notes/README.md).
- **Phase Notes:** Maintained incrementally under `learning-notes/phase-XX/notes.md`.
- **Google Drive Sync Client:** A lightweight client (`learning-notes/sync_notes.py`) allows manual syncing of verified phase notes:
  ```bash
  python learning-notes/sync_notes.py --phase phase-00 --file learning-notes/phase-00/notes.md
  ```

---

## 6. Implementation Roadmap

- [x] **Phase 0:** Specification and Setup Readiness (Setup, fixtures, baseline contracts)
- [ ] **Phase 1:** Frontend Foundation (UI shell, Tailwind tokens, mock states)
- [ ] **Phase 2:** GitHub Ingestion & Python Static Analysis (FastAPI, AST parsing, graph model)
- [ ] **Phase 3:** Interactive Dependency Graph (React Flow canvas, navigation)
- [ ] **Phase 4:** AI Explanations (Server-side provider adapter, bounded prompts)
- [ ] **Phase 5:** Exports & Local History (PNG/SVG, PDF/Markdown, localStorage)
- [ ] **Phase 6:** Quality, Security, and Deployment (Full audit, deployment verification)

---

## 7. License

MIT License. See [LICENSE](LICENSE) for details.
