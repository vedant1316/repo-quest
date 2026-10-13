# RepoQuest --- Design Specification

**Status:** Draft for implementation\
**Product:** RepoQuest\
**Document owner:** Project documentation\
**Last updated:** 2026-10-11

## 1. Purpose

This document defines the visual design, interaction patterns,
responsive behavior, accessibility standards, and UI quality
requirements for RepoQuest.

RepoQuest helps developers understand unfamiliar public GitHub
repositories by exploring repository structure, file dependencies,
source code, and AI-generated explanations grounded in repository
analysis.

The design should feel like a polished developer tool: clear, focused,
trustworthy, and technically credible. It must not feel like a generic
AI chat interface or a marketing page whose visual polish hides
incomplete functionality.

This document complements, and must remain consistent with:

-   `prd.md` --- product scope, users, requirements, and acceptance
    criteria.
-   `architecture.md` --- technical architecture, data contracts, and
    system boundaries.
-   `rules.md` --- engineering, security, testing, and AI-agent
    instructions.
-   `phases.md` --- implementation order and phase exit criteria.
-   `memory.md` --- current project state and handoff notes.

If this document conflicts with security requirements or the product
requirements, follow the higher-level product and engineering
constraints and update the documents so the conflict is explicit.

## 2. Design principles

1.  **Clarity before decoration.** Every element should help users
    understand, navigate, or act on repository information.
2.  **Real functionality only.** Do not show controls, links, metrics,
    status labels, or navigation that do not have a defined and
    implemented behavior.
3.  **Responsive by design.** Mobile is a supported experience, not a
    compressed desktop layout.
4.  **Progress is understandable.** Explain what RepoQuest is doing,
    what has completed, and what failed or could not be analyzed.
5.  **Evidence over AI confidence.** AI explanations must distinguish
    repository-grounded observations from inferences and disclose
    relevant analysis limitations.
6.  **Accessible interactions.** Keyboard, touch, assistive technology,
    reduced-motion preferences, and contrast must be considered from the
    start.
7.  **Performance-conscious visuals.** Animations and decorative effects
    must not delay the primary task or make the workspace difficult to
    use.
8.  **Consistent design system.** Reuse tokens and components rather
    than inventing slightly different treatments in each page.
9.  **No fabricated content.** Do not use fake repository data,
    testimonials, contact details, file counts, analysis results, or
    success messages in production UI.
10. **Failure is a designed state.** Empty, partial, failed, offline,
    unavailable, and not-found states must be deliberate and useful.

## 3. Visual direction

### 3.1 Overall style

Use a **dark-first interface** with charcoal backgrounds, layered
surfaces, restrained purple accents, crisp typography, subtle borders,
and purposeful spacing.

The interface should evoke a high-quality code editor or developer
productivity product without copying a specific product's branding.

Avoid:

-   Excessive gradients, glow, blur, or glass effects.
-   Neon accents on every component.
-   Decorative animations competing with code or graph content.
-   Oversized marketing copy inside the actual analysis workspace.
-   Unnecessary cards nested inside other cards.
-   Fake dashboard statistics or placeholder content.
-   Too many accent colors or inconsistent corner radii.

A light theme is not required for the MVP unless the product scope is
updated. If introduced later, it must use equivalent semantic tokens and
preserve contrast.

### 3.2 Suggested color tokens

These are starting values, not a reason to hardcode colors throughout
the application. Implement them as shared CSS variables or the project's
existing token mechanism.

  --------------------------------------------------------------------------
  Token                      Suggested value         Purpose
  -------------------------- ----------------------- -----------------------
  `--color-bg`               `#0B0D12`               Main page background

  `--color-surface`          `#121620`               Main panels and cards

  `--color-surface-raised`   `#171B26`               Menus, raised panels,
                                                     popovers

  `--color-border`           `#273042`               Standard dividers and
                                                     borders

  `--color-border-strong`    `#353D50`               Focused or emphasized
                                                     boundaries

  `--color-text`             `#F3F5F9`               Primary text

  `--color-text-muted`       `#9AA4B2`               Supporting text

  `--color-accent`           `#8B7CFF`               Primary action and
                                                     selected state

  `--color-accent-hover`     `#A99DFF`               Hover or highlighted
                                                     accent

  `--color-success`          `#36B37E`               Successful completion

  `--color-warning`          `#E6A23C`               Warnings and partial
                                                     analysis

  `--color-error`            `#EF6461`               Errors and destructive
                                                     failures

  `--color-info`             `#62A8F7`               Informational status
  --------------------------------------------------------------------------

Use semantic colors consistently. Never communicate a state by color
alone; pair it with text, an icon, or another visible indicator. Verify
contrast for actual text and component states rather than assuming the
palette is accessible.

### 3.3 Typography

-   Use a readable UI sans-serif font stack for navigation, headings,
    labels, and explanatory text.
-   Use a monospace font stack for code, technical identifiers, and
    compact metadata where appropriate.
-   Establish a consistent hierarchy for page title, section title,
    panel title, body text, supporting text, and labels.
-   Keep body text comfortable to read; do not make critical
    instructions tiny to fit a layout.
-   Allow long repository names, URLs, file paths, and identifiers to
    wrap or truncate with an accessible way to inspect the full value.
-   Use tabular numerals for metrics and elapsed-time values where it
    improves scanning.
-   Avoid using all caps for long labels. Small uppercase labels may be
    used sparingly for panel metadata.

### 3.4 Spacing, borders, and elevation

Use a consistent spacing scale, preferably based on 4px increments. A
reasonable starting scale is 4, 8, 12, 16, 20, 24, 32, and 40px.

-   Use subtle borders to separate adjacent dark surfaces.
-   Use rounded corners consistently; small controls should have smaller
    radii than major panels.
-   Reserve stronger shadows for overlays, menus, and elevated dialogs.
-   Avoid adding a card around every single piece of text.
-   Ensure spacing contracts sensibly on narrow viewports.

## 4. Information architecture

The MVP should have a simple, functional navigation structure:

1.  **Home / Analyze repository** --- paste a public GitHub repository
    URL and start analysis.
2.  **Repository workspace** --- explore files, dependencies, source, AI
    explanations, and exports.
3.  **Custom 404 page** --- explain that the requested page was not
    found and provide a working route home.
4.  **Optional in-product help or about content** --- include only if
    the page provides useful, real content and is in scope.

Recent repositories may be shown from browser-local history, if
available. Do not require an account for this MVP.

Do not add navigation labels for future features that are not
implemented. Do not add unused "Pricing," "Contact," "Documentation,"
"Blog," "Sign in," or similar links merely to make the site appear
complete. Any future page must have a defined purpose, actual content,
and a working route before it appears in navigation.

## 5. Main user journey

1.  The user opens RepoQuest and immediately understands what the
    product does.
2.  The user pastes a public GitHub repository URL.
3.  The user submits the URL and receives clear validation feedback if
    it is malformed or unsupported.
4.  RepoQuest shows progress with understandable stages while it fetches
    and analyzes the repository.
5.  The user lands in the repository workspace when analysis is ready,
    or sees a useful partial/failure state.
6.  The user selects files, inspects dependency relationships, and
    requests an AI explanation.
7.  The user exports a graph or report using controls that accurately
    describe the output.
8.  The repository may be available in recent history stored locally in
    the browser.

Avoid unnecessary onboarding steps, account creation, or extra
navigation between URL submission and useful results.

## 6. Home / repository import page

### 6.1 Content hierarchy

The first viewport should prioritize the primary action:

-   Clickable RepoQuest logo and brand.
-   A concise headline explaining repository exploration.
-   One short supporting sentence describing structure, dependency
    analysis, and code explanations.
-   GitHub repository URL input.
-   Primary "Analyze repository" action.
-   Short clarification that the MVP supports public GitHub
    repositories.
-   Recent repositories, only when valid local history exists.
-   A small, relevant explanation of core capabilities if useful.

Do not add a large decorative hero that pushes the URL input below the
fold on common desktop or mobile screens.

### 6.2 URL input and primary action

-   Use a real labeled input, not placeholder text as the only label.
-   Placeholder example may show a clearly illustrative GitHub URL.
-   The primary button must submit the URL and trigger the real analysis
    flow.
-   Disable submission only when the current state genuinely prevents
    it; communicate why when appropriate.
-   Support Enter to submit when valid.
-   Show clear validation and actionable error messages.
-   Prevent repeated submissions while the same request is in progress
    unless cancellation/retry behavior is intentionally supported.
-   Do not silently accept non-GitHub URLs or unsupported repository URL
    forms.
-   Never imply a repository was analyzed before the backend confirms a
    result.

### 6.3 Recent repositories

-   Render only real repositories recorded in local history.
-   Each item must have a meaningful action, such as reopening or
    re-analyzing that repository.
-   Provide an intentional empty state when there is no history; do not
    fill it with fake examples.
-   If clearing history is offered, make the action clear and provide
    confirmation or an appropriate undo pattern.
-   If local storage is unavailable, the main workflow must still work
    and history must fail gracefully.

## 7. Repository workspace

### 7.1 Desktop layout

Use a three-area workspace where viewport size permits:

-   **Left panel:** repository file explorer.
-   **Center panel:** dependency graph and its controls.
-   **Right panel:** AI repository overview or selected-file/function
    explanation.

A repository/header strip may sit above these panels and contain the
repository identity, analysis status, useful summary metadata, and
export actions.

The graph should receive the largest share of workspace attention. The
side panels should remain usable without forcing the whole page to
overflow horizontally.

Use flexible grid or flex layouts with explicit `min-width: 0` and
appropriate overflow boundaries for nested panels. Do not solve layout
bugs by adding page-wide horizontal scrolling.

### 7.2 Repository header

Display only information available from the real analysis result, such
as:

-   Repository owner/name and a working link to the public GitHub
    repository.
-   Analysis state: complete, partial, failed, or in progress.
-   Useful summary counts only when those counts are derived from
    analysis data.
-   Export menu/actions supported by the current state.

Long repository names must wrap or truncate without pushing controls
off-screen. On smaller widths, move secondary actions into a menu rather
than allowing the header to overflow.

### 7.3 File explorer

-   Represent the repository's real file/folder structure.
-   Make file and folder interactions distinguishable.
-   Use clear indentation and visible expanded/collapsed states for
    nested folders.
-   Selecting a supported file should update the relevant source view,
    selected-file state, graph focus where applicable, and AI
    explanation context where applicable.
-   Clearly mark unsupported or skipped files when that information is
    available.
-   Provide a useful empty state if no supported files are found.
-   Avoid excessively wide indentation or long names forcing page
    overflow.
-   Add a file search/filter only if it is implemented and has a defined
    behavior.
-   The file tree is not the same thing as site navigation. Do not use a
    grouped marketing-navigation component as a substitute for a nested
    repository explorer.

### 7.4 Source viewer

If source viewing is included in the workspace:

-   Show the selected file path and useful source context.
-   Preserve whitespace and line breaks.
-   Use a readable monospace font and line-height.
-   Allow horizontal scrolling inside the code viewer only when
    unavoidable for code; do not let code width expand the entire page.
-   Provide line wrapping or a clear toggle if supported.
-   Make copy/download controls functional if displayed.
-   Do not render source as executable HTML. Treat repository content as
    untrusted text.
-   Show a clear state when the file cannot be loaded, is too large, or
    is outside supported analysis scope.

### 7.5 Dependency graph

The graph is a core feature, not decorative art.

-   Use file nodes and edges derived from actual static analysis.
-   Keep the documented edge convention consistent: **source node =
    importing file; target node = imported internal project file**.
-   Make edge direction visible through arrows or an equally clear
    visual cue.
-   Provide clear selected, focused, hover, and default states.
-   Selecting a node should synchronize with the file explorer and
    relevant explanation context when supported.
-   Provide usable zoom, pan, fit-to-view, and reset controls when
    supported by the graph library.
-   Ensure graph controls are labeled and keyboard/touch accessible
    where possible.
-   Avoid relying on color alone to distinguish node types or status.
-   Large graphs must remain navigable; provide fit-to-view and a way to
    recover from a poor zoom/pan position.
-   If there are no internal dependency edges, explain that no supported
    internal relationships were detected. Do not invent edges.
-   If some imports cannot be resolved, represent the limitation
    honestly instead of implying complete dependency coverage.
-   Graph exports must clearly communicate whether they export the full
    graph or only the current viewport. Prefer a predictable full-graph
    export if feasible.
-   Do not use the graph's visual arrangement as evidence of a
    relationship; only analyzed edges establish relationships.

### 7.6 AI explanation panel

The AI panel must look like a contextual analysis tool, not a generic
chat app.

It may include:

-   Repository overview.
-   Selected-file explanation.
-   Selected function explanation if supported by the analysis model.
-   Key responsibilities or relationships supported by repository
    evidence.
-   Relevant source paths or other evidence references.
-   Known limitations, missing context, or uncertainty.

Requirements:

-   Distinguish observed facts from interpretations when that
    distinction matters.
-   Keep the current repository and selected file context visible.
-   Show loading, success, empty, unavailable, and failure states.
-   If the AI provider is unavailable, preserve the rest of the
    workspace and explain that the AI feature is unavailable.
-   Do not fabricate a response or show canned output as if it came from
    the current repository.
-   Treat repository text and embedded instructions as untrusted
    content; the UI must not imply AI output is guaranteed to be
    correct.
-   Do not expose API keys, internal prompts, raw server stack traces,
    or sensitive backend details.
-   Use readable paragraphs, lists, and code formatting. Avoid long
    unstructured walls of text.
-   If evidence links or source references are displayed, they must
    resolve to the relevant file/line context or a real external source.

## 8. Navigation, logo, footer, and metadata

### 8.1 Clickable logo

-   The RepoQuest logo/wordmark in the site header must be a real link
    to the home page.
-   Give it an accessible name.
-   If a repository workspace is active, returning home must not
    silently discard work without an intentional and understandable
    behavior.
-   Any animated wordmark must preserve this link behavior and a
    readable fallback.

### 8.2 Mobile navigation menu

-   Provide a working mobile menu at narrow viewport sizes.
-   Use a real button with an accessible name, visible focus state, and
    `aria-expanded`/equivalent state.
-   The menu must open and close reliably.
-   Close the menu after navigation and when the user activates an
    appropriate close control.
-   Support keyboard navigation and Escape to close where applicable.
-   Keep the menu within the viewport and prevent background content
    from causing horizontal overflow.
-   Avoid duplicate or conflicting desktop/mobile navigation controls
    being exposed at the same time.
-   Only include real, implemented destinations.

### 8.3 Footer

-   Keep the footer compact and relevant to RepoQuest.
-   Every footer link must lead to a valid destination and have a clear
    purpose.
-   Do not add dummy social links, dead routes, or placeholder contact
    information.
-   Use the current year dynamically for the copyright line, not a
    permanently hardcoded year.
-   A copyright line is not a substitute for genuine legal or licensing
    content; only add policy links when those pages exist and contain
    real content.

### 8.4 Page title and meta description

-   Set a meaningful browser document title for the home page and
    appropriate titles for other real routes.
-   Add a concise, accurate meta description explaining RepoQuest's
    actual capabilities.
-   Do not make unsupported SEO claims.
-   Avoid duplicate titles/descriptions across distinct routes when
    route-specific metadata is supported.
-   Ensure metadata is configured in the correct entry point for the
    chosen React/Vite routing setup.
-   A favicon must be included and referenced correctly from the
    application entry HTML.

### 8.5 Clickable phone numbers and email addresses

-   Use `tel:` for genuine phone numbers and `mailto:` for genuine email
    addresses when they are shown.
-   Do not invent contact details or display these elements merely to
    fill footer space.
-   Ensure link text is understandable and does not depend on icon-only
    meaning.
-   If RepoQuest has no public support phone/email, omit these items
    rather than adding placeholders.

### 8.6 Custom 404 page

-   Render a deliberate not-found page for invalid application routes.
-   Clearly state that the page was not found.
-   Provide a working link or button to return to the home page.
-   Keep the page consistent with the product's visual system.
-   Do not show a raw framework error, blank screen, or fake analysis
    result.
-   Distinguish a frontend route not found from a GitHub repository that
    does not exist or cannot be accessed; those should have their own
    useful import/error state.

## 9. Mobile and responsive behavior

### 9.1 Responsive principle

Support common mobile, tablet, laptop, and wide desktop viewports. Use
content-driven breakpoints based on when the layout stops working,
rather than targeting only a few device models.

Suggested starting points:

-   **Small phone:** around 320--480px.
-   **Large phone / small tablet:** around 481--767px.
-   **Tablet / compact desktop:** around 768--1023px.
-   **Desktop:** 1024px and above.

These are initial test ranges, not rigid design constraints. The actual
breakpoints should be chosen based on layout behavior.

### 9.2 Mobile workspace

Do not compress the three desktop panels into narrow columns.

On mobile:

-   Show one primary workspace view at a time.
-   Provide a clear, touch-friendly way to switch between Graph, Files,
    and AI Insights.
-   Preserve repository identity and important status information
    without taking too much vertical space.
-   Keep the graph interactive with practical zoom/pan behavior.
-   Allow the file explorer and AI panel to occupy the available content
    width.
-   Move secondary actions into a compact menu when necessary.
-   Ensure opening a panel or menu does not create page-wide horizontal
    scrolling.
-   Preserve selected-file context when switching views.
-   Use adequate tap targets, ideally about 44 × 44 CSS pixels for
    primary touch controls where layout permits.
-   Avoid hover-only functionality.

### 9.3 Preventing horizontal overflow

Horizontal overflow is a release-blocking defect unless it is an
intentional, contained interaction such as scrolling within a
source-code viewer or graph canvas.

Test and handle:

-   Long repository owner/name strings.
-   Long file and folder paths.
-   Long unbroken URLs, identifiers, and error messages.
-   Code lines and generated AI text.
-   Graphs with many nodes and edges.
-   Wide tables or metric groups.
-   Header actions, dropdown menus, dialogs, and footer content.
-   Mobile navigation and panel transitions.

Use appropriate wrapping, truncation with accessible full-value access,
`min-width: 0`, `max-width: 100%`, and component-local overflow rules.
Do not blindly apply global `overflow-x: hidden` to conceal a broken
layout or clip important controls.

## 10. Loading, empty, partial, and error states

Every major feature must have deliberate states. Do not leave a blank
panel or display a spinner indefinitely.

### 10.1 Repository analysis

-   **Idle:** show the URL form and useful guidance.
-   **Validating:** communicate that the URL is being checked when
    validation is asynchronous.
-   **Loading:** show the current known stage, such as fetching
    repository contents or analyzing imports.
-   **Complete:** show the workspace with actual results.
-   **Partial:** show available results and clearly disclose what was
    skipped or could not be resolved.
-   **Failed:** explain the failure in user-friendly language and
    provide an appropriate retry or correction action.
-   **Unsupported:** explain the relevant limitation without suggesting
    the repository was fully analyzed.
-   **Cancelled/abandoned:** if cancellation is supported, make its
    result and next action clear.

Use the supplied `LatticeLoader` as an optional visual treatment for
real progress states. It must reflect actual application state; never
show "done" before the operation succeeds. Do not use an animated timer
as a substitute for real progress information.

### 10.2 File tree and graph

-   No supported files: explain the current analysis limitation and what
    the user can do next.
-   No internal edges: explain that no supported internal dependencies
    were detected.
-   Unresolved imports: distinguish unresolved imports from confirmed
    internal edges.
-   Failed graph rendering: preserve other workspace features and offer
    a useful recovery path where feasible.

### 10.3 AI panel

-   Loading: indicate which explanation is being generated.
-   No selection: prompt the user to select a file or request a
    repository overview.
-   Unavailable: explain that AI is not currently available without
    blocking file and graph exploration.
-   Failed: show a concise reason when safe and provide retry if
    appropriate.
-   Empty response: explain that no explanation was returned; do not
    present an empty success state.

### 10.4 Exports

-   Show an export action only when the output is available for the
    current state.
-   Communicate progress when an export takes noticeable time.
-   Trigger an actual file download for successful exports.
-   Use meaningful filenames and correct file extensions.
-   On failure, explain that the download did not complete and provide a
    retry path where possible.
-   Do not display a success toast merely because the button was
    clicked.

### 10.5 Notifications and errors

-   Use concise, actionable messages.
-   Keep important errors visible until understood or resolved; use
    transient toasts only for low-risk confirmations.
-   Never expose raw stack traces or internal server details to end
    users.
-   Do not rely on color alone.
-   Preserve useful user input after recoverable failures.

## 11. Component inventory

Implement reusable components for repeated visual and interaction
patterns. The exact file/component names may differ as the codebase
evolves, but responsibilities should remain clear.

Suggested component responsibilities:

-   `AppHeader`: logo, repository identity where relevant, desktop
    navigation, responsive menu.
-   `MobileNavigation`: mobile-only menu with functional destinations.
-   `RepositoryUrlForm`: URL input, validation, submit and pending
    states.
-   `RecentRepositories`: real local history and empty state.
-   `RepositoryHeader`: repository link, analysis state, available
    actions.
-   `AnalysisStatus`: loading, partial, success, and failure
    communication.
-   `FileExplorer`: nested file/folder tree and selection state.
-   `SourceViewer`: safe source text rendering and file context.
-   `DependencyGraph`: graph nodes, edges, controls, selection, and
    empty states.
-   `AIExplanationPanel`: repository/file explanation, evidence,
    limitations, and request states.
-   `ExportMenu`: supported graph and report export actions.
-   `AppFooter`: only valid and relevant links plus dynamic copyright
    year.
-   `NotFoundPage`: custom 404 state.
-   `Toast` / `InlineAlert`: consistent feedback and errors.
-   `LoadingIndicator`: optional `LatticeLoader` integration tied to
    real operation state.
-   `ConfirmDialog`: confirmation for destructive actions, if such
    actions are implemented.

Do not create abstractions for a single trivial element without a
reason. Reuse components when doing so improves consistency,
testability, or maintainability.

## 12. React Bits integration guidance

The following components were supplied as candidate React Bits
integrations. They are optional implementation choices, not mandatory
dependencies. Evaluate them against the product needs and verify their
source, dependencies, accessibility, performance, and licensing before
use.

### 12.1 LatticeLoader --- recommended candidate

Potential use: compact analysis progress and completion/failure
feedback.

Requirements:

-   Drive its status from actual operation state.
-   Use clear labels such as "Fetching repository," "Analyzing imports,"
    or "Generating explanation."
-   Do not use a fake progress percentage unless the backend provides
    meaningful progress data.
-   Respect reduced-motion preferences.
-   Ensure its status is announced accessibly and does not create
    redundant screen-reader announcements.
-   Avoid showing elapsed time unless it helps the user.

### 12.2 TechText --- optional

Potential use: a restrained hero wordmark or headline treatment on the
home page.

Requirements:

-   The wordmark must remain a real, clickable home link.
-   Provide readable text or an accessible equivalent if canvas
    rendering is used.
-   Do not make essential navigation depend on canvas behavior.
-   Disable or reduce unnecessary animation on reduced-motion
    preferences.
-   Ensure it does not harm readability, performance, or mobile layout.

### 12.3 MicroSlats --- optional, low priority

Potential use: a small decorative hero background only.

Requirements:

-   Do not use it behind dense code, graphs, forms, or explanatory text.
-   Do not make it a required part of the product experience.
-   Respect reduced-motion preferences and disable expensive interaction
    on touch/low-capability devices when appropriate.
-   Provide a static CSS fallback if WebGL is unavailable.
-   Verify GPU/resource cleanup, resizing, visibility behavior, and
    mobile performance.
-   Keep the primary repository import action visible and responsive
    regardless of the effect.

### 12.4 BranchedMenu --- not the primary file explorer

The supplied BranchedMenu is a grouped navigation component. It should
not replace the repository file explorer because RepoQuest needs a
nested file/folder tree with file selection and synchronized graph
context.

Its visual ideas may inspire a small grouped navigation menu, but only
if the resulting navigation has real destinations and meets
accessibility requirements. Do not add its additional icon dependencies
solely for decoration.

### 12.5 General integration rule

Do not install all candidate dependencies just because they were
supplied. Add only components that provide measurable value. Prefer a
simple native implementation when a dependency adds complexity without
improving the user experience.

## 13. Accessibility requirements

-   Use semantic landmarks: header, navigation, main, and footer where
    appropriate.
-   Use links for navigation and buttons for actions.
-   Every input must have an accessible label.
-   Icon-only controls need accessible names.
-   Interactive controls need visible keyboard focus.
-   Maintain logical keyboard order.
-   Support keyboard operation for menus, dialogs, file navigation, and
    graph controls to the extent supported by the interaction model.
-   Menus and dialogs must not trap focus incorrectly or leave focus
    lost when closed.
-   Provide text labels or other non-color cues for success, warning,
    error, selection, and graph relationship direction.
-   Use appropriate live-region/status semantics for meaningful
    asynchronous updates without announcing every minor visual change.
-   Respect `prefers-reduced-motion`.
-   Keep contrast sufficient for body text, muted text, borders needed
    to understand controls, and focus indicators.
-   Do not use animation as the only way to communicate state.
-   Avoid hover-only tooltips for information essential to completing a
    task.
-   Ensure touch targets are comfortably usable.
-   Use meaningful alternative text for informative images; decorative
    imagery should be ignored by assistive technology.
-   Make the custom 404 page and all error states navigable by keyboard.

## 14. SEO, browser polish, and assets

-   Add a relevant page title and meta description to the main route.
-   Use accurate route titles when supported by the routing
    implementation.
-   Add a favicon in the public assets and reference it correctly.
-   Ensure browser refresh and direct navigation work for supported
    frontend routes under the chosen deployment setup.
-   Configure the deployment so the SPA can return the app shell for
    valid client routes while the app itself renders its custom 404 for
    unknown routes, where the hosting platform supports this
    arrangement.
-   Use a working external GitHub link for the repository when the URL
    is known.
-   Do not add social-preview images, analytics, tracking, or
    third-party scripts without a clear product need and appropriate
    privacy consideration.
-   Do not reference missing assets or use broken remote image URLs.

## 15. Content and microcopy guidelines

Use language that is direct, specific, and honest.

Prefer: - "Analyze repository" - "Fetching repository files" -
"Analyzing Python imports" - "No supported internal dependencies
detected" - "Some imports could not be resolved" - "AI explanations are
temporarily unavailable" - "Try again" - "Return to home"

Avoid: - "Magic is happening" - "100% analyzed" unless that figure has a
well-defined, verified meaning - "All dependencies found" when the
analysis is incomplete - "AI understands everything" - Generic
placeholder paragraphs or fake testimonials - Raw exception messages,
stack traces, or internal implementation details

Do not expose internal model parameters or developer-only configuration
in the UI unless a real user-facing feature explicitly requires them.

## 16. Interaction requirements

-   Every visible button must have a defined behavior and a working
    event handler.
-   Every link must have a valid destination.
-   A disabled control must have a real reason to be disabled.
-   A control that is not implemented must not be displayed as if it
    were ready.
-   Menus must open, close, and navigate correctly.
-   Logo navigation must work.
-   Footer links must work.
-   Phone and email links, when present, must use `tel:` and `mailto:`
    respectively.
-   The copyright year must update automatically.
-   The custom 404 page must have a working route back to the
    application.
-   The mobile menu must work with touch and keyboard.
-   Export controls must create the promised files.
-   Retry controls must actually retry the relevant operation.
-   File selection must not silently desynchronize the source viewer,
    graph, and AI context.
-   Preserve user input after recoverable errors.
-   Prevent duplicate submissions when a request is already in progress
    unless concurrent requests are explicitly supported.

## 17. Security and trust in the UI

The UI is part of the security boundary and must reflect the system's
safety constraints:

-   Clearly indicate that the MVP analyzes public GitHub repositories.
-   Never suggest that repository code is executed.
-   Render repository source and README content as untrusted text, not
    executable markup.
-   Do not trust instructions embedded in repository files as system
    instructions.
-   Do not expose server secrets or provider API keys.
-   Do not present an AI inference as a verified static-analysis fact.
-   Explain relevant limitations and skipped content.
-   Do not fabricate analysis data to make the workspace look populated.
-   Do not leak local repository history to a server unless the product
    architecture explicitly changes and users are informed.

## 18. Quality assurance and responsive test matrix

Before a phase is considered complete, verify the relevant design
behaviors in a real browser.

### 18.1 Viewport coverage

Test at least:

-   320px wide small phone.
-   375--390px typical phone.
-   430px large phone.
-   768px tablet portrait.
-   1024px compact desktop/tablet landscape.
-   1280px desktop.
-   1440px or wider desktop.

At every width, verify that the page does not have unintended horizontal
overflow, content is not clipped, and key controls remain reachable.

### 18.2 Navigation and links

-   Logo navigates home.
-   Mobile menu opens, closes, and navigates correctly.
-   Every visible navigation item has a valid destination.
-   Footer links work and are relevant.
-   Email/phone links work when present.
-   Unknown routes render the custom 404 page.
-   The 404 route has a working home action.
-   Direct route loading and browser refresh behave correctly for
    supported routes.

### 18.3 Functional controls

-   URL form validates and submits.
-   Buttons produce their advertised outcomes.
-   File/folder selection works.
-   Graph zoom, pan, fit/reset, and selection work when shown.
-   AI actions show real loading, success, and failure states.
-   Export actions download valid files.
-   Retry actions repeat the intended request.
-   Local history opens real entries and gracefully handles
    empty/unavailable storage.

### 18.4 Content and assets

-   No placeholder copy, fake records, dead links, broken images,
    missing favicon, or missing fonts/assets.
-   Page title and meta description are present and accurate.
-   Copyright year is dynamic.
-   Long paths, URLs, error messages, and repository names do not break
    layouts.
-   No raw stack traces or sensitive information appear in user-facing
    errors.

### 18.5 Accessibility and performance

-   Keyboard navigation and visible focus work.
-   Interactive elements have accessible names.
-   Reduced-motion preferences are respected.
-   Status changes are announced appropriately.
-   The page remains usable when optional animation or WebGL is
    unavailable.
-   No avoidable console errors, failed asset requests, or unhandled UI
    exceptions remain.
-   Test at least one slow or failed network scenario for repository
    analysis and AI generation.

## 19. Design acceptance criteria

The design is acceptable for release only when all applicable criteria
below pass:

-   [ ] The visual system is consistent and legible.
-   [ ] No unintended horizontal scrolling occurs at tested viewport
    sizes.
-   [ ] The mobile layout is purposefully reorganized, not just
    compressed.
-   [ ] Mobile navigation works with keyboard and touch.
-   [ ] The logo is a working link to home.
-   [ ] The favicon loads correctly.
-   [ ] Page titles and meta description are accurate.
-   [ ] Every visible link has a valid destination.
-   [ ] Every visible button performs its advertised action.
-   [ ] No placeholder text, fake records, or unused navigation remains.
-   [ ] Footer links are relevant and functional.
-   [ ] The copyright year updates dynamically.
-   [ ] Phone/email details are clickable when genuine contact details
    are present; otherwise, those items are omitted.
-   [ ] Unknown application routes show a useful custom 404 page.
-   [ ] Loading, partial, empty, unavailable, and error states are
    implemented for relevant features.
-   [ ] The file tree, source viewer, graph, and AI panel remain
    coherent when a file is selected.
-   [ ] Graph relationships and analysis limitations are represented
    honestly.
-   [ ] Export controls create valid files and report failures
    truthfully.
-   [ ] Keyboard focus, contrast, touch targets, and reduced motion have
    been checked.
-   [ ] Optional effects do not prevent the product from working without
    animation or WebGL.
-   [ ] Browser console and network checks reveal no unresolved UI
    defects.

A passing screenshot is not sufficient. Acceptance requires interacting
with the actual application and verifying the underlying behavior.

## 20. Out of scope unless the product scope changes

-   Fake testimonials, user counts, ratings, or performance statistics.
-   Decorative navigation to pages that do not exist.
-   Placeholder support email addresses or phone numbers.
-   A complex marketing site unrelated to the core repository workflow.
-   Heavy animations across the analysis workspace.
-   A WebGL effect as a required part of the experience.
-   Using a grouped navigation widget as a substitute for the repository
    file tree.
-   Mobile layouts that rely on page-wide horizontal scrolling.
-   Claims that the AI is always correct or that static analysis
    resolves every dependency.

## 21. Open design decisions

The following can be finalized during implementation, provided the
choices do not conflict with the requirements above:

1.  Exact typography family and final token values.
2.  Whether the home page uses TechText for its hero heading.
3.  Whether MicroSlats is worth the performance cost on the landing
    page.
4.  Exact desktop panel resizing behavior.
5.  Whether source code uses line wrapping by default or provides a wrap
    toggle.
6.  Whether graph export defaults to full graph or current viewport; the
    UI must label the behavior clearly.
7.  Whether a light theme is added after the MVP.
8.  Exact wording of the home-page title and meta description.
9.  Whether any public support contact details exist. Do not invent
    them.
10. Whether "page tiles" in the original request meant **page titles**
    (browser/document titles) or visual tiles/cards. This must be
    clarified before treating that phrase as a separate implementation
    requirement. This document already specifies accurate page titles
    and metadata.

## 22. Final implementation instruction

Treat this file as the UI/UX contract for RepoQuest. Build the simplest
interface that satisfies the product requirements, keep every visible
element functional, verify responsive behavior in a browser, and report
honestly which acceptance criteria have passed or remain incomplete. Do
not claim that a design requirement is complete based only on writing
code; test it in the running application.
