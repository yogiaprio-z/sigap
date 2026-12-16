---
description: Fix typecheck, lint or build errors
---
# /fix-build

1. Run `npm run typecheck`, then `npm run lint`, then `npm run build`. Stop at the first failing command.
2. Read the first error only. Open the file and the type it refers to. Fix the root cause in the smallest way.
3. Do not use `any`, casts, `@ts-ignore`, or eslint-disable to make it pass.
4. Rerun the failing command. Repeat until all three pass. Report each fix in one line.
