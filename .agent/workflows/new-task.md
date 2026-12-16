---
description: Run one task from docs/10-TASKS.md end to end
---
# /new-task <TASK_ID>

1. Open `docs/10-TASKS.md` and read only the section for the given task ID. Note "Baca", "File", "Selesai bila".
2. Read only the docs listed under "Baca". Read `AGENTS.md` and `.agent/rules/04-anti-slop.md` once.
3. List the files you will create or edit. If more than 6, stop and propose a split.
4. Implement in small steps. After each created file, check imports resolve.
5. Run `npm run typecheck && npm run lint && npm test && npm run build`. Fix all errors you caused.
6. Walk through each "Selesai bila" item and state PASS/FAIL with evidence (command output or what you verified in the browser).
7. Report in max 12 lines: files changed, commands + results, deviations, next task.
