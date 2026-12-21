# Architecture

The Next.js App Router frontend talks to the local PocketBase HTTP API. PocketBase stores users, workspace records, and uploaded evidence in SQLite-backed `pb_data/`. The `workspaces` migration scopes list, view, update and delete to `owner = @request.auth.id`. Creation also requires the authenticated user to set their own owner. This is the server-side authorization boundary; the UI is not the authority.

Competition data is validated with Zod before saving. The readiness calculation only counts verified requirements with a nonempty evidence reference. Concept scores are weighted rubric assessments. Submission Markdown uses recorded content and labels gaps instead of inventing facts.

The generator copies the application source and migration into a separate directory, creates competition-specific instructions and configuration, and changes the theme tokens. Each generated app starts its own PocketBase instance and data directory. Only one app should bind ports 3000 and 8090 at a time unless ports are reconfigured.

The contest intake records official source URLs and individual requirements in `competition.json`. Codex uses available research tools to understand the exact challenge and cite the organizer's rules; the CLI does not invent facts from a competition name. The audit checks source references, statuses and evidence fields. Its intake gate fails when a requirement has no matching official source. Its submission gate fails until mandatory requirements have recorded verification evidence. These are record checks, not proof that the cited evidence is truthful or sufficient.

The contest planner reads the brief and template registry. It compares declared platforms, mandatory technologies and deployment targets. A match is only a starting point; official rules and implementation evidence still determine compliance. Unmatched requirements appear in `ARCHITECTURE_PLAN.md` and generated Codex instructions. The generator also writes `CONTEST_RULES.md`. It copies only files listed by a registered template and prevents path traversal.

The registry currently includes one complete Next.js and PocketBase web starter. A mobile, Python, blockchain or cloud-specific contest requires a complete registered starter or adaptation of the generated project. The platform does not claim to supply an implementation for every stack. Development can remain local while deployment and integrations follow the competition's requirements.
