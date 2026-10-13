# RepoQuest --- Learning Notes Workflow

**Purpose:** A lightweight, beginner-friendly learning and revision system for RepoQuest.  
**Companion Documents:** `agent.md`, `rules.md`, `phases.md`, `memory.md`, `architecture.md`, `prd.md`, `design.md`.

---

## 1. Overview and Learning Philosophy

RepoQuest is not just an application being built; it is a learning journey. While `memory.md` tracks verified implementation status and engineering handoffs, `learning-notes/` exists to help the developer understand, retain, and explain the architectural, algorithmic, and engineering concepts behind every feature.

### Core Principles

1. **Grounded in Verified Reality:** Notes are generated only after an approved implementation task has been executed and verified against real tests or commands. Never document hypothetical, unverified, or fabricated work.
2. **Beginner-Friendly Clarity:** Complex software engineering concepts (e.g., Abstract Syntax Trees, Directed Acyclic Graphs, FastAPI dependency injection, prompt injection mitigation) must be explained in clear, intuitive, and plain language with real analogies where helpful.
3. **Concise and Revision-Oriented:** Notes must be fast to scan, easy to revise before interviews, and organized logically.
4. **Living, Updated Documents:** As a phase progresses through individual tasks, update the existing phase notes incrementally rather than creating redundant or conflicting duplicate files.
5. **NotebookLM & Google Drive Ready:** Notes are structured with clean semantic Markdown headings, distinct Q&A pairs, and self-contained summaries so that Google Drive and NotebookLM can index them seamlessly for synthesis and audio overviews in the future.

---

## 2. Directory Structure

Future notes are organized by phase, matching the roadmap defined in `phases.md`:

```text
learning-notes/
├── README.md               <-- This workflow guide and note template
├── sync_notes.py           <-- Local Google Drive sync client (manual execution)
├── phase-00/               <-- Phase 0: Specification & Setup Readiness
│   └── notes.md
├── phase-01/               <-- Phase 1: Frontend Foundation
│   └── notes.md
├── phase-02/               <-- Phase 2: GitHub Ingestion & Python Static Analysis
│   └── notes.md
├── phase-03/               <-- Phase 3: Interactive Dependency Graph
│   └── notes.md
├── phase-04/               <-- Phase 4: AI Explanations
│   └── notes.md
├── phase-05/               <-- Phase 5: Exports & Local History
│   └── notes.md
└── phase-06/               <-- Phase 6: Quality, Security & Deployment
    └── notes.md
```

> **Note:** If a phase contains distinct, large sub-milestones (e.g., Phase 2 has 2A Backend Foundation, 2B Ingestion, 2C Static Analysis, 2D Integration), they can either be documented in modular sections within `phase-02/notes.md` or as focused sub-files like `phase-02/2A-backend-foundation.md`. By default, keeping a single cohesive `notes.md` per phase keeps revision straightforward.

---

## 3. Workflow for AI Agent and Developer

### Step 1: Complete and Verify Implementation
The agent works strictly within the currently approved phase and task, following `rules.md` (R-01, R-02, R-03, R-05) and `agent.md`. Tests and checks are executed and verified.

### Step 2: Task Approval & Memory Update
The agent reports what changed and updates `memory.md` with verified progress and next steps.

### Step 3: Note Generation / Update
Once the task is verified and approved:
- The agent creates or updates `learning-notes/phase-XX/notes.md`.
- Notes extract the **pedagogical essence** of what was just built:
  - What core concepts does this code demonstrate?
  - What does each file and function do?
  - What was the data flow?
  - What architectural decision was made and why?
  - What bug or gotcha occurred and how was it solved?
  - What self-test questions ensure mastery?

### Step 4: Review and Revision
The developer reads through the notes, tests themselves on the self-test questions, and uses the notes for interview prep.

---

## 4. Google Drive Sync & NotebookLM Readiness

### 4.1 Authoring Standards for NotebookLM
To ensure flawless future ingestion into NotebookLM and conversational grounding:
- **Strict Heading Hierarchy:** Use `H1` for title, `H2` for main categories, `H3` for concepts/subsections. Never skip heading levels.
- **Self-Contained Sections:** Avoid dangling pronouns (e.g., "it does this"); explicitly name components (e.g., "The `ImportResolver` resolves relative imports by..."). NotebookLM generates embeddings per chunk; self-contained context maximizes chunk relevance.
- **Explicit Concept Definitions:** Define terms cleanly when first introduced.
- **Dedicated Q&A Section:** NotebookLM thrives on FAQ/self-test question-and-answer pairs, enabling high-accuracy conversational querying.
- **No Private Secrets or Volatile Paths:** Do not include local absolute machine paths, tokens, or environment secrets. Use repository-relative paths (e.g., `backend/app/services/import_resolver.py`).

### 4.2 Local Google Drive Sync Client (`sync_notes.py`)
A lightweight, dependency-free sync client is available at `learning-notes/sync_notes.py`. It sends an approved phase's Markdown notes to a Google Apps Script web app endpoint via HTTP POST.

**Environment Variables Required:**
- `NOTES_SYNC_URL`: The URL of your deployed Google Apps Script web app (`https://script.google.com/macros/s/.../exec`).
- `NOTES_SYNC_TOKEN`: The shared secret authorization token. Never commit or hardcode this token.

**Usage Command (Manual Execution Only):**
Syncing is never performed automatically. When you are ready to sync an approved phase, run:

```bash
python learning-notes/sync_notes.py --phase phase-XX --file learning-notes/phase-XX/notes.md
```

**Security & Safeguards Enforced by Client:**
1. **Directory Boundary:** The target file must reside inside the `learning-notes/` directory.
2. **Size Cap:** Notes files cannot exceed 200 KB.
3. **Secret Protection:** `NOTES_SYNC_TOKEN` is never printed in terminal output, logs, or error messages.
4. **Zero Third-Party Dependencies:** Uses exclusively Python's standard library (`urllib.request`, `json`, `argparse`).

---

## 5. Phase Note Template

When creating or updating `learning-notes/phase-XX/notes.md`, use the following structure:

````markdown
# Phase XX: [Phase Name] --- Learning Notes

**Phase:** Phase XX  
**Status:** In Progress / Completed  
**Last Updated:** YYYY-MM-DD  
**Associated Roadmap Milestone:** `phases.md` (Section X)

---

## 1. Concepts Learned

*Explain the foundational engineering and computer science concepts learned or applied during this phase in beginner-friendly language.*

- **[Concept 1 Name]:** 
  - *What is it?* (Explain in plain English, with a real-world analogy if applicable.)
  - *Why do we use it in RepoQuest?* (Connection to our architecture and product goals.)
- **[Concept 2 Name]:**
  - *What is it?*
  - *Why do we use it in RepoQuest?*

---

## 2. Important Files and Functions

*Key files created or modified during this phase, their responsibilities, and how their functions operate.*

| File Path | Role / Responsibility | Key Functions / Classes | What They Do |
| :--- | :--- | :--- | :--- |
| `path/to/file.ext` | Core purpose in the architecture | `function_or_class_name()` | Plain-English description of input, logic, and output |

### Detailed Function Breakdown
- **`path/to/file.ext` -> `function_name()`**:
  - **Inputs:** Parameters and expected types.
  - **Outputs:** Return values and structure.
  - **Core Logic:** How it achieves its goal step-by-step.

---

## 3. Code Flow & Data Flow

*Trace how data moves through the system during a real operation in this phase.*

1. **Step 1 (Trigger / Entry Point):** User action or API request initiates the operation.
2. **Step 2 (Processing / Validation):** Data is validated, transformed, or parsed.
3. **Step 3 (Core Logic / Resolution):** Internal services process the data.
4. **Step 4 (Response / State Update):** Final outcome returned to caller or updated in state.

*(Optional: ASCII or Mermaid diagram illustrating the flow)*

---

## 4. Technical Decisions & Trade-Offs

*Explain why specific technical choices were made, what alternatives existed, and what trade-offs were accepted.*

- **Decision 1: [Title]**
  - **Choice Made:** What we decided to do.
  - **Alternatives Considered:** What other options existed (e.g., library X vs. standard library).
  - **Rationale & Trade-off:** Why we picked this approach (e.g., security, simplicity, no extra dependencies, strict MVP boundaries).

---

## 5. Errors Encountered & Solutions

*Document real errors, edge cases, bugs, or test failures that occurred during implementation, and how they were solved.*

- **Issue 1: [Error Name or Symptom]**
  - **Root Cause:** Why this happened (e.g., off-by-one error, relative import resolution failure, CORS issue).
  - **How It Was Diagnosed:** Commands run, logs checked, or tests that caught it.
  - **Fix Applied:** Exact code change or architectural adjustment made.
  - **Lesson Learned:** How to avoid or quickly spot this bug in the future.

---

## 6. Key Takeaways & Interview Talking Points

*Concise bullet points for quick revision. If an interviewer asks "How did you implement [feature] in RepoQuest?", use these points.*

- **Key Takeaway 1:** ...
- **Key Takeaway 2:** ...
- **Interview Hook:** "In RepoQuest, we approached [problem] by [solution], ensuring [benefit, e.g. static safety, no code execution, zero database overhead]..."

---

## 7. Self-Test Questions (Active Recall)

*Answer these questions without looking at the code to test your understanding.*

1. **Q: [Question testing a core concept]?**  
   **A:** [Direct, clear answer explaining the concept].

2. **Q: [Question testing an architectural or security decision]?**  
   **A:** [Direct, clear answer explaining why the decision was made].

3. **Q: [Question testing data flow or edge cases]?**  
   **A:** [Direct, clear answer tracing the flow or explaining the edge case].
````

---

## 6. Maintenance Rules

- **Do Not Duplicate:** If a task adds to a phase, add to the existing `learning-notes/phase-XX/notes.md`. Keep it unified.
- **Verify First:** Never write notes for unwritten or unverified code.
- **Preserve Documentation Integrity:** The primary source of truth for technical architecture remains `architecture.md`, for progress `memory.md`, and for rules `rules.md`. These learning notes are an educational synthesis for human understanding.
