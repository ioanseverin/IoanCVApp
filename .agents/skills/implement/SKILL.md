---
name: implement
description: >
  Implements an approved .NET or frontend plan/story end-to-end with stack-appropriate build, test, and integration validation.
  USE FOR: executing a plan file (.agents/plans/*.plan.md) or approved story for .NET, React, TypeScript, Vite, or Tailwind; "implement the plan", "implement ST-08".
  DO NOT USE FOR: creating or revising a plan (use plan), ad-hoc small edits without a plan, adding a single ASP.NET Core API endpoint (use dotnet-webapi), validation only (use validate), committing or pushing, or creating PRDs and Jira stories.
argument-hint: "<path/to/plan.md>"
---

# Implement Plan

**Plan**: the plan file path provided by the user.

## Mission

Execute the approved plan end-to-end, following repository instructions and the conventions of each affected project. For plans spanning .NET and frontend projects, implement and validate each side in task order and verify the integration boundary.

Do not commit or push unless the user explicitly asks. Follow `AGENTS.md` and any nearer repository instructions for commit requirements.

## Phase 1: Load and Verify the Plan

Read the plan and identify:

- Scope, acceptance criteria, affected projects and files
- Architecture, project-reference direction, and frontend/backend integration boundaries
- Applicable SDKs, package managers, lockfiles, and existing scripts
- Task order and validation commands
- Jira issue key, if explicitly included

If the plan file is missing, stop and report the path; suggest the `plan` skill to create one.

Before implementation, inspect `AGENTS.md`, `CLAUDE.md`, relevant local instructions, `git status`, and the current branch. Re-check plan assumptions against the current solution and project files, package manifests and lockfiles, configured scripts, API contracts, and adjacent code. The repository may have changed since planning.

## Phase 2: Prepare the Worktree Safely

1. If on `main` and the worktree is clean, create a descriptive branch with `git switch -c feature/{plan-name}`.
2. If there are existing changes, do not stash, reset, checkout, restore, overwrite, or delete them. Determine whether they overlap planned files:
   - If overlapping or ownership is unclear, stop and ask how to proceed.
   - If clearly unrelated, leave them untouched and continue without staging them.
3. If already on a feature branch, continue on that branch.

Never use destructive Git commands to make the worktree appear clean.

## Phase 3: Implement Tasks

For each task, in plan order:

### 3.1 Inspect

- Read target files, adjacent code, project files, callers, routes, package scripts, API contracts, and tests before editing.
- Verify cited types/APIs exist and project references or HTTP contracts match the intended dependency direction.
- If the plan is stale, adapt to current code and record the deviation in the completion report.

### 3.2 Implement

- **.NET**: Follow existing namespaces, naming, nullability, DI, configuration, error handling, and test conventions. Keep domain/core free of infrastructure concerns, keep provider wiring at the infrastructure boundary, and keep public API contracts separate from persistence entities.
- **Frontend**: Follow existing component, hook, route, styling, and error-handling conventions; use strict TypeScript types and avoid `any`. Use semantic HTML and accessible labels, focus behavior, and keyboard interaction for user-facing controls.
- **Cross-project/API work**: Verify JSON field casing, nullable fields, status codes, and auth behavior against the actual API contract. Do not change backend endpoints or DTOs to fit a frontend assumption unless the approved scope explicitly includes backend changes.
- Keep loading, empty, and error states distinct. Do not turn failed requests into success-shaped empty data or silently swallow errors.
- Keep environment-specific configuration explicit. Vite `VITE_*` values are public build-time values; never place passwords, tokens, private keys, or other secrets in frontend environment files or bundles. A client-side protected route is navigation UX, not a security boundary.
- Do not add or upgrade packages without need. Use the existing .NET package/version-management convention or the frontend's package manager and lockfile; explain any genuinely required dependency.
- Do not commit secrets, local settings, database files, build output, environment files, or developer-specific configuration.
- For EF Core changes, create migrations in the configured migrations project and verify the model snapshot. Never apply a migration to production or a shared database during implementation.
- Keep `README.md` current when setup, scripts, routes, environment variables, or project structure change.

### 3.3 Validate Each Coherent Change

Run the narrowest relevant check for each changed project using its actual scripts and paths.

For .NET projects, use the repository's solution/project paths:

```powershell
dotnet build <solution-or-project>
dotnet test <test-project-or-solution> --no-build
```

For frontend projects, use the package manager and scripts actually present in `package.json`, for example:

```powershell
npm run typecheck
npm test -- --run
npm run build
```

Use the project's clean-install command (for npm with a lockfile, `npm ci`) when dependency installation is needed. Do not assume npm, pnpm, yarn, Bun, or that every example script exists.

If a task changes only documentation, skip build/test unless the repository has documentation checks. For formatting or analyzers, use configured tooling, for example:

```powershell
dotnet format <solution> --verify-no-changes
```

Do not assume every repository has `dotnet format`, a frontend linter, or a particular test framework. Use existing commands. If validation fails, diagnose and fix the cause; do not proceed with a known regression. Note pre-existing failures separately and avoid unrelated fixes.

Track task progress in the response or session task tracker. Do not write temporary progress files into the repository.

## Phase 4: Final Verification

Run the plan's applicable final checks using the commands supported by the changed projects:

```powershell
dotnet restore <solution>
dotnet build <solution> --no-restore
dotnet test <solution> --no-build
```

For frontend projects, install from the committed lockfile and run configured lint, type-check, test, and production build scripts. Do not invent scripts; inspect the package manifest first.

Also:

- Run configured analyzers/format checks when available.
- Run relevant integration tests.
- For API endpoint changes, exercise the endpoint via integration tests or the repository's `.http` requests and verify status/body/OpenAPI behavior.
- For EF Core changes, verify migrations against a fresh disposable local/test database and verify persistence behavior. Never point validation at production or shared data.
- Perform a runtime smoke test when a runnable application was changed and the plan requires one.
- For cross-project user flows, validate the API/frontend integration with the existing integration or browser tooling. Do not add browser automation dependencies solely for a smoke check unless the plan requires them.
- Do not run unrelated .NET checks for a frontend-only change, or frontend commands for a backend-only change.
- Inspect `git diff --check`, `git status`, and the final diff. Confirm generated output, local databases, and secrets are not included.

End-to-end testing is required when the plan changes an end-to-end user or API flow and suitable tooling exists; it is not a blanket requirement for isolated libraries or documentation.

## Phase 5: Report

Create `.agents/reports/{plan-name}-report.md` only if the plan or repository convention calls for a report. Include:

- Plan and branch
- Summary and completed tasks
- Files created/updated
- Install, build, test, format, lint, type-check, and integration results as applicable
- Deviations, blockers, and known pre-existing failures

Archive the plan under `.agents/plans/completed/` only if the plan workflow explicitly expects archival. Preserve the original plan content.

## Phase 6: Update Jira (Only if Linked)

If the plan explicitly includes a Jira issue:

1. Resolve the Atlassian cloud/site identifier once for this run.
2. Read the issue and available transitions before writing.
3. After implementation and validation, transition only to an appropriate active/review status. **Do not mark the issue Done automatically**; completion and acceptance are separate.
4. Use the transition ID/name accepted by the Jira transition operation, not an invented payload shape.
5. Add a concise implementation comment with summary, branch, changed-file/test counts, validation, deviations, and report path when available.
6. Do not alter the issue description unless the plan materially changed the agreed scope; preserve existing text when editing.

If Jira access is unavailable, report that clearly; do not silently claim the issue was updated.

## Phase 7: Completion Summary

Summarize:

- Implementation result and branch
- Files/projects changed
- Build/test and other validation outcomes
- Deviations or unresolved issues
- Report/plan paths, if created or archived
- Jira update result, if applicable

Do not claim completion until the applicable validation has passed. Do not commit, push, or create a PR unless the user explicitly requested it.

## Failure Handling

| Failure | Action |
|---|---|
| Build fails | Inspect the exact diagnostics, fix the issue, and rebuild the affected solution/project. |
| Tests fail | Determine whether implementation or test assumptions are wrong; fix the cause and rerun. |
| Restore fails | Report the package/source/network error; do not make speculative dependency changes. |
| Frontend dependency install or lockfile fails | Inspect the package manager, runtime requirement, and lockfile; report registry/network errors rather than changing versions speculatively. |
| Type-check or frontend build fails | Inspect diagnostics, fix in-scope issues, and rerun the affected check. |
| API contract mismatch | Verify the backend response and document the mismatch; do not silently coerce invalid or missing data. Ask before changing backend contracts outside the plan. |
| Migration fails | Verify startup project, design-time context creation, provider, and migration assembly; use only a disposable local database. |
| Worktree changes overlap | Stop before overwriting; preserve the changes and ask for direction. |
| Jira update fails | Report which read/write operation failed and leave code changes intact. |
