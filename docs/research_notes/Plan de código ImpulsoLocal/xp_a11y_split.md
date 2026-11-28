# XP Work Split for a 3-Person 1-Day MVP + Verifiable Accessibility and Error-Handling NFRs (ImpulsoLocal, Nov 2026)

## Q1. How to split the code work into parallel vertical slices with pair programming and rotation, and how to record pairing evidence

### Takeaway
Use 1 pair + 1 solo "rotating seat" at any moment, splitting by vertical slice (story) and keeping each slice in its own files (domain module + route file + view) so parallel work rarely touches the same lines. Record pairing with `Co-authored-by:` trailers on every paired commit, plus a short pairing log table (time block, story, driver, navigator, commit SHAs), rotating roles each ~25-minute pomodoro.

### Cited Findings
- Driver types and focuses on the immediate tiny goal; navigator reviews, gives direction and watches bigger issues. Agree one tiny goal first (a unit test, commit message, or sticky note) — [Fowler/Böckeler, On Pair Programming](https://martinfowler.com/articles/on-pair-programming.html)
- "Switch keyboard and roles regularly" to keep both engaged — [On Pair Programming](https://martinfowler.com/articles/on-pair-programming.html)
- Ping-pong pairing: A writes a failing test, B writes minimum code to pass and then writes the next failing test; refactor together after a pong (red-green-refactor); best for clearly defined test-first tasks — [On Pair Programming](https://martinfowler.com/articles/on-pair-programming.html)
- Pomodoro for pairing: ~25-min blocks, 5–10 min breaks, long break after 3–4 blocks; try to finish one small goal per pomodoro and switch keyboard roles during the cycle; cap pairing at ~6 h/day — [On Pair Programming](https://martinfowler.com/articles/on-pair-programming.html)
- No consensus on pair-rotation frequency (some rotate every 2–3 days); rotation has onboarding/context-switch cost; "Don't rotate for the rotation's sake" — [On Pair Programming](https://martinfowler.com/articles/on-pair-programming.html)
- Remote pairing: screen-share where both can control (e.g., VS Code Live Share, Jitsi, tmux), keep video on, switch machines to reduce lag — [On Pair Programming](https://martinfowler.com/articles/on-pair-programming.html)
- XP rules (mirror of extremeprogramming.org; original site had a TLS certificate error when fetched): "All code is pair programmed", "only one pair integrates code at a time", integrate often (every few hours), collective code ownership — any developer can change any line to add features, fix bugs or refactor — [search summary of extremeprogramming.org rules mirror at unige.it](https://person.dibris.unige.it/reggio-gianna/ISII03WWW/ExtremeProgramming/rules.html); [collective ownership mirror](https://person.dibris.unige.it/reggio-gianna/ISII03WWW/ExtremeProgramming/rules/collective.html)
- GitHub co-author format: one trailer per co-author on its own line, `Co-authored-by: name <name@example.com>`, after a blank line following the commit description — [GitHub Docs: Creating a commit with multiple authors](https://docs.github.com/en/pull-requests/committing-changes-to-your-project/creating-and-editing-commits/creating-a-commit-with-multiple-authors)
- For the commit to count as a contribution, the email must be associated with the co-author's GitHub account; if private, use their GitHub no-reply address — [GitHub Docs](https://docs.github.com/en/pull-requests/committing-changes-to-your-project/creating-and-editing-commits/creating-a-commit-with-multiple-authors)

### Inferences
- **Suggested split for ImpulsoLocal (3 people, ~4 pomodoro blocks each half-day).** Each slice = domain module + tests + HTTP route + view, in its own files, so parallel slices only meet in a small shared "wiring" file (app entry/router registry) and shared seed data:
  - **Slice A – Challenges (Organizer):** `domain/challenge` (create, publish, slots, cancel), routes `/challenges`, organizer views. Includes the *change*: cancel challenge -> list alternatives (no auto-enroll).
  - **Slice B – Matching & Applications (Volunteer):** `domain/recommendation` (rule-based score + explanation strings, pure functions — ideal for TDD), `domain/application` (apply, duplicate check, slot check), routes `/recommendations`, `/applications`, volunteer views.
  - **Slice C – Review, Evidence & Dashboard:** organizer accept/reject, evidence upload/closure validated only by organizer (access control), `/dashboard` participation metrics; plus cross-cutting NFRs: error middleware (problem+json), role guard, a11y CI job.
  - **Shared skeleton first (1 pomodoro, mob of 3, Kenny driving):** repo, test runner, CI workflow, folder layout, fake users/roles seed, error format. This removes most later merge conflicts because every slice then only adds files.
- **Rotation schedule (1 day, 3 people, pair + solo):** Block 1: mob skeleton. Block 2: Kenny(D)+Joan(N) on A, Randi solo on C-docs/tests. Block 3: Joan(D)+Randi(N) on B, Kenny solo on CI/a11y. Block 4: Randi(D)+Kenny(N) on C, Joan solo on Kanban/traceability. Swap driver/navigator inside each pair every pomodoro (or ping-pong per test). This gives each person ≥2 driver and ≥2 navigator turns and pairs every combination once (Kenny–Joan, Joan–Randi, Randi–Kenny) — easy to show for the 0.75 pts "pair & rotation".
- **Evidence to record (cheap and verifiable):**
  1. Every paired commit ends with `Co-authored-by:` for the navigator (driver is the author). Example: `feat(IMP-05): reject apply when slots full` + blank line + `Co-authored-by: Joan X <id+joan@users.noreply.github.com>`.
  2. `docs/pairing-log.md` table: `| Block (time) | Story/Task | Driver | Navigator | Technique (ping-pong/driver-nav) | Commits (SHA) | Notes |`.
  3. `git log --format='%h %an | %(trailers:key=Co-authored-by,valueonly,separator=%x2C )' ` can be pasted into the log as proof (git's `%(trailers)` format; verify syntax locally).
- Pair programming vs. "solo" seat tension: XP says all production code is paired; the solo seat should do non-production work (docs, Kanban, test data, a11y audit, AI log) or spike, which keeps the rubric claim honest.

### Gaps
- Could not fetch extremeprogramming.org directly (certificate mismatch) nor the unige.it mirror (connection refused); XP rule wording comes from a search-tool summary of the mirror. The classic "move people around" rule wording could not be confirmed.
- No source found quantifying merge-conflict reduction from vertical slicing; the module layout above is an inference.

## Q2. Trunk-based development vs short-lived feature branches for a 1-day sprint; PR template linking story/criterion/test

### Takeaway
For a 1-day sprint, use trunk-based development with very short-lived branches (hours, one pair per branch) merged via small PRs after CI passes; this both satisfies CI (integrate many times a day) and gives the grader visible PRs that link story -> criterion -> test via a `.github/pull_request_template.md`.

### Cited Findings
- Fowler: CI means integrating "as soon as they have a healthy commit", usually less than a day's work; never have more than a day's work unintegrated; build and run the commit suite before pushing — [Fowler, Patterns for Managing Source Code Branches](https://martinfowler.com/articles/branching-patterns.html)
- Feature branching's biggest problem: it can deter refactoring, and large merges breed "integration fear"; keep features small — [Fowler, Branching Patterns](https://martinfowler.com/articles/branching-patterns.html)
- 2016 State of DevOps report (cited by Fowler): branch lifetimes under a day and fewer than three active branches correlate with higher performance — [Fowler, Branching Patterns](https://martinfowler.com/articles/branching-patterns.html)
- Pull-request review: keep reviews prompt; consider Ship/Show/Ask to reduce friction — [Fowler, Branching Patterns](https://martinfowler.com/articles/branching-patterns.html)
- Short-lived feature branches: should last only a couple of days (review wait counts), one developer per branch "or two if pair-programming", integrated after a prioritized code review; update from main before merging — [trunkbaseddevelopment.com](https://trunkbaseddevelopment.com/short-lived-feature-branches/)
- PR template locations: `pull_request_template.md` in root, `docs/`, or `.github/`; multiple templates via a `PULL_REQUEST_TEMPLATE/` folder plus `?template=` query parameter; template works only after it is merged into the default branch — [GitHub Docs: Creating a PR template](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository)

### Inferences
- **Recommended flow:** `main` protected-by-convention; branch name `IMP-05-apply-slots`; lifetime ≤ 2–3 hours (one pomodoro block); PR opened when green; the person in the solo seat reviews (Ship/Show/Ask "Show" style) so no one blocks; merge, delete branch, pull. Max 2 open branches at once (one per pair/solo seat), consistent with "<3 active branches".
- Commit the PR template and CI workflow in the skeleton block, via a first PR, since templates only apply once on the default branch.
- **PR template draft** (`.github/pull_request_template.md`):
  ```markdown
  ## Historia / Story
  IMP-XX — <title> (link to Kanban card)
  ## Criterio de aceptación cubierto
  - [ ] CA-XX.1 Given/When/Then ...
  ## Modelo afectado
  <diagram/section link: e.g., docs/modelo.md#postulacion>
  ## Tests (TDD)
  - [ ] Test name(s) containing `IMP-XX` (red -> green commit SHAs)
  ## NFR
  - [ ] Error handling (problem+json, status code)  - [ ] Access control (role)  - [ ] A11y (labels/keyboard/axe passes)
  ## Refactor / diseño simple
  <what was simplified>
  ## Pairing
  Driver: @..  Navigator: @..  (Co-authored-by in commits)
  ## Uso de IA
  <tool, prompt summary, what was accepted/changed>
  ```
- Tying it all: Kanban card ID = branch prefix = commit scope = test name prefix = PR title, so each trace can be found with one search (`git log --grep IMP-05`, test runner `--grep IMP-05`).

### Gaps
- No source evaluated trunk-based vs feature branches specifically for student teams or single-day sprints; recommendation is inferred from the general guidance above.

## Q3. Basic accessibility checks that are automatable/verifiable (WCAG 2.2 AA basics) and free tools to run in GitHub Actions

### Takeaway
Define the a11y NFR as a short list of WCAG 2.2 A/AA criteria (labels, keyboard, focus visible, contrast 4.5:1, status messages via live regions, target size 24×24, page language/title), verify the automatable part with axe (via `@axe-core/playwright` tests or `@axe-core/cli`) or pa11y-ci in GitHub Actions, and do a 10-minute manual keyboard pass documented in the README — automation catches only part of the issues.

### Cited Findings
- WCAG 2.2 is a W3C Recommendation published 12 Dec 2024; it removed 4.1.1 Parsing; new in 2.2 include 2.4.11 Focus Not Obscured (Minimum, AA), 2.4.13 Focus Appearance (AAA), 2.5.8 Target Size (Minimum, AA), 3.2.6 Consistent Help (A), 3.3.7 Redundant Entry (A), 3.3.8 Accessible Authentication (Minimum, AA) — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Relevant criteria and levels — [WCAG 2.2](https://www.w3.org/TR/WCAG22/):
  - 1.1.1 Non-text Content (A); 1.3.1 Info and Relationships (A)
  - 1.4.3 Contrast (Minimum) (AA): 4.5:1 normal text, 3:1 large text (18pt or 14pt bold); 1.4.11 Non-text Contrast (AA): 3:1
  - 2.1.1 Keyboard (A); 2.1.2 No Keyboard Trap (A); 2.4.3 Focus Order (A); 2.4.7 Focus Visible (AA); 2.4.2 Page Titled (A)
  - 2.5.8 Target Size (Minimum) (AA): targets at least 24×24 CSS px (with exceptions such as spacing, inline text)
  - 3.1.1 Language of Page (A); 3.3.2 Labels or Instructions (A)
  - 3.3.1 Error Identification (A): erroneous item identified and error described in text; 3.3.3 Error Suggestion (AA); 3.3.4 Error Prevention (AA): reversible, checked, or review-and-confirm for data-changing submissions
  - 4.1.2 Name, Role, Value (A); 4.1.3 Status Messages (AA): status messages programmatically determinable so AT presents them without moving focus
- `role="status"` = implicit `aria-live="polite"` (advisory: "Saved", results updated); `role="alert"` = `assertive` (urgent errors); both `aria-atomic="true"`; render the empty live region at page load and later change its text; don't move focus to a status; tie field errors with `aria-invalid` and `aria-describedby` — [MDN: ARIA status role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role)
- `@axe-core/playwright`: `new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()` and `expect(results.violations).toEqual([])`; `include()/exclude()` scope scans; `disableRules()` to temporarily suppress; "many accessibility problems can only be discovered through manual testing" — [Playwright: Accessibility testing](https://playwright.dev/docs/accessibility-testing)
- `@axe-core/cli`: `npm i -g @axe-core/cli`; install ChromeDriver (e.g., `npx browser-driver-manager install chrome`); `axe <url> --tags wcag2a --exit` (exit code 1 on violations, for CI); `--save results.json`, `--load-delay`, `--chromedriver-path` for version mismatches — [axe-core-npm CLI README](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/cli)
- pa11y-ci: config in `.pa11yci` (JSON) with `urls` and `defaults`; runners `htmlcs` (default), `axe`, or both; per-page `threshold`; exit code 2 when pages fail; one shared browser configured by `chromeLaunchConfig` in `defaults`; v5 is current and supports Node 22.13+, 24, 26 (v4 supported until 2027-04-05) — [pa11y-ci README](https://github.com/pa11y/pa11y-ci)
- Lighthouse CI in GitHub Actions: workflow runs `npm install -g @lhci/cli@0.16.x` then `lhci autorun`; config `lighthouserc.js` with `collect.staticDistDir` (static) or `collect.startServerCommand` + `collect.url`; `upload.target: 'temporary-public-storage'` (public reports); `assert.preset: 'lighthouse:recommended'` — [LHCI Getting Started](https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/getting-started.md)
- Automated coverage: Deque (axe vendor) reports its automated tests found 57.38% of issues across 2,000+ audits / ~300,000 issues (2021); vendor claim, first-time HTML audits only; commonly cited alternative belief is 20–30% — [Deque blog](https://www.deque.com/blog/automated-testing-study-identifies-57-percent-of-digital-accessibility-issues); [Deque coverage report](https://www.deque.com/automated-accessibility-coverage-report/)

### Inferences
- **Fastest path for a 1-day MVP:** if the project already has a JS test runner, add one Playwright spec per main page using AxeBuilder (it then counts as a test in CI and in the traceability matrix, e.g., `NFR-A11Y-01 dashboard has no axe violations`). If no Playwright, use pa11y-ci against the running server — fewer moving parts than axe CLI (no ChromeDriver version matching). Lighthouse CI is heavier and its a11y score is less directly tied to WCAG criteria; optional.
- **Minimal GitHub Actions job (pa11y-ci variant; verify locally):**
  ```yaml
  a11y:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci
      - run: npm start & npx wait-on http://localhost:3000
      - run: npx pa11y-ci
  ```
  with `.pa11yci`: `{"defaults":{"standard":"WCAG2AA","runners":["axe","htmlcs"],"chromeLaunchConfig":{"args":["--no-sandbox"]}},"urls":["http://localhost:3000/","http://localhost:3000/challenges","http://localhost:3000/dashboard"]}`. (`standard`, `wait-on`, and `--no-sandbox` are common practice but not confirmed in fetched docs — see Gaps.)
- **Verifiable NFR wording (example):** "NFR-A11Y: Todas las vistas principales (lista de retos, detalle/postulación, panel organizador, dashboard) (1) pasan axe con tags wcag2a/wcag2aa sin violaciones en CI; (2) se operan completamente con teclado (Tab/Shift+Tab/Enter/Espacio) con foco visible; (3) cada input tiene `<label>`; (4) errores y confirmaciones se anuncian vía `role=alert`/`role=status`; (5) contraste ≥ 4.5:1; (6) `<html lang="es">` y `<title>` por vista." Items 1, 3, 5, 6 are machine-checkable; 2 and 4 need a short manual checklist with screenshots/evidence in README.
- Semantic HTML basics (real `<button>`, `<a href>`, `<main>`, `<nav>`, `<h1>`..., `<table>` with `<th>` for the dashboard) cover most of 1.3.1, 2.1.1 and 4.1.2 for free; avoid clickable `<div>`s.
- For the cancel-challenge change: a confirm step before cancelling satisfies 3.3.4 Error Prevention pattern (review-and-confirm), and the "alternatives offered" message should be a `role=status` update.

### Gaps
- axe-core API docs (tag list incl. whether `wcag22aa` tag exists and which version added it) returned HTTP 503; not confirmed.
- Whether `@axe-core/cli --tags` accepts comma-separated tags (e.g., `wcag2a,wcag2aa`) was not documented on the fetched page.
- pa11y-ci README fetched did not confirm the `standard: "WCAG2AA"` default nor the `--no-sandbox` arg needed on GitHub runners.
- Lighthouse CI docs fetched did not show `categories:accessibility` `minScore` assertion syntax.

## Q4. Error-handling NFR: consistent JSON error format, status codes, and UI states

### Takeaway
Return every API error as RFC 9457 Problem Details (`application/problem+json` with `type`, `title`, `status`, `detail`, `instance` + an `errors[]` extension for field validation), mapping 400 (malformed), 422 (valid syntax but invalid data), 403 (wrong role/not owner), 404 (missing resource), 409 (state conflict: slots full, duplicate application, challenge cancelled/closed). In the UI, implement and test explicit empty, loading, error, confirmation and recovery states.

### Cited Findings
- RFC 9457 members: `type` (URI, default `about:blank`), `status` (advisory, must match actual HTTP code), `title` (short, stable per type), `detail` (occurrence-specific, helps client fix), `instance` (URI of the occurrence); media type `application/problem+json`; clients must ignore unknown extensions; extension names should start with a letter, letters/digits/underscore, ≥3 chars — [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)
- RFC 9457 validation example: status 422 with an `errors` extension array, each item with `detail` and `pointer` (JSON Pointer, e.g., `#/age`) — [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)
- RFC 9457 obsoletes RFC 7807 (adds a registry of common problem types, clarifies multiple problems) — [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)
- 422 Unprocessable Content (RFC 9110 §15.5.21): syntax and content type are valid but the server cannot process the contained instructions; repeating unchanged will fail again — [MDN 422](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/422)
- 409 Conflict (RFC 9110 §15.5.10): request conflicts with the current state of the target resource; client can often resolve and resubmit; servers may use it e.g. to reject starting a job already running — [MDN 409](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409)
- RFC 9110 section numbers: 400 §15.5.1, 401 §15.5.2, 403 §15.5.4, 404 §15.5.5, 409 §15.5.10, 422 §15.5.21 — [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html)
- WCAG 3.3.1 Error Identification and 3.3.3 Error Suggestion require errors described in text with suggestions; 4.1.3 requires status messages announced without focus change — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

### Inferences
- **Status-code table for ImpulsoLocal:**
  | Case | Code | `type` suffix |
  |---|---|---|
  | Malformed JSON / missing body | 400 | `/problems/bad-request` |
  | Missing title, slots ≤ 0, end before start, invalid skill | 422 (+`errors[]` with `pointer`) | `/problems/validation-error` |
  | No (fake) user selected / not logged in | 401 | `/problems/unauthenticated` |
  | Volunteer tries to accept/reject, validate evidence, close challenge; organizer edits another's challenge | 403 | `/problems/forbidden-role` |
  | Unknown challenge/application id | 404 | `/problems/not-found` |
  | Apply when slots full; duplicate application; apply/act on cancelled or closed challenge; close without evidence | 409 | `/problems/slots-full`, `/problems/duplicate-application`, `/problems/invalid-state` |
  | Unexpected exception | 500 (generic detail, no stack trace) | `about:blank` |
- One error middleware + one `DomainError(kind, detail)` class mapped to codes keeps it "simple design" and makes each mapping a unit/integration test (e.g., `IMP-07 apply returns 409 slots-full when no slots`).
- Example body: `{"type":"/problems/slots-full","title":"No hay cupos disponibles","status":409,"detail":"El reto 'Limpieza parque' ya tiene 5/5 voluntarios.","instance":"/challenges/12/applications"}`.
- **UI states (each a checklist item and, ideally, a test):** Empty ("No hay retos que coincidan con tus habilidades" + link to browse all); Loading (`aria-busy="true"` / "Cargando…" text in a `role=status`); Error (problem `title`/`detail` shown in a `role=alert` region, field errors next to inputs with `aria-invalid` + `aria-describedby`); Confirmation (dialog/step before cancel/reject; success in `role=status`); Recovery (retry button, preserve form input, after cancellation show alternatives list with explicit "Postular" buttons — no auto-enroll).
- Verifiable NFR wording: "NFR-ERR: 100% de respuestas de error de la API usan `application/problem+json` con `status` igual al código HTTP; cada caso de la tabla tiene al menos un test automatizado; la UI nunca muestra trazas ni pantallas en blanco."

### Gaps
- RFC 9110 full text was too long to extract definitions of 400/403/404 directly; meanings for those come from section titles plus general HTTP knowledge (400 = malformed request per MDN-derived summary).
- No authoritative source found prescribing 409 vs 422 for business rules like "slots full"; choosing 409 for state conflicts and 422 for invalid input is an inference consistent with the MDN/RFC 9110 definitions above.

## Q5. How to write a traceability matrix linking user stories to tests

### Takeaway
Put the story ID in every artifact name (Kanban card, branch, commit scope, model element, test title/tag, PR), then build a markdown matrix `Story | Acceptance criterion | Model element | Code file/function | Test name | CI run/commit` with at least 5 complete rows; test runners can filter by the ID, which makes each trace verifiable live.

### Cited Findings
- Playwright supports tags via `{ tag: '@IMP-05' }` or `@`-tokens in the title, filtering with `npx playwright test --grep @IMP-05` (PowerShell needs escaping for `|`), and annotations `{ type: 'issue', description: '<url>' }` that show in the HTML report — [Playwright: Annotations](https://playwright.dev/docs/test-annotations)
- Playwright tags and annotations are shown and filterable in the test report — [Playwright: Annotations](https://playwright.dev/docs/test-annotations)

### Inferences
- **Naming convention:** `describe('IMP-05 Postular a un reto')` / `it('IMP-05 CA2: rechaza postulación duplicada con 409')`. Works with any runner (Jest/Vitest `-t "IMP-05"`, pytest `-k IMP_05`, Playwright `--grep`). Also use IDs for NFR tests (`NFR-ERR-01`, `NFR-A11Y-01`, `NFR-AUTH-01`).
- **Matrix template (`docs/trazabilidad.md`):**
  | Historia | Criterio de aceptación | Modelo (diagrama/elemento) | Código | Test | Evidencia |
  |---|---|---|---|---|---|
  | IMP-01 Publicar reto | CA1: cupos > 0 | Clase `Reto` (diagrama de dominio) | `domain/challenge.js#create` | `IMP-01 CA1 rechaza cupos <= 0 con 422` | commit abc123, CI run #7 |
  | IMP-03 Recomendaciones explicadas | CA1: muestra razón por habilidad coincidente | Regla de matching (diagrama de actividad) | `domain/recommendation.js#score` | `IMP-03 CA1 explica coincidencia de habilidades` | … |
  | IMP-05 Postular | CA2: sin duplicados | Estado `Postulación` (diagrama de estados) | `domain/application.js#apply` | `IMP-05 CA2 duplicada -> 409` | … |
  | IMP-06 Aceptar/rechazar | CA1: solo organizador | Caso de uso "Revisar postulación" | `routes/applications.js` + `requireRole` | `IMP-06 CA1 voluntario recibe 403` | … |
  | IMP-08 Cancelar con alternativas | CA2: no inscribe automáticamente | Diagrama de secuencia cancelación | `domain/challenge.js#cancel` | `IMP-08 CA2 alternativas sin auto-inscripción` | … |
- Grader-friendly verification: show `git log --oneline --grep "IMP-05"` and the test runner filter output for one row during the demo; link CI run URL per row.
- Keep the matrix generated or updated in the same PR that adds the test (the PR template has the fields), so it never drifts.

### Gaps
- No formal source (e.g., IEEE/ISO standard text) was consulted for traceability-matrix format; the template is a practical inference. Tag/filter syntax was verified only for Playwright, not for Jest/Vitest/pytest (their `-t`/`-k` flags are from general knowledge).
