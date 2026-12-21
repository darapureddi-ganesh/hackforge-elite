# Understand the competition before building

When the developer provides a competition name or official URL, Codex should use available research tools to inspect the organizer's challenge page, rules, FAQ, judging rubric and submission page. Prefer the organizer's own sources. If the name is ambiguous or the official rules cannot be found, ask for the correct link and leave the unknown fields unresolved. Do not infer rules from a sponsor name or a previous year's competition.

Record the findings in `competition.json`:

1. Identify the exact competition, challenge track, sponsor, problem statement and eligibility.
2. Record the deadline with its stated time zone and the allowed build period.
3. Record mandatory platforms, APIs, providers, languages, frameworks and deployment targets.
4. Record AI use, pre-existing code, open-source, licensing, team-size and data restrictions.
5. Record every submission item and format, demo URL or video requirement, pitch length and judging criterion with weight.
6. Put each official rule page in `officialSources`. Put each actionable rule in `requirements` with its exact source URL. Summarize rather than copying long passages. Mark unclear rules `unreviewed` and document the question.
7. Run `npm run audit -- --brief competition.json --gate intake`. Resolve missing sources before treating intake as complete.
8. Run `npm run plan -- --brief competition.json`, then generate an appropriate starter. Implement the actual contest integration and deployment; a matching label is not compliance.
9. Before submission, record test or manual evidence for each mandatory rule, run `npm run audit -- --brief competition.json --gate submission`, and review the official rules again for changes.

The CLI does not claim to understand an arbitrary website on its own. Codex performs source review when browsing is available; the deterministic planner and audit preserve the findings and expose gaps. If research access is unavailable, the developer can paste rules and source links into the brief, with unresolved items clearly marked.
