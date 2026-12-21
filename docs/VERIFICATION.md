# Verification report

Run the commands in README before a submission and record their actual outcomes here. Do not mark a gate passed from source code alone.

| Gate | Evidence | Result |
| --- | --- | --- |
| Unit tests | `npm test` | Passed: 3 tests |
| TypeScript | `npm run typecheck` | Passed |
| Production build | `npm run build` | Passed |
| PocketBase startup and migration | `npm run pb` | Passed: PocketBase 0.43.3 started and migration applied |
| Registration and workspace persistence | `npm run test:integration` | Not verified: this execution sandbox timed out on loopback requests, including when PocketBase reported running |
| Generated app independence | Generated Civic Signal, `npm ci`, `npm test`, `npm run build` | Passed install, 3 unit tests and build; generated PocketBase not separately started |

Remaining scope: sponsor integrations, alternate stack templates, shadcn/ui components, React Hook Form, broader Playwright coverage, deployment automation and server-rendered sessions. The current workspace uses the PocketBase client auth store; PocketBase API rules are configured for ownership, but the permission boundary still needs the integration test on a host where localhost requests work. Runtime registration, persistence and file upload also need that check. The `tests/integration.mjs` script checks registration, persistence and cross-user read, update and create denial when PocketBase is reachable. The Playwright workspace journey is provided but has not run in this execution environment.
