# HackForge Elite

A contest-adaptive GitHub template for hackathons. Enter the competition's required platforms, technologies, deployment target and rules before choosing an architecture. The planner compares those requirements with a registry of working starters. It identifies gaps when a starter does not meet a rule; it never labels a contest entry compliant from a template choice alone.

The included starter is a Next.js + PocketBase web app. Local development is available, while the contest brief determines the final architecture and deployment. Additional platform starters can be registered for mobile, Python, cloud-specific, blockchain or device competitions.

## Quick start on Windows

Requirements for the included web starter: Node.js 20+, Git, and PowerShell. Contest-specific services may require accounts or credentials.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run pb
```

Open a second terminal:

```powershell
npm run dev
```

Open <http://localhost:3000>, register a local account, and create a workspace. The first `npm run pb` downloads a pinned PocketBase binary into ignored `.local/` and applies `pb_migrations/`. PocketBase runs at <http://127.0.0.1:8090>.

## Understand and plan for a competition

Give Codex the competition name and official link. It should follow [docs/COMPETITION_INTAKE.md](docs/COMPETITION_INTAKE.md), review the official challenge and rules, and fill `competition.json` with source-backed requirements. If no official link is available, it must flag the unknowns. You can also copy `competition.example.json` and fill it manually. Record every mandatory platform and technology explicitly. Then run:

```powershell
npm run audit -- --brief competition.json --gate intake
npm run plan -- --brief competition.json
```

The audit fails its intake gate when requirements have no recorded official source. The plan reports which requirements the available starters cover and which need implementation or another template. Review the official rules again before submitting; source-backed notes can become outdated.

The workspace UI also has **Export brief**. Save the exported JSON as `competition.json` in the template repository, then run the audit and planner against it.

## Make an independent hackathon app

```powershell
npm run generate -- --brief competition.json --theme ocean
cd generated/civic-signal
npm ci
npm run pb
```

In another terminal run `npm run dev` for the included web starter. The generated app has its own source and `competition.json`, `ARCHITECTURE_PLAN.md`, `AGENTS.md` and README. If no registered starter matches, generation stops and lists the gaps. Add a complete starter or explicitly select `--template id` to use an existing one as an adaptation base; the generated project's `architectureStatus` will be `adaptation-required`. The generator writes only below `generated/` and refuses existing directories.

## GitHub template use

At a hackathon, choose **Use this template** on the GitHub repository, clone the new repository, fill the competition brief, and run the planner. Commit only source and evidence you intend to publish. `pb_data/`, `.env.local`, binaries and generated apps are ignored.

## Verification

```powershell
npm test
npm run typecheck
npm run build
```

With PocketBase running, use `npm run test:integration` to check registration, persistence and cross-account authorization. CI runs the unit, type and build checks, plus a generated project build.

Before a contest submission, run `npm run audit -- --brief competition.json --gate submission`. It requires recorded evidence for every mandatory rule. The command checks the brief's evidence fields; you must still inspect whether the evidence really proves the claim.

For a local browser check, run `npx playwright install chromium` once, then `npm run test:e2e`. Playwright starts PocketBase and Next.js when they are not already running.

## Data, backup and limitations

PocketBase authenticates local users and enforces owner rules on workspace records. Uploaded evidence supports PNG, JPEG, PDF and text up to 10 MB. Stop PocketBase and run `npm run backup` to copy the local database. Restore by replacing `pb_data/` while PocketBase is stopped. For public deployment, configure HTTPS, backups, email and access rules for the hosting environment.

The template is an accelerator. Its concept scores are human assessments, and it cannot prove sponsor compliance or application impact without recorded evidence. Optional sponsor APIs are added to the generated project only when a competition requires them. The registry currently ships one complete web starter; see [docs/TEMPLATE_ADAPTERS.md](docs/TEMPLATE_ADAPTERS.md) to add a complete starter for another platform.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/VERIFICATION.md](docs/VERIFICATION.md).
