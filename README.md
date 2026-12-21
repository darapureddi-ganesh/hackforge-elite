# HackForge Elite

A local first GitHub template for hackathons. It combines a Next.js competition workspace with a project generator. Workspaces track rules, concepts, evidence, a demo plan and a submission draft. The generated project has its own source, PocketBase migration, dependencies and database.

## Quick start on Windows

Requirements: Node.js 20+, Git, and PowerShell. No cloud account is needed.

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

## Make an independent hackathon app

```powershell
npm run generate -- --name "Civic Signal" --description "Help residents report service gaps" --theme ocean
cd generated/civic-signal
npm ci
npm run pb
```

In another terminal run `npm run dev`. The generated app has its own `pb_data/`, `competition.json`, `AGENTS.md` and README. Use it as the development repository for the hackathon. The generator writes only below `generated/` and refuses existing directories.

## GitHub template use

Create a repository from this folder and enable **Template repository** in GitHub settings. At a hackathon, choose **Use this template**, clone the new repository, fill the competition brief, and run the commands above. Commit only source and evidence you intend to publish. `pb_data/`, `.env.local`, binaries and generated apps are ignored.

## Verification

```powershell
npm test
npm run typecheck
npm run build
```

With PocketBase running, use `npm run test:integration` to check registration, persistence and cross-account authorization. CI runs the unit, type and build checks, plus a generated project build.

For a local browser check, run `npx playwright install chromium` once, then `npm run test:e2e`. Playwright starts PocketBase and Next.js when they are not already running.

## Data, backup and limitations

PocketBase authenticates local users and enforces owner rules on workspace records. Uploaded evidence supports PNG, JPEG, PDF and text up to 10 MB. Stop PocketBase and run `npm run backup` to copy the local database. Restore by replacing `pb_data/` while PocketBase is stopped. For public deployment, configure HTTPS, backups, email and access rules for the hosting environment.

The template is an accelerator. Its concept scores are human assessments, and it cannot prove sponsor compliance or application impact without recorded evidence. Optional sponsor APIs are added to the generated project only when a competition requires them.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/VERIFICATION.md](docs/VERIFICATION.md).
