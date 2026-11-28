# GitHub Actions CI and Free Cloud Deployment for a Student Web App (as of Nov 2026)

Scope: the assignment "Práctica DevOps: GitHub Actions, Azure y otras nubes". Covers which free cloud tiers fit (and which need a card), the `ci.yml` (Node and Python), deploying from Actions to Azure App Service or Render, showing the version, logs and rollback, branch protection, coverage artifacts and job summaries, and a Docker fallback for running it locally.

Research date: 2026-11-27. All pricing and free-tier facts come from official docs fetched that day, except where marked otherwise. Free tiers change often, so recheck before you submit.

---

## 1. Current free tiers: which need a credit card, and how long do they sleep?

### Takeaway
There are two no-card options worth using. **Render Free** is simplest: no card, deploy straight from GitHub, built-in rollback, logs, and a default `RENDER_GIT_COMMIT` variable. **Azure for Students** gives $100 for 12 months with no card and needs a university email, and **Azure for Students Starter** gives free-tier App Service with no card and no time limit. Railway and Fly.io have only token free credit ($1). Koyeb officially requires a card verification hold. Render free services sleep after 15 minutes idle and take about a minute to wake.

### Cited Findings

**Render (Free web service)**
- A Free web service spins down after 15 minutes with no inbound traffic. Since February 2026, WebSocket messages also count as traffic. Waking up takes about a minute, and browsers see a loading page in the meantime — [Render Docs: Deploy for Free](https://render.com/docs/free); [Render changelog](https://render.com/changelog/free-web-services-now-remain-active-while-receiving-websocket-messages)
- "Render grants 750 Free instance hours to each workspace per calendar month." Spun-down services don't use hours. If the hours run out, Free services are suspended until the next month — [Render Docs: Free](https://render.com/docs/free)
- A payment method only matters for overages. Without one, Free services are suspended once bandwidth runs out, and new builds are disabled once pipeline minutes run out. The docs don't say a card is needed to create a Free service — [Render Docs: Free](https://render.com/docs/free)
- The filesystem is ephemeral: changes are lost on redeploy, restart or spin-down, and there are no persistent disks. Free Postgres "expire[s] 30 days after creation", followed by a 14-day grace period and then deletion — [Render Docs: Free](https://render.com/docs/free)
- Free services support rollbacks, but "only to the two most recent previous deploys". Log streams are supported. Free services have no shell or SSH, no one-off jobs, no scaling, and can't send outbound traffic on ports 25, 465 or 587 — [Render Docs: Free](https://render.com/docs/free)
- Render may restart a Free service at any time — [Render Docs: Free](https://render.com/docs/free)
- A third-party aggregator says the spin-down window used to be 30 minutes. This is unverified, and the official docs say 15 minutes — [agentdeals.dev](https://agentdeals.dev/vendor/render)

**Azure for Students / Azure for Students Starter**
- "Azure for Students gives you $100 credit for 12 months", with access to more than 25 free services. You must be a full-time student at an accredited degree-granting institution and verify through your school email. There is one subscription per person — [Microsoft Learn: Azure for Education FAQ](https://learn.microsoft.com/en-us/azure/education-hub/faq) (updated 2026-08-03)
- No credit card is needed: "No credit card is required to sign up, simply sign in with their institution ID" — [Microsoft Learn FAQ](https://learn.microsoft.com/en-us/azure/education-hub/faq); [Azure for Students offer page](https://azure.microsoft.com/free/students/)
- When the $100 runs out or 12 months pass without an upgrade, "any products that you deployed are decommissioned." You can renew yearly by signing up again — [Microsoft Learn FAQ](https://learn.microsoft.com/en-us/azure/education-hub/faq)
- **Azure for Students Starter** gives a free tier of Azure App Service, Functions, MySQL, Application Insights and Azure DevOps "without commitment or time limit". "A credit card isn't required." Age 16+ outside the US, verified with school email or Shibboleth — [Microsoft Learn FAQ](https://learn.microsoft.com/en-us/azure/education-hub/faq)
- App Service F1 (Free) is Shared compute with 60 CPU minutes per day and 1 GB RAM. Microsoft says free and shared plans are not supported for production — [Azure App Service pricing](https://azure.microsoft.com/en-us/pricing/details/app-service/linux/)
- F1 has no scale-out and no Always On — [Microsoft Tech Community](https://techcommunity.microsoft.com/t5/apps-on-azure-blog/general-availability-free-hosting-plan-for-wordpress-on-app/ba-p/4114613). Staging environments (deployment slots) need the Standard tier or higher, so F1 has no slots — [Microsoft Learn: App Service plans overview](https://learn.microsoft.com/azure/app-service/overview-hosting-plans)

**Railway**
- New accounts get a one-time $5 trial grant with no credit card, lasting 30 days or until spent. After that the account moves to the **Free plan: $1 of usage per month**, and services sleep when idle. Hobby is $5/month — [Railway Docs: Free Trial](https://docs.railway.com/pricing/free-trial); [Railway Docs: Plans](https://docs.railway.com/pricing/plans)
- A DEV Community review says Railway "dropped its free tier" in 2025. The official docs contradict this — [DEV Community review](https://dev.to/build996/railway-app-review-2026-the-best-heroku-alternative-for-developers-1j8o)

**Fly.io**
- "Every new account starts on the Free plan": "$1 of credit with no credit card, and $5 of usage every month once you add a card", up to 3 Machines. The same page also says "All organizations (except for Linked Organizations) require a credit card on file" — [Fly.io Docs: Pricing](https://docs.fly.io/about/pricing). The page contradicts itself, so in practice plan on Fly needing a card.

**Koyeb**
- Koyeb's official pricing FAQ says it requires a credit card to prevent fraud, verified with a $1 hold that is then cancelled — [Koyeb Docs: Pricing FAQ](https://www.koyeb.com/docs/faqs/pricing). A staff reply on the community forum says a card is needed "in some locations" — [Koyeb community](https://community.koyeb.com/t/hobby-tier-requiring-credit-card/4055)
- There is one free instance per organization, and it scales to zero after 1 hour without traffic. This can't be turned off — [Koyeb Docs: Pricing FAQ](https://www.koyeb.com/docs/faqs/pricing) (as summarized in search results)
- A competitor's marketing page claims a $29 pre-authorization has applied since February 2026. This is unverified and contradicts Koyeb's own docs — [snapdeploy.dev](https://snapdeploy.dev/koyeb-alternative)

### Inferences
- **Best pick for this assignment: Render Free.** It needs no card or university approval, connects with GitHub OAuth, and has every feature the rubric asks for: a deploy hook secret, a dashboard rollback button, a log stream, and `RENDER_GIT_COMMIT` for showing the version. The one-minute cold start is fine for a demo, but open the URL once before presenting.
- **If the professor wants Azure specifically** (the title says "Azure y otras nubes"): use Azure for Students or Students Starter with an F1 App Service plan, deployed with `azure/webapps-deploy` and a publish profile. It costs nothing on F1, but setup is more involved (basic auth must be on, there are no slots, and there's a CPU quota).
- Railway ($1/month) and Fly.io ($1 one-time) offer too little free credit to rely on. Koyeb needs a card check, so it fails the "no payment" requirement as written.
- Whichever platform you pick, don't use SQLite on a local file on Render Free, because the data disappears on every restart. Use in-memory or seeded data for the demo, or an external DB, and say so in the README.

### Gaps
- I didn't research Vercel or Netlify in this session. Their Node functions free tiers and whether Express runs there unchanged are unverified.
- Not confirmed: whether F1 App Service plans are allowed in every region under an Azure for Students subscription. Student subscriptions often have a region policy, so if creation fails, try another region.
- Render's free monthly bandwidth and pipeline-minute numbers aren't stated on the Free page. They're on the pricing page, which I didn't fetch.
- Whether the Koyeb card requirement applies to Ecuador is unknown.

---

## 2. Deploying from GitHub Actions to Azure App Service or Render

### Takeaway
**Render:** store the service's Deploy Hook URL as the `RENDER_DEPLOY_HOOK_URL` repository secret and `curl` it from a deploy job that runs only on `main` after tests pass. Add `?ref=<sha>` to pin the exact commit. **Azure:** download the publish profile (basic auth must be enabled first; on Linux, set `WEBSITE_WEBDEPLOY_USE_SCM=true` before downloading), save it as `AZURE_WEBAPP_PUBLISH_PROFILE`, and use `azure/webapps-deploy@v3`.

### Cited Findings

**Render deploy hook**
- Each service has a secret deploy hook URL under *Settings > Deploy > Deploy Hook*. A `GET` or `POST` to it starts a deploy, and no headers are needed. A 200 response returns JSON with the deploy ID — [Render Docs: Deploy Hooks](https://render.com/docs/deploy-hooks)
- "Your deploy hook URL is a secret!" If it leaks, click *Regenerate hook*, and the old URL will return 404. The docs suggest storing it as `RENDER_DEPLOY_HOOK_URL` in GitHub Actions secrets — [Render Docs: Deploy Hooks](https://render.com/docs/deploy-hooks)
- The `ref` query parameter deploys a specific commit SHA. An unknown SHA returns 404 — [Render Docs: Deploy Hooks](https://render.com/docs/deploy-hooks)

**Azure App Service with a publish profile**
- "To use publish profile, you must enable basic authentication." Steps: App Service, then *Overview*, then *Download publish profile*, and paste the file contents into a GitHub secret named `AZURE_WEBAPP_PUBLISH_PROFILE` — [Microsoft Learn: Deploy by using GitHub Actions](https://learn.microsoft.com/en-us/azure/app-service/deploy-github-actions) (updated 2026-11-25)
- "Linux web apps need the app setting `WEBSITE_WEBDEPLOY_USE_SCM` set to `true` *before downloading the publish profile*." — [same](https://learn.microsoft.com/en-us/azure/app-service/deploy-github-actions)
- The current deploy action is `azure/webapps-deploy@v3`, with inputs `app-name`, `publish-profile` and `package`. Other auth options are OIDC (`azure/login@v2` with client-id, tenant-id and subscription-id), a service principal, or a user-assigned managed identity — [same](https://learn.microsoft.com/en-us/azure/app-service/deploy-github-actions)
- To have App Service build a Node.js app on deploy, "set the `SCM_DO_BUILD_DURING_DEPLOYMENT` app setting to `true`". The other approach is to build in Actions and deploy the output — [same](https://learn.microsoft.com/en-us/azure/app-service/deploy-github-actions)
- Microsoft's own Node sample uses `NODE_VERSION: '24.x'` with `actions/setup-node@v4`. Its Python sample uses `actions/setup-python@v4`, `pip install -r requirements.txt` and `azure/appservice-build@v2` before `webapps-deploy@v3` — [same](https://learn.microsoft.com/en-us/azure/app-service/deploy-github-actions)

### Example: recommended `ci.yml` (Node.js / Express + Jest)

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, "feature/**"]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    name: test            # mark this check as "required" in branch protection
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22        # or 24.x as in Microsoft's sample
          cache: npm
      - name: Install dependencies
        run: npm ci               # needs package-lock.json committed
      - name: Lint (optional)
        run: npm run lint --if-present
      - name: Run tests with coverage
        run: npm test -- --coverage   # jest --coverage writes ./coverage
      - name: Build (if applicable)
        run: npm run build --if-present
      - name: Upload coverage report
        if: always()              # upload even when tests fail (useful for the red run)
        uses: actions/upload-artifact@v4
        with:
          name: coverage-report
          path: coverage/
          retention-days: 7
      - name: Job summary
        if: always()
        run: |
          echo "### CI result for \`${GITHUB_SHA::7}\`" >> $GITHUB_STEP_SUMMARY
          echo "- Branch: ${GITHUB_REF_NAME}" >> $GITHUB_STEP_SUMMARY
          echo "- Node: $(node -v)" >> $GITHUB_STEP_SUMMARY
          if [ -f coverage/coverage-summary.json ]; then
            echo "- Line coverage: $(node -e "console.log(require('./coverage/coverage-summary.json').total.lines.pct)")%" >> $GITHUB_STEP_SUMMARY
          fi

  deploy:
    name: deploy
    needs: test                   # deploy only if tests passed
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production       # GitHub Environment; can hold env-scoped secrets
    steps:
      # Option A: Render
      - name: Trigger Render deploy for this commit
        run: curl -fsS -X POST "${{ secrets.RENDER_DEPLOY_HOOK_URL }}&ref=${GITHUB_SHA}" || curl -fsS -X POST "${{ secrets.RENDER_DEPLOY_HOOK_URL }}?ref=${GITHUB_SHA}"
      # Option B: Azure App Service (use instead of Option A)
      # - uses: actions/checkout@v4
      # - uses: actions/setup-node@v4
      #   with: { node-version: 22 }
      # - run: npm ci --omit=dev
      # - uses: azure/webapps-deploy@v3
      #   with:
      #     app-name: ${{ vars.AZURE_WEBAPP_NAME }}
      #     publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
      #     package: .
```
Notes on the Node file:
- To get `coverage-summary.json`, set `coverageReporters: ["text", "lcov", "json-summary"]` in the Jest config.
- The Render hook URL usually already contains `?key=...`, so append `&ref=`. Check the format of your URL and keep only the matching curl variant.
- On Render, turn off Render's own Auto-Deploy (or set it to "After CI checks pass") so only CI-passing commits deploy and you don't get two deploys per push.

### Example: recommended `ci.yml` (Python / FastAPI + pytest)

```yaml
name: CI
on:
  push:
    branches: [main, "feature/**"]
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  test:
    name: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
          cache: pip
      - name: Install dependencies
        run: |
          python -m pip install --upgrade pip
          pip install -r requirements.txt -r requirements-dev.txt   # pytest, pytest-cov, httpx
      - name: Run tests with coverage
        run: pytest --cov=app --cov-report=term --cov-report=xml --cov-report=html
      - name: Upload coverage report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: coverage-report
          path: |
            coverage.xml
            htmlcov/
      - name: Job summary
        if: always()
        run: |
          echo "### CI result for \`${GITHUB_SHA::7}\`" >> $GITHUB_STEP_SUMMARY
          python -m coverage report --format=markdown >> $GITHUB_STEP_SUMMARY || true
  deploy:
    needs: test
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - run: curl -fsS -X POST "${{ secrets.RENDER_DEPLOY_HOOK_URL }}"
```
Python start command on Render: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. On Azure App Service (Linux), the startup command is `gunicorn -w 2 -k uvicorn.workers.UvicornWorker app.main:app`. (These start commands are standard usage and weren't checked against a doc in this session.)

### Inferences
- Running the job on both `push` and `pull_request` meets the requirement that the workflow trigger on push and PR. The `pull_request` run is the one that shows as a check on the PR.
- `npm ci` (not `npm install`) gives reproducible installs from the lockfile, and the CI step should be explained that way in the README.
- For the **controlled failure**:
  1. Make a branch `feature/fallo-controlado`.
  2. Commit a test with a wrong expected value (e.g. `expect(sum(2,2)).toBe(5)`), push, and open a PR. The Actions run goes red and the PR shows "Some checks were not successful", with merge blocked if branch protection is on.
  3. Screenshot the failing step log.
  4. Push a fix commit. The run goes green, so take another screenshot.
  5. In the README, link both run URLs (`https://github.com/<user>/<repo>/actions/runs/<id>`).

  `if: always()` on the artifact step means the red run still uploads its coverage and summary as evidence.

### Gaps
- Latest major versions of the actions: `actions/upload-artifact@v6` exists (Node 24 runtime, released 2025-12-12) — [upload-artifact v6 tag mirror](https://gitea.psi.ch/actions/upload-artifact/src/tag/v6). I didn't confirm the current majors of `checkout`, `setup-node` and `setup-python` (v5/v6 may exist). Microsoft's Nov 2026 doc still uses `checkout@v4` and `setup-node@v4`, which shows v4 still works. The examples use v4/v5 to be safe. Students can bump them and let Dependabot propose upgrades.
- Whether `basic auth` is off by default on new App Service apps in late 2026 wasn't confirmed. The doc only says it must be enabled. In the portal it's under *Configuration > General settings > SCM Basic Auth Publishing Credentials*.

---

## 3. Showing the deployed version, viewing logs, and rolling back

### Takeaway
Add a `/health` (or `/version`) endpoint that returns `{status:"ok", version, commit}`, reading the commit from `RENDER_GIT_COMMIT` on Render or from an App Setting you set at deploy time on Azure. Logs: the Render dashboard *Logs* tab, or Azure *Log stream*. Rollback: Render's *Deploys > Rollback* (Free keeps only the two previous deploys), or on Azure F1 (no slots), redeploy a stable commit with `git revert` plus CI, or re-run the older green workflow run.

### Cited Findings
- Render sets defaults including `RENDER_GIT_COMMIT` ("The commit SHA for a service or deploy"), `RENDER_GIT_BRANCH`, `RENDER_EXTERNAL_URL`, `PORT` (default `10000`), and `RENDER=true` — [Render Docs: Environment Variables](https://render.com/docs/environment-variables)
- To roll back on Render, open the service's *Deploys* page, find a recent successful deploy, click *Rollback*, and confirm. Render "starts a new deploy using the target deploy's build artifact." "Triggering a rollback in the Render Dashboard automatically disables autodeploys for the service", and you re-enable them in *Settings* — [Render Docs: Rollbacks](https://render.com/docs/rollbacks)
- On Free, rollbacks go back only to the two most recent previous deploys — [Render Docs: Free](https://render.com/docs/free)
- Render Free supports log streams — [Render Docs: Free](https://render.com/docs/free)
- Azure deployment slots, the usual swap-back rollback, need Standard tier or higher — [Microsoft Learn: App Service plans](https://learn.microsoft.com/azure/app-service/overview-hosting-plans)

### Example `/health` endpoints
```js
// Express
const pkg = require('./package.json');
app.get('/health', (req, res) => res.json({
  status: 'ok',
  version: pkg.version,
  commit: process.env.RENDER_GIT_COMMIT || process.env.GIT_SHA || 'local',
  time: new Date().toISOString(),
}));
```
```python
# FastAPI
import os
@app.get("/health")
def health():
    return {"status": "ok", "version": "1.0.0",
            "commit": os.getenv("RENDER_GIT_COMMIT") or os.getenv("GIT_SHA", "local")}
```
For the **error case** in the verification step, show a request that returns a handled 4xx, such as `POST /api/items` with an empty body returning `400 {"error":"name is required"}`, or `GET /api/items/9999` returning 404. Cover it with an automated test and a manual `curl -i` screenshot of the deployed URL.

### Inferences
- **Documenting the deployed version:**
  1. Call `curl https://<app>.onrender.com/health`.
  2. Check that `commit` matches the merge commit SHA on `main` and the SHA shown in the Render deploy list.
  3. Also tag releases (`git tag v1.0.0 && git push --tags`) so there's a named stable version to go back to.
- **Azure:** to show the SHA, add a step before deploy such as `az webapp config appsettings set --settings GIT_SHA=${{ github.sha }}`. That needs `azure/login`, not just the publish profile. Simpler alternative: write the SHA into a `version.json` file during the build step and serve it. (This is my inference; I didn't check it against a doc.)
- **Azure logs:** turn on *App Service logs*, then use *Log stream* in the portal, or `az webapp log tail`. This comes from general Azure knowledge and wasn't fetched this session, so verify it.
- **Git-level rollback, which works on any platform and is the clearest for a report:**
  1. `git revert <bad-sha>` on a branch.
  2. Open a PR, CI goes green, merge.
  3. The deploy job ships the reverted code.
  Re-running an older successful workflow run's deploy job also redeploys that run's commit.
- Rollback demo script for the report:
  1. Deploy v1.0.0, which is good.
  2. Merge v1.1.0, which has a visible bug.
  3. Render *Rollback* to v1.0.0.
  4. `/health` shows the old SHA. Screenshot it.
  5. Re-enable auto-deploy and fix forward with `git revert`.

### Gaps
- I didn't confirm exactly what F1 allows for Azure log retention or streaming.

---

## 4. Protecting `main`: required CI checks and PR review (free for public repos?)

### Takeaway
Branch protection (and rulesets) is free on **public** repositories with GitHub Free. Private repos need GitHub Pro, Team or Enterprise. Students can get Pro free through the GitHub Student Developer Pack (unverified this session), or they can just make the repo public. Turn on "Require a pull request before merging" (1 approval), "Require status checks to pass" (select the `test` job), and "Do not allow bypassing".

### Cited Findings
- Protected branches are available in public repositories with GitHub Free and GitHub Free for organizations, and in public and private repositories with GitHub Pro, Team, Enterprise Cloud and Enterprise Server — [GitHub Docs: About protected branches (Enterprise Cloud version)](https://docs.github.com/en/enterprise-cloud@latest/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches); [older GitHub Docs](https://docs.github.com/en/enterprise/2.13/user/articles/about-protected-branches)
- Available settings:
  - "Require pull request reviews before merging": a set number of approvals, with optional dismissal of stale approvals and code owner review.
  - "Require status checks before merging": checks must be successful, skipped or neutral, with an optional strict mode, "Require branches to be up to date before merging".
  - "Do not allow bypassing the above settings": without it, admins can bypass.

  Rulesets are an alternative to classic rules, and several can apply to the same branch — [GitHub Docs: About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)

### Inferences
- Setup: *Settings > Branches > Add classic branch protection rule* (or *Rules > Rulesets*), pattern `main`. Check:
  - Require PR with 1 approval.
  - Require status checks, and search for `test`. The check only appears after the workflow has run at least once.
  - Require conversation resolution.
  - Do not allow bypassing.
- **Peer review that ties to the user story:**
  1. Write the PR description with "User story: As a <user> I want <x> so that <y>", "Acceptance criterion: Given/When/Then", and "Test: `tests/items.test.js > returns 400 when name missing`".
  2. Link an Issue that holds the user story (`Closes #3`).
  3. The classmate reviews in *Files changed*, leaves at least one inline comment, and clicks *Approve*.
  4. Screenshot it.
- With 1 required approval, the PR author can't approve their own PR, so the classmate must be added as a collaborator (*Settings > Collaborators*).
- This setup also answers "commits alone are not CI": the evidence is the automated check running on every push and PR and blocking merge.

### Gaps
- I didn't check in this session whether the GitHub Student Developer Pack includes GitHub Pro in 2026 (historically it did).

---

## 5. Uploading coverage as an artifact and adding a job summary

### Takeaway
Use `actions/upload-artifact` with `if: always()` to attach `coverage/` or `htmlcov/`. Append Markdown to `$GITHUB_STEP_SUMMARY` to show a coverage table and the commit SHA on the run page. Secrets are masked automatically in logs and summaries.

### Cited Findings
- Writing to the `GITHUB_STEP_SUMMARY` environment file shows GitHub-flavored Markdown on the run summary page, e.g. `echo "### Hello world! :rocket:" >> $GITHUB_STEP_SUMMARY`. Each step can write up to 1 MiB, and up to 20 step summaries show per job. Summaries "automatically mask any secrets that might have been added accidentally" — [GitHub Docs: Workflow commands](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands)
- `::add-mask::{value}` stops a value from showing in logs, and masked values "will be redacted on the runner" — [GitHub Docs: Workflow commands](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands)
- `actions/upload-artifact@v6` runs on Node.js 24 and needs runner version 2.327.1 or later. That only matters for self-hosted runners, since GitHub-hosted runners are already up to date — [upload-artifact v6 release (mirror)](https://gitea.psi.ch/actions/upload-artifact/src/tag/v6)

### Inferences
- `coverage report --format=markdown` (coverage.py 7.x) and Jest's `json-summary` reporter are easy ways to put a coverage number in the summary. This comes from tool knowledge and wasn't fetched.
- Secrets handling for the report:
  - Secrets live in *Settings > Secrets and variables > Actions*, either per repository or per Environment under *Environments > production*.
  - Reference them only as `${{ secrets.NAME }}` and never `echo` them.
  - Commit a `.env.example` with placeholder names and keep `.env` in `.gitignore`.
  - Put app config such as `API_KEY` in the cloud's own env vars: Render *Environment* tab, or Azure *Configuration > App settings*.
  - Screenshot the secret list, which shows names only and never values.

### Gaps
- None significant.

---

## 6. Reproducible local fallback (Docker or scripts)

### Takeaway
If there's no cloud account, use a `Dockerfile` plus `docker compose up`, or documented `npm` / `make` scripts, as the "deployment". Ideally CI also builds the Docker image (`docker build`) to prove it can be reproduced. The same Dockerfile can be deployed to Render as a Docker service.

### Cited Findings
- Render supports image-backed services, and the deploy hook takes an `imgURL` parameter for image deploys, which shows Docker-based services are a supported Render path — [Render Docs: Deploy Hooks](https://render.com/docs/deploy-hooks)
- Render uses `PORT` (default 10000) as the port the HTTP server binds to — [Render Docs: Environment Variables](https://render.com/docs/environment-variables)

### Example Dockerfile (Node)
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
ENV PORT=3000
ARG GIT_SHA=local
ENV GIT_SHA=$GIT_SHA
EXPOSE 3000
CMD ["node", "src/server.js"]
```
### Example Dockerfile (Python)
```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
ARG GIT_SHA=local
ENV GIT_SHA=$GIT_SHA PORT=8000
EXPOSE 8000
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
```
Local run and verification:
```
docker build --build-arg GIT_SHA=$(git rev-parse --short HEAD) -t impulsolocal:1.0.0 .
docker run --rm -p 3000:3000 --env-file .env impulsolocal:1.0.0
curl http://localhost:3000/health
docker logs <container>
```
- Local logs: `docker logs -f <container>`.
- Local rollback: `docker run impulsolocal:<previous-tag>` (keep the previous tag), or `git checkout v1.0.0 && docker build ...`.

Optional CI step to prove the build can be reproduced:
```yaml
      - name: Build Docker image
        run: docker build --build-arg GIT_SHA=${GITHUB_SHA::7} -t app:${GITHUB_SHA::7} .
```

### Inferences
- The fallback covers the same rubric items as a cloud deploy:
  - version: `/health` shows `GIT_SHA`
  - logs: `docker logs`
  - rollback: run the previous image tag
  - secrets: `--env-file .env`, which is gitignored, plus `.env.example` committed
- Even with Render, keeping the Dockerfile in the repo makes the README's "run requirements" section reproducible on any machine.
- **Step-by-step plan for Render (recommended):**
  1. Sign up at render.com with GitHub.
  2. *New > Web Service*, pick the repo and branch `main`, runtime Node (build `npm ci`, start `node src/server.js`) or Python (build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`), instance type **Free**.
  3. Set Auto-Deploy to Off (or "After CI checks pass").
  4. Copy the Deploy Hook from *Settings*.
  5. In GitHub, *Settings > Environments > New environment "production"*, and add the secret `RENDER_DEPLOY_HOOK_URL`.
  6. Add app env vars in the Render *Environment* tab.
  7. Merge a PR to `main`. CI runs `test`, then `deploy`, which calls the hook.
  8. Check the Render *Events/Deploys* page and `/health`.
  9. Capture the *Logs* tab.
  10. Demo *Rollback*.

### Gaps
- I didn't check Render's "After CI checks pass" auto-deploy option against a doc in this session. If it isn't there, set Auto-Deploy to Off and rely on the hook.
