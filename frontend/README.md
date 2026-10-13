# RepoQuest Frontend

Phase 1 React + Vite client for RepoQuest: Python codebase architecture and dependency graph explorer.

## Tech Stack
- **Framework:** React 19 + Vite
- **Language:** JavaScript (ESNext / JSX)
- **Styling:** Tailwind CSS v3 with semantic design tokens defined in `design.md`
- **Icons:** Lucide React
- **Testing:** Vitest + React Testing Library + JSDOM

## Available Scripts

In the `frontend/` directory, you can run:

```bash
# Start local development server (with HMR)
npm run dev

# Run all unit and integration tests
npm test

# Build optimized production bundle
npm run build

# Preview production build locally
npm run preview
```

## Structure
- `src/app/`: Core application container and layout states (`idle`, `loading`, `ready`, `partial`, `failed`).
- `src/components/common/`: Shared UI atoms (Buttons, Modals, Badges, Navbar).
- `src/components/repository/`: URL input form, repository overview header, recent history drawer.
- `src/components/explorer/`: File tree navigator and source code viewer.
- `src/components/graph/`: Interactive SVG file dependency visualization canvas.
- `src/components/explanations/`: Architecture explanation and citations panel.
- `src/components/exports/`: Export modal for diagrams (PNG/SVG) and reports (Markdown/PDF).
- `src/fixtures/`: Canonical sample analysis fixtures (`SAMPLE_ANALYSIS`, `PARTIAL_SAMPLE_ANALYSIS`).
- `src/services/`: API abstractions for future Phase 2 backend integration.
- `src/utils/`: GitHub URL validation and bounded `localStorage` management.
- `src/test/`: Comprehensive unit and state integration test suites.
