# Adding another platform starter

`templates/registry.json` declares complete, copyable starters. The included `next-pocketbase` entry points to the repository root. For another platform, place a working starter under `templates/<id>/` and add an entry to the registry.

Each entry needs:

- `id` and `label`.
- `source`: a directory inside `templates/`.
- `platforms`: targets the starter actually runs on, such as `mobile` or `web`.
- `technologies`: dependencies or services already implemented by the starter.
- `deploymentTargets`: targets supported by its deployment configuration.
- `files`: source paths to copy. Include real source, tests, configuration and documentation.
- `setup`: commands for a developer to run. The generator records these; it does not execute them.
- `notes`: runtime and deployment constraints.

Example registry entry for a future Expo starter, **only after its source and tests exist**:

```json
{
  "id": "expo-mobile",
  "label": "Expo mobile app",
  "source": "templates/expo-mobile",
  "platforms": ["mobile"],
  "technologies": ["Expo", "React Native", "TypeScript"],
  "deploymentTargets": ["app store"],
  "files": ["src", "package.json", "package-lock.json", "README.md", "tests"],
  "setup": ["npm ci", "npm start"],
  "notes": "Verify device and submission requirements."
}
```

Do not register a technology merely because it could be added later. A contest requiring Azure AI, for example, remains an adaptation gap until the generated project has an actual integration and evidence. The planner performs exact, case-insensitive label matching; review aliases and official wording manually.
