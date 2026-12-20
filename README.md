# workflows-demo-service

A small status-page service that **consumes** the reusable workflows in
[jkayodeabusi/platform-workflows](https://github.com/jkayodeabusi/platform-workflows).
It exists to show, with real runs, how a service repo calls the **four security workflows and groups**:

| Security workflow (group) | Called from (this repo) | When | Pipelines switched on here |
|---|---|---|---|
| 1. Codebase: `security-codebase.yml` | `pipeline.yml`, `security-nightly.yml` | every push and PR, nightly | secret detection, SAST (CodeQL + Semgrep), workflow security, SCA (Trivy + npm audit), dependency review, license compliance, IaC scanning, policy as code, Kubernetes manifests, threat model check |
| 2. Artifact: `security-artifact.yml` | `release.yml` | after a release, before deploy | image scan, Dockerfile hardening, SBOM, signing and provenance, signature verification, vulnerability gate |
| 3. Dynamic: `security-dynamic.yml` | `pipeline.yml` | after deploy to staging | DAST (ZAP baseline), TLS, security regression tests |
| 4. Runtime: `security-runtime.yml` | `security-nightly.yml` | nightly | continuous rescanning, admission policy tests, runtime detection rules, scheduled pentest, compliance reporting |

Pipelines not listed are **off on purpose**: commit integrity, Snyk, fuzzing, IAST, AuthN/AuthZ,
the AI checks, CSPM, secret expiry and chaos testing. Each needs something this demo does not have
(signed commits, a paid token, a fuzz harness, an LLM key, a cloud login). Turning one on is one
input in the caller's `with:` block.

## How a call works

```yaml
security-codebase:
  uses: jkayodeabusi/platform-workflows/.github/workflows/security-codebase.yml@984bfa584e6f85871ff11fc034be0470d4e0d25b # v1
  permissions:          # the caller grants what the reusable workflow's jobs need
    contents: read
    security-events: write
  with:
    codeql-languages: javascript-typescript   # this one input switches on the CodeQL job
```

- **`uses:`** names the reusable workflow and the version. It is pinned to the **commit SHA** of tag `v1`,
  because `workflow-lint.yml` (also called here) fails any `uses:` not pinned to a full SHA.
  Dependabot opens a PR when a newer SHA is available.
- **`permissions:`** the reusable workflow can never get more than the caller grants.
- **`with:`** each pipeline is one job with an `if:` on its input. Only the caller's inputs decide what runs.

## What is in the repo

| Path | What it is | Checked by |
|---|---|---|
| `src/` | the status page (HTML, `app.mjs`, `lib.mjs`, `status.json`) | CodeQL, Semgrep, lint |
| `test/unit/` | unit tests (`npm test`) | `ci.yml` |
| `test/security/` | security regression tests against the live site (`npm run test:security`) | `security-dynamic.yml` |
| `Dockerfile`, `nginx.conf` | the container image | Hadolint, Dockle, Trivy, Syft, cosign |
| `infra/main.tf` | Azure network rules (never applied) | Checkov |
| `k8s/` | Deployment and NetworkPolicy (never applied) | Kubescape, Conftest |
| `policy/k8s.rego` | Conftest policy | `policy-as-code` job |
| `policies/kyverno/` | admission policy + its test | `kyverno test` |
| `falco/rules.yaml` | runtime detection rule | `falco --validate` |
| `docs/threat-model.json` | threat model | `threat-model` job |
| `.github/workflows/` | the four callers: `pipeline`, `release`, `security-nightly`, `pages` | |

The running app is this repo's **GitHub Pages site** (`pages.yml`). `deploy.yml` records each
release in the `dev`, `staging` and `prod` Environments and smoke-tests the site; a real service
would push `dist/` or the image there instead.

## Run it locally

```bash
npm test          # unit tests
npm run lint      # parse check + bans innerHTML / eval in src/
npm run build     # src/ -> dist/
npm start         # preview on http://127.0.0.1:8080
```

## One-time GitHub setup

1. Create the public repo `jkayodeabusi/workflows-demo-service` and push `main`.
2. **Settings → Pages → Source: GitHub Actions.**
3. **Settings → Actions → General:** Workflow permissions = *Read repository contents*, and tick
   *Allow GitHub Actions to create and approve pull requests* (release-please needs it).
4. **Settings → Environments:** `dev`, `staging`, `prod` are created by the first run. Add yourself as a
   required reviewer on `prod` to show the approval gate.
5. After the first release, set the repo variable **`DEPLOYED_IMAGES`** to
   `["ghcr.io/jkayodeabusi/workflows-demo-service:<major.minor>"]` for nightly rescanning.

## The demo runs

| Run | How to start it | What it shows |
|---|---|---|
| Clean push to `main` | push | ci, codebase group and lint in parallel, then dev → staging → dynamic group → prod |
| Seeded PR | open a PR from `demo/seeded-findings` | the codebase group blocking a PR (see below) |
| Release | merge the release-please PR | image to GHCR, then the artifact group: scan, SBOM, sign, verify, gate |
| Nightly | Actions → security-nightly → Run workflow | the runtime group |

### What the seeded PR changes

Branch `demo/seeded-findings` makes four deliberate mistakes. Never merge it.

| Change | Pipelines expected to fail |
|---|---|
| adds `lodash@4.17.20` (CVE-2021-23337, fixed in 4.17.21) | SCA (Trivy), npm audit, dependency review |
| writes the URL fragment into the page with `innerHTML` | lint (ci), SAST (CodeQL) |
| opens SSH (port 22) to the internet in `infra/main.tf` | IaC scanning (Checkov) |
| changes `src/` and `infra/` without updating the threat model | threat model check |
