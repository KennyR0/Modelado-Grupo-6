# Stack and TDD/testing setup for the ImpulsoLocal student MVP (1-2 days, 3 students, Node 24 / Python 3.14)

Research date: 2026-11-27. Versions below were checked against official pages on that date where noted; anything not verified is marked as a gap or an inference.

## Q1. Which stack minimizes setup friction and maximizes demonstrable TDD in 1-2 days?

### Takeaway
Both stacks work on this machine, but the lowest-friction choice is **Node 24 + Express 5 + Vitest (+ @vitest/coverage-v8) + Supertest, an in-memory repository, and static HTML + fetch served by `express.static`**. It needs no native compilation, no virtualenv, has coverage built into the test runner, and uses one language for the front and back end. FastAPI + pytest + TestClient + pytest-cov is an equally valid alternative if the team is stronger in Python, as long as current pydantic (>=2.12) is used on Python 3.14.

### Cited Findings
**Node side**
- Vitest's current docs are for v5.1.2. The default coverage provider is `v8` (package `@vitest/coverage-v8`), and the alternative is `@vitest/coverage-istanbul`. Coverage runs with `vitest run --coverage` — [Vitest Coverage guide](https://vitest.dev/guide/coverage)
- Vitest 5.0 requires Node.js >= 22.12.0 and Vite >= 6.4.0, so Node 24 is supported — [Vitest migration guide](https://vitest.dev/guide/migration)
- Vitest 5 breaking change: `coverage.include` and `exclude` patterns are matched against project-root-relative paths, and a pattern with no wildcard is treated as a directory (for example, `include: ['src']` means `src/**`) — [Vitest migration guide](https://vitest.dev/guide/migration)
- The V8 provider collects native runtime coverage through `node:inspector` with no pre-transpile step, and "since v3.2.0" its reports match Istanbul's accuracy. Istanbul instruments the source code and is slower — [Vitest Coverage guide](https://vitest.dev/guide/coverage)
- Express 5 requires Node.js 18 or newer (`npm install "express@5"`). Rejected promises from async handlers are passed to the error handler automatically, so no try/catch wrappers are needed — [Express 5 migration guide](https://expressjs.com/en/guide/migrating-5.html)
- Express 5 gotchas for beginners: wildcard routes need names (`/*splat`), the `?` optional syntax is removed, `req.query` is read-only, `req.body` is `undefined` when not parsed (Express 4 gave `{}`), and the response syntax is `res.status(201).json(obj)` — [Express 5 migration guide](https://expressjs.com/en/guide/migrating-5.html)
- Supertest: `npm install supertest --save-dev`. You pass the `app` to `request(app)` without calling `listen()`: "if the server is not already listening for connections then it is bound to an ephemeral port for you" — [ladjs/supertest README](https://github.com/ladjs/supertest)
- The built-in `node:test` runner has `describe`/`it`, mocking (`mock.fn`, `mock.method`, `mock.timers`), and an `lcov` reporter. However, coverage is still behind `--experimental-test-coverage` (Stability 1, Experimental), and thresholds are documented only as `run()` API options (`lineCoverage`, `branchCoverage`, `functionCoverage`), not as simple CLI flags — [Node 24 test runner docs](https://nodejs.org/docs/latest-v24.x/api/test.html)
- Jest's ESM support is still "experimental". It needs `node --experimental-vm-modules`, and `jest.mock` does not work for ESM (you have to use `jest.unstable_mockModule`) — [Jest ECMAScript Modules docs](https://jestjs.io/docs/ecmascript-modules)

**Python side**
- FastAPI 0.165.0 (Nov 18, 2026) requires Python >= 3.11, and its classifiers list 3.11 through 3.15, including 3.14. `fastapi[standard]` bundles jinja2, httpx (for TestClient), python-multipart, uvicorn[standard], email-validator and fastapi-cli — [PyPI fastapi](https://pypi.org/project/fastapi/). Note: the fetched summary named the httpx dependency "`httpx2` (or `httpx`)". I could not confirm "httpx2", so treat it as unverified and install `httpx` explicitly.
- `TestClient` needs `httpx`. Tests are plain `def` functions (no `await`) and accept `headers=`, `json=` and `cookies=` arguments. `pytest` discovers `test_*` files automatically — [FastAPI Testing tutorial](https://fastapi.tiangolo.com/tutorial/testing/)
- pytest-cov options: `--cov=<pkg>`, `--cov-report` (term, term-missing, html, xml, json), `--cov-branch`, `--cov-fail-under MIN`. They go in `[tool.pytest.ini_options] addopts` in pyproject.toml — [pytest-cov configuration](https://pytest-cov.readthedocs.io/en/latest/config.html)

### Inferences
- **Recommended stack (opinionated):** Node 24 + Express 5 + Vitest 5 + @vitest/coverage-v8 + Supertest + an in-memory repository + static HTML/JS (`public/`) using fetch. Reasons:
  - one `npm install` and no venv or activation issues on Windows;
  - `vitest --watch` gives fast red/green feedback during the demo;
  - Vitest's `expect` API is the same as Jest's, so tutorials transfer;
  - one language for the front end and back end lets 3 students swap tasks.
- **Why not Jest:** the ESM friction above costs time. Why not `node:test`: it has zero dependencies, but coverage is experimental, the output is less friendly, and coverage thresholds are awkward to set. It is a fallback only.
- **Python alternative:** FastAPI + pytest + httpx + pytest-cov. Pros: pydantic validation, automatic `/docs` (Swagger) for the demo, and pytest output that reads very cleanly. Cons: a venv on Windows, and the pydantic-core binary wheel dependency (see Q5). Choose it only if the team is clearly more fluent in Python.
- **Persistence:** use an **in-memory repository** (Map/dict behind a repository interface), seeded with fictitious users and challenges at startup and reset per test. Avoid better-sqlite3 (native module). If persistence across restarts is wanted, the built-in `node:sqlite` (`DatabaseSync`) or a JSON file behind the same repository interface needs no extra package. In Python, `sqlite3` is in the standard library. For a 1-2 day MVP, persistence adds no grading value; the rubric grades TDD and tests.
- **Frontend:** static HTML + vanilla JS fetch, served by `express.static('public')`, keeps the front end out of the test scope and the coverage denominator (rules live in `src/domain`). Server-rendered templates (EJS, or Jinja2 in FastAPI) are fine too, but they mix HTML into routes and make 403/JSON assertions in integration tests less clean. Choose static + fetch.

### Gaps
- I did not verify the exact current npm versions of express, supertest or @vitest/coverage-v8 on npmjs.com. Use `npm i -D vitest @vitest/coverage-v8 supertest` and `npm i express@5` so npm picks the latest compatible versions.
- I did not verify the Vitest 4.0 change that removed `coverage.all` (from memory: Vitest 4 reports only files loaded by tests unless `coverage.include` is set). The v4 migration page was not fetched. Setting `coverage.include: ['src']` explicitly avoids the problem either way.

## Q2. Exact package names and minimal config (package.json scripts / pyproject) for tests + coverage

### Takeaway
Node: `vitest`, `@vitest/coverage-v8`, `supertest` (dev) and `express@5` (runtime), with `test`, `test:watch` and `coverage` scripts plus a `vitest.config.js` that sets `coverage.include: ['src']` and thresholds. Python: `fastapi`, `httpx`, `pytest`, `pytest-cov`, configured through `[tool.pytest.ini_options] addopts`.

### Cited Findings
- Install `@vitest/coverage-v8`, run with `vitest run --coverage`, and configure with `test.coverage.{provider, include, exclude, reporter}` in `defineConfig` from `vitest/config`. The html and text reporters are in the defaults — [Vitest Coverage guide](https://vitest.dev/guide/coverage)
- Vitest 5: a pattern without a wildcard (`'src'`) matches the whole directory — [Vitest migration guide](https://vitest.dev/guide/migration)
- `node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination=lcov.info` produces lcov with node:test. lcov reports no test results, so pair it with `spec` — [Node 24 test runner docs](https://nodejs.org/docs/latest-v24.x/api/test.html)
- pytest-cov: put options in `addopts`. Caveat: `--cov` takes an optional value and can swallow the next CLI argument, so use `--cov=pkg` (with `=`). Branch coverage comes from `--cov-branch`, and you can fail the build with `--cov-fail-under` — [pytest-cov configuration](https://pytest-cov.readthedocs.io/en/latest/config.html)

### Inferences
Minimal Node config (ESM):

```jsonc
// package.json
{
  "name": "impulsolocal",
  "type": "module",
  "engines": { "node": ">=22.12" },
  "scripts": {
    "dev": "node --watch src/server.js",
    "start": "node src/server.js",
    "test": "vitest run",
    "test:watch": "vitest",
    "coverage": "vitest run --coverage"
  },
  "dependencies": { "express": "^5" },
  "devDependencies": { "vitest": "^5", "@vitest/coverage-v8": "^5", "supertest": "^7" }
}
```
(Version ranges are illustrative. Let `npm i` resolve them, and keep vitest and @vitest/coverage-v8 on the same major.)

```js
// vitest.config.js
import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      include: ['src'],                 // measure only app code
      exclude: ['src/server.js'],       // bootstrap only (listen)
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      thresholds: { lines: 80, branches: 75, functions: 80, statements: 80 } // check name in Coverage Config Reference
    }
  }
});
```

Minimal Python config:

```toml
# pyproject.toml
[project]
name = "impulsolocal"
requires-python = ">=3.12"
dependencies = ["fastapi>=0.115", "pydantic>=2.12", "uvicorn"]
[project.optional-dependencies]
dev = ["pytest", "pytest-cov", "httpx"]

[tool.pytest.ini_options]
testpaths = ["tests"]
addopts = "--cov=app --cov-branch --cov-report=term-missing --cov-report=html --cov-report=xml"

[tool.coverage.run]
branch = true
source = ["app"]
```
Commands: `py -3.14 -m venv .venv`, then `.venv\Scripts\activate`, `pip install -e .[dev]`, `pytest`.

### Gaps
- I did not confirm the exact key name and shape of `coverage.thresholds` for Vitest 5 on the Coverage Config Reference page. The Coverage guide links to it but does not show thresholds.
- I did not verify the `[tool.coverage.*]` TOML syntax on coverage.py's config page. pytest-cov docs only link to it. `branch`/`source` under `[tool.coverage.run]` is standard coverage.py usage from memory.

## Q3. How to structure domain services so business rules are pure and testable without HTTP (plus red-green-refactor via commits, integration test, coverage in CI)

### Takeaway
Use three layers: `domain/` (pure functions and entities, no Express/FastAPI imports), `services/` (use cases that orchestrate the domain plus a repository passed in as a parameter), and `http/` (thin routes that map to status codes). Unit-test the domain with zero mocks, run one Supertest/TestClient integration test across the main flow, and make TDD visible through a strict red → green → refactor commit trail.

### Cited Findings
- Fowler: start with a list of test cases, then for each one write a failing test, make it pass, and refactor. He calls skipping the refactor step "the most common way to screw up TDD", adding "Refactoring the code to keep it clean is a key part of the process" — [Martin Fowler, TestDrivenDevelopment](https://martinfowler.com/bliki/TestDrivenDevelopment.html)
- Kent Beck's Canon TDD: (1) test list of behaviours, (2) write one real automated test, (3) make it and all previous tests pass, (4) optionally refactor, (5) repeat. The mistakes he lists include tests without assertions written to raise coverage, copying computed output into expected values, refactoring while making a test pass, and abstracting too early. His summary: "Make it run, then make it right." — [Kent Beck, Canon TDD](https://newsletter.kentbeck.com/p/canon-tdd)
- Supertest accepts the `app` object directly (no listen), with `.set()` for headers and `.send()` for JSON, and supports async/await — [ladjs/supertest](https://github.com/ladjs/supertest)
- FastAPI's TestClient follows HTTPX's API (`headers=`, `json=`) — [FastAPI Testing](https://fastapi.tiangolo.com/tutorial/testing/)
- The Node test runner can emit lcov, and coverage.py/pytest-cov can emit xml/html for CI artifacts — [Node test docs](https://nodejs.org/docs/latest-v24.x/api/test.html); [pytest-cov](https://pytest-cov.readthedocs.io/en/latest/config.html)

### Inferences
**Folder structure (Node; Python mirrors it with `app/domain`, `app/services`, `app/http`):**
```
impulsolocal/
  src/
    domain/                  # PURE: no express, no I/O, no Date.now() (time is passed in)
      errors.js              # DomainError(code): CUPO_LLENO, NO_AUTORIZADO, HORARIO_INCOMPATIBLE...
      reto.js                # crearReto, publicar, cancelar, cuposDisponibles
      postulacion.js         # postular, confirmar (checks cupos + role), rechazar
      horario.js             # seSolapan(a,b), compatibilidad(disponibilidad, horario)
      recomendacion.js       # recomendar(voluntario, retos) -> [{reto, puntaje, razones[]}]
      cierre.js              # validarCierre(actor, reto, evidencias)
      alternativas.js        # alternativasPorCancelacion(retoCancelado, retos, voluntario) -> suggestions only
    services/                # use cases: load from repo -> call domain -> save
      retosService.js
    repo/
      memoryRepo.js          # Map-based; createRepo(seed) for fresh state per test
      seed.js                # fictitious users: org-1 (organizador), vol-1, vol-2 (voluntario)
    http/
      app.js                 # createApp({repo}) -> express app (exported for supertest)
      auth.js                # demo X-User-Id middleware + requireRole()
      errorHandler.js        # DomainError.code -> 400/403/404/409
    server.js                # createApp(...).listen(3000) — excluded from coverage
  public/                    # index.html, app.js (fetch), styles.css, user selector
  tests/
    unit/                    # one file per rule, pure, no HTTP
    integration/flujo-principal.test.js
  .github/workflows/ci.yml
```

**Pure rule examples (the 4 required rules plus the requirement change):**
```js
// src/domain/postulacion.js
export function postular(reto, voluntario, postulaciones) {
  // a match/recommendation never auto-enrolls: this only creates a PENDIENTE request
  return { retoId: reto.id, voluntarioId: voluntario.id, estado: 'PENDIENTE',
           advertencias: compatibilidad(voluntario.disponibilidad, reto.horario).advertencias };
}
export function confirmar(actor, reto, postulacion, confirmadas) {
  if (actor.rol !== 'organizador' || actor.id !== reto.organizadorId) throw new DomainError('NO_AUTORIZADO');
  if (confirmadas.length >= reto.cupos) throw new DomainError('CUPO_LLENO');
  return { ...postulacion, estado: 'CONFIRMADA' };
}
```
Unit tests: `recomendar()` returns suggestions and the repository has zero CONFIRMADA records; confirming when `confirmadas.length === cupos` throws CUPO_LLENO (negative case); an overlapping schedule produces an `advertencias` entry; `validarCierre` with a voluntario actor throws NO_AUTORIZADO; `cancelar` changes the state to CANCELADO, and `alternativasPorCancelacion` returns suggestions while every postulación for the alternatives stays absent or PENDIENTE (never auto-enrolled).

**Red-green-refactor commit convention (Conventional Commits style), one rule per cycle:**
```
test(red): cupos - confirmar falla cuando el reto está lleno
feat(green): cupos - confirmar valida cupos disponibles
refactor: cupos - extraer cuposDisponibles() en reto.js
test(red): cierre - solo organizador puede validar cierre
feat(green): cierre - validarCierre verifica rol y propiedad del reto
refactor: cierre - unificar errores en DomainError
```
- Commit the red test *with the test failing* (run `npm test`, see it fail, then commit). Tip: paste the failing output snippet into the commit body, or tag `tdd/cupos-red`, so graders can `git checkout` the red commit and see it fail.
- To prove it, show `git log --oneline --grep "cupos"` in the report, and include screenshots of the red and green runs.
- Avoid the Beck anti-patterns graders may spot: tests without assertions, or refactor commits that change behaviour.
- With 3 students: one rule per student per cycle, in short-lived branches merged to main, keeping the commits (no squash) so the trail survives.

**Integration test of the main flow (Supertest + Vitest):**
```js
// tests/integration/flujo-principal.test.js
import request from 'supertest';
import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../../src/http/app.js';
import { createRepo } from '../../src/repo/memoryRepo.js';
import { seed } from '../../src/repo/seed.js';

let app;
beforeEach(() => { app = createApp({ repo: createRepo(seed()) }); });

describe('flujo principal', () => {
  it('publicar -> recomendar -> postular -> confirmar -> evidencia -> cerrar', async () => {
    const org = { 'X-User-Id': 'org-1' }, vol = { 'X-User-Id': 'vol-1' };
    const r = await request(app).post('/api/retos').set(org)
      .send({ titulo: 'Pintar mural', habilidades: ['pintura'], cupos: 1,
              horario: { dia: 'sab', inicio: '09:00', fin: '12:00' } }).expect(201);
    const recs = await request(app).get('/api/recomendaciones').set(vol).expect(200);
    expect(recs.body[0].razones.length).toBeGreaterThan(0);          // transparent
    const p = await request(app).post(`/api/retos/${r.body.id}/postulaciones`).set(vol).expect(201);
    expect(p.body.estado).toBe('PENDIENTE');                         // no auto-enroll
    await request(app).post(`/api/postulaciones/${p.body.id}/confirmar`).set(vol).expect(403);
    await request(app).post(`/api/postulaciones/${p.body.id}/confirmar`).set(org).expect(200);
    await request(app).post(`/api/retos/${r.body.id}/evidencias`).set(vol).send({ url: 'foto.jpg' }).expect(201);
    await request(app).post(`/api/retos/${r.body.id}/cierre`).set(vol).expect(403);
    await request(app).post(`/api/retos/${r.body.id}/cierre`).set(org).expect(200);
  });
});
```
FastAPI equivalent: `client = TestClient(create_app(repo))`, `client.post('/api/retos', headers={'X-User-Id': 'org-1'}, json={...})`, `assert r.status_code == 201`. For a fresh state per test, use a factory `create_app(repo)` or `app.dependency_overrides`.

**What the coverage report measures (for the report text):**
- Statement/line coverage: which lines ran at least once during the tests.
- Branch coverage: whether both outcomes of each `if`/ternary ran (for example, cupos full and not full).
- Function coverage: which functions were called.
- It does NOT measure whether the assertions are correct or meaningful (Beck warns against assertion-free tests written to raise coverage). Report domain coverage separately, aiming at ~100% for `src/domain`, and note that `public/` and `server.js` are excluded on purpose.

**CI (GitHub Actions, free for public repos):**
```yaml
# .github/workflows/ci.yml
name: ci
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm run coverage
      - uses: actions/upload-artifact@v4
        with: { name: coverage-report, path: coverage/ }
```
Optional: publish `coverage/` (the html report) to GitHub Pages, or append `coverage/coverage-summary.json` to `$GITHUB_STEP_SUMMARY`. For Python, use `actions/setup-python@v5` with `python-version: '3.14'`, then `pip install -e .[dev]`, then `pytest`, then upload `htmlcov/` and `coverage.xml`.

### Gaps
- I did not fetch GitHub Actions docs. The action major versions (checkout@v4, setup-node@v4, upload-artifact@v4, setup-python@v5) are from memory and may have newer majors by late 2026. Check the marketplace pages.
- I found no official source prescribing the `test(red)`/`feat(green)` commit prefixes. It is a team convention layered on Conventional Commits, not a standard.

## Q4. Simple role-based access (voluntario/organizador) without real auth, still testable (403 cases)

### Takeaway
Use a fictitious-user header (`X-User-Id`) resolved against the seeded users by a middleware or dependency. Enforce roles in two places: in the domain (`actor.rol` checks that throw `NO_AUTORIZADO`), so the rule is unit-testable, and with an HTTP `requireRole()` guard that maps to 401/403. The front end has a "Ver como:" dropdown that sets the header on every fetch.

### Cited Findings
- Supertest sets arbitrary headers per request with `.set(name, value)` or `.set({...})`, so 403 tests just switch the header — [ladjs/supertest](https://github.com/ladjs/supertest)
- FastAPI TestClient accepts `headers={...}` per request — [FastAPI Testing](https://fastapi.tiangolo.com/tutorial/testing/)
- Express 5 forwards errors thrown or rejected from async handlers to the error middleware automatically. A domain `NO_AUTORIZADO` error can therefore be mapped centrally to 403 without try/catch in every route — [Express 5 migration guide](https://expressjs.com/en/guide/migrating-5.html)

### Inferences
```js
// src/http/auth.js
export const demoAuth = (repo) => (req, res, next) => {
  const id = req.get('X-User-Id');
  req.user = id ? repo.usuarios.get(id) : undefined;
  if (!req.user) return res.status(401).json({ error: 'Selecciona un usuario demo' });
  next();
};
export const requireRole = (rol) => (req, res, next) =>
  req.user.rol === rol ? next() : res.status(403).json({ error: `Requiere rol ${rol}` });

// src/http/errorHandler.js
const STATUS = { NO_AUTORIZADO: 403, CUPO_LLENO: 409, RETO_CANCELADO: 409, NO_ENCONTRADO: 404 };
export const errorHandler = (err, req, res, next) =>
  res.status(STATUS[err.code] ?? 500).json({ error: err.code ?? 'ERROR' });
```
- Two layers of checks: `requireRole('organizador')` on POST /retos, /confirmar and /cierre, plus a domain check that the organizer *owns* the challenge (`actor.id === reto.organizadorId`), which a second seeded organizer (`org-2`) can test, expecting 403.
- In FastAPI: `def current_user(x_user_id: str = Header(...))` plus `def require_role(rol)` returning a dependency that raises `HTTPException(403)`.
- Front end: a `<select>` populated from `GET /api/demo-usuarios`. Store the choice in `localStorage`, and wrap fetch as `api(path, opts)`, which adds `X-User-Id`. State clearly in the README/UI that this is a simulated identity (fictitious profiles), not real authentication.
- Negative tests to list in the rubric: voluntario tries to confirm (403), voluntario tries to validate closure (403), another organizer validates someone else's challenge (403), no header (401), confirm on a full reto (409), postular on a cancelled reto (409).

### Gaps
- No external source is needed or authoritative for this demo-auth pattern. It is a design recommendation, not a documented framework feature.

## Q5. Known compatibility issues with Node 24 or Python 3.14 for the recommended packages

### Takeaway
On the recommended Node path (Express 5, Vitest 5, Supertest, in-memory repo) there are no native modules and no known Node 24 blockers. The main risks are better-sqlite3 versions older than 12, Jest's ESM mode, and the experimental coverage in `node:test`. On Python 3.14, use pydantic >= 2.12 (ideally the latest) so pip installs a prebuilt pydantic-core wheel instead of trying a Rust build. coverage.py on 3.14 uses the new `sysmon` core by default.

### Cited Findings
- better-sqlite3 11.x (for example 11.10.0) ships no prebuilt binaries for Node 24 (ABI 137). Install then falls back to compiling from source, which needs Python and a C++ toolchain and can fail. 12.x adds Node 24 prebuilds, and later 12.x engines list "20.x || 22.x || 23.x || 24.x || 25.x". The related issues #1384 and #1382 (musl) are closed — [better-sqlite3 issue #1382](https://github.com/WiseLibs/better-sqlite3/issues/1382); [socket.dev better-sqlite3 diff](https://socket.dev/npm/package/better-sqlite3/diff/12.4.5); [better-sqlite3 releases](https://www.github.com/WiseLibs/better-sqlite3/releases). (These findings come from the search summary of these pages; I did not open each issue individually.)
- The built-in `node:sqlite` in Node 24 needs no flag (the flag was removed in v22.13.0/v23.4.0) and has been Stability 1.2 "Release candidate" since v24.15.0. Its API is synchronous: `new DatabaseSync(':memory:')`, `prepare().run/get/all` — [Node 24 sqlite docs](https://nodejs.org/docs/latest-v24.x/api/sqlite.html)
- Node 24 test runner coverage is still `--experimental-test-coverage` (Stability 1) — [Node 24 test docs](https://nodejs.org/docs/latest-v24.x/api/test.html)
- Jest ESM remains experimental (`--experimental-vm-modules`; `jest.mock` unsupported for ESM). From Node v24.9, Jest supports `require()` of ESM from CJS — [Jest ESM docs](https://jestjs.io/docs/ecmascript-modules)
- Vitest 5 requires Node >= 22.12 (Node 24 OK) — [Vitest migration](https://vitest.dev/guide/migration)
- Pydantic 2.12 added Python 3.14 support — [Pydantic v2.12 release](https://pydantic.dev/articles/pydantic-v2-12-release). Older pydantic-core builds fail on 3.14 because the bundled PyO3 only supported up to 3.13 — [pydantic issue #12220](https://github.com/pydantic/pydantic/issues/12220); [Fedora bug 2325425](https://bugzilla.redhat.com/show_bug.cgi?id=2325425). A third-party report says pydantic >= 2.13 resolves to a pydantic-core release with real 3.14 wheels — [MongoDB INTPYTHON-1054](https://jira.mongodb.org/browse/INTPYTHON-1054) (secondary source). The pydantic_core 2.44.0 release was yanked for incomplete wheels, so don't pin it — [PyPI pydantic_core 2.44.0](https://pypi.org/project/pydantic_core/2.44.0/)
- FastAPI 0.165.0 lists Python 3.14 (and 3.15) classifiers, Requires-Python >= 3.11 — [PyPI fastapi](https://pypi.org/project/fastapi/)
- coverage.py added 3.14 wheels in 7.10.0 (2025-07-24). On Python 3.14+ the "sysmon" core became the default in 7.9.1 (2025-06-13). Plugins and dynamic contexts are not supported with sysmon, and 7.11.1 (2025-11-07) falls back to "ctrace" when settings conflict. Sysmon branch coverage works on 3.14 (7.7.0). The latest version is 7.17.5 (2026-11-23) — [coverage.py changelog](https://coverage.readthedocs.io/en/latest/changes.html)

### Inferences
- Node: avoid better-sqlite3 entirely; if a team member adds it, use `^12`. Prefer the in-memory repo, then `node:sqlite` if needed. Note it may print an ExperimentalWarning on older 24.x lines, which is harmless.
- Python on Windows: create the venv with `py -3.14 -m venv .venv` and `pip install -U pip` first. If pip starts "Building wheel for pydantic-core" (needs Rust), the pinned version is too old, so upgrade pydantic. If 3.14 ever causes trouble, Python 3.13 is the safe fallback, though it may not be installed on this machine.
- The pytest-cov plugin and `--cov-branch` should work fine on 3.14 with current coverage.py. Avoid coverage plugins or dynamic contexts, which force the slower ctrace core.

### Gaps
- I did not verify the current pytest and pytest-cov versions or their 3.14 classifiers on PyPI.
- I did not check npm for the current Supertest major version. `^7` is from memory.
- I did not verify which Node 24.x minor is installed on this machine. Check it with `node -v`: `node:sqlite` release-candidate status starts at v24.15.0, and the Jest require(esm) note applies from v24.9.
