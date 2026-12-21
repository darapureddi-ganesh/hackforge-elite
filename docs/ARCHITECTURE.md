# Architecture

The Next.js App Router frontend talks to the local PocketBase HTTP API. PocketBase stores users, workspace records, and uploaded evidence in SQLite-backed `pb_data/`. The `workspaces` migration scopes list, view, update and delete to `owner = @request.auth.id`. Creation also requires the authenticated user to set their own owner. This is the server-side authorization boundary; the UI is not the authority.

Competition data is validated with Zod before saving. The readiness calculation only counts verified requirements with a nonempty evidence reference. Concept scores are weighted rubric assessments. Submission Markdown uses recorded content and labels gaps instead of inventing facts.

The generator copies the application source and migration into a separate directory, creates competition-specific instructions and configuration, and changes the theme tokens. Each generated app starts its own PocketBase instance and data directory. Only one app should bind ports 3000 and 8090 at a time unless ports are reconfigured.

This first template uses Next.js and PocketBase. Competition-specific architecture changes belong in the generated repository. The generator registry can expand with complete templates later.
