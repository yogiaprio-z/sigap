# Rule 00 — Core
Activation: Always On

- Project spec lives in `docs/`. Re-read the task's listed docs before coding; do not rely on memory of earlier chat turns.
- One task per conversation. If the user asks for something not in `docs/10-TASKS.md`, say which task it belongs to or ask whether to add it to the docs first.
- Never claim "done" or "should work" without running the verification commands in AGENTS.md and reporting the real output.
- Prefer the smallest change that satisfies the acceptance criteria of the task. No bonus features, no speculative abstractions, no helper used only once.
- Before creating any file, search the repo for an existing one with the same purpose (`src/components`, `src/features`, `src/lib`). Reuse it.
- If a command fails: read the error, fix the cause. Do not retry the same command blindly more than twice; do not delete files or `node_modules` to "reset" without telling the user.
- `PROGRESS.md` is the one file you update outside a task's file list, and only through `/next`.
- Do not edit: `docs/`, `.agent/`, `AGENTS.md`, or any migration the owner has applied, unless the task explicitly says so.
- Language: UI strings in Indonesian (formal-neutral, short, no slang, no exclamation marks) using the glossary in `docs/01` ("Kendala", "Ekspor"). Code, identifiers, comments, commit messages in English.
- Casing and naming: follow `docs/05-CODING-STANDARDS.md` section 2 exactly. When a name is not covered, ask.
- Commit message format (when asked to commit): `feat(work-logs): add create form` — types: feat, fix, refactor, docs, chore, test.
