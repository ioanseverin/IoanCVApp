# Agent Instructions

### Workflow

- For planning a feature, story, or change, always use the `plan` skill (`.agents/skills/plan/SKILL.md`); save plans to `.agents/plans/`. This applies in plan mode too: follow the skill and save the plan in the repository, not only in the session.
- For implementing any plan or approved story, use the single `implement` skill (`.agents/skills/implement/SKILL.md`) for .NET, frontend, or cross-stack work. It includes stack-appropriate branch, validation, and Jira workflows.
- For validation-only requests, use the `validate` skill (`.agents/skills/validate/SKILL.md`) to select and report repository-appropriate checks. During implementation, follow the validation steps in the selected implementation skill.
- For ASP.NET Core Web API work, use the `dotnet-webapi` skill (`.agents/skills/dotnet-webapi/SKILL.md`) when adding or modifying endpoints, API request/response DTOs, OpenAPI documentation, API error handling, or `.http` request tests. Do not use it for general C# refactoring, EF Core data modeling/query optimization, or frontend work.
- Load the matching C# skill when relevant: `dotnet-best-practices` (`.agents/skills/dotnet-best-practices/SKILL.md`) for general C# implementation or review, `csharp-async` (`.agents/skills/csharp-async/SKILL.md`) for asynchronous C# work, `csharp-docs` (`.agents/skills/csharp-docs/SKILL.md`) for XML documentation, and `csharp-xunit` (`.agents/skills/csharp-xunit/SKILL.md`) for xUnit tests. Load only the skills relevant to the task.
- Keep `README.md` current with changes to setup, usage, features, behavior, configuration, or project structure. Assess README impact for every change, update it when relevant, and state when no update is needed.
- Load the skill before starting the work, not after.

### Pull Request Creation

- Target `main` unless the Jira story or repository workflow specifies another base branch.
- Use a ticket-linked title: `IOANCVAPP-<n>: <imperative summary>`. Use `NO-TICKET:` only when no Jira ticket applies.
- Keep each pull request focused on one ticket or closely related change; exclude unrelated changes.
- Link the Jira story in the description and summarize how the changes address its description and acceptance criteria.
- Describe the purpose, key implementation details, and relevant design decisions.
- List the exact validation commands run and their results; identify skipped checks and why.
- Call out migrations, configuration changes, compatibility concerns, deployment steps, and other relevant risks. Include screenshots for user-visible UI changes.
- Create a draft pull request when the work or description is not ready for full review; otherwise create a regular pull request.

### Pull Request Review Comments

- Always answer relevant PR review comments for the current work in the corresponding GitHub PR thread. A reply in the chat or local feedback panel does not count as a PR reply.
- For requested changes, implement and validate them before replying with a concise summary. For questions or feedback that do not require code changes, reply directly with the rationale or answer.
- Verify that the response appears in the intended PR thread; do not mark a comment resolved unless it has been addressed.

### Committing

- Favor minimal explanatory comments in code; avoid verbose inline comments.
- Commit message format: `IOANCVAPP-<n>: <imperative summary>` (subject up to 72 characters), followed by an optional body explaining why.
- Take the Jira key from the story being worked on or the branch name; use `NO-TICKET:` when no issue applies.
- Keep commit messages concise but include necessary context; the "minimal comments" preference does not apply to commit message content.
- Do not commit or push changes without explicit user approval.
- Only force-push after approval; warn about history changes.
